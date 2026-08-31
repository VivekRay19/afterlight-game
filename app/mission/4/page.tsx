"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  loadMissionState,
  saveMissionState,
  type MissionState,
  INITIAL_MISSION_STATE,
} from "@/mission/missionTypes";
import Mission4TopHUD from "@/mission/components/Mission4TopHUD";
import Mission4Map from "@/mission/components/Mission4Map";
import Mission4BottomHUD from "@/mission/components/Mission4BottomHUD";
import Mission4BriefingModal from "@/mission/components/Mission4BriefingModal";
import Mission4LastLocationModal from "@/mission/components/Mission4LastLocationModal";
import Mission4SurvivorModal from "@/mission/components/Mission4SurvivorModal";
import Mission4FriendDecisionModal from "@/mission/components/Mission4FriendDecisionModal";
import Mission4RewardModal from "@/mission/components/Mission4RewardModal";
import Mission4Chapter1CompleteModal from "@/mission/components/Mission4Chapter1CompleteModal";

type Mission4Phase =
  | "cinematic_intro"
  | "commander_broadcast"
  | "active_search"
  | "last_location_reached"
  | "searching_area"
  | "survivor_detected"
  | "npc_conversation"
  | "friend_decision"
  | "mission_complete"
  | "chapter1_complete";

// Deterministic static constants for initial SSR & hydration parity
const DEFAULT_FALLBACK_LAT = 18.52043;
const DEFAULT_FALLBACK_LNG = 73.856744;
const DEFAULT_BEACON_LAT = 18.52153;
const DEFAULT_BEACON_LNG = 73.857644;

export const NPC_SURVIVOR_ID = "SV-482913";
export const NPC_SURVIVOR_NAME = "Kaelen Vane";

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

export default function Mission4Page() {
  const router = useRouter();
  const supabase = createClient();

  // Core Phase State Machine
  const [phase, setPhase] = useState<Mission4Phase>("cinematic_intro");

  // Geolocation Coordinates
  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number }>({
    lat: DEFAULT_FALLBACK_LAT,
    lng: DEFAULT_FALLBACK_LNG,
  });
  const [beaconPos, setBeaconPos] = useState<{ lat: number; lng: number }>({
    lat: DEFAULT_BEACON_LAT,
    lng: DEFAULT_BEACON_LNG,
  });
  const [geoAccuracy, setGeoAccuracy] = useState<number | null>(null);
  const watchIdRef = useRef<number | null>(null);

  // Survivor & Game State
  const [survivorName, setSurvivorName] = useState<string>("SURVIVOR");
  const [survivorDbId, setSurvivorDbId] = useState<string | null>(null);
  const [survivorCode, setSurvivorCode] = useState<string>("SV-000000");
  const [missionState, setMissionState] = useState<MissionState>(INITIAL_MISSION_STATE);

  // Signal & Telemetry Simulation
  const [signalStrength, setSignalStrength] = useState<number>(35);
  const [signalStatus, setSignalStatus] = useState<"WEAK" | "MODERATE" | "STRONG" | "LOST" | "REACQUIRING">("WEAK");
  const [commsStatus, setCommsStatus] = useState<"STABLE" | "WEAK" | "UNSTABLE" | "OFFLINE">("STABLE");
  const [isBeaconLost, setIsBeaconLost] = useState<boolean>(false);
  const [survivorRevealed, setSurvivorRevealed] = useState<boolean>(false);
  const [friendAdded, setFriendAdded] = useState<boolean>(false);

  // Calculate live distance between player and emergency beacon
  const distanceMeters = getHaversineDistanceMeters(
    currentPos.lat,
    currentPos.lng,
    beaconPos.lat,
    beaconPos.lng
  );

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
            setSurvivorName(sData.name || "SURVIVOR");
            setSurvivorCode(sData.survivor_id || "SV-000000");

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
              console.warn("Notice: game_progress query in Mission 04:", gpErr);
            }
          }
        }
      } catch (err) {
        console.warn("Notice: Supabase fetch error in Mission 04:", err);
      }
    };

    fetchSurvivorAndProgress();
  }, [supabase]);

  /* =========================================================
     2. IMMEDIATE GPS ACQUISITION & BEACON ANCHORING
  ========================================================= */
  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Read cached last known position from device
    try {
      const cached = localStorage.getItem("afterlight_last_known_pos");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (typeof parsed?.lat === "number" && typeof parsed?.lng === "number") {
          setCurrentPos({ lat: parsed.lat, lng: parsed.lng });
          // Anchor emergency beacon ~140m north-east from player
          setBeaconPos({
            lat: parsed.lat + 0.0011,
            lng: parsed.lng + 0.0009,
          });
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

        // Anchor emergency beacon ~140m from player's real GPS coordinates
        setBeaconPos({
          lat: latitude + 0.0011,
          lng: longitude + 0.0009,
        });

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
    if (phase !== "active_search" && phase !== "searching_area") return;

    if (typeof window === "undefined" || !navigator.geolocation) return;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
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
  }, [phase]);

  /* =========================================================
     5. DYNAMIC SIGNAL STRENGTH & PHASE ADVANCEMENT
  ========================================================= */
  useEffect(() => {
    // 1. Far away: > 150m
    if (distanceMeters > 150) {
      setSignalStrength(Math.max(15, Math.min(30, 100 - (distanceMeters / 250) * 100)));
      setSignalStatus("WEAK");
      setIsBeaconLost(false);
      setCommsStatus("STABLE");
    }
    // 2. Closing in: 75m - 150m
    else if (distanceMeters > 75) {
      setSignalStrength(Math.max(35, Math.min(65, 100 - (distanceMeters / 200) * 100)));
      setSignalStatus("MODERATE");
      setIsBeaconLost(false);
      setCommsStatus("STABLE");
    }
    // 3. Close: 25m - 75m
    else if (distanceMeters > 25) {
      setSignalStrength(Math.max(70, Math.min(95, 100 - (distanceMeters / 150) * 100)));
      setSignalStatus("STRONG");
      setIsBeaconLost(false);
      setCommsStatus("STABLE");
    }
    // 4. Last known location: 12m - 25m
    else if (distanceMeters > 12) {
      if (phase === "active_search") {
        setIsBeaconLost(true);
        setSignalStatus("LOST");
        setSignalStrength(0);
        setCommsStatus("UNSTABLE");
        setPhase("last_location_reached");
      }
    }
    // 5. In proximity of survivor: <= 12m
    else if (distanceMeters <= 12) {
      if (phase === "active_search" || phase === "last_location_reached" || phase === "searching_area") {
        setSurvivorRevealed(true);
        setIsBeaconLost(false);
        setSignalStrength(100);
        setSignalStatus("STRONG");
        setCommsStatus("STABLE");
        setPhase("survivor_detected");
      }
    }
  }, [distanceMeters, phase]);

  /* =========================================================
     6. SAVE PROGRESSION & COMPLETE MISSION
  ========================================================= */
  const completeMission = useCallback(
    async (isAllyAdded: boolean) => {
      const updatedMissions = Array.from(
        new Set([...missionState.completedMissions, "M4C1" as const])
      );
      const updatedAchievements = Array.from(
        new Set([...missionState.achievements, "NOT ALONE"])
      );
      const updatedPoints = (missionState.survivalPoints || 0) + 250;

      const updatedState: MissionState = {
        ...missionState,
        activeMissionId: null,
        completedMissions: updatedMissions,
        survivalPoints: updatedPoints,
        achievements: updatedAchievements,
        m4Progress: {
          contactedSurvivorId: NPC_SURVIVOR_ID,
          handshakeCompleted: true,
        },
        unlockedPerks: {
          ...missionState.unlockedPerks,
          survivorNetworkLvl1: true,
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
            active_mission: null,
            survival_points: updatedPoints,
            achievements: updatedAchievements,
            unlocked_perks: {
              ...updatedState.unlockedPerks,
              npcAllyKaelen: isAllyAdded,
              npcHintsUnlocked: isAllyAdded,
            },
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
          console.warn("Notice: game_progress save in Mission 04:", dbErr);
        }
      }
    },
    [missionState, survivorDbId, supabase]
  );

  /* =========================================================
     7. HANDLE FRIEND ADD / SKIP DECISION
  ========================================================= */
  const handleAddFriend = async () => {
    setFriendAdded(true);

    const npcFriendship = {
      id: crypto.randomUUID(),
      requester_id: survivorDbId || "local-player",
      requester_code: survivorCode,
      requester_name: survivorName,
      receiver_id: "npc-sv-482913",
      receiver_code: NPC_SURVIVOR_ID,
      receiver_name: NPC_SURVIVOR_NAME,
      status: "accepted" as const,
      created_at: new Date().toISOString(),
    };

    // 1. Save to local storage friendships cache
    try {
      const raw = localStorage.getItem("afterlight_friendships");
      const list = raw ? JSON.parse(raw) : [];
      const updated = [npcFriendship, ...list.filter((f: any) => f.receiver_code !== NPC_SURVIVOR_ID)];
      localStorage.setItem("afterlight_friendships", JSON.stringify(updated));
    } catch {
      // ignore
    }

    // 2. Insert into Supabase friendships table
    try {
      await supabase.from("friendships").insert(npcFriendship);
    } catch (err) {
      console.warn("Notice: Supabase friendships insert fallback:", err);
    }

    await completeMission(true);
  };

  const handleSkipFriend = async () => {
    setFriendAdded(false);
    await completeMission(false);
    setPhase("mission_complete");
  };

  /* =========================================================
     8. INDOOR / DESKTOP TESTING MOVEMENT SIMULATOR
  ========================================================= */
  const handleSimulateStep = (stepMeters: number) => {
    const latDiff = beaconPos.lat - currentPos.lat;
    const lngDiff = beaconPos.lng - currentPos.lng;
    const currentDist = getHaversineDistanceMeters(
      currentPos.lat,
      currentPos.lng,
      beaconPos.lat,
      beaconPos.lng
    );

    if (currentDist <= 10) return;

    const fraction = Math.min(0.8, stepMeters / currentDist);
    const nextLat = currentPos.lat + latDiff * fraction;
    const nextLng = currentPos.lng + lngDiff * fraction;

    setCurrentPos({ lat: nextLat, lng: nextLng });
  };

  const handleSimulateReachLastLocation = () => {
    // Teleport to 22m from beacon to trigger signal dropout
    const nextLat = beaconPos.lat - 0.00018;
    const nextLng = beaconPos.lng + 0.00018;
    setCurrentPos({ lat: nextLat, lng: nextLng });
  };

  const handleSimulateReachSurvivor = () => {
    // Teleport to 8m from beacon to detect survivor
    const nextLat = beaconPos.lat - 0.00006;
    const nextLng = beaconPos.lng + 0.00006;
    setCurrentPos({ lat: nextLat, lng: nextLng });
  };

  const handleInstantComplete = async () => {
    setSurvivorRevealed(true);
    setPhase("friend_decision");
  };

  return (
    <main className="mission4-container">
      {/* 1. TOP HUD */}
      <Mission4TopHUD
        distanceMeters={distanceMeters}
        signalStrengthPct={signalStrength}
        signalStatusText={signalStatus}
        commsStatus={commsStatus}
        phase={phase}
        onAbort={() => router.push("/gps")}
      />

      {/* 2. DEDICATED FULL-SCREEN MISSION 4 MAP VIEWPORT */}
      <Mission4Map
        currentLat={currentPos.lat}
        currentLng={currentPos.lng}
        beaconLat={beaconPos.lat}
        beaconLng={beaconPos.lng}
        distanceMeters={distanceMeters}
        signalStrengthPct={signalStrength}
        phase={phase}
        isBeaconLost={isBeaconLost}
        survivorRevealed={survivorRevealed}
        accuracy={geoAccuracy}
      />

      {/* 3. BOTTOM ACTION PANEL & SIMULATOR */}
      <Mission4BottomHUD
        phase={phase}
        distanceMeters={distanceMeters}
        signalStrengthPct={signalStrength}
        signalStatusText={signalStatus}
        survivorRevealed={survivorRevealed}
        onInitiateContact={() => setPhase("npc_conversation")}
        onSimulateStep={handleSimulateStep}
        onSimulateReachLastLocation={handleSimulateReachLastLocation}
        onSimulateReachSurvivor={handleSimulateReachSurvivor}
        onInstantComplete={handleInstantComplete}
      />

      {/* 4. MODALS & CINEMATIC PHASES */}

      {/* Phase 2: Commander Briefing Transmission */}
      {phase === "commander_broadcast" && (
        <Mission4BriefingModal
          survivorName={survivorName}
          onBeginSearch={() => setPhase("active_search")}
        />
      )}

      {/* Phase 4: Mid-Mission Beacon Cutout Alert */}
      {phase === "last_location_reached" && (
        <Mission4LastLocationModal
          onAcknowledge={() => setPhase("searching_area")}
        />
      )}

      {/* Phase 6: Stranded Survivor Kaelen Vane Dialogue */}
      {phase === "npc_conversation" && (
        <Mission4SurvivorModal
          onProceedToDecision={() => setPhase("friend_decision")}
        />
      )}

      {/* Phase 7: Interactive Friend Choice Decision */}
      {phase === "friend_decision" && (
        <Mission4FriendDecisionModal
          onAddFriend={handleAddFriend}
          onSkipFriend={handleSkipFriend}
        />
      )}

      {/* Phase 9: Mission 04 Reward Debrief */}
      {phase === "mission_complete" && (
        <Mission4RewardModal
          friendAdded={friendAdded}
          onProceedToChapterComplete={() => setPhase("chapter1_complete")}
        />
      )}

      {/* Phase 10: Chapter 01 Grand Finale & Chapter 02 Teaser */}
      {phase === "chapter1_complete" && (
        <Mission4Chapter1CompleteModal
          friendAdded={friendAdded}
          onReturnToGps={() => router.push("/gps")}
          onReplayMission={() => {
            setPhase("active_search");
            setSurvivorRevealed(false);
            setIsBeaconLost(false);
          }}
        />
      )}
    </main>
  );
}
