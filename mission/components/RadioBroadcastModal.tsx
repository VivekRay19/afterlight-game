"use client";

import React, { useState, useEffect } from "react";

interface RadioBroadcastModalProps {
  onComplete: () => void;
}

const BROADCAST_LINES = [
  "All survivors, this is Command.",
  "We are detecting rapidly increasing radiation levels across multiple sectors as atmospheric fallout settles across the ground.",
  "Survivors who have already calibrated their communication device will receive auxiliary telemetry: your digital compass and live coordinates remain active.",
  "Survivors who haven't calibrated must rely strictly on their radiation meter alone. Because your device is calibrated, you can see your live position coordinates, but the map topology remains shrouded.",
  "Monitor your field device's radiation sensor and trend readings to navigate toward lower levels and find safe ground.",
];

export default function RadioBroadcastModal({ onComplete }: RadioBroadcastModalProps) {
  const [currentLineIdx, setCurrentLineIdx] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  const fullText = BROADCAST_LINES[currentLineIdx] || "";

  // Typewriter effect for dialogue lines
  useEffect(() => {
    setDisplayedText("");
    setIsTyping(true);

    let charIdx = 0;
    const interval = setInterval(() => {
      if (charIdx < fullText.length) {
        setDisplayedText((prev) => fullText.slice(0, charIdx + 1));
        charIdx++;
      } else {
        setIsTyping(false);
        clearInterval(interval);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [currentLineIdx, fullText]);

  const handleNext = () => {
    if (isTyping) {
      // Instantly finish current line
      setDisplayedText(fullText);
      setIsTyping(false);
      return;
    }

    if (currentLineIdx < BROADCAST_LINES.length - 1) {
      setCurrentLineIdx((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const isLastLine = currentLineIdx === BROADCAST_LINES.length - 1;

  return (
    <div className="tac-dialogue-overlay" onClick={handleNext}>
      <div className="tac-dialogue-modal radio-broadcast-modal" onClick={(e) => e.stopPropagation()}>
        {/* RADIO TRANSMISSION HEADER */}
        <div className="tac-dialogue-header">
          <div className="tac-sender-info">
            <div className="tac-avatar radio-avatar">🎙️</div>
            <div>
              <div className="tac-callsign">CMDR. VANCE // SECTOR OVERWATCH</div>
              <div className="tac-frequency radio-freq">
                <span className="radio-pulse-dot">●</span> EMERGENCY BROADCAST • 142.85 MHz
              </div>
            </div>
          </div>

          <div className="tac-trans-status">
            <div className="signal-bars">
              <span className="bar active" />
              <span className="bar active" />
              <span className="bar active" />
              <span className="bar active" />
            </div>
            <span className="trans-tag">RADIO FEED</span>
          </div>
        </div>

        {/* BROADCAST MESSAGE BODY */}
        <div className="tac-dialogue-body radio-body">
          <div className="tac-quote-icon">“</div>
          <p className="tac-message-text radio-text">
            {displayedText}
            {isTyping && <span className="tac-cursor">_</span>}
          </p>

          {/* PREVIOUS TRANSCRIPT LINES (FADED) */}
          {currentLineIdx > 0 && (
            <div className="tac-history-box">
              {BROADCAST_LINES.slice(0, currentLineIdx).map((line, idx) => (
                <div key={idx} className="tac-history-line">
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CONTROLS */}
        <div className="tac-dialogue-footer">
          <button
            type="button"
            className="tac-skip-btn"
            onClick={handleSkip}
          >
            SKIP ❯❯
          </button>

          <button
            type="button"
            className="tac-next-btn"
            onClick={handleNext}
          >
            {isTyping ? "FINISH ❯" : isLastLine ? "ACKNOWLEDGE BROADCAST ❯" : "NEXT ❯"}
          </button>
        </div>
      </div>
    </div>
  );
}
