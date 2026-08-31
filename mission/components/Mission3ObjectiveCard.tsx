"use client";

import React from "react";

interface Mission3ObjectiveCardProps {
  onStartSearch: () => void;
}

export default function Mission3ObjectiveCard({
  onStartSearch,
}: Mission3ObjectiveCardProps) {
  return (
    <div className="tac-dialogue-overlay">
      <div className="tac-objective-modal m3-objective-card">
        {/* HEADER */}
        <div className="tac-obj-header m3-obj-header">
          <div className="tac-obj-tag">CHAPTER 01 // DIRECTIVE 03</div>
          <h2 className="tac-obj-title">SECURE CLEAN WATER</h2>
          <span className="m3-obj-sub">SURVIVOR NETWORK ENVIRONMENTAL SURVEY</span>
        </div>

        {/* BODY PROTOCOL */}
        <div className="tac-obj-body">
          <div className="m3-protocol-title">FIELD DIRECTIVE PROTOCOL:</div>

          <div className="m3-protocol-list">
            <div className="m3-protocol-step">
              <div className="m3-step-num">01</div>
              <div className="m3-step-content">
                <strong>LOCATE DESIGNATED WATER SOURCE</strong>
                <p>Headquarters has flagged a nearby water source coordinates (WS-01) within 150–250m.</p>
              </div>
            </div>

            <div className="m3-protocol-step">
              <div className="m3-step-num">02</div>
              <div className="m3-step-content">
                <strong>APPROACH & SCAN ENVIRONMENTAL READINGS</strong>
                <p>Advance within 20m field scanning range to acquire digital radiation and contamination telemetry.</p>
              </div>
            </div>

            <div className="m3-protocol-step">
              <div className="m3-step-num">03</div>
              <div className="m3-step-content">
                <strong>TRANSMIT DATA TO HEADQUARTERS</strong>
                <p>Uplink sample telemetry to Overwatch for official verification and regional database update.</p>
              </div>
            </div>
          </div>

          <div className="m3-network-notice">
            <span className="m3-network-icon">🌐</span>
            <span>Your sample data will be cataloged for all regional survivors in Sector 01.</span>
          </div>
        </div>

        {/* FOOTER BUTTON */}
        <div className="tac-obj-footer">
          <button
            type="button"
            className="tac-begin-nav-btn m3-start-btn"
            onClick={onStartSearch}
          >
            BEGIN MISSION // LAUNCH SCANNER ❯
          </button>
        </div>
      </div>
    </div>
  );
}
