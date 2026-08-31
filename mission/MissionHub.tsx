"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MissionId, MissionState, resetMission, resetAllMissions, saveMissionState } from "./missionTypes";
import M1C1 from "./M1C1";
import M2C1 from "./M2C1";
import M3C1 from "./M3C1";
import M4C1 from "./M4C1";

interface MissionHubProps {
  missionState: MissionState;
  onUpdateState: (newState: MissionState) => void;
  onNavigateToMap: () => void;
  onOpenCommsWithBot: () => void;
  onOpenCommanderBriefing?: () => void;
  playerLat: number;
  playerLng: number;
  gpsDistanceTraveled: number;
  calculateDistanceMeters: (lat1: number, lon1: number, lat2: number, lon2: number) => number;
  survivorName: string;
}

export default function MissionHub({
  missionState,
  onUpdateState,
  onNavigateToMap,
  onOpenCommsWithBot,
  onOpenCommanderBriefing,
  playerLat,
  playerLng,
  gpsDistanceTraveled,
  calculateDistanceMeters,
  survivorName,
}: MissionHubProps) {
  const router = useRouter();
  const [inlineMissionId, setInlineMissionId] = useState<MissionId | null>(null);
  const [resetToast, setResetToast] = useState<string | null>(null);

  const completedCount = missionState.completedMissions.length;

  const MISSIONS_LIST = [
    {
      id: "M1C1" as MissionId,
      code: "MISSION 01",
      route: "/mission/1",
      title: "CALIBRATION // FIND THE SIGNAL",
      subtitle: "Walk 100 meters to calibrate satellite telemetry and restore GPS positioning.",
      badge: "PHYSICAL RECALIBRATION",
      isUnlocked: true,
      isCompleted: missionState.completedMissions.includes("M1C1"),
      rewardLabel: "🎖️ SIGNAL STABILIZED",
      objectiveText: "Physical movement tracking required. Relocate 100 meters across street coordinates to synchronize satellite downlink.",
      prereq: "None (Initial Directive)",
      perkUnlock: "GPS Satellite Accuracy & Permanent Survivor Status",
    },
    {
      id: "M2C1" as MissionId,
      code: "MISSION 02",
      route: "/mission/2",
      title: "FIND SAFE GROUND // RADIATION HAZARD",
      subtitle: "Something has changed in the surrounding environment.",
      badge: "GEIGER DOSIMETER SENSOR",
      isUnlocked: missionState.completedMissions.includes("M1C1"),
      isCompleted: missionState.completedMissions.includes("M2C1"),
      rewardLabel: "🎖️ SAFE GROUND +150 PTS",
      objectiveText: "Use your field device's radiation readings and trend indicator to navigate away from the elevated contamination area and find a low-radiation baseline zone.",
      prereq: "Requires Mission 01: Signal Stabilized",
      perkUnlock: "Safe Zone Mapping Capability & National Citizen Record",
    },
    {
      id: "M3C1" as MissionId,
      code: "MISSION 03",
      route: "/mission/3",
      title: "SECURE CLEAN WATER // RESOURCE SURVEY",
      subtitle: "Recent radiation changes have compromised water sources. Investigate and transmit fresh environmental telemetry to the survivor network.",
      badge: "ENVIRONMENTAL SENSOR SCAN",
      isUnlocked: missionState.completedMissions.includes("M2C1"),
      isCompleted: missionState.completedMissions.includes("M3C1"),
      rewardLabel: "💧 FIELD SURVEYOR +200 PTS",
      objectiveText: "Advance toward designated water target WS-01, acquire environmental sensor readings, and transmit verified telemetry to Sector Overwatch.",
      prereq: "Requires Mission 02: Safe Ground Reached",
      perkUnlock: "Regional Resource Data & Water Map Catalog",
    },
    {
      id: "M4C1" as MissionId,
      code: "MISSION 04",
      route: "/mission/4",
      title: "THE LOST SIGNAL // EMERGENCY BEACON",
      subtitle: "An unlisted emergency beacon has been picked up nearby. Investigate the last known location and locate the stranded survivor.",
      badge: "EMERGENCY BEACON DETECTED",
      isUnlocked: missionState.completedMissions.includes("M3C1"),
      isCompleted: missionState.completedMissions.includes("M4C1"),
      rewardLabel: "🎖️ NOT ALONE +250 PTS",
      objectiveText: "Follow the pulsing 147.65 MHz emergency beacon, search the last known coordinates, locate survivor Kaelen Vane (SV-482913), and decide whether to add them as an ally.",
      prereq: "Requires Mission 03: Water Secured",
      perkUnlock: "Ally Network Contacts & Tactical Field Hints",
    },
  ];

  // Default focused mission: current active mission or latest unlocked
  const determineInitialIndex = () => {
    if (missionState.activeMissionId) {
      const idx = MISSIONS_LIST.findIndex((m) => m.id === missionState.activeMissionId);
      if (idx >= 0) return idx;
    }
    const lastUnlockedIdx = MISSIONS_LIST.reduce((maxIdx, m, idx) => (m.isUnlocked ? idx : maxIdx), 0);
    return lastUnlockedIdx;
  };

  const [currentIndex, setCurrentIndex] = useState<number>(determineInitialIndex);

  useEffect(() => {
    if (missionState.activeMissionId) {
      const idx = MISSIONS_LIST.findIndex((m) => m.id === missionState.activeMissionId);
      if (idx >= 0) setCurrentIndex(idx);
    }
  }, [missionState.activeMissionId]);

  const currentMission = MISSIONS_LIST[currentIndex] || MISSIONS_LIST[0];

  const handleLaunchMissionPage = (mission: typeof currentMission) => {
    if (!mission.isUnlocked) return;
    const updated: MissionState = {
      ...missionState,
      activeMissionId: mission.id,
    };
    onUpdateState(updated);
    saveMissionState(updated);
    router.push(mission.route);
  };

  const handleReplayMission = (mission: typeof currentMission) => {
    const updated = resetMission(mission.id, missionState);
    onUpdateState(updated);
    saveMissionState(updated);
    setResetToast(`🔄 ${mission.code} has been reset. Launching mission from scratch...`);
    setTimeout(() => {
      setResetToast(null);
      router.push(mission.route);
    }, 600);
  };

  const handleResetAllCampaign = () => {
    if (typeof window !== "undefined") {
      const confirmReset = window.confirm("Are you sure you want to reset all Chapter 1 survival directives? Progress will restart from Mission 01.");
      if (!confirmReset) return;
    }
    const resetState = resetAllMissions();
    onUpdateState(resetState);
    saveMissionState(resetState);
    setCurrentIndex(0);
    setResetToast("🔄 ALL CHAPTER 1 DIRECTIVES RESET TO INITIAL PROTOCOLS.");
    setTimeout(() => setResetToast(null), 3000);
  };

  // If user selected inline view (optional fallback)
  if (inlineMissionId === "M1C1") {
    return (
      <div>
        <button
          type="button"
          className="mission-back-btn"
          onClick={() => setInlineMissionId(null)}
        >
          ❮ BACK TO MISSION DIRECTIVES
        </button>
        <M1C1
          missionState={missionState}
          onUpdateState={onUpdateState}
          onNavigateToMap={onNavigateToMap}
          onSelectMission={(id) => setInlineMissionId(id)}
          playerLat={playerLat}
          playerLng={playerLng}
          gpsDistanceTraveled={gpsDistanceTraveled}
        />
      </div>
    );
  }

  if (inlineMissionId === "M2C1") {
    return (
      <div>
        <button
          type="button"
          className="mission-back-btn"
          onClick={() => setInlineMissionId(null)}
        >
          ❮ BACK TO MISSION DIRECTIVES
        </button>
        <M2C1
          missionState={missionState}
          onUpdateState={onUpdateState}
          onNavigateToMap={onNavigateToMap}
          onSelectMission={(id) => setInlineMissionId(id)}
          playerLat={playerLat}
          playerLng={playerLng}
          calculateDistanceMeters={calculateDistanceMeters}
        />
      </div>
    );
  }

  if (inlineMissionId === "M3C1") {
    return (
      <div>
        <button
          type="button"
          className="mission-back-btn"
          onClick={() => setInlineMissionId(null)}
        >
          ❮ BACK TO MISSION DIRECTIVES
        </button>
        <M3C1
          missionState={missionState}
          onUpdateState={onUpdateState}
          onNavigateToMap={onNavigateToMap}
          onSelectMission={(id) => setInlineMissionId(id)}
          playerLat={playerLat}
          playerLng={playerLng}
          calculateDistanceMeters={calculateDistanceMeters}
        />
      </div>
    );
  }

  if (inlineMissionId === "M4C1") {
    return (
      <div>
        <button
          type="button"
          className="mission-back-btn"
          onClick={() => setInlineMissionId(null)}
        >
          ❮ BACK TO MISSION DIRECTIVES
        </button>
        <M4C1
          missionState={missionState}
          onUpdateState={onUpdateState}
          onNavigateToMap={onNavigateToMap}
          onOpenCommsWithBot={onOpenCommsWithBot}
          survivorName={survivorName}
        />
      </div>
    );
  }

  return (
    <div className="single-mission-container">
      {/* RESET TOAST NOTIFICATION */}
      {resetToast && (
        <div className="mission-replay-toast">
          {resetToast}
        </div>
      )}

      {/* OPERATIONS HEADER */}
      <div className="single-mission-header">
        <div className="single-mission-header-text">
          <span className="mission-tag-pill">TACTICAL DIRECTIVES // CHAPTER 1</span>
          <h2 className="single-mission-main-title">THE FIRST SIGNAL</h2>
          <p className="single-mission-desc">
            Post-nuclear survival operations. Execute field directives one by one to restore critical communication, mitigate radiation, secure clean water, and connect with survivor frequencies.
          </p>
        </div>
        <div className="single-mission-header-right-box">
          <div className="single-mission-progress-box">
            <span className="single-mission-prog-label">CHAPTER PROGRESS</span>
            <strong className="single-mission-prog-val">{completedCount} / 4 COMPLETED</strong>
          </div>
          {onOpenCommanderBriefing && (
            <button
              type="button"
              className="commander-briefing-trigger-btn"
              onClick={onOpenCommanderBriefing}
              title="Replay Commander Vance orientation briefing on device capabilities"
              style={{ width: "100%", justifyContent: "center" }}
            >
              🎙️ DEVICE TUTORIAL
            </button>
          )}
          {completedCount > 0 && (
            <button
              type="button"
              className="mission-reset-all-btn"
              onClick={handleResetAllCampaign}
              title="Reset all Chapter 1 directives from the beginning"
            >
              🔄 RESET CHAPTER 1
            </button>
          )}
        </div>
      </div>

      {/* MISSION STEPPER SELECTOR (ONE TAB PER MISSION) */}
      <div className="mission-stepper-bar">
        {MISSIONS_LIST.map((m, idx) => {
          const isSelected = idx === currentIndex;
          const statusClass = m.isCompleted ? "completed" : m.isUnlocked ? "available" : "locked";
          return (
            <button
              key={m.id}
              type="button"
              className={`mission-stepper-tab ${isSelected ? "selected" : ""} ${statusClass}`}
              onClick={() => setCurrentIndex(idx)}
            >
              <div className="stepper-tab-num">0{idx + 1}</div>
              <div className="stepper-tab-info">
                <span className="stepper-tab-title">{m.code}</span>
                <span className={`stepper-tab-status ${statusClass}`}>
                  {m.isCompleted ? "✓ DONE" : m.isUnlocked ? "● READY" : "🔒 LOCKED"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* FOCUSED SINGLE MISSION SHOWCASE CARD */}
      <div className={`single-mission-card ${currentMission.isCompleted ? "completed" : currentMission.isUnlocked ? "available" : "locked"}`}>
        {/* CARD TOP META */}
        <div className="single-mission-card-top">
          <div className="single-mission-code-badge">
            <span className="single-mission-code">{currentMission.code}</span>
            <span className="single-mission-subbadge">{currentMission.badge}</span>
          </div>

          <div className="single-mission-status-chip">
            <span className={`mission-status-pill ${currentMission.isCompleted ? "completed" : currentMission.isUnlocked ? "available" : "locked"}`}>
              {currentMission.isCompleted
                ? "✓ DIRECTIVE COMPLETED"
                : currentMission.isUnlocked
                ? "● ACTIVE & READY FOR DEPLOYMENT"
                : "🔒 LOCKED - PREREQUISITES PENDING"}
            </span>
          </div>
        </div>

        {/* MISSION TITLE & STORY SYNOPSIS */}
        <div className="single-mission-body">
          <h3 className="single-mission-title">{currentMission.title}</h3>
          <p className="single-mission-subtitle">{currentMission.subtitle}</p>

          {/* OBJECTIVE BRIEFING BOX */}
          <div className="single-mission-briefing-box">
            <div className="briefing-box-header">
              <span className="briefing-icon">📋</span>
              <strong className="briefing-title">PRIMARY FIELD OBJECTIVE</strong>
            </div>
            <p className="briefing-text">{currentMission.objectiveText}</p>
            {!currentMission.isUnlocked && (
              <div className="briefing-prereq-warning">
                ⚠️ <strong>LOCKED:</strong> {currentMission.prereq}
              </div>
            )}
          </div>

          {/* FIELD REWARD & PERKS UNLOCK BOX */}
          <div className="single-mission-perk-box">
            <div className="perk-box-header">
              <span className="perk-icon">🎖️</span>
              <strong className="perk-title">COMPLETION REWARD & SENSOR UNLOCK</strong>
            </div>
            <div className="perk-box-content">
              <div className="perk-highlight">{currentMission.rewardLabel}</div>
              <div className="perk-desc">{currentMission.perkUnlock}</div>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS & NAVIGATION */}
        <div className="single-mission-footer">
          {/* PREV / NEXT DIRECTIVE CONTROLS */}
          <div className="single-mission-nav-arrows">
            <button
              type="button"
              className="mission-nav-arrow-btn"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            >
              ❮ PREVIOUS DIRECTIVE
            </button>

            <span className="mission-nav-counter">
              DIRECTIVE {currentIndex + 1} OF {MISSIONS_LIST.length}
            </span>

            <button
              type="button"
              className="mission-nav-arrow-btn"
              disabled={currentIndex === MISSIONS_LIST.length - 1}
              onClick={() => setCurrentIndex((prev) => Math.min(MISSIONS_LIST.length - 1, prev + 1))}
            >
              NEXT DIRECTIVE ❯
            </button>
          </div>

          {/* PRIMARY ACTION BUTTONS */}
          <div className="single-mission-action-buttons">
            {currentMission.isUnlocked ? (
              <>
                <button
                  type="button"
                  className="single-mission-launch-btn"
                  onClick={() => handleLaunchMissionPage(currentMission)}
                >
                  {currentMission.isCompleted
                    ? `🚀 OPEN MISSION PAGE (${currentMission.code}) ❯`
                    : `🚀 LAUNCH MISSION PAGE (${currentMission.code}) ❯`}
                </button>

                {currentMission.isCompleted && (
                  <button
                    type="button"
                    className="single-mission-replay-btn"
                    onClick={() => handleReplayMission(currentMission)}
                    title="Reset progress and play this mission again from the beginning"
                  >
                    🔄 REPLAY DIRECTIVE
                  </button>
                )}

                <button
                  type="button"
                  className="single-mission-inline-btn"
                  onClick={() => setInlineMissionId(currentMission.id)}
                >
                  ⚡ QUICK PREVIEW IN HUB
                </button>
              </>
            ) : (
              <button
                type="button"
                className="single-mission-launch-btn disabled"
                disabled
              >
                🔒 CLEAR PREVIOUS MISSION TO UNLOCK
              </button>
            )}
          </div>
        </div>
      </div>

      {/* UNLOCKED PERKS SUMMARY SECTION */}
      <div className="mission-perks-section">
        <h4 className="mission-perks-title">🛰️ ACTIVE FIELD PERKS & SENSOR CAPABILITIES</h4>
        <div className="mission-perks-grid">
          <div className={`mission-perk-badge ${missionState.unlockedPerks.signalStabilized ? "active" : ""}`}>
            🎖️ SIGNAL STABILIZED
          </div>
          <div className={`mission-perk-badge ${missionState.unlockedPerks.environmentalScan ? "active" : ""}`}>
            ☢️ ENVIRONMENTAL GEIGER SCAN
          </div>
          <div className={`mission-perk-badge ${missionState.unlockedPerks.safeZoneMapping ? "active" : ""}`}>
            🛡️ SAFE ZONE MAPPING
          </div>
          <div className={`mission-perk-badge ${missionState.unlockedPerks.waterMapCatalog ? "active" : ""}`}>
            💧 POTABLE WATER RADAR
          </div>
          <div className={`mission-perk-badge ${missionState.unlockedPerks.survivorNetworkLvl1 ? "active" : ""}`}>
            📡 SURVIVOR NETWORK LVL 1
          </div>
        </div>
      </div>
    </div>
  );
}
