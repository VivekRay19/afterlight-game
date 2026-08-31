"use client";

import React from "react";

interface Mission4RewardModalProps {
  friendAdded: boolean;
  onProceedToChapterComplete: () => void;
}

export default function Mission4RewardModal({
  friendAdded,
  onProceedToChapterComplete,
}: Mission4RewardModalProps) {
  return (
    <div className="m4-modal-backdrop">
      <div className="m4-reward-card">
        {/* TOP STATUS TAG */}
        <div className="m4-reward-top-badge">
          <span className="m4-success-pulse-dot" />
          <span>DIRECTIVE 04 // EVALUATION APPROVED</span>
        </div>

        {/* MISSION COMPLETE TITLE */}
        <div className="m4-reward-header">
          <span className="m4-chapter-title">CHAPTER 01 // DIRECTIVE 04</span>
          <h2 className="m4-reward-main-title">THE LOST SIGNAL</h2>
          <div className="m4-reward-status-chip">
            <span>✓ MISSION COMPLETE // SURVIVOR LOCATED</span>
          </div>
        </div>

        {/* CITIZEN SUMMARY & RELATIONSHIP STATUS */}
        <div className="m4-reward-summary-grid">
          <div className="m4-summary-card">
            <span className="m4-card-label">SURVIVOR LOCATED</span>
            <strong className="m4-card-val">KAELEN VANE</strong>
            <span className="m4-card-sub">ID: SV-482913</span>
          </div>

          <div className="m4-summary-card">
            <span className="m4-card-label">RELATIONSHIP REGISTER</span>
            <strong
              className="m4-card-val"
              style={{ color: friendAdded ? "#14e648" : "#ffaa00" }}
            >
              {friendAdded ? "ALLY NETWORK" : "CONTACT ONLY"}
            </strong>
            <span className="m4-card-sub">
              {friendAdded ? "✓ HINTS UNLOCKED" : "🔒 HINTS LOCKED"}
            </span>
          </div>
        </div>

        {/* REWARDS BREAKDOWN */}
        <div className="m4-rewards-list">
          <div className="m4-reward-item">
            <div className="m4-item-left">
              <span className="m4-item-icon">⚡</span>
              <div>
                <strong className="m4-item-title">+250 SURVIVAL POINTS</strong>
                <p className="m4-item-sub">Total SP Synchronized to ESA Central Node</p>
              </div>
            </div>
            <span className="m4-item-badge points">+250 SP</span>
          </div>

          <div className="m4-reward-item">
            <div className="m4-item-left">
              <span className="m4-item-icon">🎖️</span>
              <div>
                <strong className="m4-item-title">ACHIEVEMENT: NOT ALONE</strong>
                <p className="m4-item-sub">&quot;Located a stranded survivor and restored contact.&quot;</p>
              </div>
            </div>
            <span className="m4-item-badge achievement">UNLOCKED</span>
          </div>
        </div>

        {/* COMMANDER VOICE-OVER QUOTE */}
        <div className="m4-commander-quote-box">
          <div className="m4-quote-avatar">🎙️</div>
          <p className="m4-quote-text">
            &quot;Good work out there. You tracked the carrier and found them. Remember this: in the wasteland ahead, surviving completely alone won&apos;t be enough.&quot;
          </p>
        </div>

        {/* FOOTER ACTION */}
        <div className="m4-reward-footer">
          <button
            type="button"
            className="m4-primary-complete-btn"
            onClick={onProceedToChapterComplete}
          >
            🏆 COMPLETE CHAPTER 01 ❯
          </button>
        </div>
      </div>
    </div>
  );
}
