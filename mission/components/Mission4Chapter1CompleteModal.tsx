"use client";

import React, { useState } from "react";

interface Mission4Chapter1CompleteModalProps {
  friendAdded: boolean;
  onReturnToGps: () => void;
  onReplayMission: () => void;
}

export default function Mission4Chapter1CompleteModal({
  friendAdded,
  onReturnToGps,
  onReplayMission,
}: Mission4Chapter1CompleteModalProps) {
  const [showTeaser, setShowTeaser] = useState(false);

  return (
    <div className="m4-modal-backdrop">
      <div className="m4-chapter1-card">
        {/* CHAPTER 1 BANNER */}
        <div className="m4-chapter-celebration-header">
          <div className="m4-celebration-tag">GRAND FINALE ARCHIVE</div>
          <h1 className="m4-celebration-title">CHAPTER 01 COMPLETE</h1>
          <span className="m4-celebration-sub">&quot;THE FIRST SIGNAL&quot;</span>
        </div>

        {/* THANK YOU FOR PLAYING SECTION */}
        <div className="m4-thankyou-box">
          <div className="m4-thankyou-badge">✨ SURVIVOR COMMENDATION</div>
          <h2 className="m4-thankyou-title">THANK YOU FOR PLAYING!</h2>
          <p className="m4-thankyou-text">
            You have endured the initial nuclear fallout, recalibrated critical satellite telemetry, secured emergency hydration, and re-established contact across the survivor frequency.
          </p>
          <div className="m4-chapter-end-pill">
            ★ THIS CONCLUDES CHAPTER 1: THE FIRST SIGNAL ★
          </div>
        </div>

        {/* 4 COMPLETED DIRECTIVES CHECKLIST */}
        <div className="m4-missions-checklist">
          <div className="m4-mission-check-row">
            <span className="m4-check-mark">✓</span>
            <span className="m4-check-code">MISSION 01:</span>
            <span className="m4-check-name">CALIBRATION // FIND THE SIGNAL</span>
          </div>
          <div className="m4-mission-check-row">
            <span className="m4-check-mark">✓</span>
            <span className="m4-check-code">MISSION 02:</span>
            <span className="m4-check-name">FIND SAFE GROUND // RADIATION HAZARD</span>
          </div>
          <div className="m4-mission-check-row">
            <span className="m4-check-mark">✓</span>
            <span className="m4-check-code">MISSION 03:</span>
            <span className="m4-check-name">SECURE CLEAN WATER // RESOURCE SURVEY</span>
          </div>
          <div className="m4-mission-check-row">
            <span className="m4-check-mark">✓</span>
            <span className="m4-check-code">MISSION 04:</span>
            <span className="m4-check-name">THE LOST SIGNAL // STRANDED SURVIVOR</span>
          </div>
        </div>

        {/* CHAPTER SUMMARY STATS */}
        <div className="m4-chapter-stats-grid">
          <div className="m4-stat-card">
            <span className="m4-stat-label">TOTAL CHAPTER SP</span>
            <strong className="m4-stat-val">+700 SP</strong>
          </div>

          <div className="m4-stat-card">
            <span className="m4-stat-label">NETWORK LINK</span>
            <strong className="m4-stat-val" style={{ color: "#14e648" }}>
              CONNECTED
            </strong>
          </div>

          <div className="m4-stat-card">
            <span className="m4-stat-label">RECRUITED ALLY</span>
            <strong
              className="m4-stat-val"
              style={{ color: friendAdded ? "#14e648" : "#8fa896" }}
            >
              {friendAdded ? "KAELEN VANE" : "NONE"}
            </strong>
          </div>

          <div className="m4-stat-card">
            <span className="m4-stat-label">HINT ENGINE</span>
            <strong
              className="m4-stat-val"
              style={{ color: friendAdded ? "#14e648" : "#ff3b69" }}
            >
              {friendAdded ? "UNLOCKED" : "LOCKED"}
            </strong>
          </div>
        </div>

        {/* 4 ACHIEVEMENTS BADGES ROW */}
        <div className="m4-achievements-row">
          <span className="m4-ach-pill">🎖️ SIGNAL STABILIZED</span>
          <span className="m4-ach-pill">🎖️ SAFE GROUND</span>
          <span className="m4-ach-pill">🎖️ FIELD SURVEYOR</span>
          <span className="m4-ach-pill">🎖️ NOT ALONE</span>
        </div>

        {/* SPECIAL ATTRIBUTION & CREDITS CARD (KURZGESAGT) */}
        <div className="m4-credits-attribution-card">
          <div className="m4-credits-header">
            <span className="m4-credits-icon">🎬</span>
            <div>
              <span className="m4-credits-tag">OPENING CINEMATICS ATTRIBUTION</span>
              <strong className="m4-credits-channel-name">KURZGESAGT – IN A NUTSHELL</strong>
            </div>
          </div>
          <p className="m4-credits-desc">
            The two opening cinematic sequence clips (Nuclear Detonation & Commander Awakening sequence) were created by the acclaimed YouTube channel <strong>Kurzgesagt – In a Nutshell</strong>.
          </p>
          <a
            href="https://www.youtube.com/@kurzgesagt"
            target="_blank"
            rel="noopener noreferrer"
            className="m4-youtube-channel-btn"
          >
            <span className="m4-yt-icon">▶</span>
            <span>VISIT KURZGESAGT ON YOUTUBE</span>
            <span className="m4-yt-external">↗</span>
          </a>
        </div>

        {/* CHAPTER 2 TEASER ACCORDION */}
        {!showTeaser ? (
          <div className="m4-teaser-trigger-row">
            <button
              type="button"
              className="m4-teaser-trigger-btn"
              onClick={() => setShowTeaser(true)}
            >
              ⚡ INCOMING TRANSMISSION // INTERCEPT FREQUENCY ❯
            </button>
          </div>
        ) : (
          <div className="m4-teaser-revealed-box">
            <div className="m4-teaser-alert-header">
              <span className="m4-teaser-ping-dot" />
              <strong>UNSCHEDULED TRANSMISSION INTERCEPT // 168.40 MHz</strong>
            </div>

            <div className="m4-teaser-signals-count">
              <span className="m4-signals-num">03</span>
              <span className="m4-signals-label">NEW UNKNOWN SIGNALS DETECTED IN ADJACENT SECTORS</span>
            </div>

            <p className="m4-teaser-quote">
              &quot;We&apos;ve been detecting more signals... You&apos;re not the only survivor out there looking for others. Prepare your field device.&quot;
            </p>

            <div className="m4-chapter2-preview-badge">
              <span className="m4-c2-label">COMING NEXT</span>
              <h3 className="m4-c2-title">CHAPTER 02 // THE NETWORK</h3>
            </div>
          </div>
        )}

        {/* NAVIGATION ACTIONS */}
        <div className="m4-chapter-actions-row">
          <button
            type="button"
            className="m4-btn-return-gps"
            onClick={onReturnToGps}
          >
            🧭 RETURN TO GPS DEVICE
          </button>
          <button
            type="button"
            className="m4-btn-replay"
            onClick={onReplayMission}
          >
            🔄 REPLAY MISSION 04
          </button>
        </div>
      </div>
    </div>
  );
}
