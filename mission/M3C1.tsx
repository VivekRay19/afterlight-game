"use client";

import React, { useEffect, useState } from "react";
import { MissionState, resetMission, saveMissionState, WaterSourceWaypoint } from "./missionTypes";

interface M3C1Props {
  missionState: MissionState;
  onUpdateState: (newState: MissionState) => void;
  onNavigateToMap: () => void;
  onSelectMission: (id: "M1C1" | "M2C1" | "M3C1" | "M4C1") => void;
  playerLat: number;
  playerLng: number;
  calculateDistanceMeters: (lat1: number, lon1: number, lat2: number, lon2: number) => number;
}

export default function M3C1({
  missionState,
  onUpdateState,
  onNavigateToMap,
  onSelectMission,
  playerLat,
  playerLng,
  calculateDistanceMeters,
}: M3C1Props) {
  const isCompleted = missionState.completedMissions.includes("M3C1");
  const isM2Completed = missionState.completedMissions.includes("M2C1");
  const [replayToast, setReplayToast] = useState(false);

  // Generate 3 water source waypoints around player
  const generateSources = (lat: number, lng: number): WaterSourceWaypoint[] => [
    {
      id: "source-a",
      name: "WATER SOURCE ALPHA // RESERVOIR RUNOFF",
      status: "unknown",
      lat: lat + 0.0007,
      lng: lng - 0.0006,
      description: "Open surface basin runoff. High probability of fallout sediment absorption.",
      radiationLevel: 1.45,
    },
    {
      id: "source-b",
      name: "WATER SOURCE BRAVO // MUNICIPAL HYDRANT",
      status: "contaminated",
      lat: lat - 0.0004,
      lng: lng + 0.0005,
      description: "CRITICAL HAZARD: Damaged municipal main containing heavy dissolved radionuclides.",
      radiationLevel: 4.90,
    },
    {
      id: "source-c",
      name: "WATER SOURCE CHARLIE // SEALED DEEP WELL",
      status: "clean",
      lat: lat + 0.0011,
      lng: lng + 0.0009,
      description: "Encapsulated deep-ground aquifer. Sealed filtration system intact with low background radiation.",
      radiationLevel: 0.08,
    },
  ];

  const [sources, setSources] = useState<WaterSourceWaypoint[]>(() => {
    if (missionState.m3Progress.waterSources && missionState.m3Progress.waterSources.length > 0) {
      return missionState.m3Progress.waterSources;
    }
    return generateSources(playerLat, playerLng);
  });

  const [selectedSourceId, setSelectedSourceId] = useState<string>("source-c");

  // Save generated sources to state
  useEffect(() => {
    if (!missionState.m3Progress.waterSources || missionState.m3Progress.waterSources.length === 0) {
      const updated: MissionState = {
        ...missionState,
        m3Progress: {
          ...missionState.m3Progress,
          waterSources: sources,
          selectedSourceId: "source-c",
        },
      };
      onUpdateState(updated);
      saveMissionState(updated);
    }
  }, []);

  const selectedSource = sources.find((s) => s.id === selectedSourceId) || sources[2];
  const distanceToSelected = Math.round(
    calculateDistanceMeters(playerLat, playerLng, selectedSource.lat, selectedSource.lng)
  );

  const handleCompleteMission = () => {
    if (isCompleted) return;

    const updatedState: MissionState = {
      ...missionState,
      completedMissions: Array.from(new Set([...missionState.completedMissions, "M3C1"])),
      activeMissionId: "M4C1",
      m3Progress: {
        ...missionState.m3Progress,
        selectedSourceId: "source-c",
        waterSources: sources,
        isSecured: true,
      },
      unlockedPerks: {
        ...missionState.unlockedPerks,
        waterMapCatalog: true,
      },
    };

    onUpdateState(updatedState);
    saveMissionState(updatedState);
  };

  const handleReplayMission = () => {
    const freshSources = generateSources(playerLat, playerLng);
    setSources(freshSources);
    setSelectedSourceId("source-c");
    const updated = resetMission("M3C1", missionState);
    updated.m3Progress.waterSources = freshSources;
    onUpdateState(updated);
    saveMissionState(updated);
    setReplayToast(true);
    setTimeout(() => setReplayToast(false), 2500);
  };

  return (
    <div className="mission-detail-container">
      {/* REPLAY TOAST NOTIFICATION */}
      {replayToast && (
        <div className="mission-replay-toast">
          🔄 MISSION 03 RESET: Water points re-initialized and aquifer scanner ready.
        </div>
      )}

      {/* MISSION HEADER */}
      <div className="mission-header-bar">
        <div className="mission-header-left">
          <span className="mission-tag-pill">CHAPTER 1 // THE FIRST SIGNAL</span>
          <h2 className="mission-title-text">MISSION 03: THE WATER PROBLEM</h2>
          <span className="mission-subtitle-text">POTABLE AQUIFER IDENTIFICATION & RECONNAISSANCE</span>
        </div>
        <div className="mission-status-badge-row">
          <div className="mission-status-badge">
            {isCompleted ? (
              <span className="mission-badge-completed">✓ POTABLE WATER SECURED</span>
            ) : !isM2Completed ? (
              <span className="mission-badge-locked">🔒 LOCKED (COMPLETE M2 FIRST)</span>
            ) : (
              <span className="mission-badge-active">● SCANNING WAYPOINTS</span>
            )}
          </div>
          <button
            type="button"
            className="mission-replay-header-btn"
            onClick={handleReplayMission}
            title="Restart water reconnaissance"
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
          <p>&quot;You are now outside the critical fallout hotspot. Your next existential priority is drinkable water.&quot;</p>
          <p>&quot;Do not drink open surface rainwater or reservoir runoff. Particulate fallout makes standard water toxic.&quot;</p>
          <p>&quot;Your device has detected <strong>3 water signatures</strong> in this sector. One is an encapsulated deep-ground well (Source Charlie). Locate it and catalog its telemetry into your survival radar.&quot;</p>
        </div>
      </div>

      {/* OBJECTIVE PROGRESS CARD & WATER SOURCES LIST */}
      <div className="mission-objective-card">
        <div className="mission-objective-header">
          <span className="mission-objective-title">PRIMARY OBJECTIVE: CATALOG POTABLE WATER WAYPOINT</span>
          <span className="mission-objective-metric" style={{ color: isCompleted ? "#14e648" : "#20eee4" }}>
            {isCompleted ? "SOURCE CHARLIE CATALOGED" : "SELECT & TEST SOURCE"}
          </span>
        </div>

        {/* 3 WATER SOURCE WAYPOINT CARDS */}
        <div className="mission-water-grid">
          {sources.map((source) => {
            const isSelected = source.id === selectedSourceId;
            const dist = Math.round(calculateDistanceMeters(playerLat, playerLng, source.lat, source.lng));
            return (
              <div
                key={source.id}
                className={`mission-water-card ${isSelected ? "selected" : ""}`}
                onClick={() => setSelectedSourceId(source.id)}
              >
                <div className="mission-water-header">
                  <strong>{source.name}</strong>
                  <span className={`mission-water-status-pill ${source.status}`}>
                    {source.status === "clean" ? "💧 CLEAN / SECURE" : source.status === "contaminated" ? "☢ CONTAMINATED" : "❓ UNVERIFIED"}
                  </span>
                </div>
                <p className="mission-water-desc">{source.description}</p>
                <div className="mission-water-footer">
                  <span>RADIATION: <strong>{source.radiationLevel.toFixed(2)} µSv/h</strong></span>
                  <span>DISTANCE: <strong>{dist} M</strong></span>
                </div>
              </div>
            );
          })}
        </div>

        {/* SELECTED WATER POINT TELEMETRY */}
        <div className="mission-telemetry-row" style={{ marginTop: "16px" }}>
          <div className="mission-telemetry-col">
            <span>TARGET POINT</span>
            <strong style={{ color: selectedSource.status === "clean" ? "#14e648" : "#ff3b69" }}>
              {selectedSource.name.split("//")[1] || selectedSource.name}
            </strong>
          </div>
          <div className="mission-telemetry-col">
            <span>DISTANCE</span>
            <strong style={{ color: "#20eee4" }}>{distanceToSelected} METERS</strong>
          </div>
          <div className="mission-telemetry-col">
            <span>DRINKABILITY</span>
            <strong style={{ color: selectedSource.status === "clean" ? "#14e648" : "#ff1595" }}>
              {selectedSource.status === "clean" ? "POTABLE AQUIFER" : "UNSAFE FOR CONSUMPTION"}
            </strong>
          </div>
        </div>

        {/* VERIFICATION CONTROLS */}
        {!isCompleted && isM2Completed && (
          <div className="mission-sim-controls">
            <span className="mission-sim-label">💧 Navigate to Clean Source C (Sealed Well) on Map or test below:</span>
            <div className="mission-sim-buttons">
              <button
                type="button"
                className="mission-sim-btn primary"
                onClick={handleCompleteMission}
              >
                💧 SECURE & CATALOG CLEAN WATER SOURCE
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MISSION REWARDS & UNLOCKS */}
      <div className="mission-reward-card">
        <div className="mission-reward-header">
          <span>🎖️ MISSION REWARD & WATER CATALOG UNLOCK</span>
        </div>
        <div className="mission-reward-grid">
          <div className={`mission-reward-item ${isCompleted ? "unlocked" : "locked"}`}>
            <div className="mission-reward-icon">💧</div>
            <div className="mission-reward-info">
              <strong>SURVIVAL WATER CATALOG</strong>
              <span>Verified potable water points added permanently to your GPS map layer</span>
            </div>
            <div className="mission-reward-status">
              {isCompleted ? "UNLOCKED" : "LOCKED"}
            </div>
          </div>

          <div className={`mission-reward-item ${isCompleted ? "unlocked" : "locked"}`}>
            <div className="mission-reward-icon">🗺️</div>
            <div className="mission-reward-info">
              <strong>HAZARD & RESOURCE MAP FILTER</strong>
              <span>Enables toggling Safe Zones, Water Wells, and Radiation Hazards on radar</span>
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
          🧭 VIEW WATER SOURCES ON RADAR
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
              onClick={() => onSelectMission("M4C1")}
            >
              ❯ PROCEED TO MISSION 04: STAY CONNECTED
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="mission-action-btn disabled"
            disabled
          >
            LOCATE SAFE WATER ({distanceToSelected}M TO SOURCE C)
          </button>
        )}
      </div>
    </div>
  );
}
