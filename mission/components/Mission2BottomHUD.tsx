"use client";

import React, { useState } from "react";
import { RadiationState, RadiationTrend } from "./RadiationMeter";

interface Mission2BottomHUDProps {
  radiationLevel: RadiationState;
  radiationTrend: RadiationTrend;
  radiationValue: number;
  communicationStatus: "STABLE" | "WEAK" | "UNSTABLE";
  onSimulateDirection?: (direction: "north" | "south" | "east" | "west" | "safe_instant") => void;
  onInstantComplete?: () => void;
}

export default function Mission2BottomHUD({
  radiationLevel,
  radiationTrend,
  radiationValue,
  communicationStatus,
  onSimulateDirection,
  onInstantComplete,
}: Mission2BottomHUDProps) {
  const [showSimControls, setShowSimControls] = useState(false);

  let radColor = "#ff9b26";
  if (radiationLevel === "LOW") radColor = "#14e648";
  else if (radiationLevel === "MODERATE") radColor = "#c2ff38";
  else if (radiationLevel === "HIGH") radColor = "#ff3b69";

  let trendIcon = "→";
  let trendColor = "#c2ff38";
  if (radiationTrend === "INCREASING") {
    trendIcon = "↑";
    trendColor = "#ff3b69";
  } else if (radiationTrend === "DECREASING") {
    trendIcon = "↓";
    trendColor = "#14e648";
  }

  let commColor = "#14e648";
  if (communicationStatus === "WEAK") commColor = "#ffaa00";
  if (communicationStatus === "UNSTABLE") commColor = "#ff3b69";

  return (
    <footer className="mission2-bottom-panel">
      {/* 1. PRIMARY OBJECTIVE CARD */}
      <div className="m2-bottom-objective-row">
        <div className="m2-bottom-obj-text">
          <div className="m2-bottom-obj-tag">MISSION OBJECTIVE</div>
          <strong className="m2-bottom-obj-title">FIND LOWER RADIATION</strong>
          <p className="m2-bottom-obj-desc">
            Move away from elevated radiation. Use your device&apos;s live readings to determine which direction is safer.
          </p>
        </div>

        {(onSimulateDirection || onInstantComplete) && (
          <button
            type="button"
            className={`m2-toggle-sim-btn ${showSimControls ? "active" : ""}`}
            onClick={() => setShowSimControls((prev) => !prev)}
            title="Toggle indoor simulation testing controls"
          >
            {showSimControls ? "HIDE CONTROLS ▲" : "TEST CONTROLS ▼"}
          </button>
        )}
      </div>

      {/* 2. DYNAMIC STATUS PILLS ROW */}
      <div className="m2-bottom-status-grid">
        {/* Radiation Status Pill */}
        <div className="m2-status-pill">
          <span className="m2-pill-label">RADIATION</span>
          <div className="m2-pill-val-row" style={{ color: radColor }}>
            <span className="m2-pill-dot" style={{ background: radColor }} />
            <strong>{radiationLevel}</strong>
            <small>({radiationValue.toFixed(2)} µSv/h)</small>
          </div>
        </div>

        {/* Trend Status Pill */}
        <div className="m2-status-pill">
          <span className="m2-pill-label">TREND</span>
          <div className="m2-pill-val-row" style={{ color: trendColor }}>
            <span className="m2-trend-arrow">{trendIcon}</span>
            <strong>{radiationTrend}</strong>
          </div>
        </div>

        {/* Comms Status Pill */}
        <div className="m2-status-pill">
          <span className="m2-pill-label">COMMUNICATION</span>
          <div className="m2-pill-val-row" style={{ color: commColor }}>
            <span className="m2-pill-dot" style={{ background: commColor }} />
            <strong>{communicationStatus}</strong>
          </div>
        </div>
      </div>

      {/* 3. OPTIONAL INDOOR SIMULATION CONTROLS TRAY */}
      {showSimControls && (
        <div className="m2-bottom-sim-tray">
          <div className="m2-sim-tray-header">
            <span>DEVELOPER & INDOOR SIMULATION TESTING CONTROLS:</span>
          </div>
          <div className="m2-sim-btn-group">
            {onSimulateDirection && (
              <>
                <button
                  type="button"
                  className="m2-sim-btn safe-btn"
                  onClick={() => onSimulateDirection("south")}
                >
                  🧭 MOVE SOUTH (SAFE +20M)
                </button>
                <button
                  type="button"
                  className="m2-sim-btn hazard-btn"
                  onClick={() => onSimulateDirection("north")}
                >
                  🧭 MOVE NORTH (HAZARD +20M)
                </button>
                <button
                  type="button"
                  className="m2-sim-btn"
                  onClick={() => onSimulateDirection("east")}
                >
                  🧭 EAST (+20M)
                </button>
                <button
                  type="button"
                  className="m2-sim-btn"
                  onClick={() => onSimulateDirection("west")}
                >
                  🧭 WEST (+20M)
                </button>
                <button
                  type="button"
                  className="m2-sim-btn instant-btn"
                  onClick={() => onSimulateDirection("safe_instant")}
                >
                  ⚡ REACH LOW RADIATION
                </button>
              </>
            )}

            {onInstantComplete && (
              <button
                type="button"
                className="m2-sim-btn"
                onClick={onInstantComplete}
                style={{
                  background: "rgba(20, 230, 72, 0.25)",
                  borderColor: "#14e648",
                  color: "#14e648",
                  fontWeight: 900,
                  boxShadow: "0 0 10px rgba(20, 230, 72, 0.4)",
                }}
              >
                🏆 INSTANT COMPLETE MISSION (DEV)
              </button>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
