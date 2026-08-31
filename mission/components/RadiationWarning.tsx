"use client";

import React, { useEffect, useState } from "react";

interface RadiationWarningProps {
  onDismiss: () => void;
}

export default function RadiationWarning({ onDismiss }: RadiationWarningProps) {
  const [glitchText, setGlitchText] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitchText((prev) => !prev);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="tac-warning-overlay">
      <div className="tac-warning-modal">
        {/* TOP SYSTEM STATUS BAR */}
        <div className="tac-warning-header">
          <div className="tac-warning-alert-tag">
            <span className="tac-warning-pulse-dot" />
            <span>CRITICAL ALERT // TAC-COM OVERWATCH</span>
          </div>
          <span className="tac-warning-code">ERR-RAD-0472</span>
        </div>

        {/* MAIN HAZARD WARNING ICON & TITLE */}
        <div className="tac-warning-body">
          <div className="tac-warning-symbol">
            <div className="tac-symbol-ring" />
            <span className="tac-symbol-icon">☢</span>
          </div>

          <h2 className="tac-warning-title">
            {glitchText ? "⚠ RAD!AT10N INT3RF3R3NC3" : "⚠ RADIATION INTERFERENCE DETECTED"}
          </h2>

          {/* TELEMETRY READOUT METERS */}
          <div className="tac-warning-readouts">
            <div className="tac-readout-row">
              <span className="tac-readout-label">RADIATION LEVEL:</span>
              <strong className="tac-readout-value warning-elevated">ELEVATED (2.85 µSv/h)</strong>
            </div>

            <div className="tac-readout-row">
              <span className="tac-readout-label">COMMUNICATION SIGNAL:</span>
              <strong className="tac-readout-value warning-unstable">UNSTABLE / SEVERED</strong>
            </div>

            <div className="tac-readout-row">
              <span className="tac-readout-label">TELEMETRY SENSORS:</span>
              <strong className="tac-readout-value warning-required">GPS CALIBRATION REQUIRED</strong>
            </div>
          </div>

          <p className="tac-warning-desc">
            Atmospheric ionization and radioactive particles are corrupting your device&apos;s downlink antenna. Real-time satellite synchronization is compromised.
          </p>
        </div>

        {/* ACTION BUTTON */}
        <div className="tac-warning-footer">
          <button
            type="button"
            className="tac-warning-ack-btn"
            onClick={onDismiss}
          >
            ⚡ ACKNOWLEDGE HAZARD & RECEIVE TRANSMISSION ❯
          </button>
        </div>
      </div>
    </div>
  );
}
