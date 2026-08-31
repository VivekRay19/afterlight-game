"use client";

import React from "react";

interface SafeAreaIdentifiedModalProps {
  radiationValue: number;
  onContinue: () => void;
}

export default function SafeAreaIdentifiedModal({
  radiationValue,
  onContinue,
}: SafeAreaIdentifiedModalProps) {
  return (
    <div className="tac-dialogue-overlay" onClick={onContinue}>
      <div
        className="tac-alert-modal safe-area-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="safe-area-header">
          <div className="safe-area-badge">
            <span className="safe-check">✓</span>
            <span className="safe-tag">TACTICAL SCAN CONFIRMED</span>
          </div>
          <h2 className="safe-area-title">RADIATION LEVEL DECREASED</h2>
          <span className="safe-area-sub">ENVIRONMENTAL BASELINE NORMALIZED</span>
        </div>

        {/* METRICS GRID */}
        <div className="safe-area-grid">
          <div className="safe-metric-card">
            <span className="safe-metric-label">CURRENT AREA STATUS</span>
            <strong className="safe-metric-val safe-green">LOW RADIATION</strong>
            <span className="safe-metric-sub">{radiationValue.toFixed(2)} µSv/h (SAFE THRESHOLD)</span>
          </div>

          <div className="safe-metric-card">
            <span className="safe-metric-label">COMMUNICATION SIGNAL</span>
            <strong className="safe-metric-val safe-cyan">100% STABLE</strong>
            <span className="safe-metric-sub">SATELLITE DOWNLINK RESTORED</span>
          </div>
        </div>

        {/* EXPLANATION */}
        <div className="safe-area-banner">
          <p>
            <strong>YOU ARE NOW IN A LOWER-RISK AREA.</strong>
            <br />
            You successfully navigated away from the elevated radiation sector by evaluating your field device&apos;s live readings and trend indicators.
          </p>
        </div>

        {/* ACTIONS */}
        <div className="safe-area-footer">
          <button
            type="button"
            className="safe-continue-btn"
            onClick={onContinue}
          >
            RECEIVE COMMANDER DEBRIEF ❯
          </button>
        </div>
      </div>
    </div>
  );
}
