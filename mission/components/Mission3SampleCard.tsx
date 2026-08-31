"use client";

import React from "react";

interface Mission3SampleCardProps {
  onTransmit: () => void;
}

export default function Mission3SampleCard({
  onTransmit,
}: Mission3SampleCardProps) {
  return (
    <div className="tac-dialogue-overlay">
      <div className="tac-objective-modal m3-sample-modal">
        {/* HEADER */}
        <div className="tac-obj-header m3-sample-header">
          <div className="m3-sample-badge">✓ SAMPLE DATA ACQUIRED</div>
          <h2 className="tac-obj-title">WATER SPECIMEN READINGS</h2>
          <span className="m3-obj-sub">FIELD SENSOR TELEMETRY // WS-01</span>
        </div>

        {/* SPECIMEN DATA GRID */}
        <div className="m3-sample-grid">
          <div className="m3-sample-data-card">
            <span className="m3-data-label">DESIGNATION</span>
            <strong className="m3-data-value">WATER SOURCE // WS-01</strong>
          </div>

          <div className="m3-sample-data-card">
            <span className="m3-data-label">RADIATION LEVEL</span>
            <strong className="m3-data-value" style={{ color: "#14e648" }}>
              1.42 µSv/h (LOW)
            </strong>
          </div>

          <div className="m3-sample-data-card">
            <span className="m3-data-label">CONTAMINATION INDEX</span>
            <strong className="m3-data-value" style={{ color: "#20eee4" }}>
              LOW (POTABLE RANGE)
            </strong>
          </div>

          <div className="m3-sample-data-card">
            <span className="m3-data-label">SAMPLE CONFIDENCE</span>
            <strong className="m3-data-value" style={{ color: "#14e648" }}>
              92% (VERIFIED)
            </strong>
          </div>

          <div className="m3-sample-data-card full-width">
            <span className="m3-data-label">ENVIRONMENTAL STATUS</span>
            <strong className="m3-data-value" style={{ color: "#ffd700" }}>
              AWAITING HEADQUARTERS VERIFICATION
            </strong>
          </div>
        </div>

        {/* NETWORK CONTRIBUTION NOTE */}
        <div className="m3-contribution-box">
          <span className="m3-contrib-icon">🌐</span>
          <p className="m3-contrib-text">
            Transmitting this reading will add verified clean water telemetry to the Regional Survivor Network database.
          </p>
        </div>

        {/* ACTION BUTTON */}
        <div className="tac-obj-footer">
          <button
            type="button"
            className="tac-begin-nav-btn m3-transmit-btn"
            onClick={onTransmit}
          >
            📡 TRANSMIT DATA TO HEADQUARTERS ❯
          </button>
        </div>
      </div>
    </div>
  );
}
