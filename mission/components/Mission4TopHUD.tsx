"use client";

import React from "react";

interface Mission4TopHUDProps {
  distanceMeters: number;
  signalStrengthPct: number;
  signalStatusText: "WEAK" | "MODERATE" | "STRONG" | "LOST" | "REACQUIRING";
  commsStatus: "STABLE" | "WEAK" | "UNSTABLE" | "OFFLINE";
  phase: string;
  onAbort: () => void;
}

export default function Mission4TopHUD({
  distanceMeters,
  signalStrengthPct,
  signalStatusText,
  commsStatus,
  phase,
  onAbort,
}: Mission4TopHUDProps) {
  const isSignalLost = signalStatusText === "LOST" || signalStatusText === "REACQUIRING";

  return (
    <header className="mission4-top-hud">
      <div className="mission4-hud-left">
        <span className="mission4-tag">CHAPTER 01 // DIRECTIVE 04</span>
        <h1 className="mission4-hud-title">THE LOST SIGNAL</h1>
      </div>

      <div className="mission4-hud-center">
        {/* Signal Strength & Distance Badge */}
        <div className={`mission4-signal-badge ${isSignalLost ? "signal-lost" : ""}`}>
          <div className="m4-badge-top-row">
            <span className="m4-badge-label">EMERGENCY BEACON // 147.65 MHz</span>
            <span className={`m4-signal-status-pill ${signalStatusText.toLowerCase()}`}>
              {signalStatusText}
            </span>
          </div>

          <div className="m4-signal-bar-row">
            <div className="m4-signal-bar-track">
              <div
                className="m4-signal-bar-fill"
                style={{
                  width: isSignalLost ? "0%" : `${signalStrengthPct}%`,
                  background:
                    signalStrengthPct > 70
                      ? "#14e648"
                      : signalStrengthPct > 35
                      ? "#20eee4"
                      : "#ffaa00",
                }}
              />
            </div>
            <strong className="m4-dist-value" suppressHydrationWarning>
              {isSignalLost
                ? "SIGNAL LOST"
                : phase === "searching_area" || phase === "survivor_detected"
                ? "SEARCHING AREA"
                : `${Math.round(distanceMeters)}m`}
            </strong>
          </div>
        </div>
      </div>

      <div className="mission4-hud-right">
        <div className={`mission4-comm-chip ${commsStatus.toLowerCase()}`}>
          <span className="mission4-comm-dot" />
          <span className="mission4-comm-text">COMMS: {commsStatus}</span>
        </div>

        <button
          type="button"
          onClick={onAbort}
          className="mission4-abort-btn"
          title="Abort Directive 04"
        >
          ✕
        </button>
      </div>
    </header>
  );
}
