"use client";

import React, { useEffect, useState } from "react";
import { MissionState, resetMission, saveMissionState } from "./missionTypes";

interface M2C1Props {
  missionState: MissionState;
  onUpdateState: (newState: MissionState) => void;
  onNavigateToMap: () => void;
  onSelectMission: (id: "M1C1" | "M2C1" | "M3C1" | "M4C1") => void;
  playerLat: number;
  playerLng: number;
  calculateDistanceMeters: (lat1: number, lon1: number, lat2: number, lon2: number) => number;
}

export default function M2C1({
  missionState,
  onUpdateState,
  onNavigateToMap,
  onSelectMission,
  playerLat,
  playerLng,
  calculateDistanceMeters,
}: M2C1Props) {
  const isCompleted = missionState.completedMissions.includes("M2C1");
  const isM1Completed = missionState.completedMissions.includes("M1C1");
  const [replayToast, setReplayToast] = useState(false);

  // Dynamic safe zone coordinate roughly ~120m north-east of player
  const [safeZone, setSafeZone] = useState<{ lat: number; lng: number }>(() => {
    if (missionState.m2Progress.safeZoneCoord) {
      return missionState.m2Progress.safeZoneCoord;
    }
    // Offset ~120m
    const offsetLat = playerLat + 0.0009;
    const offsetLng = playerLng + 0.0011;
    return { lat: offsetLat, lng: offsetLng };
  });

  const distanceToSafeZone = Math.round(
    calculateDistanceMeters(playerLat, playerLng, safeZone.lat, safeZone.lng)
  );

  const currentRadiation = isCompleted ? 0.10 : Math.max(0.10, Math.min(3.2, 0.10 + (distanceToSafeZone / 120) * 2.75));

  // Initialize safe zone in state
  useEffect(() => {
    if (!missionState.m2Progress.safeZoneCoord) {
      const updated: MissionState = {
        ...missionState,
        m2Progress: {
          ...missionState.m2Progress,
          safeZoneCoord: safeZone,
        },
      };
      onUpdateState(updated);
      saveMissionState(updated);
    }
  }, []);

  // Complete mission
  const handleCompleteMission = () => {
    if (isCompleted) return;

    const updatedState: MissionState = {
      ...missionState,
      completedMissions: Array.from(new Set([...missionState.completedMissions, "M2C1"])),
      activeMissionId: "M3C1",
      m2Progress: {
        ...missionState.m2Progress,
        currentRadiation: 0.10,
        safeZoneReached: true,
      },
      unlockedPerks: {
        ...missionState.unlockedPerks,
        environmentalScan: true,
      },
    };

    onUpdateState(updatedState);
    saveMissionState(updatedState);
  };

  // Replay mission
  const handleReplayMission = () => {
    const newSafeZone = { lat: playerLat + 0.0009, lng: playerLng + 0.0011 };
    setSafeZone(newSafeZone);
    const updated = resetMission("M2C1", missionState);
    updated.m2Progress.safeZoneCoord = newSafeZone;
    onUpdateState(updated);
    saveMissionState(updated);
    setReplayToast(true);
    setTimeout(() => setReplayToast(false), 2500);
  };

  // Auto-complete if player entered within 25m radius of safe zone
  useEffect(() => {
    if (!isCompleted && distanceToSafeZone <= 25 && isM1Completed) {
      handleCompleteMission();
    }
  }, [distanceToSafeZone, isCompleted, isM1Completed]);

  return (
    <div className="mission-detail-container">
      {/* REPLAY TOAST NOTIFICATION */}
      {replayToast && (
        <div className="mission-replay-toast">
          🔄 MISSION 02 RESET: Radiation sensor recalibrated and Safe Zone relocation active.
        </div>
      )}

      {/* MISSION HEADER */}
      <div className="mission-header-bar">
        <div className="mission-header-left">
          <span className="mission-tag-pill">CHAPTER 1 // THE FIRST SIGNAL</span>
          <h2 className="mission-title-text">MISSION 02: FIND SAFE GROUND</h2>
          <span className="mission-subtitle-text">RADIATION EXPOSURE & FALLOUT EVACUATION</span>
        </div>
        <div className="mission-status-badge-row">
          <div className="mission-status-badge">
            {isCompleted ? (
              <span className="mission-badge-completed">✓ SAFE GROUND REACHED</span>
            ) : !isM1Completed ? (
              <span className="mission-badge-locked">🔒 LOCKED (COMPLETE M1 FIRST)</span>
            ) : (
              <span className="mission-badge-active">● EVACUATION REQUIRED</span>
            )}
          </div>
          <button
            type="button"
            className="mission-replay-header-btn"
            onClick={handleReplayMission}
            title="Restart radiation zone evacuation"
          >
            🔄 REPLAY MISSION
          </button>
        </div>
      </div>

      {/* COMMANDER AUDIO TRANSMISSION BOX */}
      <div className="mission-commander-card">
        <div className="mission-commander-header">
          <div className="mission-commander-avatar">🎙️</div>
          <div>
            <div className="mission-commander-rank">CMDR. VANCE // SECTOR 4 COMMAND</div>
            <div className="mission-commander-channel">ENCRYPTED TACTICAL FEED • FREQ 142.85 MHz</div>
          </div>
        </div>
        <div className="mission-commander-dialogue">
          <p>&quot;Telemetry lock confirmed. Now look at your device dosimeter readings.&quot;</p>
          <p>&quot;The fallout cloud has settled around your current coordinate. Atmospheric ionization is elevated at <strong>{currentRadiation.toFixed(2)} µSv/h</strong>.&quot;</p>
          <p>&quot;We have designated a green perimeter safe zone approximately <strong>120 meters north-east</strong> with lower baseline radiation. Move toward safe ground to protect your vitals.&quot;</p>
        </div>
      </div>

      {/* OBJECTIVE PROGRESS CARD */}
      <div className="mission-objective-card">
        <div className="mission-objective-header">
          <span className="mission-objective-title">PRIMARY OBJECTIVE: RADIATION DOSIMETER & EVACUATION</span>
          <span className="mission-objective-metric" style={{ color: currentRadiation > 1.0 ? "#ff3b69" : "#14e648" }}>
            {currentRadiation.toFixed(2)} µSv/h
          </span>
        </div>

        {/* RADIATION LEVEL BAR */}
        <div className="mission-radiation-gauge">
          <div
            className={`mission-radiation-level ${currentRadiation > 1.0 ? "danger" : "safe"}`}
            style={{ width: `${Math.min(100, (currentRadiation / 3.0) * 100)}%` }}
          />
        </div>

        <div className="mission-telemetry-row">
          <div className="mission-telemetry-col">
            <span>HAZARD STATUS</span>
            <strong style={{ color: isCompleted ? "#14e648" : "#ff3b69" }}>
              {isCompleted ? "● NORMAL BACKGROUND" : "⚠ ELEVATED CONTAMINATION"}
            </strong>
          </div>
          <div className="mission-telemetry-col">
            <span>DISTANCE TO SAFE ZONE</span>
            <strong style={{ color: isCompleted ? "#14e648" : "#20eee4" }}>
              {isCompleted ? "0 M (INSIDE PERIMETER)" : `${distanceToSafeZone} METERS`}
            </strong>
          </div>
          <div className="mission-telemetry-col">
            <span>SAFE ZONE BEARING</span>
            <strong style={{ color: "#c2ff38" }}>
              {isCompleted ? "SECURED" : "NORTH-EAST (NE)"}
            </strong>
          </div>
        </div>

        {/* TEST SIMULATION CONTROLS FOR SAFE ZONE MOVE */}
        {!isCompleted && isM1Completed && (
          <div className="mission-sim-controls">
            <span className="mission-sim-label">📡 Real-Time GPS Proximity (Walk towards Safe Zone on Map or test below):</span>
            <div className="mission-sim-buttons">
              <button
                type="button"
                className="mission-sim-btn"
                onClick={() => {
                  // Simulate moving closer
                  setSafeZone({ lat: playerLat + 0.0001, lng: playerLng + 0.0001 });
                }}
              >
                🚶 MOVE CLOSER TO SAFE ZONE
              </button>
              <button
                type="button"
                className="mission-sim-btn primary"
                onClick={handleCompleteMission}
              >
                🛡️ REACH SAFE GROUND & SECURE
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MISSION REWARDS & UNLOCKS */}
      <div className="mission-reward-card">
        <div className="mission-reward-header">
          <span>🎖️ MISSION REWARD & ENVIRONMENTAL SCAN UNLOCK</span>
        </div>
        <div className="mission-reward-grid">
          <div className={`mission-reward-item ${isCompleted ? "unlocked" : "locked"}`}>
            <div className="mission-reward-icon">🛡️</div>
            <div className="mission-reward-info">
              <strong>SAFE ZONE CATALOGED</strong>
              <span>Coordinates recorded permanently in your tactical sector database</span>
            </div>
            <div className="mission-reward-status">
              {isCompleted ? "UNLOCKED" : "LOCKED"}
            </div>
          </div>

          <div className={`mission-reward-item ${isCompleted ? "unlocked" : "locked"}`}>
            <div className="mission-reward-icon">☢️</div>
            <div className="mission-reward-info">
              <strong>ENVIRONMENTAL GEIGER SCAN</strong>
              <span>Unlocks live radiation overlay and hazard radar on your GPS street map</span>
            </div>
            <div className="mission-reward-status">
              {isCompleted ? "UNLOCKED" : "LOCKED"}
            </div>
          </div>
        </div>
      </div>

      {/* ACTION NAVIGATION FOOTER */}
      <div className="mission-actions-bar">
        <button
          type="button"
          className="mission-action-btn secondary"
          onClick={onNavigateToMap}
        >
          🧭 NAVIGATE TO SAFE ZONE ON MAP
        </button>

        {isCompleted ? (
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="mission-action-btn replay"
              onClick={handleReplayMission}
            >
              🔄 REPLAY THIS MISSION
            </button>
            <button
              type="button"
              className="mission-action-btn primary"
              onClick={() => onSelectMission("M3C1")}
            >
              ❯ PROCEED TO MISSION 03: THE WATER PROBLEM
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="mission-action-btn disabled"
            disabled
          >
            EVACUATE HAZARD ZONE ({distanceToSafeZone}M REMAINING)
          </button>
        )}
      </div>
    </div>
  );
}
