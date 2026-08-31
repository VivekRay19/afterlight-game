"use client";

import React, { useEffect, useState } from "react";

interface Mission3ScanSequenceProps {
  onScanComplete: () => void;
}

const SCAN_STEPS = [
  { text: "CALIBRATING SENSOR...", progress: 20, num: "0.14 µSv/h" },
  { text: "READING RADIATION TELEMETRY...", progress: 45, num: "1.42 µSv/h" },
  { text: "CHECKING ENVIRONMENTAL CONDITIONS...", progress: 70, num: "PH 7.2 // SAFE" },
  { text: "ANALYZING SAMPLE DATA...", progress: 90, num: "CONFIDENCE: 92%" },
  { text: "SPECIMEN ACQUIRED // UPLINK READY...", progress: 100, num: "COMPLETE" },
];

export default function Mission3ScanSequence({
  onScanComplete,
}: Mission3ScanSequenceProps) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev < SCAN_STEPS.length - 1) {
          return prev + 1;
        } else {
          clearInterval(timer);
          setTimeout(() => {
            onScanComplete();
          }, 800);
          return prev;
        }
      });
    }, 750);

    return () => clearInterval(timer);
  }, [onScanComplete]);

  const currentStep = SCAN_STEPS[stepIndex];

  return (
    <div className="tac-dialogue-overlay">
      <div className="tac-objective-modal m3-scan-modal">
        {/* HEADER */}
        <div className="tac-obj-header m3-scan-header">
          <div className="tac-obj-tag">FIELD SENSOR // DIAGNOSTIC MODE</div>
          <h2 className="tac-obj-title">ENVIRONMENTAL ANALYSIS</h2>
          <span className="m3-obj-sub">WATER SOURCE SPECIMEN // WS-01</span>
        </div>

        {/* SCANNER VISUALIZER */}
        <div className="m3-scan-visualizer">
          <div className="m3-radar-spinner">
            <div className="m3-radar-sweep" />
            <div className="m3-radar-crosshair" />
            <div className="m3-radar-core">🔬</div>
          </div>

          <div className="m3-scan-telemetry-box">
            <span className="m3-scan-step-text">{currentStep.text}</span>
            <span className="m3-scan-num-text">{currentStep.num}</span>
          </div>

          {/* PROGRESS BAR */}
          <div className="m3-scan-progress-track">
            <div
              className="m3-scan-progress-fill"
              style={{ width: `${currentStep.progress}%` }}
            />
          </div>

          <div className="m3-scan-pct-row">
            <span>DIAGNOSTIC SAMPLING</span>
            <strong>{currentStep.progress}%</strong>
          </div>
        </div>

        {/* STATUS FOOTER */}
        <div className="m3-scan-footer">
          <span className="m3-scan-live-pulse">● HOLD FIELD DEVICE LEVEL</span>
        </div>
      </div>
    </div>
  );
}
