"use client";

import React from "react";

interface MissionObjectiveProps {
  onStartCalibration: () => void;
}

export default function MissionObjective({ onStartCalibration }: MissionObjectiveProps) {
  return (
    <div className="tac-objective-overlay">
      <div className="tac-objective-modal">
        {/* HEADER BAR */}
        <div className="tac-obj-header">
          <span className="tac-obj-tag">PRIMARY FIELD DIRECTIVE // CHAPTER 1</span>
          <h2 className="tac-obj-title">MISSION OBJECTIVE</h2>
          <span className="tac-obj-subtitle">REESTABLISH A STABLE SIGNAL</span>
        </div>

        {/* METRIC BADGE ROW */}
        <div className="tac-obj-metric-row">
          <div className="tac-obj-metric-card">
            <span className="tac-metric-label">DISTANCE REQUIRED</span>
            <strong className="tac-metric-value">100 METERS</strong>
          </div>

          <div className="tac-obj-metric-card">
            <span className="tac-metric-label">SECTOR CONDITION</span>
            <strong className="tac-metric-value" style={{ color: "#ffb703" }}>
              RADIATION ELEVATED
            </strong>
          </div>
        </div>

        {/* IN-GAME LESSON DIAGRAM */}
        <div className="tac-obj-flow-box">
          <div className="tac-flow-title">TACTICAL CAUSE & EFFECT PROTOCOL</div>
          <div className="tac-flow-steps">
            <div className="tac-flow-node">
              <span className="node-icon">☢</span>
              <span className="node-text">RADIATION HAZARD</span>
            </div>
            <span className="tac-flow-arrow">➔</span>
            <div className="tac-flow-node">
              <span className="node-icon">📡</span>
              <span className="node-text">SIGNAL UNSTABLE</span>
            </div>
            <span className="tac-flow-arrow">➔</span>
            <div className="tac-flow-node">
              <span className="node-icon">👣</span>
              <span className="node-text">MOVE 100 METERS</span>
            </div>
            <span className="tac-flow-arrow">➔</span>
            <div className="tac-flow-node highlight">
              <span className="node-icon">✓</span>
              <span className="node-text">SIGNAL STABILIZED</span>
            </div>
          </div>
        </div>

        {/* INSTRUCTIONS */}
        <div className="tac-obj-instructions">
          <p>
            Move physically <strong>100 meters away</strong> from your starting position. As your antenna clears the local radiation hotspot, your signal status will automatically transition from <strong>UNSTABLE</strong> to <strong>STABLE</strong>.
          </p>
        </div>

        {/* START CALIBRATION ACTION BUTTON */}
        <div className="tac-obj-actions">
          <button
            type="button"
            className="tac-obj-start-btn"
            onClick={onStartCalibration}
          >
            ⚡ START CALIBRATION & BEGIN TRACKING ❯
          </button>
        </div>
      </div>
    </div>
  );
}
