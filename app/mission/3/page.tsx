"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  loadMissionState,
  saveMissionState,
  resetMission,
  type MissionState,
  type WaterSourceWaypoint,
} from "@/mission/missionTypes";

import Mission3TopHUD from "@/mission/components/Mission3TopHUD";
import Mission3Map, { WaterTargetLocation } from "@/mission/components/Mission3Map";
import Mission3BottomHUD from "@/mission/components/Mission3BottomHUD";
import Mission3BriefingModal from "@/mission/components/Mission3BriefingModal";
import Mission3ObjectiveCard from "@/mission/components/Mission3ObjectiveCard";
import Mission3ScanSequence from "@/mission/components/Mission3ScanSequence";
import Mission3SampleCard from "@/mission/components/Mission3SampleCard";
import Mission3TransmitSequence from "@/mission/components/Mission3TransmitSequence";
import Mission3HQAnalysis from "@/mission/components/Mission3HQAnalysis";
import Mission3RewardModal from "@/mission/components/Mission3RewardModal";
import Mission2AbortModal from "@/mission/components/Mission2AbortModal";

const DEFAULT_FALLBACK_LAT = 18.52043;
const DEFAULT_FALLBACK_LNG = 73.85674;

const DEFAULT_TARGETS: WaterTargetLocation[] = [
  {
    id: "WS-01",
    code: "WS-01",
    name: "Aquifer Spring Alpha",
    lat: DEFAULT_FALLBACK_LAT + 0.00045,
    lng: DEFAULT_FALLBACK_LNG + 0.00040,
    distance: 55,
    isScanReady: false,
  },
  {
    id: "WS-02",
    code: "WS-02",
    name: "Rainwater Cistern Bravo",
    lat: DEFAULT_FALLBACK_LAT - 0.00050,
    lng: DEFAULT_FALLBACK_LNG + 0.00045,
    distance: 70,
    isScanReady: false,
  },
  {
    id: "WS-03",
    code: "WS-03",
    name: "Encapsulated Well Charlie",
    lat: DEFAULT_FALLBACK_LAT - 0.00060,
    lng: DEFAULT_FALLBACK_LNG - 0.00055,
    distance: 85,
    isScanReady: false,
  },
];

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

type Mission3Phase =
  | "cinematic_intro"
  | "commander_broadcast"
  | "mission_briefing"
  | "active_search"
  | "scanning"
  | "sample_collected"
  | "transmitting"
  | "hq_analysis"
  | "rewards";

export default function Mission3Page() {
  const router = useRouter();
  const supabase = createClient();

  // Survivor Identity
  const [survivorDbId, setSurvivorDbId] = useState<string | null>(null);

  // Mission State & Phases
  const [missionState, setMissionState] = useState<MissionState>(loadMissionState);
  const [phase, setPhase] = useState<Mission3Phase>("cinematic_intro");
  const [showAbortModal, setShowAbortModal] = useState(false);

  // Geolocation & Movement State
  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number }>({
    lat: DEFAULT_FALLBACK_LAT,
    lng: DEFAULT_FALLBACK_LNG,
  });
  const [geoAccuracy, setGeoAccuracy] = useState<number | null>(null);
  const watchIdRef = useRef<number | null>(null);

  // 3 Close Nearby Water Source Targets (~50m, ~70m, ~85m)
  const [targets, setTargets] = useState<WaterTargetLocation[]>(DEFAULT_TARGETS);

  const [selectedTargetId, setSelectedTargetId] = useState<string>("WS-01");
  const [commsStatus, setCommsStatus] = useState<"STABLE" | "WEAK" | "UNSTABLE">("STABLE");

  // Recalculate distances to all 3 water sources
  const updateTargetDistances = useCallback(
    (lat: number, lng: number) => {
      setTargets((prev) =>
        prev.map((t) => {
          const d = getHaversineDistanceMeters(lat, lng, t.lat, t.lng);
          return {
            ...t,
            distance: d,
            isScanReady: d <= 25,
          };
        })
      );
    },
    []
  );

  // Get active selected target or closest target
  const activeTarget =
    targets.find((t) => t.id === selectedTargetId) ||
    [...targets].sort((a, b) => a.distance - b.distance)[0] ||
    targets[0];

  const isAnyScanReady = targets.some((t) => t.distance <= 25);
  const activeDistance = activeTarget ? activeTarget.distance : 60;

  /* =========================================================
     1. AUTHENTICATION & SUPABASE SYNC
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
              console.warn("Notice: game_progress query in Mission 03:", gpErr);
            }
          }
        }
      } catch (err) {
        console.warn("Notice: Supabase fetch error in Mission 03:", err);
      }
    };

    fetchSurvivorAndProgress();
  }, [supabase]);

  /* =========================================================
     2. IMMEDIATE GPS ACQUISITION & 3 TARGETS ANCHORING
  ========================================================= */
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const cached = localStorage.getItem("afterlight_last_known_pos");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (typeof parsed?.lat === "number" && typeof parsed?.lng === "number") {
          setCurrentPos({ lat: parsed.lat, lng: parsed.lng });
          const cachedTargets: WaterTargetLocation[] = [
            {
              id: "WS-01",
              code: "WS-01",
              name: "Aquifer Spring Alpha",
              lat: parsed.lat + 0.00045,
              lng: parsed.lng + 0.00040,
              distance: 0,
              isScanReady: false,
            },
            {
              id: "WS-02",
              code: "WS-02",
              name: "Rainwater Cistern Bravo",
              lat: parsed.lat - 0.00050,
              lng: parsed.lng + 0.00045,
              distance: 0,
              isScanReady: false,
            },
            {
              id: "WS-03",
              code: "WS-03",
              name: "Encapsulated Well Charlie",
              lat: parsed.lat - 0.00060,
              lng: parsed.lng - 0.00055,
              distance: 0,
              isScanReady: false,
            },
          ].map((t) => {
            const d = getHaversineDistanceMeters(parsed.lat, parsed.lng, t.lat, t.lng);
            return { ...t, distance: d, isScanReady: d <= 25 };
          });
          setTargets(cachedTargets);
        }
      }
    } catch {
      // ignore
    }

    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setCurrentPos({ lat: latitude, lng: longitude });
        setGeoAccuracy(Math.round(accuracy));

        // Anchor 3 close water targets (~50m, ~70m, ~85m) around real GPS location
        const newTargets: WaterTargetLocation[] = [
          {
            id: "WS-01",
            code: "WS-01",
            name: "Aquifer Spring Alpha",
            lat: latitude + 0.00045,
            lng: longitude + 0.00040,
            distance: 0,
            isScanReady: false,
          },
          {
            id: "WS-02",
            code: "WS-02",
            name: "Rainwater Cistern Bravo",
            lat: latitude - 0.00050,
            lng: longitude + 0.00045,
            distance: 0,
            isScanReady: false,
          },
          {
            id: "WS-03",
            code: "WS-03",
            name: "Encapsulated Well Charlie",
            lat: latitude - 0.00060,
            lng: longitude - 0.00055,
            distance: 0,
            isScanReady: false,
          },
        ];

        const calculated = newTargets.map((t) => {
          const d = getHaversineDistanceMeters(latitude, longitude, t.lat, t.lng);
          return { ...t, distance: d, isScanReady: d <= 25 };
        });

        setTargets(calculated);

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
        console.warn("GPS fix notice:", err);
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 0 }
    );
  }, []);

  /* =========================================================
     3. CINEMATIC OPENING INTRO
  ========================================================= */
  useEffect(() => {
    if (phase !== "cinematic_intro") return;

    const timer = setTimeout(() => {
      setPhase("commander_broadcast");
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase]);

  /* =========================================================
     4. CONTINUOUS GEOLOCATION WATCHER DURING ACTIVE SEARCH
  ========================================================= */
  useEffect(() => {
    if (phase !== "active_search") return;

    if (typeof window === "undefined" || !navigator.geolocation) return;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setCurrentPos({ lat: latitude, lng: longitude });
        setGeoAccuracy(Math.round(accuracy));

        updateTargetDistances(latitude, longitude);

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
        console.warn("GPS watcher notice:", err);
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
    );

    return () => {
      if (watchIdRef.current !== null && typeof navigator !== "undefined") {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [phase, updateTargetDistances]);

  /* =========================================================
     5. COMPLETE MISSION & SAVE TO SUPABASE
  ========================================================= */
  const completeMission = useCallback(async () => {
    if (watchIdRef.current !== null && typeof navigator !== "undefined") {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    const updatedMissions = Array.from(
      new Set([...missionState.completedMissions, "M3C1" as const])
    );
    const updatedAchievements = Array.from(
      new Set([...(missionState.achievements || []), "FIELD SURVEYOR"])
    );
    const updatedPoints = (missionState.survivalPoints || 250) + 200;

    const waterWaypoints: WaterSourceWaypoint[] = targets.map((t) => ({
      id: t.id,
      name: t.name,
      status: "clean",
      lat: t.lat,
      lng: t.lng,
      description: "Verified potable water reservoir cataloged in Regional Survivor Database.",
      radiationLevel: 1.42,
    }));

    const updatedState: MissionState = {
      ...missionState,
      activeMissionId: "M4C1",
      completedMissions: updatedMissions,
      survivalPoints: updatedPoints,
      achievements: updatedAchievements,
      unlockedPerks: {
        ...missionState.unlockedPerks,
        waterMapCatalog: true,
      },
      m3Progress: {
        selectedSourceId: activeTarget?.id || "WS-01",
        waterSources: waterWaypoints,
        isSecured: true,
      },
    };

    setMissionState(updatedState);
    saveMissionState(updatedState);

    // Save to Supabase game_progress
    if (survivorDbId) {
      try {
        const { data: existingProgress } = await supabase
          .from("game_progress")
          .select("id")
          .eq("survivor_id", survivorDbId)
          .maybeSingle();

        const progressPayload = {
          survivor_id: survivorDbId,
          current_chapter: 1,
          completed_missions: updatedMissions,
          active_mission: "M4C1",
          survival_points: updatedPoints,
          achievements: updatedAchievements,
          unlocked_perks: updatedState.unlockedPerks,
          updated_at: new Date().toISOString(),
        };

        if (existingProgress?.id) {
          await supabase
            .from("game_progress")
            .update(progressPayload)
            .eq("id", existingProgress.id);
        } else {
          await supabase.from("game_progress").insert({
            id: crypto.randomUUID(),
            ...progressPayload,
          });
        }
      } catch (dbErr) {
        console.warn("Notice: game_progress save fallback in Mission 03:", dbErr);
      }
    }
  }, [missionState, survivorDbId, supabase, targets, activeTarget]);

  /* =========================================================
     6. INDOOR / DESKTOP TESTING MOVEMENT SIMULATOR
  ========================================================= */
  const handleSimulateStep = (stepMeters: number) => {
    if (!activeTarget) return;

    const latDiff = activeTarget.lat - currentPos.lat;
    const lngDiff = activeTarget.lng - currentPos.lng;
    const currentDist = getHaversineDistanceMeters(
      currentPos.lat,
      currentPos.lng,
      activeTarget.lat,
      activeTarget.lng
    );

    if (currentDist <= 20) {
      return;
    }

    const fraction = Math.min(0.8, stepMeters / currentDist);
    const nextLat = currentPos.lat + latDiff * fraction;
    const nextLng = currentPos.lng + lngDiff * fraction;

    setCurrentPos({ lat: nextLat, lng: nextLng });
    updateTargetDistances(nextLat, nextLng);
  };

  const handleSimulateReachTarget = () => {
    if (!activeTarget) return;

    // Teleport directly to 12m from target
    const nextLat = activeTarget.lat - 0.00008;
    const nextLng = activeTarget.lng + 0.00008;
    setCurrentPos({ lat: nextLat, lng: nextLng });
    updateTargetDistances(nextLat, nextLng);
  };

  const handleInstantComplete = async () => {
    await completeMission();
    setPhase("rewards");
  };

  const handleReplayMission = () => {
    const reset = resetMission("M3C1", missionState);
    setMissionState(reset);
    saveMissionState(reset);
    updateTargetDistances(currentPos.lat, currentPos.lng);
    setPhase("cinematic_intro");
  };

  return (
    <div className="dedicated-mission-container">
      {/* 1. TOP MISSION HUD */}
      <Mission3TopHUD
        distanceMeters={activeDistance}
        isScanReady={isAnyScanReady}
        commsStatus={commsStatus}
        onAbort={() => setShowAbortModal(true)}
      />

      {/* 2. CENTER HIGH-DETAIL REAL-WORLD SURVEY MAP */}
      <Mission3Map
        currentLat={currentPos.lat}
        currentLng={currentPos.lng}
        targets={targets}
        selectedTargetId={selectedTargetId}
        onSelectTarget={(id) => setSelectedTargetId(id)}
        nearestTarget={activeTarget}
        isScanReady={isAnyScanReady}
        accuracy={geoAccuracy}
      />

      {/* 3. BOTTOM OBJECTIVE & 3-SOURCE SCANNER HUD */}
      <Mission3BottomHUD
        distanceMeters={activeDistance}
        isScanReady={isAnyScanReady}
        phase={phase}
        activeTarget={activeTarget}
        targets={targets}
        selectedTargetId={selectedTargetId}
        onSelectTarget={(id) => setSelectedTargetId(id)}
        onScanClick={() => setPhase("scanning")}
        onViewSampleClick={() => setPhase("sample_collected")}
        onInstantComplete={handleInstantComplete}
        onSimulateStep={handleSimulateStep}
        onSimulateReachTarget={handleSimulateReachTarget}
      />

      {/* 4. MODALS & SEQUENCE OVERLAYS */}
      {phase === "commander_broadcast" && (
        <Mission3BriefingModal
          onBeginMission={() => setPhase("mission_briefing")}
        />
      )}

      {phase === "mission_briefing" && (
        <Mission3ObjectiveCard
          onStartSearch={() => setPhase("active_search")}
        />
      )}

      {phase === "scanning" && (
        <Mission3ScanSequence
          onScanComplete={() => setPhase("sample_collected")}
        />
      )}

      {phase === "sample_collected" && (
        <Mission3SampleCard
          onTransmit={() => {
            setCommsStatus("UNSTABLE");
            setPhase("transmitting");
          }}
        />
      )}

      {phase === "transmitting" && (
        <Mission3TransmitSequence
          onTransmissionComplete={() => {
            setCommsStatus("STABLE");
            setPhase("hq_analysis");
          }}
        />
      )}

      {phase === "hq_analysis" && (
        <Mission3HQAnalysis
          onContinueToDebrief={async () => {
            await completeMission();
            setPhase("rewards");
          }}
        />
      )}

      {phase === "rewards" && (
        <Mission3RewardModal
          onReturnToGPS={() => router.push("/gps")}
          onContinueToMissions={() => router.push("/mission")}
          onReplay={handleReplayMission}
        />
      )}

      {/* ABORT CONFIRMATION MODAL */}
      {showAbortModal && (
        <Mission2AbortModal
          onCancel={() => setShowAbortModal(false)}
          onConfirmAbort={() => router.push("/gps")}
        />
      )}
    </div>
  );
}
