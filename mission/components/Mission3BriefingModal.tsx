"use client";

import React, { useState } from "react";

interface Mission3BriefingModalProps {
  onBeginMission: () => void;
}

const DIALOGUE_STEPS = [
  "All survivors in Sector 01, listen carefully.",
  "Recent radiation changes have affected several previously designated water sources.",
  "Some of those sources may no longer be safe.",
  "Do not assume a familiar water source is still usable.",
  "Headquarters has identified several nearby water locations.",
  "We need fresh environmental readings.",
  "You will investigate one of these locations and transmit the readings back to us.",
  "Other survivors may depend on the information you collect. Do not fail them.",
];

export default function Mission3BriefingModal({
  onBeginMission,
}: Mission3BriefingModalProps) {
  const [stepIndex, setStepIndex] = useState(0);

  const handleNext = () => {
    if (stepIndex < DIALOGUE_STEPS.length - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      onBeginMission();
    }
  };

  const isFinalStep = stepIndex === DIALOGUE_STEPS.length - 1;

  return (
    <div className="tac-dialogue-overlay">
      <div className="tac-briefing-modal m3-briefing-modal">
        {/* HEADER */}
        <div className="tac-briefing-header">
          <div className="tac-caller-info">
            <div className="tac-avatar">📡</div>
            <div>
              <span className="m3-transmission-tag">INCOMING REGIONAL BROADCAST</span>
              <div className="tac-callsign">
                COMMANDER VANCE <span className="tac-live-dot" />
              </div>
            </div>
          </div>
          <span className="m3-frequency-badge">142.85 MHz // PRIORITY</span>
        </div>

        {/* DIALOGUE PROGRESS BAR */}
        <div className="m3-dialogue-progress-bar">
          {DIALOGUE_STEPS.map((_, idx) => (
            <div
              key={idx}
              className={`m3-progress-dot ${idx <= stepIndex ? "active" : ""}`}
            />
          ))}
        </div>

        {/* DIALOGUE BOX */}
        <div className="tac-dialogue-box">
          <div className="m3-dialogue-speaker-label">
            {stepIndex === 0 ? "REGIONAL SURVIVOR NETWORK // OVERWATCH" : "TRANSMISSION // ENCRYPTED"}
          </div>
          <p className="tac-dialogue-p">
            “{DIALOGUE_STEPS[stepIndex]}”
            <span className="tac-cursor-blink">_</span>
          </p>
        </div>

        {/* ACTION BUTTON */}
        <div className="tac-briefing-footer">
          <button
            type="button"
            className="tac-begin-nav-btn m3-briefing-btn"
            onClick={handleNext}
          >
            {isFinalStep ? "ACKNOWLEDGE DIRECTIVE ❯" : "CONTINUE TRANSMISSION ❯"}
          </button>
        </div>
      </div>
    </div>
  );
}
