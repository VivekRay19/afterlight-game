"use client";

import React, { useState } from "react";
import type { WaterTargetLocation } from "./Mission3Map";

interface Mission3BottomHUDProps {
  distanceMeters: number;
  isScanReady: boolean;
  phase: string;
  activeTarget: WaterTargetLocation | null;
  targets: WaterTargetLocation[];
  selectedTargetId: string;
  onSelectTarget: (id: string) => void;
  onScanClick: () => void;
  onViewSampleClick: () => void;
  onInstantComplete: () => void;
  onSimulateStep: (stepMeters: number) => void;
  onSimulateReachTarget: () => void;
}

export default function Mission3BottomHUD({
  distanceMeters,
  isScanReady,
  phase,
  activeTarget,
  targets,
  selectedTargetId,
  onSelectTarget,
  onScanClick,
  onViewSampleClick,
  onInstantComplete,
  onSimulateStep,
  onSimulateReachTarget,
}: Mission3BottomHUDProps) {
  const [showSimTray, setShowSimTray] = useState(false);

  const targetCode = activeTarget?.code || "WS-01";
  const targetName = activeTarget?.name || "AQUIFER SPRING";

  return (
    <footer className="mission3-bottom-panel">
      {/* 1. 3 WATER SOURCE SELECTOR CHIPS */}
      {phase === "active_search" && (
        <div className="m3-targets-selector-row">
          <span className="m3-targets-selector-label">DETECTED SOURCES:</span>
          <div className="m3-targets-chips">
            {targets.map((t) => {
              const isSelected = selectedTargetId === t.id;
              const inRange = t.distance <= 25;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTarget(t.id)}
                  className={`m3-target-chip ${isSelected ? "selected" : ""} ${inRange ? "in-range" : ""}`}
                >
                  <span className="m3-chip-code">{t.code}</span>
                  <span className="m3-chip-dist">{Math.round(t.distance)}m</span>
                  {inRange && <span className="m3-chip-badge">READY</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. OBJECTIVE ROW */}
      <div className="m3-bottom-objective-row">
        <span className="m3-bottom-obj-tag">FIELD OBJECTIVE</span>
        <strong className="m3-bottom-obj-text" suppressHydrationWarning>
          {phase === "active_search" && !isScanReady && (
            distanceMeters > 50
              ? `APPROACH ${targetCode} (${targetName}) // ${Math.round(distanceMeters)}M AWAY`
              : `CLOSING IN ON ${targetCode} // ADVANCE WITHIN 20M`
          )}
          {isScanReady && phase === "active_search" && `SCAN RANGE REACHED // COMMENCE ENVIRONMENTAL SCAN ON ${targetCode}`}
          {phase === "scanning" && `DIAGNOSTIC SENSOR ACTIVE // ANALYZING ${targetCode} SPECIMEN...`}
          {phase === "sample_collected" && `SPECIMEN ${targetCode} ACQUIRED // READY FOR HQ TRANSMISSION`}
          {phase === "transmitting" && "TRANSMITTING ENCRYPTED TELEMETRY TO OVERWATCH..."}
          {phase === "hq_analysis" && "HEADQUARTERS OVERWATCH EVALUATING SPECTROMETRY..."}
          {phase === "source_approved" && `${targetCode} VERIFIED POTABLE // REGIONAL DATABASE UPDATED`}
        </strong>
      </div>

      {/* 3. STATUS PILLS GRID */}
      <div className="m3-bottom-status-grid">
        <div className="m3-status-pill">
          <span className="m3-pill-label">CLOSEST TARGET</span>
          <div className="m3-pill-val-row">
            <span className="m3-pill-icon">📍</span>
            <strong className="m3-pill-val" suppressHydrationWarning style={{ color: isScanReady ? "#14e648" : "#20eee4" }}>
              {isScanReady ? `${targetCode} (IN RANGE)` : `${targetCode} • ${Math.round(distanceMeters)}m`}
            </strong>
          </div>
        </div>

        <div className="m3-status-pill">
          <span className="m3-pill-label">SCANNER STATUS</span>
          <div className="m3-pill-val-row">
            <span className="m3-pill-icon">{isScanReady ? "🟢" : "🟡"}</span>
            <strong className="m3-pill-val" style={{ color: isScanReady ? "#14e648" : "#ffaa00" }}>
              {isScanReady ? "FIELD SCAN READY" : "TRACKING..."}
            </strong>
          </div>
        </div>

        <div className="m3-status-pill">
          <span className="m3-pill-label">FIELD SENSOR</span>
          <div className="m3-pill-val-row">
            <span className="m3-pill-icon">🔬</span>
            <strong className="m3-pill-val" style={{ color: "#20eee4" }}>
              SPECTROMETER ON
            </strong>
          </div>
        </div>
      </div>

      {/* 4. PRIMARY ACTION BUTTON */}
      <div className="m3-action-container">
        {isScanReady && phase === "active_search" && (
          <button
            type="button"
            className="m3-primary-action-btn scan-pulse"
            onClick={onScanClick}
          >
            🔬 SCAN WATER SOURCE ({targetCode}) ❯
          </button>
        )}

        {phase === "sample_collected" && (
          <button
            type="button"
            className="m3-primary-action-btn transmit-ready"
            onClick={onViewSampleClick}
          >
            📡 VIEW SAMPLE DATA & TRANSMIT TO HQ ❯
          </button>
        )}
      </div>

      {/* 5. INDOOR / DESKTOP TESTING SIMULATOR TOGGLE */}
      <div className="m3-dev-drawer">
        <button
          type="button"
          className="m3-dev-toggle-btn"
          onClick={() => setShowSimTray((prev) => !prev)}
        >
          {showSimTray ? "▲ HIDE TEST CONTROLS" : "▼ INDOOR / DESKTOP TESTING CONTROLS"}
        </button>

        {showSimTray && (
          <div className="m3-sim-controls-grid">
            <button
              type="button"
              className="m3-sim-btn"
              onClick={() => onSimulateStep(20)}
            >
              🚶‍♂️ STEP CLOSER (20M)
            </button>

            <button
              type="button"
              className="m3-sim-btn reach-target"
              onClick={onSimulateReachTarget}
            >
              🎯 TELEPORT TO SCAN RANGE (12M)
            </button>

            <button
              type="button"
              className="m3-sim-btn instant-complete"
              onClick={onInstantComplete}
            >
              🏆 INSTANT COMPLETE MISSION (DEV)
            </button>
          </div>
        )}
      </div>
    </footer>
  );
}
