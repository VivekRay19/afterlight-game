"use client";

import React from "react";

interface Mission2ObjectiveProps {
  onStartScanning: () => void;
}

export default function Mission2Objective({ onStartScanning }: Mission2ObjectiveProps) {
  return (
    <div className="tac-dialogue-overlay" onClick={onStartScanning}>
      <div className="tac-objective-modal" onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className="tac-obj-header">
          <div className="tac-obj-badge">
            <span className="obj-dot">●</span>
            <span>DIRECTIVE 02 BRIEFING</span>
          </div>
          <h2 className="tac-obj-title">FIND LOWER RADIATION</h2>
          <p className="tac-obj-subtitle">
            Environmental Navigation Puzzle • No Fixed Waypoints
          </p>
        </div>

        {/* PRIMARY DIRECTIVE */}
        <div className="tac-obj-box">
          <div className="tac-obj-tag">PRIMARY DIRECTIVE</div>
          <div className="tac-obj-text">
            <strong>Move away from the elevated radiation contamination area.</strong>
            <br />
            Use your field device&apos;s live <strong>Radiation Level</strong> and <strong>Trend Indicator</strong> (↑ INCREASING / ↓ DECREASING) to discover which direction leads to safer terrain.
          </div>
        </div>

        {/* NAVIGATION PHILOSOPHY DIAGRAM */}
        <div className="tac-protocol-diagram">
          <div className="protocol-step danger">
            <span className="step-num">01</span>
            <strong>ELEVATED READINGS</strong>
            <small>Area is unsafe</small>
          </div>

          <div className="protocol-arrow">➔</div>

          <div className="protocol-step check">
            <span className="step-num">02</span>
            <strong>MONITOR TREND</strong>
            <small>Observe ↑ or ↓</small>
          </div>

          <div className="protocol-arrow">➔</div>

          <div className="protocol-step move">
            <span className="step-num">03</span>
            <strong>CHANGE COURSE</strong>
            <small>Follow decreasing values</small>
          </div>

          <div className="protocol-arrow">➔</div>

          <div className="protocol-step safe">
            <span className="step-num">04</span>
            <strong>REACH LOW ZONE</strong>
            <small>Hold for 5s to verify</small>
          </div>
        </div>

        {/* THRESHOLD TARGETS */}
        <div className="tac-target-row">
          <div className="target-item">
            <span>STARTING CONDITION</span>
            <strong style={{ color: "#ff9b26" }}>ELEVATED (~2.85 µSv/h)</strong>
          </div>
          <div className="target-item">
            <span>TARGET REQUIREMENT</span>
            <strong style={{ color: "#14e648" }}>LOW (&lt; 0.50 µSv/h) + 5s HOLD</strong>
          </div>
        </div>

        {/* START SCANNING BUTTON */}
        <div className="tac-obj-footer">
          <button
            type="button"
            className="tac-start-calibration-btn"
            onClick={onStartScanning}
          >
            START ENVIRONMENTAL SCAN ❯
          </button>
        </div>
      </div>
    </div>
  );
}
