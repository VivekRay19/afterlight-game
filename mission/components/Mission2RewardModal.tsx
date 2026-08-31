"use client";

import React from "react";

interface Mission2RewardModalProps {
  onContinue: () => void;
  onReturnToGPS: () => void;
  onReplay: () => void;
}

export default function Mission2RewardModal({
  onContinue,
  onReturnToGPS,
  onReplay,
}: Mission2RewardModalProps) {
  return (
    <div className="tac-dialogue-overlay">
      <div className="tac-reward-modal" onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className="tac-reward-header">
          <div className="tac-reward-badge">
            <span className="reward-star">★</span>
            <span>DIRECTIVE 02 COMPLETE</span>
          </div>
          <h2 className="tac-reward-title">FIND SAFE GROUND</h2>
          <p className="tac-reward-sub">
            Environmental hazard mitigated • Safe baseline verified across sector
          </p>
        </div>

        {/* REWARDS GRID */}
        <div className="tac-reward-grid">
          {/* 1. ACHIEVEMENT */}
          <div className="tac-reward-card achievement-card">
            <div className="reward-icon">🎖️</div>
            <div className="reward-details">
              <span className="reward-type">CITIZEN ACHIEVEMENT UNLOCKED</span>
              <strong className="reward-name">SAFE GROUND</strong>
              <p className="reward-desc">
                Successfully navigated away from elevated radiation using environmental readings.
              </p>
            </div>
          </div>

          {/* 2. SURVIVAL POINTS */}
          <div className="tac-reward-card points-card">
            <div className="reward-icon">⭐</div>
            <div className="reward-details">
              <span className="reward-type">SURVIVAL CLEARANCE POINTS</span>
              <strong className="reward-name">+150 SURVIVAL PTS</strong>
              <p className="reward-desc">
                Total Survivor Score updated to 250 PTS in National Citizen Dossier.
              </p>
            </div>
          </div>

          {/* 3. SENSOR CAPABILITY UNLOCK */}
          <div className="tac-reward-card perk-card">
            <div className="reward-icon">🛡️</div>
            <div className="reward-details">
              <span className="reward-type">DEVICE CAPABILITY UPGRADE</span>
              <strong className="reward-name">SAFE ZONE MAPPING UNLOCKED</strong>
              <p className="reward-desc">
                GPS device now records and catalogs verified lower-risk green zones on tactical radar.
              </p>
            </div>
          </div>

          {/* 4. NEXT DIRECTIVE UNLOCK */}
          <div className="tac-reward-card unlock-card">
            <div className="reward-icon">💧</div>
            <div className="reward-details">
              <span className="reward-type">CAMPAIGN PROGRESSION</span>
              <strong className="reward-name">MISSION 03: THE WATER PROBLEM</strong>
              <p className="reward-desc">
                Next Directive unlocked in Chapter 1: Locate & test potable sealed aquifer.
              </p>
            </div>
          </div>
        </div>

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
            onClick={onContinue}
          >
            ❯ NEXT DIRECTIVE (M03)
          </button>
        </div>
      </div>
    </div>
  );
}
