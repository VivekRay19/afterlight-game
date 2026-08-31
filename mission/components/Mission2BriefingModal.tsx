"use client";

import React, { useState, useEffect } from "react";

interface Mission2BriefingModalProps {
  onBeginNavigation: () => void;
}

const BRIEFING_PARAGRAPHS = [
  "All survivors, this is Command.",
  "Radiation levels are rising rapidly across this sector. Fallout is settling across the ground.",
  "Survivors who have already calibrated their communication device will receive auxiliary assistance: your digital compass and live position coordinates remain active on your HUD.",
  "Survivors who haven't calibrated must rely strictly on their radiation meter alone. Because your device is calibrated, you can see your live coordinates, but the map topology remains shrouded.",
  "Use your field device's radiation sensor and trend readings to navigate away from the hazard and reach safe ground.",
];

export default function Mission2BriefingModal({
  onBeginNavigation,
}: Mission2BriefingModalProps) {
  const [displayedIndex, setDisplayedIndex] = useState(0);

  useEffect(() => {
    if (displayedIndex < BRIEFING_PARAGRAPHS.length - 1) {
      const timer = setTimeout(() => {
        setDisplayedIndex((prev) => prev + 1);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [displayedIndex]);

  return (
    <div className="tac-dialogue-overlay" onClick={onBeginNavigation}>
      <div className="tac-briefing-modal" onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className="tac-briefing-header">
          <div className="tac-briefing-sender">
            <div className="tac-avatar">🎙️</div>
            <div>
              <div className="tac-callsign">
                COMMANDER VANCE <span className="tac-live-dot">●</span>
              </div>
              <div className="tac-frequency">
                EMERGENCY OVERWATCH • 142.85 MHz
              </div>
            </div>
          </div>
          <div className="tac-briefing-tag">TACTICAL DIRECTIVE</div>
        </div>

        {/* BODY */}
        <div className="tac-briefing-body">
          <div className="tac-dialogue-box">
            {BRIEFING_PARAGRAPHS.slice(0, displayedIndex + 1).map((text, idx) => (
              <p key={idx} className="tac-briefing-line">
                &ldquo;{text}&rdquo;
              </p>
            ))}
          </div>

          <div className="tac-briefing-hint-box">
            <span className="hint-icon">📡</span>
            <div className="hint-content">
              <strong>NO DIRECT WAYPOINT WILL BE PROVIDED</strong>
              <small>Observe your live Radiation Meter and Trend (↑ / ↓) to choose your direction.</small>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="tac-briefing-footer">
          <button
            type="button"
            className="tac-begin-nav-btn"
            onClick={onBeginNavigation}
          >
            BEGIN NAVIGATION ❯
          </button>
        </div>
      </div>
    </div>
  );
}
