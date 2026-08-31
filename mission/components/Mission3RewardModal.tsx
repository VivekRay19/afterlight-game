"use client";

import React, { useState } from "react";

interface Mission3RewardModalProps {
  onReturnToGPS: () => void;
  onContinueToMissions: () => void;
  onReplay: () => void;
}

export default function Mission3RewardModal({
  onReturnToGPS,
  onContinueToMissions,
  onReplay,
}: Mission3RewardModalProps) {
  const [showChapterTeaser, setShowChapterTeaser] = useState(false);

  return (
    <div className="tac-dialogue-overlay">
      <div className="tac-reward-modal m3-reward-modal">
        {/* HEADER */}
        <div className="tac-reward-header">
          <div className="tac-reward-badge">✓ DIRECTIVE 03 ACCOMPLISHED</div>
          <h2 className="tac-reward-title">SECURE CLEAN WATER</h2>
          <p className="tac-reward-sub">REGIONAL RESOURCE CATALOGED // FIELD SPECIMEN VERIFIED</p>
        </div>

        {/* REWARDS GRID */}
        {!showChapterTeaser ? (
          <>
            <div className="tac-reward-grid">
              <div className="tac-reward-card points-card">
                <span className="reward-icon">⚡</span>
                <div className="reward-details">
                  <span className="reward-type">SURVIVAL REWARD</span>
                  <strong className="reward-name">+200 SP</strong>
                  <p className="reward-desc">Credited to survivor field profile</p>
                </div>
              </div>

              <div className="tac-reward-card achievement-card">
                <span className="reward-icon">🏆</span>
                <div className="reward-details">
                  <span className="reward-type">NEW ACHIEVEMENT</span>
                  <strong className="reward-name">FIELD SURVEYOR</strong>
                  <p className="reward-desc">Transmitted the first verified water-source reading.</p>
                </div>
              </div>

              <div className="tac-reward-card perk-card">
                <span className="reward-icon">💧</span>
                <div className="reward-details">
                  <span className="reward-type">PERK UNLOCKED</span>
                  <strong className="reward-name">REGIONAL RESOURCE DATA</strong>
                  <p className="reward-desc">Potable water radar & resource waypoint catalog.</p>
                </div>
              </div>

              <div className="tac-reward-card unlock-card">
                <span className="reward-icon">🌐</span>
                <div className="reward-details">
                  <span className="reward-type">NETWORK PROGRESS</span>
                  <strong className="reward-name">SECTOR 01 SECURED</strong>
                  <p className="reward-desc">Water source WS-01 broadcasted to all survivors.</p>
                </div>
              </div>
            </div>

            {/* COMMANDER DEBRIEF MESSAGE */}
            <div className="m3-debrief-quote-box">
              <div className="m3-debrief-speaker">COMMANDER VANCE // OVERWATCH</div>
              <p className="m3-debrief-quote">
                “Good work. That information may keep more than one survivor alive. Remember that — you are not surviving alone.”
              </p>
            </div>

            {/* ACTION BUTTON TO REVEAL TEASER */}
            <div className="m3-teaser-reveal-row">
              <button
                type="button"
                className="m3-teaser-trigger-btn"
                onClick={() => setShowChapterTeaser(true)}
              >
                📡 INTERCEPT INCOMING SIGNAL (CHAPTER CONCLUSION) ❯
              </button>
            </div>
          </>
        ) : (
          /* CHAPTER 01 COMPLETE & CHAPTER 02 TEASER */
          <div className="m3-teaser-container">
            <div className="m3-teaser-alert-box">
              <div className="m3-teaser-alert-header">
                <span className="m3-teaser-pulse-dot" />
                <span>EMERGENCY SENSOR ALERT // UNKNOWN SIGNAL</span>
              </div>
              <div className="m3-teaser-telemetry">
                <div className="m3-teaser-row">
                  <span>SIGNAL ORIGIN:</span>
                  <strong style={{ color: "#20eee4" }}>2.4 KM NORTH-WEST</strong>
                </div>
                <div className="m3-teaser-row">
                  <span>SURVIVOR NETWORK:</span>
                  <strong style={{ color: "#14e648" }}>CONTACT DETECTED</strong>
                </div>
                <div className="m3-teaser-row">
                  <span>FREQUENCY:</span>
                  <strong>148.92 MHz // ENCRYPTED</strong>
                </div>
              </div>

              <div className="m3-teaser-dialogue">
                <div className="m3-debrief-speaker">COMMANDER VANCE</div>
                <p className="m3-debrief-quote">
                  “Interesting. We just picked up another survivor signal. Stay alert.”
                </p>
              </div>

              <div className="m3-chapter-conclude-banner">
                <div className="m3-chapter-tag">CHAPTER 01 COMPLETE</div>
                <div className="m3-chapter-next">NEXT CHAPTER // THE NETWORK</div>
              </div>
            </div>
          </div>
        )}

        {/* BUTTON ACTIONS */}
        <div className="tac-reward-actions">
          <button
            type="button"
            className="tac-replay-btn"
            onClick={onReplay}
          >
            🔄 REPLAY MISSION
          </button>

          <button
            type="button"
            className="tac-gps-return-btn"
            onClick={onReturnToGPS}
          >
            🧭 RETURN TO GPS DEVICE
          </button>

          <button
            type="button"
            className="tac-proceed-btn"
            onClick={onContinueToMissions}
          >
            CHAPTER 1 MISSIONS ❯
          </button>
        </div>
      </div>
    </div>
  );
}
