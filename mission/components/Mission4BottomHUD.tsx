"use client";

import React, { useState } from "react";

interface Mission4BottomHUDProps {
  phase: string;
  distanceMeters: number;
  signalStrengthPct: number;
  signalStatusText: "WEAK" | "MODERATE" | "STRONG" | "LOST" | "REACQUIRING";
  survivorRevealed: boolean;
  onInitiateContact: () => void;
  onSimulateStep: (meters: number) => void;
  onSimulateReachLastLocation: () => void;
  onSimulateReachSurvivor: () => void;
  onInstantComplete: () => void;
}

export default function Mission4BottomHUD({
  phase,
  distanceMeters,
  signalStrengthPct,
  signalStatusText,
  survivorRevealed,
  onInitiateContact,
  onSimulateStep,
  onSimulateReachLastLocation,
  onSimulateReachSurvivor,
  onInstantComplete,
}: Mission4BottomHUDProps) {
  const [showSimPanel, setShowSimPanel] = useState(false);

  const isSignalLost = signalStatusText === "LOST" || signalStatusText === "REACQUIRING";

  return (
    <div className="mission4-bottom-panel">
      {/* 1. OBJECTIVE ROW */}
      <div className="m4-bottom-objective-row">
        <span className="m4-bottom-obj-tag">FIELD OBJECTIVE</span>
        <strong className="m4-bottom-obj-text" suppressHydrationWarning>
          {phase === "active_search" && distanceMeters > 50 && (
            `FOLLOW EMERGENCY BEACON (147.65 MHz) // ${Math.round(distanceMeters)}M AWAY`
          )}
          {phase === "active_search" && distanceMeters <= 50 && distanceMeters > 25 && (
            `CLOSING IN ON BEACON // SIGNAL STRENGTH INCREASING (${Math.round(distanceMeters)}M)`
          )}
          {(phase === "last_location_reached" || phase === "searching_area") && (
            "SIGNAL LOST // SEARCH NEARBY VICINITY FOR STRANDED SURVIVOR"
          )}
          {phase === "survivor_detected" && (
            "SURVIVOR DETECTED // ESTABLISH DIRECT PHYSICAL CONTACT"
          )}
          {phase === "npc_conversation" && (
            "COMMUNICATING WITH STRANDED SURVIVOR KAELEN VANE (SV-482913)"
          )}
          {phase === "friend_decision" && (
            "DECISION REQUIRED: ADD AS ALLY OR CONTINUE AS CONTACT ONLY"
          )}
          {phase === "mission_complete" && (
            "DIRECTIVE 04 COMPLETE // ALL DATA SYNCHRONIZED"
          )}
        </strong>
      </div>

      {/* 2. STATUS PILLS GRID */}
      <div className="m4-bottom-status-grid">
        <div className="m4-status-pill">
          <span className="m4-pill-label">BEACON SOURCE</span>
          <div className="m4-pill-val-row">
            <span className="m4-pill-icon">{survivorRevealed ? "🧑‍🚀" : "📡"}</span>
            <strong className="m4-pill-val" suppressHydrationWarning style={{ color: survivorRevealed ? "#14e648" : "#20eee4" }}>
              {survivorRevealed ? "KAELEN VANE" : isSignalLost ? "SIGNAL LOST" : `147.65 MHz • ${Math.round(distanceMeters)}m`}
            </strong>
          </div>
        </div>

        <div className="m4-status-pill">
          <span className="m4-pill-label">SIGNAL STRENGTH</span>
          <div className="m4-pill-val-row">
            <span className="m4-pill-icon">{isSignalLost ? "🔴" : signalStrengthPct > 70 ? "🟢" : "🟡"}</span>
            <strong className="m4-pill-val" suppressHydrationWarning style={{ color: isSignalLost ? "#ff3b69" : signalStrengthPct > 70 ? "#14e648" : "#ffaa00" }}>
              {isSignalLost ? "REACQUIRING..." : `${Math.round(signalStrengthPct)}% (${signalStatusText})`}
            </strong>
          </div>
        </div>

        <div className="m4-status-pill">
          <span className="m4-pill-label">TARGET HARDWARE</span>
          <div className="m4-pill-val-row">
            <span className="m4-pill-icon">📟</span>
            <strong className="m4-pill-val" style={{ color: "#20eee4" }}>
              {survivorRevealed ? "TCND-3 (DAMAGED)" : "UNKNOWN DEVICE"}
            </strong>
          </div>
        </div>
      </div>

      {/* 3. PRIMARY ACTION BUTTON */}
      <div className="m4-action-container">
        {phase === "survivor_detected" && (
          <button
            type="button"
            className="m4-primary-action-btn pulse-glow"
            onClick={onInitiateContact}
          >
            🧑‍🚀 COMMUNICATE WITH SURVIVOR ❯
          </button>
        )}

        {phase === "active_search" && (
          <button
            type="button"
            className="m4-secondary-action-btn"
            disabled
          >
            📡 TRACKING BEACON // ADVANCE ON FOOT ({Math.round(distanceMeters)}M)
          </button>
        )}

        {(phase === "last_location_reached" || phase === "searching_area") && (
          <button
            type="button"
            className="m4-secondary-action-btn search-mode"
            disabled
          >
            ⚠️ BEACON LOST // SEARCHING IMMEDIATE 20M AREA...
          </button>
        )}
      </div>

      {/* 4. INDOOR / DESKTOP TESTING MOVEMENT SIMULATOR */}
      <div className="m4-simulator-toggle-row">
        <button
          type="button"
          onClick={() => setShowSimPanel((p) => !p)}
          className="m4-sim-toggle-btn"
        >
          {showSimPanel ? "▲ HIDE TESTING SIMULATOR" : "▼ INDOOR / DESKTOP TESTING MOVEMENT SIMULATOR"}
        </button>
      </div>

      {showSimPanel && (
        <div className="m4-sim-panel">
          <div className="m4-sim-title-row">
            <span className="m4-sim-badge">DEBUG / INDOOR TESTING</span>
            <span className="m4-sim-hint">Simulates physical walking steps toward the beacon:</span>
          </div>

          <div className="m4-sim-buttons-grid">
            <button
              type="button"
              onClick={() => onSimulateStep(15)}
              className="m4-sim-step-btn"
            >
              +15m Walk
            </button>
            <button
              type="button"
              onClick={() => onSimulateStep(30)}
              className="m4-sim-step-btn"
            >
              +30m Walk
            </button>
            <button
              type="button"
              onClick={() => onSimulateStep(50)}
              className="m4-sim-step-btn"
            >
              +50m Walk
            </button>
            <button
              type="button"
              onClick={onSimulateReachLastLocation}
              className="m4-sim-special-btn warning"
            >
              Reach Last Known Location (25m)
            </button>
            <button
              type="button"
              onClick={onSimulateReachSurvivor}
              className="m4-sim-special-btn ready"
            >
              Detect Survivor (10m)
            </button>
            <button
              type="button"
              onClick={onInstantComplete}
              className="m4-sim-special-btn complete"
            >
              ⚡ Instant Complete (Test)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
