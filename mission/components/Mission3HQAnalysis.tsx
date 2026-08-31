"use client";

import React, { useEffect, useState } from "react";

interface Mission3HQAnalysisProps {
  onContinueToDebrief: () => void;
}

export default function Mission3HQAnalysis({
  onContinueToDebrief,
}: Mission3HQAnalysisProps) {
  const [analysisStage, setAnalysisStage] = useState<"evaluating" | "approved">("evaluating");

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnalysisStage("approved");
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="tac-dialogue-overlay">
      <div className="tac-objective-modal m3-hq-modal">
        {/* HEADER */}
        <div className="tac-obj-header m3-hq-header">
          <div className="m3-hq-badge">
            {analysisStage === "evaluating" ? "● ANALYZING SAMPLE DATA..." : "✓ VERIFICATION COMPLETE"}
          </div>
          <h2 className="tac-obj-title">HEADQUARTERS ANALYSIS</h2>
          <span className="m3-obj-sub">SECTOR 01 OVERWATCH EVALUATION // WS-01</span>
        </div>

        {/* ANALYSIS CHECKLIST */}
        <div className="m3-hq-body">
          <div className="m3-hq-results-list">
            <div className="m3-hq-result-row">
              <span className="m3-hq-label">WATER RADIATION</span>
              <strong className="m3-hq-val" style={{ color: "#14e648" }}>
                1.42 µSv/h [LOW] ✓
              </strong>
            </div>

            <div className="m3-hq-result-row">
              <span className="m3-hq-label">CONTAMINATION INDEX</span>
              <strong className="m3-hq-val" style={{ color: "#14e648" }}>
                POTABLE [SAFE] ✓
              </strong>
            </div>

            <div className="m3-hq-result-row">
              <span className="m3-hq-label">SAMPLE CONFIDENCE</span>
              <strong className="m3-hq-val" style={{ color: "#20eee4" }}>
                92% [VALIDATED] ✓
              </strong>
            </div>

            <div className="m3-hq-result-row final-status">
              <span className="m3-hq-label">OFFICIAL SOURCE STATUS</span>
              <strong
                className={`m3-hq-status-badge ${analysisStage === "approved" ? "approved" : "review"}`}
              >
                {analysisStage === "approved" ? "APPROVED // POTABLE" : "UNDER REVIEW..."}
              </strong>
            </div>
          </div>

          {/* REGIONAL WATER DATABASE INTEGRATION CARD */}
          {analysisStage === "approved" && (
            <div className="m3-regional-db-card">
              <div className="m3-db-header">
                <span className="m3-db-icon">🌐</span>
                <span className="m3-db-title">REGIONAL SURVIVOR WATER NETWORK</span>
              </div>
              <div className="m3-db-grid">
                <div>
                  <span className="m3-db-sub">SOURCE ID:</span>
                  <strong>WS-01</strong>
                </div>
                <div>
                  <span className="m3-db-sub">STATUS:</span>
                  <strong style={{ color: "#14e648" }}>VERIFIED</strong>
                </div>
                <div>
                  <span className="m3-db-sub">UPDATED:</span>
                  <strong>JUST NOW</strong>
                </div>
                <div>
                  <span className="m3-db-sub">RADIATION:</span>
                  <strong style={{ color: "#14e648" }}>LOW</strong>
                </div>
              </div>
              <p className="m3-db-note">
                “Your reading has been added to the regional survivor database. Other survivors in Sector 01 will now be able to safely use this water source.”
              </p>
            </div>
          )}
        </div>

        {/* ACTION BUTTON */}
        <div className="tac-obj-footer">
          <button
            type="button"
            className="tac-begin-nav-btn m3-debrief-btn"
            disabled={analysisStage !== "approved"}
            onClick={onContinueToDebrief}
          >
            {analysisStage === "approved" ? "PROCEED TO COMMANDER DEBRIEF ❯" : "EVALUATING SPECIMEN..."}
          </button>
        </div>
      </div>
    </div>
  );
}
