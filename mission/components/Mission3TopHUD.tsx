"use client";

import React from "react";

interface Mission3TopHUDProps {
  distanceMeters: number;
  isScanReady: boolean;
  commsStatus: "STABLE" | "WEAK" | "UNSTABLE";
  onAbort: () => void;
}

export default function Mission3TopHUD({
  distanceMeters,
  isScanReady,
  commsStatus,
  onAbort,
}: Mission3TopHUDProps) {
  return (
    <header className="mission3-top-hud">
      <div className="mission3-hud-left">
        <span className="mission3-tag">CHAPTER 01 // DIRECTIVE 03</span>
        <h1 className="mission3-hud-title">SECURE CLEAN WATER</h1>
      </div>

      <div className="mission3-hud-center">
        <div className={`mission3-distance-badge ${isScanReady ? "scan-ready" : ""}`}>
          <span className="m3-dist-label">TARGET // WS-01</span>
          <strong className="m3-dist-value" suppressHydrationWarning>
            {isScanReady ? "SCAN RANGE REACHED" : `${Math.round(distanceMeters)}m`}
          </strong>
        </div>
      </div>

      <div className="mission3-hud-right">
        <div className={`mission3-comm-chip ${commsStatus.toLowerCase()}`}>
          <span className="mission3-comm-dot" />
          <span className="mission3-comm-text">COMMS: {commsStatus}</span>
        </div>

        <button
          type="button"
          onClick={onAbort}
          className="mission3-abort-btn"
          title="Abort Directive 03"
        >
          ✕
        </button>
      </div>
    </header>
  );
}
