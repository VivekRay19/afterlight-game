"use client";

import React from "react";

interface Mission2AbortModalProps {
  onCancel: () => void;
  onConfirmAbort: () => void;
}

export default function Mission2AbortModal({
  onCancel,
  onConfirmAbort,
}: Mission2AbortModalProps) {
  return (
    <div className="tac-dialogue-overlay" onClick={onCancel}>
      <div className="tac-abort-modal" onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className="tac-abort-header">
          <div className="tac-abort-badge">
            <span className="abort-icon">⚠️</span>
            <span>ABORT DIRECTIVE</span>
          </div>
          <h2 className="tac-abort-title">ABORT MISSION 02?</h2>
        </div>

        {/* BODY */}
        <div className="tac-abort-body">
          <p className="tac-abort-text">
            Your current directive progress will be saved. You can re-enter this mission at any time from the Missions Hub.
          </p>
          <div className="tac-abort-stat-box">
            <div className="abort-stat">
              <span>ACTIVE DIRECTIVE</span>
              <strong>M02: FIND SAFE GROUND</strong>
            </div>
            <div className="abort-stat">
              <span>STATUS</span>
              <strong style={{ color: "#ffaa00" }}>IN PROGRESS</strong>
            </div>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="tac-abort-actions">
          <button
            type="button"
            className="tac-abort-continue-btn"
            onClick={onCancel}
          >
            CONTINUE MISSION ❯
          </button>
          <button
            type="button"
            className="tac-abort-confirm-btn"
            onClick={onConfirmAbort}
          >
            ABORT & RETURN TO GPS
          </button>
        </div>
      </div>
    </div>
  );
}
