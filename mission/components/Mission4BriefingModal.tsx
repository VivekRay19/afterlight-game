"use client";

import React, { useState } from "react";

interface Mission4BriefingModalProps {
  survivorName: string;
  onBeginSearch: () => void;
}

const COMMANDER_LINES = [
  "Hold.",
  "We've just picked up an emergency distress beacon on 147.65 MHz.",
  "The signal belongs to a registered survivor.",
  "Their communication hardware appears to have suffered catastrophic failure.",
  "This is the last known location packet our satellite relays recorded.",
  "We don't know who they are.",
  "We don't know if they're injured or trapped.",
  "Advance to the last known coordinates immediately.",
  "Find them.",
];

export default function Mission4BriefingModal({
  survivorName,
  onBeginSearch,
}: Mission4BriefingModalProps) {
  const [currentLineIndex, setCurrentLineIndex] = useState(0);

  const isLastLine = currentLineIndex >= COMMANDER_LINES.length - 1;

  const handleNext = () => {
    if (isLastLine) {
      onBeginSearch();
    } else {
      setCurrentLineIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="m4-modal-backdrop">
      <div className="m4-briefing-card">
        {/* TRANSMISSION HEADER */}
        <div className="m4-briefing-header">
          <div className="m4-header-left">
            <span className="m4-comm-ping-dot" />
            <span className="m4-channel-tag">142.85 MHz // TAC-OVERWATCH</span>
          </div>
          <span className="m4-security-badge">PRIORITY DISTRESS</span>
        </div>

        {/* COMMANDER AVATAR & CALLSIGN */}
        <div className="m4-commander-row">
          <div className="m4-avatar-box">
            <span className="m4-avatar-icon">🎙️</span>
          </div>
          <div className="m4-commander-info">
            <span className="m4-rank-title">COMMANDER VANCE // SECTOR OVERWATCH</span>
            <span className="m4-target-sub">TARGET SURVIVOR: {survivorName.toUpperCase()}</span>
          </div>
        </div>

        {/* CINEMATIC DIALOGUE DISPLAY */}
        <div className="m4-dialogue-viewport">
          <div className="m4-dialogue-bubble">
            <p className="m4-dialogue-text">
              &quot;{COMMANDER_LINES[currentLineIndex]}&quot;
            </p>
          </div>

          <div className="m4-dialogue-dots-row">
            {COMMANDER_LINES.map((_, i) => (
              <span
                key={i}
                className={`m4-step-dot ${i === currentLineIndex ? "active" : i < currentLineIndex ? "passed" : ""}`}
              />
            ))}
          </div>
        </div>

        {/* MISSION OBJECTIVE BOX */}
        {isLastLine && (
          <div className="m4-briefing-objective-box">
            <div className="m4-obj-title-row">
              <span className="m4-obj-icon">🎯</span>
              <strong>PRIMARY DIRECTIVE: LOCATE UNKNOWN SURVIVOR</strong>
            </div>
            <p className="m4-obj-desc">
              Follow the pulsing 147.65 MHz emergency beacon, advance toward the last known coordinates, and establish physical contact with the stranded survivor.
            </p>
          </div>
        )}

        {/* ACTION BUTTON */}
        <div className="m4-briefing-footer">
          <button
            type="button"
            className="m4-briefing-action-btn"
            onClick={handleNext}
          >
            {isLastLine ? "📡 BEGIN SEARCH ❯" : "NEXT TRANSMISSION ❯"}
          </button>
        </div>
      </div>
    </div>
  );
}
