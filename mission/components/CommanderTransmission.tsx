"use client";

import React, { useState, useEffect } from "react";

export type TransmissionMode = "briefing" | "debrief";

interface CommanderTransmissionProps {
  mode: TransmissionMode;
  onComplete: () => void;
  customDialogues?: string[][];
}

const BRIEFING_DIALOGUES = [
  [
    "We've got a problem.",
    "Radiation interference has suddenly increased across your local grid sector.",
    "It's ionizing the atmosphere and disrupting your communication downlink.",
    "Your device telemetry is corrupting and needs to physically recalibrate.",
  ],
  [
    "Move at least 100 meters from your current position in any direction.",
    "As you move away from the local hotspot, the device antenna will recalibrate satellite bearings.",
    "Keep your eyes on the signal meter. The connection should stabilize as you walk.",
  ],
];

const DEBRIEF_DIALOGUES = [
  [
    "That's it. Telemetry lock confirmed.",
    "The radiation interference is dropping, and your communication signal is stable again.",
    "Satellite triangulation is holding at nominal strength.",
  ],
  [
    "Remember what just happened here.",
    "When radiation interference increases, your map and comms will become unstable.",
    "Move away from the interference zone and give the device time to recalibrate.",
    "Good work, Survivor. You're ready for active wasteland operations.",
  ],
];

export default function CommanderTransmission({
  mode,
  onComplete,
  customDialogues,
}: CommanderTransmissionProps) {
  const defaultDialogues = mode === "briefing" ? BRIEFING_DIALOGUES : DEBRIEF_DIALOGUES;
  const dialoguePages = customDialogues && customDialogues.length > 0 ? customDialogues : defaultDialogues;
  const [pageIndex, setPageIndex] = useState(0);
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(true);

  const currentPageLines = dialoguePages[pageIndex] || dialoguePages[0];

  useEffect(() => {
    setDisplayedLines([]);
    setIsTyping(true);

    let lineIndex = 0;
    const interval = setInterval(() => {
      if (lineIndex < currentPageLines.length) {
        const currentText = currentPageLines[lineIndex];
        setDisplayedLines((prev) => [...prev, currentText]);
        lineIndex++;
      } else {
        setIsTyping(false);
        clearInterval(interval);
      }
    }, 450);

    return () => clearInterval(interval);
  }, [pageIndex, currentPageLines]);

  const handleNext = () => {
    if (isTyping) {
      // Instantly reveal all lines on click
      setDisplayedLines(currentPageLines);
      setIsTyping(false);
      return;
    }

    if (pageIndex < dialoguePages.length - 1) {
      setPageIndex((p) => p + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <div className="tac-transmission-overlay">
      <div className="tac-transmission-modal">
        {/* HEADER BAR */}
        <div className="tac-transmission-header">
          <div className="tac-trans-identity">
            <div className="tac-trans-avatar">🎙️</div>
            <div className="tac-trans-title-group">
              <div className="tac-trans-name">
                COMMANDER VANCE <span className="tac-trans-status-dot">●</span>
              </div>
              <span className="tac-trans-freq">SECTOR 4 COMMAND • ENCRYPTED FREQ 142.85 MHz</span>
            </div>
          </div>

          <div className="tac-trans-badge">
            {mode === "briefing" ? "TACTICAL TRANSMISSION" : "DEBRIEF & VERIFICATION"}
          </div>
        </div>

        {/* PROGRESSIVE DIALOGUE BODY */}
        <div className="tac-transmission-body">
          <div className="tac-dialogue-lines">
            {displayedLines.map((line, idx) => (
              <p key={idx} className="tac-dialogue-p">
                &ldquo;{line}&rdquo;
              </p>
            ))}
            {isTyping && <span className="tac-cursor-blink">█</span>}
          </div>
        </div>

        {/* CONTROLS FOOTER */}
        <div className="tac-transmission-footer">
          <div className="tac-trans-pagination">
            {dialoguePages.map((_, idx) => (
              <span
                key={idx}
                className={`tac-page-dot ${idx === pageIndex ? "active" : ""}`}
              />
            ))}
            <span className="tac-page-count">
              TRANS {pageIndex + 1} / {dialoguePages.length}
            </span>
          </div>

          <div className="tac-trans-actions">
            <button
              type="button"
              className="tac-trans-skip-btn"
              onClick={handleSkip}
            >
              SKIP ❯❯
            </button>
            <button
              type="button"
              className="tac-trans-next-btn"
              onClick={handleNext}
            >
              {isTyping
                ? "REVEAL ALL ❯"
                : pageIndex < dialoguePages.length - 1
                ? "NEXT TRANSMISSION ❯"
                : mode === "briefing"
                ? "PROCEED TO OBJECTIVE ❯"
                : "CLAIM MISSION REWARDS ✓"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
