"use client";

import React from "react";

export type SignalLevel = "UNSTABLE" | "WEAK" | "IMPROVING" | "STABILIZING" | "STABLE";

interface MissionTopHUDProps {
  distanceRemaining: number;
  totalDistance: number;
  signalStatus: SignalLevel;
  radiationLevel: string;
  radiationBars: number; // 0 to 10
  onAbort: () => void;
}

export default function MissionTopHUD({
  distanceRemaining,
  totalDistance,
  signalStatus,
  radiationLevel,
  radiationBars,
  onAbort,
}: MissionTopHUDProps) {
  const signalColorClass =
    signalStatus === "STABLE"
      ? "signal-stable"
      : signalStatus === "STABILIZING" || signalStatus === "IMPROVING"
      ? "signal-improving"
      : signalStatus === "WEAK"
      ? "signal-weak"
      : "signal-unstable";

  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((totalDistance - distanceRemaining) / totalDistance) * 100))
  );

  return (
    <header className="m1-top-hud">
      {/* TOP META BAR */}
      <div className="m1-hud-row-top">
        <div className="m1-badge-group">
          <span className="m1-tag-code">MISSION 01</span>
          <span className="m1-tag-title">FIND THE SIGNAL</span>
        </div>

        <button
          type="button"
          className="m1-abort-btn"
          onClick={onAbort}
          title="Return to briefing / pause tracking"
        >
          ✕ PAUSE
        </button>
      </div>

      {/* PRIMARY DISTANCE COUNTDOWN (LARGE & HIGH-CONTRAST) */}
      <div className="m1-distance-banner">
        <div className="m1-distance-label-row">
          <span className="m1-dist-title">DISTANCE REMAINING</span>
          <span className="m1-dist-prog-tag">{progressPercent}% RECALIBRATED</span>
        </div>

        <div className="m1-distance-display">
          <strong className="m1-dist-value">{distanceRemaining}</strong>
          <span className="m1-dist-unit">METERS</span>
        </div>

        {/* PROGRESS BAR */}
        <div className="m1-progress-track">
          <div
            className={`m1-progress-fill ${signalColorClass}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* DUAL TELEMETRY CHIPS: SIGNAL STATUS & RADIATION HAZARD */}
      <div className="m1-telemetry-chips-row">
        {/* SIGNAL STATUS CHIP */}
        <div className={`m1-status-chip ${signalColorClass}`}>
          <div className="m1-chip-header">
            <span className="m1-chip-dot" />
            <span className="m1-chip-label">SIGNAL STATUS</span>
          </div>
          <strong className="m1-chip-val">{signalStatus}</strong>
        </div>

        {/* RADIATION INTERFERENCE CHIP */}
        <div className="m1-status-chip radiation-chip">
          <div className="m1-chip-header">
            <span className="m1-chip-dot rad-dot" />
            <span className="m1-chip-label">RADIATION</span>
          </div>
          <div className="m1-rad-bar-display">
            <strong className="m1-chip-val rad-val">{radiationLevel}</strong>
            <span className="m1-rad-bars">
              {"█".repeat(radiationBars)}
              {"░".repeat(10 - radiationBars)}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
