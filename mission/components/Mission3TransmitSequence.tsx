"use client";

import React, { useEffect, useState } from "react";

interface Mission3TransmitSequenceProps {
  onTransmissionComplete: () => void;
}

const TRANSMIT_STEPS = [
  { text: "UPLINK INITIALIZING...", packet: "PACKET 01/05", status: "WEAK", pct: 20 },
  { text: "SENDING RADIATION SPECTRUM...", packet: "PACKET 02/05", status: "UNSTABLE", pct: 40 },
  { text: "SIGNAL INTERRUPTED // RECALIBRATING...", packet: "RETRYING PACKET 03...", status: "UNSTABLE", pct: 55 },
  { text: "RECONNECTED // TRANSMITTING BIO-SAMPLE...", packet: "PACKET 04/05", status: "STABLE", pct: 80 },
  { text: "UPLINK CONFIRMED // FINAL HANDSHAKE...", packet: "PACKET 05/05", status: "STABLE", pct: 100 },
];

export default function Mission3TransmitSequence({
  onTransmissionComplete,
}: Mission3TransmitSequenceProps) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev < TRANSMIT_STEPS.length - 1) {
          return prev + 1;
        } else {
          clearInterval(timer);
          setTimeout(() => {
            onTransmissionComplete();
          }, 900);
          return prev;
        }
      });
    }, 850);

    return () => clearInterval(timer);
  }, [onTransmissionComplete]);

  const current = TRANSMIT_STEPS[stepIndex];

  return (
    <div className="tac-dialogue-overlay">
      <div className="tac-objective-modal m3-transmit-modal">
        {/* HEADER */}
        <div className="tac-obj-header m3-transmit-header">
          <div className="tac-obj-tag">ENCRYPTED LONG-RANGE UPLINK</div>
          <h2 className="tac-obj-title">DATA TRANSMISSION</h2>
          <span className="m3-obj-sub">DESTINATION: SECTOR OVERWATCH HEADQUARTERS</span>
        </div>

        {/* TRANSMISSION ANIMATION */}
        <div className="m3-transmit-visualizer">
          <div className="m3-uplink-signal-row">
            <div className="m3-antenna-icon">📡</div>
            <div className="m3-signal-waves">
              <span className={`m3-wave-bar ${stepIndex >= 0 ? "active" : ""}`} />
              <span className={`m3-wave-bar ${stepIndex >= 1 ? "active" : ""}`} />
              <span className={`m3-wave-bar ${stepIndex >= 2 ? "glitch" : ""}`} />
              <span className={`m3-wave-bar ${stepIndex >= 3 ? "active" : ""}`} />
              <span className={`m3-wave-bar ${stepIndex >= 4 ? "active" : ""}`} />
            </div>
            <div className="m3-hq-icon">🏢</div>
          </div>

          <div className="m3-transmit-telemetry-box">
            <span className="m3-transmit-step-text">{current.text}</span>
            <div className="m3-transmit-sub-row">
              <strong className="m3-transmit-packet">{current.packet}</strong>
              <span className={`m3-transmit-status-chip ${current.status.toLowerCase()}`}>
                COMMS: {current.status}
              </span>
            </div>
          </div>

          {/* PROGRESS TRACK */}
          <div className="m3-scan-progress-track">
            <div
              className="m3-scan-progress-fill"
              style={{ width: `${current.pct}%`, background: current.status === "UNSTABLE" ? "#ffaa00" : "#20eee4" }}
            />
          </div>

          <div className="m3-scan-pct-row">
            <span>UPLINK PROGRESS</span>
            <strong>{current.pct}%</strong>
          </div>
        </div>

        <div className="m3-scan-footer">
          <span className="m3-scan-live-pulse">● MAINTAIN SATELLITE LINE OF SIGHT</span>
        </div>
      </div>
    </div>
  );
}
