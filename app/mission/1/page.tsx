"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  loadMissionState,
  saveMissionState,
  resetMission,
  type MissionState,
} from "@/mission/missionTypes";
import RadiationWarning from "@/mission/components/RadiationWarning";
import CommanderTransmission from "@/mission/components/CommanderTransmission";
import MissionObjective from "@/mission/components/MissionObjective";
import MissionTopHUD, { SignalLevel } from "@/mission/components/MissionTopHUD";
import MissionMap, { GlitchIntensity } from "@/mission/components/MissionMap";
import MissionRewardModal from "@/mission/components/MissionRewardModal";

const DEFAULT_FALLBACK_LAT = 37.774929;
const DEFAULT_FALLBACK_LNG = -122.419416;

// Geographic Haversine distance in meters
function getHaversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

type Mission1Phase =
  | "init"
  | "cinematic_normal"
  | "glitch_escalation"
  | "radiation_warning"
  | "commander_briefing"
  | "mission_objective"
  | "active_tracking"
  | "stabilizing"
  | "commander_debrief"
  | "rewards";

export default function Mission01DedicatedPage() {
  const router = useRouter();
  const supabase = createClient();

  // Survivor Identity
  const [survivorDbId, setSurvivorDbId] = useState<string | null>(null);
  const [survivorId, setSurvivorId] = useState<string>("SV-ACTIVE");
  const [survivorName, setSurvivorName] = useState<string>("SURVIVOR");
  const [userId, setUserId] = useState<string | null>(null);

  // Campaign State
  const [missionState, setMissionState] = useState<MissionState>(loadMissionState);
  const isAlreadyCompleted = missionState.completedMissions.includes("M1C1");

  // Mission Flow State Machine
  const [phase, setPhase] = useState<Mission1Phase>("init");
  const [glitchIntensity, setGlitchIntensity] = useState<GlitchIntensity>("none");

  // Geolocation & Movement State
  const [startPos, setStartPos] = useState<{ lat: number; lng: number; time: number }>({
    lat: DEFAULT_FALLBACK_LAT,
    lng: DEFAULT_FALLBACK_LNG,
    time: Date.now(),
  });
  const startPosRef = useRef<{ lat: number; lng: number; time: number }>({
    lat: DEFAULT_FALLBACK_LAT,
    lng: DEFAULT_FALLBACK_LNG,
    time: Date.now(),
  });

  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number }>({
    lat: DEFAULT_FALLBACK_LAT,
    lng: DEFAULT_FALLBACK_LNG,
  });

  const [targetPos, setTargetPos] = useState<{ lat: number; lng: number }>({
    lat: DEFAULT_FALLBACK_LAT + 0.00075,
    lng: DEFAULT_FALLBACK_LNG + 0.00065,
  });

  const [geoAccuracy, setGeoAccuracy] = useState<number | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [distanceTraveled, setDistanceTraveled] = useState<number>(0);

  const watchIdRef = useRef<number | null>(null);
  const targetDistance = 100;
  const distanceRemaining = Math.max(0, targetDistance - Math.round(distanceTraveled));

  /* =========================================================
     1. AUTHENTICATED USER & SURVIVOR LOOKUP
  ========================================================= */
  useEffect(() => {
    const fetchSurvivorAndProgress = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          setUserId(user.id);
          const { data: sData } = await supabase
            .from("survivors")
            .select("id, survivor_id, name")
            .eq("user_id", user.id)
            .maybeSingle();

          if (sData) {
            setSurvivorDbId(sData.id);
            setSurvivorId(sData.survivor_id);
            setSurvivorName(sData.name);

            // Fetch game_progress from Supabase
            try {
              const { data: gpData } = await supabase
                .from("game_progress")
                .select("*")
                .eq("survivor_id", sData.id)
                .maybeSingle();

              if (gpData) {
                setMissionState((prev) => {
                  const mergedMissions =
                    Array.isArray(gpData.completed_missions) && gpData.completed_missions.length > 0
                      ? Array.from(new Set([...prev.completedMissions, ...gpData.completed_missions]))
                      : prev.completedMissions;

                  const mergedAchievements =
                    Array.isArray(gpData.achievements) && gpData.achievements.length > 0
                      ? Array.from(new Set([...(prev.achievements || []), ...gpData.achievements]))
                      : prev.achievements;

                  const mergedPoints =
                    typeof gpData.survival_points === "number"
                      ? Math.max(prev.survivalPoints || 0, gpData.survival_points)
                      : prev.survivalPoints;

                  const mergedPerks = gpData.unlocked_perks
                    ? { ...prev.unlockedPerks, ...gpData.unlocked_perks }
                    : prev.unlockedPerks;

                  const updated: MissionState = {
                    ...prev,
                    completedMissions: mergedMissions,
                    achievements: mergedAchievements,
                    survivalPoints: mergedPoints,
                    unlockedPerks: mergedPerks,
                    activeMissionId: gpData.active_mission || prev.activeMissionId,
                    m1Progress: {
                      ...prev.m1Progress,
                      isStabilized: mergedMissions.includes("M1C1"),
                      distanceWalked: mergedMissions.includes("M1C1") ? 100 : prev.m1Progress.distanceWalked,
                    },
                  };
                  saveMissionState(updated);
                  return updated;
                });
              }
            } catch (gpErr) {
              console.warn("Notice: game_progress fetch sync", gpErr);
            }
            return;
          }
        }

        // Local cache fallback
        const cached = localStorage.getItem("afterlight_saved_accounts");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSurvivorId(parsed[0].survivor_id || "SV-ACTIVE");
            setSurvivorName(parsed[0].name || "SURVIVOR");
          }
        }
      } catch (err) {
        console.warn("Notice: survivor identity fetch fallback", err);
      }
    };

    fetchSurvivorAndProgress();
  }, [supabase]);

  /* =========================================================
     2. IMMEDIATE GPS START COORDINATES CAPTURE
  ========================================================= */
  useEffect(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setPhase("cinematic_normal");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const initial = { lat: latitude, lng: longitude, time: Date.now() };
        startPosRef.current = initial;
        setStartPos(initial);
        setCurrentPos({ lat: latitude, lng: longitude });
        setTargetPos({ lat: latitude + 0.00075, lng: longitude + 0.00065 });
        setGeoAccuracy(Math.round(accuracy));
        setPhase("cinematic_normal");
      },
      (err) => {
        console.warn("GPS initial fix error:", err);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError(
            "LOCATION ACCESS REQUIRED: Your communication device cannot recalibrate without access to your current position."
          );
        }
        setPhase("cinematic_normal");
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 0 }
    );
  }, []);

  /* =========================================================
     3. CINEMATIC OPENING & GLITCH ESCALATION SEQUENCE
  ========================================================= */
  useEffect(() => {
    if (phase !== "cinematic_normal") return;

    // Initially clean map for 1.6s
    setGlitchIntensity("none");

    const timer1 = setTimeout(() => {
      setPhase("glitch_escalation");
      setGlitchIntensity("low");
    }, 1600);

    return () => clearTimeout(timer1);
  }, [phase]);

  useEffect(() => {
    if (phase !== "glitch_escalation") return;

    // Escalate glitch: low -> medium -> high -> radiation warning
    const timer1 = setTimeout(() => {
      setGlitchIntensity("medium");
    }, 1200);

    const timer2 = setTimeout(() => {
      setGlitchIntensity("high");
    }, 2400);

    const timer3 = setTimeout(() => {
      setPhase("radiation_warning");
    }, 3800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [phase]);

  /* =========================================================
     4. ACTIVE GPS WATCHER (CALIBRATION MODE)
  ========================================================= */
  const completeMission = useCallback(async () => {
    // 1. Stop tracking immediately
    if (watchIdRef.current !== null && typeof navigator !== "undefined") {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    setPhase("stabilizing");
    setGlitchIntensity("none");

    // 2. Build updated mission state
    const updatedMissions = Array.from(new Set([...missionState.completedMissions, "M1C1" as const]));
    const updatedAchievements = Array.from(
      new Set([...(missionState.achievements || []), "SIGNAL STABILIZED"])
    );
    const updatedPoints = (missionState.survivalPoints || 0) + 100;

    const updatedState: MissionState = {
      ...missionState,
      activeMissionId: "M2C1",
      completedMissions: updatedMissions,
      survivalPoints: updatedPoints,
      achievements: updatedAchievements,
      m1Progress: {
        distanceWalked: 100,
        targetDistance: 100,
        isStabilized: true,
      },
      unlockedPerks: {
        ...missionState.unlockedPerks,
        signalStabilized: true,
        environmentalScan: true,
      },
    };

    setMissionState(updatedState);
    saveMissionState(updatedState);

    // 3. Save progress to Supabase
    if (survivorDbId) {
      try {
        const { data: existingProgress } = await supabase
          .from("game_progress")
          .select("id")
          .eq("survivor_id", survivorDbId)
          .maybeSingle();

        const progressPayload: Record<string, any> = {
          survivor_id: survivorDbId,
          current_chapter: 1,
          completed_missions: updatedMissions,
          active_mission: "M2C1",
          survival_points: updatedPoints,
          achievements: updatedAchievements,
          unlocked_perks: updatedState.unlockedPerks,
          updated_at: new Date().toISOString(),
        };

        if (existingProgress?.id) {
          const { error: updErr } = await supabase
            .from("game_progress")
            .update(progressPayload)
            .eq("id", existingProgress.id);

          if (updErr) {
            console.warn("Notice: game_progress full update error, falling back to core columns:", updErr);
            await supabase
              .from("game_progress")
              .update({
                current_chapter: 1,
                updated_at: new Date().toISOString(),
              })
              .eq("id", existingProgress.id);
          }
        } else {
          progressPayload.id = crypto.randomUUID();
          const { error: insErr } = await supabase
            .from("game_progress")
            .insert(progressPayload);

          if (insErr) {
            console.warn("Notice: game_progress full insert error, falling back to core columns:", insErr);
            await supabase
              .from("game_progress")
              .insert({
                id: crypto.randomUUID(),
                survivor_id: survivorDbId,
                current_chapter: 1,
                updated_at: new Date().toISOString(),
              });
          }
        }
      } catch (err) {
        console.warn("Notice: Supabase save sync", err);
      }
    }

    // 4. Transition to Commander debrief
    setTimeout(() => {
      setPhase("commander_debrief");
    }, 1800);
  }, [missionState, supabase, survivorId]);

  useEffect(() => {
    if (phase !== "active_tracking" || typeof window === "undefined" || !navigator.geolocation) {
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setCurrentPos({ lat: latitude, lng: longitude });
        setGeoAccuracy(Math.round(accuracy));
        setGeoError(null);

        const origin = startPosRef.current || startPos;
        const dist = getHaversineDistanceMeters(origin.lat, origin.lng, latitude, longitude);

        if (dist > 0) {
          setDistanceTraveled((prev) => {
            const next = Math.max(prev, dist);
            if (next >= targetDistance) {
              completeMission();
            }
            return next;
          });
        }
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError(
            "LOCATION ACCESS REQUIRED: Your communication device cannot recalibrate without access to your position."
          );
        }
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
    );

    watchIdRef.current = watchId;

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [phase, completeMission, startPos]);

  /* =========================================================
     5. DYNAMIC SIGNAL STATUS & GLITCH DECAY BASED ON DISTANCE
  ========================================================= */
  let currentSignal: SignalLevel = "UNSTABLE";
  let radiationLabel = "ELEVATED";
  let radiationBars = 8;
  let dynamicGlitch: GlitchIntensity = "high";

  if (phase === "active_tracking") {
    if (distanceTraveled >= 100) {
      currentSignal = "STABLE";
      radiationLabel = "NOMINAL";
      radiationBars = 1;
      dynamicGlitch = "none";
    } else if (distanceTraveled >= 80) {
      currentSignal = "STABILIZING";
      radiationLabel = "DROPPING";
      radiationBars = 3;
      dynamicGlitch = "low";
    } else if (distanceTraveled >= 50) {
      currentSignal = "IMPROVING";
      radiationLabel = "MODERATE";
      radiationBars = 5;
      dynamicGlitch = "medium";
    } else if (distanceTraveled >= 25) {
      currentSignal = "WEAK";
      radiationLabel = "ELEVATED";
      radiationBars = 7;
      dynamicGlitch = "high";
    } else {
      currentSignal = "UNSTABLE";
      radiationLabel = "CRITICAL";
      radiationBars = 9;
      dynamicGlitch = "high";
    }
  } else if (phase === "stabilizing" || phase === "commander_debrief" || phase === "rewards") {
    currentSignal = "STABLE";
    radiationLabel = "NOMINAL";
    radiationBars = 1;
    dynamicGlitch = "none";
  }

  // Indoor Testing & Movement Simulator
  const handleSimulateStep = (meters: number) => {
    const nextDist = Math.min(100, distanceTraveled + meters);
    setDistanceTraveled(nextDist);

    // Shift coordinate slightly towards objective
    const latDelta = (meters / 100) * 0.00075;
    const lngDelta = (meters / 100) * 0.00065;
    setCurrentPos((prev) => ({
      lat: prev.lat + latDelta,
      lng: prev.lng + lngDelta,
    }));

    if (nextDist >= 100) {
      setTimeout(() => completeMission(), 250);
    }
  };

  const handleReplayMission = () => {
    const reset = resetMission("M1C1", missionState);
    setMissionState(reset);
    saveMissionState(reset);
    setDistanceTraveled(0);
    setPhase("cinematic_normal");
    setGlitchIntensity("none");
  };

  return (
    <div className="dedicated-mission-container">
      {/* 1. TOP MISSION HUD (VISIBLE DURING ACTIVE TRACKING & STABILIZING) */}
      <MissionTopHUD
        distanceRemaining={distanceRemaining}
        totalDistance={targetDistance}
        signalStatus={currentSignal}
        radiationLevel={radiationLabel}
        radiationBars={radiationBars}
        onAbort={() => router.push("/gps")}
      />

      {/* 2. IN-WORLD GPS PERMISSION ALERT (IF DENIED) */}
      {geoError && (
        <div className="tac-geo-error-banner">
          <span className="error-icon">⚠️</span>
          <div className="error-text">
            <strong>LOCATION ACCESS REQUIRED</strong>
            <p>{geoError}</p>
          </div>
        </div>
      )}

      {/* 3. MAIN FULL-SCALE TACTICAL MAP VIEWPORT (65-75% OF SCREEN) */}
      <MissionMap
        currentLat={currentPos.lat}
        currentLng={currentPos.lng}
        startLat={startPos.lat}
        startLng={startPos.lng}
        targetLat={targetPos.lat}
        targetLng={targetPos.lng}
        accuracy={geoAccuracy}
        glitchIntensity={phase === "active_tracking" ? dynamicGlitch : glitchIntensity}
        isStabilized={phase === "stabilizing" || phase === "commander_debrief" || phase === "rewards"}
        onSimulateStep={phase === "active_tracking" ? handleSimulateStep : undefined}
      />

      {/* 4. MODAL POPUP PHASES */}
      {/* Phase 3: Emergency Radiation Warning */}
      {phase === "radiation_warning" && (
        <RadiationWarning onDismiss={() => setPhase("commander_briefing")} />
      )}

      {/* Phase 4: Commander Briefing Transmission */}
      {phase === "commander_briefing" && (
        <CommanderTransmission
          mode="briefing"
          onComplete={() => setPhase("mission_objective")}
        />
      )}

      {/* Phase 5: Mission Objective Briefing */}
      {phase === "mission_objective" && (
        <MissionObjective
          onStartCalibration={() => {
            setPhase("active_tracking");
            setGlitchIntensity("high");
          }}
        />
      )}

      {/* Phase 8: Commander Post-Calibration Debrief */}
      {phase === "commander_debrief" && (
        <CommanderTransmission
          mode="debrief"
          onComplete={() => setPhase("rewards")}
        />
      )}

      {/* Phase 9: Mission 01 Completion Rewards */}
      {phase === "rewards" && (
        <MissionRewardModal
          onContinue={() => router.push("/mission/m2c1")}
          onReturnToGPS={() => router.push("/gps")}
          onReplay={handleReplayMission}
        />
      )}
    </div>
  );
}
