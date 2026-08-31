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
import Mission2TopHUD from "@/mission/components/Mission2TopHUD";
import Mission2Map from "@/mission/components/Mission2Map";
import Mission2BottomHUD from "@/mission/components/Mission2BottomHUD";
import Mission2BriefingModal from "@/mission/components/Mission2BriefingModal";
import Mission2AbortModal from "@/mission/components/Mission2AbortModal";
import SafeAreaIdentifiedModal from "@/mission/components/SafeAreaIdentifiedModal";
import CommanderTransmission from "@/mission/components/CommanderTransmission";
import Mission2RewardModal from "@/mission/components/Mission2RewardModal";
import { RadiationState, RadiationTrend } from "@/mission/components/RadiationMeter";
import { GlitchIntensity } from "@/mission/components/MissionMap";

const DEFAULT_FALLBACK_LAT = 18.52043;
const DEFAULT_FALLBACK_LNG = 73.85674;

function getInitialPosition() {
  try {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("afterlight_last_known_pos");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (typeof parsed?.lat === "number" && typeof parsed?.lng === "number") {
          return { lat: parsed.lat, lng: parsed.lng, time: Date.now() };
        }
      }
    }
  } catch {
    // ignore
  }
  return { lat: DEFAULT_FALLBACK_LAT, lng: DEFAULT_FALLBACK_LNG, time: Date.now() };
}

type Mission2Phase =
  | "init"
  | "cinematic_normal"
  | "commander_broadcast"
  | "active_tracking"
  | "safe_area_identified"
  | "commander_debrief"
  | "rewards";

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

export default function Mission2Page() {
  const router = useRouter();
  const supabase = createClient();

  // Survivor Identity
  const [survivorDbId, setSurvivorDbId] = useState<string | null>(null);
  const [survivorId, setSurvivorId] = useState<string>("SV-ACTIVE");
  const [survivorName, setSurvivorName] = useState<string>("SURVIVOR");

  // Mission State & Phases
  const [missionState, setMissionState] = useState<MissionState>(loadMissionState);
  const [phase, setPhase] = useState<Mission2Phase>("cinematic_normal");
  const [showAbortModal, setShowAbortModal] = useState<boolean>(false);

  // Geolocation & Movement State
  const initialPos = getInitialPosition();
  const [startPos, setStartPos] = useState<{ lat: number; lng: number; time: number }>(initialPos);
  const startPosRef = useRef<{ lat: number; lng: number; time: number }>(initialPos);

  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number }>({
    lat: initialPos.lat,
    lng: initialPos.lng,
  });

  const [geoAccuracy, setGeoAccuracy] = useState<number | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  // Radiation Spatial Field State
  const [radiationValue, setRadiationValue] = useState<number>(2.85); // Starts in ELEVATED range
  const [radiationLevel, setRadiationLevel] = useState<RadiationState>("ELEVATED");
  const [radiationTrend, setRadiationTrend] = useState<RadiationTrend>("STABLE");
  const [glitchIntensity, setGlitchIntensity] = useState<GlitchIntensity>("medium");
  const [commStatus, setCommStatus] = useState<"STABLE" | "WEAK" | "UNSTABLE">("WEAK");

  // 3-Second Stability Hold in Low Radiation
  const [stabilityCountdown, setStabilityCountdown] = useState<number | null>(null);

  // Moving average baseline for stable trend calculation
  const historyReadingsRef = useRef<{ val: number; time: number }[]>([]);

  // Commander radio toast hint
  const [commanderHint, setCommanderHint] = useState<string | null>(null);
  const hintTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastHintTimeRef = useRef<number>(0);

  /* =========================================================
     1. AUTHENTICATED SURVIVOR LOOKUP & INITIAL PROGRESS
  ========================================================= */
  useEffect(() => {
    const fetchSurvivorAndProgress = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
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

                  return {
                    ...prev,
                    completedMissions: mergedMissions,
                    achievements: mergedAchievements,
                    survivalPoints: mergedPoints,
                    unlockedPerks: {
                      ...prev.unlockedPerks,
                      ...(gpData.unlocked_perks || {}),
                    },
                  };
                });
              }
            } catch (gpErr) {
              console.warn("Notice: game_progress query fallback in Mission 02:", gpErr);
            }
          }
        }
      } catch (err) {
        console.warn("Notice: Supabase fetch error in Mission 02:", err);
      }
    };

    fetchSurvivorAndProgress();
  }, [supabase]);

  /* =========================================================
     2. IMMEDIATE GPS START COORDINATES CAPTURE
  ========================================================= */
  useEffect(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const initial = { lat: latitude, lng: longitude, time: Date.now() };
        startPosRef.current = initial;
        setStartPos(initial);
        setCurrentPos({ lat: latitude, lng: longitude });
        setGeoAccuracy(Math.round(accuracy));

        try {
          localStorage.setItem(
            "afterlight_last_known_pos",
            JSON.stringify({ lat: latitude, lng: longitude })
          );
        } catch {
          // ignore
        }
      },
      (err) => {
        console.warn("GPS initial fix notice:", err);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError(
            "LOCATION ACCESS REQUIRED: Your field device cannot evaluate surrounding radiation without access to your position."
          );
        }
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  }, []);

  /* =========================================================
     3. CINEMATIC OPENING SEQUENCE
  ========================================================= */
  useEffect(() => {
    if (phase !== "cinematic_normal") return;

    const timer = setTimeout(() => {
      setPhase("commander_broadcast");
    }, 1200);

    return () => clearTimeout(timer);
  }, [phase]);

  /* =========================================================
     4. DETERMINISTIC SPATIAL RADIATION FIELD EVALUATOR
  ========================================================= */
  const computeRadiationAtPosition = useCallback(
    (lat: number, lng: number): number => {
      let origin = startPosRef.current;
      if (!origin || getHaversineDistanceMeters(lat, lng, origin.lat, origin.lng) > 600) {
        origin = { lat, lng, time: Date.now() };
        startPosRef.current = origin;
      }

      // Safe clean baseline area: South-West (~80-90m away)
      const safeCenterLat = origin.lat - 0.0008;
      const safeCenterLng = origin.lng - 0.0008;

      // Hazard hotspot area: North-East (~80-90m away)
      const hazardCenterLat = origin.lat + 0.0008;
      const hazardCenterLng = origin.lng + 0.0008;

      const distToSafeCenter = getHaversineDistanceMeters(lat, lng, safeCenterLat, safeCenterLng);
      const distToHazardCenter = getHaversineDistanceMeters(lat, lng, hazardCenterLat, hazardCenterLng);

      let rad = 2.85;

      // 1. Inside Safe Zone (Green Circle: distToSafeCenter <= 60m)
      if (distToSafeCenter <= 60) {
        // Guaranteed LOW inside green circle: 0.12 at center up to 0.45 at edge
        rad = 0.12 + (distToSafeCenter / 60) * 0.33;
      }
      // 2. Inside Hazard Zone (Red Circle: distToHazardCenter <= 60m)
      else if (distToHazardCenter <= 60) {
        // High hazard: 3.80 to 5.80 µSv/h
        rad = 3.80 + (1 - distToHazardCenter / 60) * 2.0;
      }
      // 3. Intermediate zone outside both circles
      else {
        const distFromSafeBoundary = distToSafeCenter - 60;
        const t = Math.max(0, Math.min(1, distFromSafeBoundary / 80));
        rad = 0.48 + t * 2.52;
      }

      return Math.max(0.12, Number(rad.toFixed(2)));
    },
    []
  );

  /* Helper to trigger temporary Commander radio hint */
  const showCommanderHint = useCallback((text: string) => {
    const now = Date.now();
    if (now - lastHintTimeRef.current < 6000) return;

    lastHintTimeRef.current = now;
    setCommanderHint(text);
    if (hintTimeoutRef.current) clearTimeout(hintTimeoutRef.current);
    hintTimeoutRef.current = setTimeout(() => {
      setCommanderHint(null);
    }, 4500);
  }, []);

  /* =========================================================
     5. UPDATE RADIATION TELEMETRY, TREND & GLITCH
  ========================================================= */
  const updateRadiationState = useCallback(
    (newLat: number, newLng: number) => {
      const val = computeRadiationAtPosition(newLat, newLng);
      setRadiationValue(val);

      // Determine Discrete Level
      let lvl: RadiationState = "ELEVATED";
      let glitch: GlitchIntensity = "medium";
      let comm: "STABLE" | "WEAK" | "UNSTABLE" = "WEAK";

      if (val < 0.60) {
        lvl = "LOW";
        glitch = "none";
        comm = "STABLE";
      } else if (val < 1.80) {
        lvl = "MODERATE";
        glitch = "low";
        comm = "WEAK";
      } else if (val < 3.20) {
        lvl = "ELEVATED";
        glitch = "medium";
        comm = "WEAK";
      } else {
        lvl = "HIGH";
        glitch = "high";
        comm = "UNSTABLE";
      }

      setRadiationLevel(lvl);
      setGlitchIntensity(glitch);
      setCommStatus(comm);

      // Rolling window for smoothed trend calculation
      const now = Date.now();
      historyReadingsRef.current.push({ val, time: now });
      // Keep only readings within last 6 seconds
      historyReadingsRef.current = historyReadingsRef.current.filter((r) => now - r.time <= 6000);

      if (historyReadingsRef.current.length >= 2) {
        const oldest = historyReadingsRef.current[0].val;
        const delta = val - oldest;

        if (delta < -0.05) {
          setRadiationTrend("DECREASING");
          showCommanderHint("“That's better. Radiation levels are dropping.”");
        } else if (delta > +0.05) {
          setRadiationTrend("INCREASING");
          showCommanderHint("“Your readings are increasing. Turn back.”");
        } else {
          setRadiationTrend("STABLE");
        }
      }

      // Check 3-Second Stability Hold in LOW radiation
      if (lvl === "LOW") {
        if (stabilityCountdown === null) {
          setStabilityCountdown(3);
        }
      } else {
        // Step out of safe area -> reset countdown
        if (stabilityCountdown !== null) {
          setStabilityCountdown(null);
        }
      }
    },
    [computeRadiationAtPosition, showCommanderHint, stabilityCountdown]
  );

  /* =========================================================
     6. COMPLETE MISSION & SAVE TO SUPABASE
  ========================================================= */
  const completeMission = useCallback(async () => {
    // 1. Stop geolocation tracking immediately
    if (watchIdRef.current !== null && typeof navigator !== "undefined") {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    setGlitchIntensity("none");
    setCommStatus("STABLE");
    setStabilityCountdown(null);

    // 2. Build updated mission state
    const updatedMissions = Array.from(
      new Set([...missionState.completedMissions, "M2C1" as const])
    );
    const updatedAchievements = Array.from(
      new Set([...(missionState.achievements || []), "SAFE GROUND"])
    );
    const updatedPoints = (missionState.survivalPoints || 100) + 150;

    const updatedState: MissionState = {
      ...missionState,
      activeMissionId: "M3C1",
      completedMissions: updatedMissions,
      survivalPoints: updatedPoints,
      achievements: updatedAchievements,
      m2Progress: {
        currentRadiation: 0.12,
        safeZoneCoord: currentPos,
        safeZoneReached: true,
      },
      unlockedPerks: {
        ...missionState.unlockedPerks,
        safeZoneMapping: true,
      },
    };

    setMissionState(updatedState);
    saveMissionState(updatedState);

    // 3. Save progress to Supabase game_progress table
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
          active_mission: "M3C1",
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
            console.warn("Notice: game_progress update fallback:", updErr);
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
            console.warn("Notice: game_progress insert fallback:", insErr);
            await supabase.from("game_progress").insert({
              id: crypto.randomUUID(),
              survivor_id: survivorDbId,
              current_chapter: 1,
              updated_at: new Date().toISOString(),
            });
          }
        }
      } catch (err) {
        console.warn("Notice: Supabase save sync error in Mission 02", err);
      }
    }

    // 4. Show Safe Area Identified Notification
    setPhase("safe_area_identified");
  }, [missionState, supabase, survivorDbId, currentPos]);

  /* =========================================================
     7. STABILITY COUNTDOWN TIMER EFFECT
  ========================================================= */
  useEffect(() => {
    if (stabilityCountdown === null) return;

    if (stabilityCountdown <= 0) {
      completeMission();
      return;
    }

    const timer = setTimeout(() => {
      setStabilityCountdown((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [stabilityCountdown, completeMission]);

  /* =========================================================
     8. ACTIVE GEOLOCATION WATCHER
  ========================================================= */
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

        updateRadiationState(latitude, longitude);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError(
            "LOCATION ACCESS REQUIRED: Your field device cannot evaluate surrounding radiation without access to your position."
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
  }, [phase, updateRadiationState]);

  /* =========================================================
     9. INDOOR / DESKTOP TESTING SIMULATOR HANDLER
  ========================================================= */
  const handleSimulateDirection = (
    direction: "north" | "south" | "east" | "west" | "safe_instant"
  ) => {
    let nextLat = currentPos.lat;
    let nextLng = currentPos.lng;

    if (direction === "south") {
      // Move South-West towards safe zone (~20m)
      nextLat -= 0.00018;
      nextLng -= 0.00018;
    } else if (direction === "north") {
      // Move North-East towards hazard hotspot (~20m)
      nextLat += 0.00018;
      nextLng += 0.00018;
    } else if (direction === "east") {
      nextLng += 0.00018;
    } else if (direction === "west") {
      nextLng -= 0.00018;
    } else if (direction === "safe_instant") {
      // Jump directly into center of verified green safe zone (South-West ~80m)
      const origin = startPosRef.current || startPos;
      nextLat = origin.lat - 0.0008;
      nextLng = origin.lng - 0.0008;
    }

    setCurrentPos({ lat: nextLat, lng: nextLng });
    updateRadiationState(nextLat, nextLng);
  };

  const handleReplayMission = () => {
    const reset = resetMission("M2C1", missionState);
    setMissionState(reset);
    saveMissionState(reset);
    setRadiationValue(2.85);
    setRadiationLevel("ELEVATED");
    setRadiationTrend("STABLE");
    setStabilityCountdown(null);
    setGlitchIntensity("medium");
    setPhase("cinematic_normal");
  };

  return (
    <div className="dedicated-mission-container">
      {/* 1. TOP MISSION HUD */}
      <Mission2TopHUD
        radiationLevel={radiationLevel}
        radiationTrend={radiationTrend}
        radiationValue={radiationValue}
        communicationStatus={commStatus}
        stabilityCountdown={stabilityCountdown}
        onAbort={() => setShowAbortModal(true)}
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

      {/* 3. MAIN FULL-SCALE PLAYABLE TACTICAL MAP (55-70% OF SCREEN HEIGHT) */}
      <Mission2Map
        currentLat={currentPos.lat}
        currentLng={currentPos.lng}
        startLat={startPos.lat}
        startLng={startPos.lng}
        accuracy={geoAccuracy}
        glitchIntensity={phase === "active_tracking" ? glitchIntensity : "none"}
        isSafeZoneEstablished={
          phase === "safe_area_identified" ||
          phase === "commander_debrief" ||
          phase === "rewards"
        }
      />

      {/* 4. BOTTOM MISSION OBJECTIVE & DYNAMIC STATUS PANEL */}
      <Mission2BottomHUD
        radiationLevel={radiationLevel}
        radiationTrend={radiationTrend}
        radiationValue={radiationValue}
        communicationStatus={commStatus}
        onSimulateDirection={phase === "active_tracking" ? handleSimulateDirection : undefined}
        onInstantComplete={completeMission}
      />

      {/* 5. COMMANDER FLOATING VOICE TOAST (DURING ACTIVE MISSION) */}
      {commanderHint && phase === "active_tracking" && (
        <div className="commander-hint-toast">
          <div className="hint-avatar">🎙️</div>
          <div className="hint-body">
            <span className="hint-caller">CMDR. VANCE // RADIO FEED</span>
            <p className="hint-msg">{commanderHint}</p>
          </div>
        </div>
      )}

      {/* 6. MODAL OVERLAYS */}
      {/* Phase 2: Commander Initial Broadcast with BEGIN NAVIGATION button */}
      {phase === "commander_broadcast" && (
        <Mission2BriefingModal
          onBeginNavigation={() => {
            setPhase("active_tracking");
            updateRadiationState(currentPos.lat, currentPos.lng);
          }}
        />
      )}

      {/* Phase 6: Safe Area Identified Notification */}
      {phase === "safe_area_identified" && (
        <SafeAreaIdentifiedModal
          radiationValue={radiationValue}
          onContinue={() => setPhase("commander_debrief")}
        />
      )}

      {/* Phase 7: Commander Post-Mission Debrief */}
      {phase === "commander_debrief" && (
        <CommanderTransmission
          mode="debrief"
          customDialogues={[
            [
              "That's better.",
              "Radiation levels are dropping.",
              "Your communication signal is stable.",
            ],
            [
              "Remember what you just learned.",
              "The device won't always tell you where to go.",
              "Sometimes you have to read the environment and make the decision yourself.",
            ],
          ]}
          onComplete={() => setPhase("rewards")}
        />
      )}

      {/* Phase 8: Mission 02 Completion Rewards */}
      {phase === "rewards" && (
        <Mission2RewardModal
          onContinue={() => router.push("/mission")}
          onReturnToGPS={() => router.push("/gps")}
          onReplay={handleReplayMission}
        />
      )}

      {/* Abort Confirmation Dialog */}
      {showAbortModal && (
        <Mission2AbortModal
          onCancel={() => setShowAbortModal(false)}
          onConfirmAbort={() => {
            setShowAbortModal(false);
            router.push("/gps");
          }}
        />
      )}
    </div>
  );
}
