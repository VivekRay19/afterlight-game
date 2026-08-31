"use client";

import React from "react";

interface Mission4LastLocationModalProps {
  onAcknowledge: () => void;
}

export default function Mission4LastLocationModal({
  onAcknowledge,
}: Mission4LastLocationModalProps) {
  return (
    <div className="m4-modal-backdrop">
      <div className="m4-briefing-card alert-state">
        {/* TRANSMISSION HEADER */}
        <div className="m4-briefing-header alert">
          <div className="m4-header-left">
            <span className="m4-comm-ping-dot alert" />
            <span className="m4-channel-tag">142.85 MHz // BEACON CARRIER LOST</span>
          </div>
          <span className="m4-security-badge alert">LAST KNOWN LOCATION</span>
        </div>

        {/* COMMANDER AVATAR & CALLSIGN */}
        <div className="m4-commander-row">
          <div className="m4-avatar-box alert">
            <span className="m4-avatar-icon">⚠️</span>
          </div>
          <div className="m4-commander-info">
            <span className="m4-rank-title">COMMANDER VANCE // SECTOR OVERWATCH</span>
            <span className="m4-target-sub" style={{ color: "#ff3b69" }}>
              CARRIER DROPOUT AT 147.65 MHz
            </span>
          </div>
        </div>

        {/* CINEMATIC DIALOGUE DISPLAY */}
        <div className="m4-dialogue-viewport">
          <div className="m4-dialogue-bubble alert">
            <p className="m4-dialogue-text">
              &quot;We&apos;ve lost the beacon carrier. The device must have exhausted its final auxiliary cell.&quot;
            </p>
            <p className="m4-dialogue-text" style={{ marginTop: "8px" }}>
              &quot;You&apos;re standing right at the last known location. Search the immediate vicinity on foot. They cannot have traveled far.&quot;
            </p>
          </div>
        </div>

        {/* OBJECTIVE REMINDER */}
        <div className="m4-briefing-objective-box alert">
          <div className="m4-obj-title-row">
            <span className="m4-obj-icon">🔍</span>
            <strong>DIRECTIVE UPDATE: SEARCH SURROUNDING 20M AREA</strong>
          </div>
          <p className="m4-obj-desc">
            Advance around the perimeter to detect short-range radio residue from the stranded survivor&apos;s field device.
          </p>
        </div>

        {/* ACTION BUTTON */}
        <div className="m4-briefing-footer">
          <button
            type="button"
            className="m4-briefing-action-btn alert"
            onClick={onAcknowledge}
          >
            🔍 SEARCH AREA ON FOOT ❯
          </button>
        </div>
      </div>
    </div>
  );
}
