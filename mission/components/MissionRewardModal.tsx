"use client";

import React from "react";

interface MissionRewardModalProps {
  onContinue: () => void;
  onReturnToGPS: () => void;
  onReplay: () => void;
}

export default function MissionRewardModal({
  onContinue,
  onReturnToGPS,
  onReplay,
}: MissionRewardModalProps) {
  return (
    <div className="tac-reward-overlay">
      <div className="tac-reward-modal">
        {/* TOP GLOW BADGE */}
        <div className="tac-reward-badge-icon">✓</div>

        <span className="tac-reward-directive-tag">DIRECTIVE 01 COMPLETE</span>
        <h2 className="tac-reward-title">MISSION 01: FIND THE SIGNAL</h2>
        <span className="tac-reward-subtitle">CALIBRATION PROTOCOL VERIFIED</span>

        <div className="tac-reward-divider" />

        {/* REWARDS GRID */}
        <div className="tac-reward-cards-container">
          {/* ACHIEVEMENT */}
          <div className="tac-reward-item achievement">
            <div className="tac-reward-icon">🎖️</div>
            <div className="tac-reward-info">
              <span className="tac-reward-type">ACHIEVEMENT UNLOCKED</span>
              <strong className="tac-reward-name">SIGNAL STABILIZED</strong>
              <p className="tac-reward-desc">
                Successfully recalibrated the communication device during radiation interference.
              </p>
            </div>
          </div>

          {/* SURVIVAL POINTS */}
          <div className="tac-reward-item points">
            <div className="tac-reward-icon">⭐</div>
            <div className="tac-reward-info">
              <span className="tac-reward-type">CITIZEN CLEARANCE</span>
              <strong className="tac-reward-name">+100 SURVIVAL POINTS</strong>
              <p className="tac-reward-desc">
                Recorded to National Register. Unlocks higher clearance and network access.
              </p>
            </div>
          </div>

          {/* PERK / SENSOR UNLOCK */}
          <div className="tac-reward-item perk">
            <div className="tac-reward-icon">☢️</div>
            <div className="tac-reward-info">
              <span className="tac-reward-type">HARDWARE CAPABILITY</span>
              <strong className="tac-reward-name">ENVIRONMENTAL SCAN UNLOCKED</strong>
              <p className="tac-reward-desc">
                Enables active Geiger hazard detection and safe zone proximity calculations.
              </p>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="tac-reward-actions">
          <button
            type="button"
            className="tac-reward-btn secondary"
            onClick={onReturnToGPS}
          >
            ❮ RETURN TO GPS
          </button>

          <button
            type="button"
            className="tac-reward-btn secondary"
            onClick={onReplay}
            title="Reset and replay Mission 01"
          >
            🔄 REPLAY
          </button>

          <button
            type="button"
            className="tac-reward-btn primary"
            onClick={onContinue}
          >
            PROCEED TO MISSION 02 ❯
          </button>
        </div>
      </div>
    </div>
  );
}
