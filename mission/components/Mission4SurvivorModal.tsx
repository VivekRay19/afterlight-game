"use client";

import React, { useState } from "react";

interface Mission4SurvivorModalProps {
  onProceedToDecision: () => void;
}

const NPC_LINES = [
  "You found me...",
  "I thought nobody was listening to the dead emergency channels out here.",
  "My tactical communication device burned its power capacitor three days ago.",
  "I've been trying to keep the emergency carrier pulsing with scavenged battery scraps.",
  "If you're part of the regional survivor network...",
  "My Citizen Survivor ID is: SV-482913.",
  "I'll repeat it so you have it logged: SV-482913.",
  "I've been traversing these outer sectors for weeks. If you stay in contact, I might be able to share field observations and route warnings your sensors can't see.",
];

export default function Mission4SurvivorModal({
  onProceedToDecision,
}: Mission4SurvivorModalProps) {
  const [currentLineIndex, setCurrentLineIndex] = useState(0);

  const isLastLine = currentLineIndex >= NPC_LINES.length - 1;

  const handleNext = () => {
    if (isLastLine) {
      onProceedToDecision();
    } else {
      setCurrentLineIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="m4-modal-backdrop">
      <div className="m4-briefing-card survivor-card">
        {/* TRANSMISSION HEADER */}
        <div className="m4-briefing-header survivor">
          <div className="m4-header-left">
            <span className="m4-comm-ping-dot survivor" />
            <span className="m4-channel-tag">DIRECT PHYSICAL PROXIMITY // 10M</span>
          </div>
          <span className="m4-security-badge survivor">STRANDED CITIZEN</span>
        </div>

        {/* NPC AVATAR & CALLSIGN */}
        <div className="m4-commander-row survivor">
          <div className="m4-avatar-box survivor">
            <span className="m4-avatar-icon">🧑‍🚀</span>
          </div>
          <div className="m4-commander-info">
            <span className="m4-rank-title">KAELEN VANE // CITIZEN SURVIVOR</span>
            <span className="m4-target-sub" style={{ color: "#14e648", fontWeight: 900 }}>
              PERMANENT ID: SV-482913
            </span>
          </div>
        </div>

        {/* CINEMATIC DIALOGUE DISPLAY */}
        <div className="m4-dialogue-viewport">
          <div className="m4-dialogue-bubble survivor">
            <p className="m4-dialogue-text survivor">
              &quot;{NPC_LINES[currentLineIndex]}&quot;
            </p>
          </div>

          <div className="m4-dialogue-dots-row">
            {NPC_LINES.map((_, i) => (
              <span
                key={i}
                className={`m4-step-dot survivor ${i === currentLineIndex ? "active" : i < currentLineIndex ? "passed" : ""}`}
              />
            ))}
          </div>
        </div>

        {/* SURVIVOR ID HIGHLIGHT BOX */}
        {currentLineIndex >= 5 && (
          <div className="m4-survivor-id-box">
            <span className="m4-id-label">OFFICIAL SURVIVOR IDENTIFIER</span>
            <strong className="m4-id-val">SV-482913</strong>
            <span className="m4-id-sub">CITIZEN STATUS: LOCATED // HARDWARE OFFLINE</span>
          </div>
        )}

        {/* ACTION BUTTON */}
        <div className="m4-briefing-footer">
          <button
            type="button"
            className="m4-briefing-action-btn survivor"
            onClick={handleNext}
          >
            {isLastLine ? "PROCEED TO ALLY DECISION ❯" : "CONTINUE CONVERSATION ❯"}
          </button>
        </div>
      </div>
    </div>
  );
}
