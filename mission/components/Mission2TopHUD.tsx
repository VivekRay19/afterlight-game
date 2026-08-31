"use client";

import React from "react";
import RadiationMeter, { RadiationState, RadiationTrend } from "./RadiationMeter";

interface Mission2TopHUDProps {
  radiationLevel: RadiationState;
  radiationTrend: RadiationTrend;
  radiationValue: number;
  communicationStatus: "STABLE" | "WEAK" | "UNSTABLE";
  stabilityCountdown: number | null; // e.g. 5, 4, 3, 2, 1, or null
  onAbort: () => void;
}

export default function Mission2TopHUD({
  radiationLevel,
  radiationTrend,
  radiationValue,
  communicationStatus,
  stabilityCountdown,
  onAbort,
}: Mission2TopHUDProps) {
  let commColor = "#14e648";
  if (communicationStatus === "WEAK") commColor = "#ffaa00";
  if (communicationStatus === "UNSTABLE") commColor = "#ff3b69";

  return (
    <header className="mission2-top-hud">
      {/* 1. TOP NAV & STATUS BAR */}
      <div className="mission2-hud-header">
        <div className="mission2-title-block">
          <span className="mission2-chapter-tag">CHAPTER 01 // DIRECTIVE 02</span>
          <h1 className="mission2-hud-title">FIND SAFE GROUND</h1>
        </div>

        <div className="mission2-hud-actions">
          <div
            className="mission2-comm-chip"
            style={{
              borderColor: commColor,
              color: commColor,
            }}
          >
            <span className="comm-dot">●</span>
            <span>COMMS: {communicationStatus}</span>
          </div>

          <button
            type="button"
            className="mission2-abort-btn"
            onClick={onAbort}
            title="Abort mission and return to GPS map"
          >
            ✕ ABORT
          </button>
        </div>
      </div>

      {/* 2. MAIN RADIATION METER */}
      <div className="mission2-meter-wrapper">
        <RadiationMeter
          level={radiationLevel}
          trend={radiationTrend}
          value={radiationValue}
        />
      </div>

      {/* 3. STABILITY HOLD BANNER (ACTIVE WHEN LEVEL IS LOW) */}
      {stabilityCountdown !== null && (
        <div className="mission2-stability-banner">
          <div className="stability-pulse-dot" />
          <div className="stability-content">
            <strong className="stability-title">
              ✓ LOW RADIATION ZONE DETECTED — MAINTAINING POSITION
            </strong>
            <span className="stability-desc">
              Verifying sector baseline stability: <strong>{stabilityCountdown}s remaining...</strong>
            </span>
          </div>
          <div className="stability-timer-badge">{stabilityCountdown}S</div>
        </div>
      )}
    </header>
  );
}
