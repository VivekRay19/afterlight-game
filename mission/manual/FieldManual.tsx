"use client";

import React, { useState } from "react";
import {
  MANUAL_SECTIONS,
  SURVIVOR_RULES,
  ManualSection,
  SurvivorRule,
} from "./manualData";
import { MissionState } from "../missionTypes";

interface FieldManualProps {
  survivor?: {
    name: string;
    survivor_id: string;
  } | null;
  missionState?: MissionState;
  onNavigateTab?: (tab: string) => void;
}

type ManualViewMode = "index" | "page" | "rules" | "field_rule";

export default function FieldManual({
  survivor,
  missionState,
  onNavigateTab,
}: FieldManualProps) {
  const [viewMode, setViewMode] = useState<ManualViewMode>("index");
  const [selectedSectionId, setSelectedSectionId] = useState<string>("device");
  const [selectedRuleIndex, setSelectedRuleIndex] = useState<number>(0);
  const [filterCategory, setFilterCategory] = useState<
    "all" | "core" | "rules" | "advanced"
  >("all");

  const survivorName = survivor?.name || "CITIZEN SURVIVOR";
  const survivorId = survivor?.survivor_id || "SV-ACTIVE";
  const completedMissions = missionState?.completedMissions || [];

  // Check if a manual section is unlocked
  const isSectionUnlocked = (section: ManualSection): boolean => {
    if (section.isLockedDefault) return false;
    if (!section.requiresMission) return true;
    return completedMissions.includes(section.requiresMission);
  };

  // Navigable list of unlocked sections
  const accessibleSections = MANUAL_SECTIONS.filter((s) => isSectionUnlocked(s));

  const currentSection =
    MANUAL_SECTIONS.find((s) => s.id === selectedSectionId) ||
    MANUAL_SECTIONS[0];

  const currentSectionIndex = accessibleSections.findIndex(
    (s) => s.id === currentSection.id
  );

  const handleOpenSection = (sectionId: string) => {
    const target = MANUAL_SECTIONS.find((s) => s.id === sectionId);
    if (!target) return;
    if (!isSectionUnlocked(target)) return;
    setSelectedSectionId(sectionId);
    setViewMode("page");
  };

  const handlePrevSection = () => {
    if (currentSectionIndex > 0) {
      const prev = accessibleSections[currentSectionIndex - 1];
      setSelectedSectionId(prev.id);
    }
  };

  const handleNextSection = () => {
    if (currentSectionIndex < accessibleSections.length - 1) {
      const next = accessibleSections[currentSectionIndex + 1];
      setSelectedSectionId(next.id);
    } else {
      // Transition to Survivor Rules or Field Rule
      setViewMode("rules");
    }
  };

  /* =========================================================
     RENDER DIAGRAM HELPERS
  ========================================================= */
  const renderDiagram = (type?: string) => {
    switch (type) {
      case "device":
        return (
          <div className="manual-diagram-box">
            <div className="diagram-header">
              <span className="diagram-tag">SCHEMATIC: TCND-7 HARDWARE ARCHITECTURE</span>
              <span className="diagram-status">SYS // READY</span>
            </div>
            <div className="device-diagram-grid">
              <div className="diagram-cell primary">
                <span className="diagram-cell-icon">🛰️</span>
                <strong>ORBITAL TRANSCEIVER</strong>
                <small>Dual-Band 142.85 / 168.40 MHz</small>
              </div>
              <div className="diagram-cell">
                <span className="diagram-cell-icon">☢️</span>
                <strong>DOSIMETER ARRAY</strong>
                <small>Dual Geiger-Müller Chamber</small>
              </div>
              <div className="diagram-cell">
                <span className="diagram-cell-icon">🧭</span>
                <strong>MOTION SENSORS</strong>
                <small>3-Axis Inertial Gyroscope</small>
              </div>
              <div className="diagram-cell primary">
                <span className="diagram-cell-icon">🔒</span>
                <strong>QUANTUM CIPHER</strong>
                <small>256-Bit Hardware Encrypt</small>
              </div>
            </div>
          </div>
        );

      case "gps":
        return (
          <div className="manual-diagram-box">
            <div className="diagram-header">
              <span className="diagram-tag">DIAGNOSTIC: GEOSPATIAL FIX ENGINE</span>
              <span className="diagram-status active">● SATELLITE SYNC</span>
            </div>
            <div className="gps-diag-display">
              <div className="gps-diag-row">
                <span>ORBITAL CONSTELLATION:</span>
                <strong style={{ color: "#14e648" }}>LOCKED (12 SATELLITES)</strong>
              </div>
              <div className="gps-diag-row">
                <span>BEACON PROXIMITY TRIGGER:</span>
                <strong style={{ color: "#20eee4" }}>35 METERS (AUTO-LINK)</strong>
              </div>
              <div className="gps-diag-row">
                <span>STEP-BY-STEP WALKING ROUTE:</span>
                <strong style={{ color: "#c2ff38" }}>ENABLED (GOOGLE MAPS STYLE)</strong>
              </div>
            </div>
          </div>
        );

      case "radiation":
        return (
          <div className="manual-diagram-box">
            <div className="diagram-header">
              <span className="diagram-tag">SPECTRUM: DOSIMETER THRESHOLDS & TRENDS</span>
              <span className="diagram-status warning">☢ ACTIVE SENSOR</span>
            </div>
            <div className="radiation-diag-scale">
              <div className="rad-scale-item low">
                <span className="rad-scale-lvl">LOW</span>
                <strong>&lt; 0.50 µSv/h</strong>
                <small>Baseline Safe Zone</small>
              </div>
              <div className="rad-scale-item mod">
                <span className="rad-scale-lvl">MODERATE</span>
                <strong>0.50 - 1.20</strong>
                <small>Cautionary Transit</small>
              </div>
              <div className="rad-scale-item elevated">
                <span className="rad-scale-lvl">ELEVATED</span>
                <strong>1.20 - 2.50</strong>
                <small>Evacuate Promptly</small>
              </div>
              <div className="rad-scale-item high">
                <span className="rad-scale-lvl">HIGH</span>
                <strong>&gt; 2.50 µSv/h</strong>
                <small>Immediate Danger</small>
              </div>
            </div>
            <div className="rad-trends-row">
              <span className="trend-item dec">↓ DECREASING (SAFE HEADING)</span>
              <span className="trend-item sta">→ STABLE (BASELINE)</span>
              <span className="trend-item inc">↑ INCREASING (TURNING TO DANGER)</span>
            </div>
          </div>
        );

      case "comms":
        return (
          <div className="manual-diagram-box">
            <div className="diagram-header">
              <span className="diagram-tag">PROTOCOL: 256-BIT ENCRYPTED QUANTUM LINK</span>
              <span className="diagram-status">FREQ 142.85 MHz</span>
            </div>
            <div className="comms-diag-matrix">
              <div className="comms-status-card stable">
                <strong>● STABLE</strong>
                <span>Full two-way audio & direct messaging</span>
              </div>
              <div className="comms-status-card weak">
                <strong>● WEAK</strong>
                <span>Packet jitter occurring, maintain bearing</span>
              </div>
              <div className="comms-status-card unstable">
                <strong>● UNSTABLE</strong>
                <span>Heavy ionization noise interference</span>
              </div>
              <div className="comms-status-card lost">
                <strong>● LOST</strong>
                <span>Carrier drop, relocate to elevated ground</span>
              </div>
            </div>
          </div>
        );

      case "id":
        return (
          <div className="manual-diagram-box">
            <div className="diagram-header">
              <span className="diagram-tag">CREDENTIAL: NATIONAL REGISTER CITIZEN DOSSIER</span>
              <span className="diagram-status">ESA // VERIFIED</span>
            </div>
            <div className="id-diag-card">
              <div className="id-card-top">
                <div className="id-card-avatar">👤</div>
                <div>
                  <div className="id-card-name">{survivorName.toUpperCase()}</div>
                  <div className="id-card-code">{survivorId}</div>
                </div>
              </div>
              <div className="id-card-footer">
                <span>SECURITY CLEARANCE: LEVEL 1 CITIZEN</span>
                <span style={{ color: "#ff3b69" }}>PASSWORD IS CONFIDENTIAL</span>
              </div>
            </div>
          </div>
        );

      case "rewards":
        return (
          <div className="manual-diagram-box">
            <div className="diagram-header">
              <span className="diagram-tag">MATRIX: FIELD PERKS & SENSOR CAPABILITIES</span>
              <span className="diagram-status">STATUS MATRIX</span>
            </div>
            <div className="rewards-diag-grid">
              <div className={`reward-diag-pill ${completedMissions.includes("M1C1") ? "active" : ""}`}>
                🎖️ SIGNAL STABILIZED
              </div>
              <div className={`reward-diag-pill ${completedMissions.includes("M2C1") ? "active" : ""}`}>
                ☢️ ENVIRONMENTAL GEIGER SCAN
              </div>
              <div className={`reward-diag-pill ${completedMissions.includes("M2C1") ? "active" : ""}`}>
                🛡️ SAFE ZONE MAPPING
              </div>
              <div className={`reward-diag-pill ${completedMissions.includes("M3C1") ? "active" : ""}`}>
                💧 POTABLE WATER RADAR
              </div>
              <div className={`reward-diag-pill ${completedMissions.includes("M4C1") ? "active" : ""}`}>
                📡 SURVIVOR NETWORK LVL 1
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  /* =========================================================
     VIEW: 1. MAIN FIELD MANUAL INDEX
  ========================================================= */
  if (viewMode === "index") {
    return (
      <div className="manual-container">
        {/* MANUAL TOP HEADER */}
        <div className="manual-header-card">
          <div className="manual-header-main">
            <div className="manual-header-badge-row">
              <span className="manual-doc-badge">DOCUMENT: ESA-SFM-2026</span>
              <span className="manual-authority-badge">EMERGENCY SURVIVAL AUTHORITY</span>
            </div>
            <h1 className="manual-main-title">SURVIVOR FIELD MANUAL</h1>
            <p className="manual-sub-title">
              Official operating manual and tactical survival guidelines stored in your TCND-7 device.
            </p>
          </div>

          <div className="manual-header-status-box">
            <div className="manual-stat-row">
              <span>STATUS:</span>
              <strong style={{ color: "#14e648" }}>● ACTIVE</strong>
            </div>
            <div className="manual-stat-row">
              <span>CITIZEN:</span>
              <strong>{survivorName}</strong>
            </div>
            <div className="manual-stat-row">
              <span>IDENTIFIER:</span>
              <strong style={{ color: "#20eee4", fontFamily: "ui-monospace, monospace" }}>
                {survivorId}
              </strong>
            </div>
            <div className="manual-stat-row">
              <span>CLEARANCE:</span>
              <strong>LEVEL 1 CITIZEN</strong>
            </div>
          </div>
        </div>

        {/* QUICK JUMP SHORTCUTS BAR */}
        <div className="manual-filter-bar">
          <button
            type="button"
            className={`manual-filter-btn ${filterCategory === "all" ? "active" : ""}`}
            onClick={() => setFilterCategory("all")}
          >
            📋 ALL TOPICS ({MANUAL_SECTIONS.length})
          </button>
          <button
            type="button"
            className={`manual-filter-btn ${filterCategory === "core" ? "active" : ""}`}
            onClick={() => setFilterCategory("core")}
          >
            ⚙️ CORE SYSTEMS (08)
          </button>
          <button
            type="button"
            className={`manual-filter-btn ${filterCategory === "rules" ? "active" : ""}`}
            onClick={() => {
              setViewMode("rules");
              setSelectedRuleIndex(0);
            }}
          >
            📜 SURVIVOR RULES (10)
          </button>
          <button
            type="button"
            className={`manual-filter-btn ${filterCategory === "advanced" ? "active" : ""}`}
            onClick={() => setFilterCategory("advanced")}
          >
            ⚡ UNLOCKED INTEL
          </button>
          <button
            type="button"
            className="manual-filter-btn field-rule-btn"
            onClick={() => setViewMode("field_rule")}
          >
            ★ FIELD RULE
          </button>
        </div>

        {/* TABLE OF CONTENTS LIST */}
        <div className="manual-index-grid">
          {/* SECTION 1: CORE MANUAL SYSTEMS */}
          {(filterCategory === "all" || filterCategory === "core") && (
            <div className="manual-category-group">
              <div className="manual-category-header">
                <span className="cat-icon">⚙️</span>
                <span className="cat-title">CORE DEVICE & SURVIVAL SYSTEMS</span>
                <span className="cat-count">8 ENTRIES</span>
              </div>

              <div className="manual-entries-list">
                {MANUAL_SECTIONS.filter((s) => s.category === "core").map((sec) => {
                  const unlocked = isSectionUnlocked(sec);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      className={`manual-entry-card ${unlocked ? "unlocked" : "locked"}`}
                      onClick={() => handleOpenSection(sec.id)}
                    >
                      <div className="entry-card-left">
                        <div className="entry-card-num">{sec.code}</div>
                        <div className="entry-card-info">
                          <strong className="entry-card-title">{sec.title}</strong>
                          <span className="entry-card-sub">{sec.subtitle}</span>
                        </div>
                      </div>

                      <div className="entry-card-right">
                        <span className="entry-badge-pill">{sec.badge}</span>
                        <span className="entry-arrow">❯</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 2: SURVIVOR RULES PREVIEW */}
          {(filterCategory === "all" || filterCategory === "rules") && (
            <div className="manual-category-group">
              <div className="manual-category-header">
                <span className="cat-icon">📜</span>
                <span className="cat-title">SURVIVOR RULES // 10 ESSENTIAL DIRECTIVES</span>
                <button
                  type="button"
                  className="cat-open-all-btn"
                  onClick={() => setViewMode("rules")}
                >
                  OPEN RULES MANUAL ❯
                </button>
              </div>

              <div className="rules-preview-grid">
                {SURVIVOR_RULES.map((rule, idx) => (
                  <div
                    key={rule.number}
                    className="rule-preview-card"
                    onClick={() => {
                      setSelectedRuleIndex(idx);
                      setViewMode("rules");
                    }}
                  >
                    <div className="rule-card-header">
                      <span className="rule-num">{rule.number}</span>
                      <span className="rule-badge">{rule.badge}</span>
                    </div>
                    <strong className="rule-title">{rule.title}</strong>
                    <p className="rule-quote">&quot;{rule.quote}&quot;</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 3: EXPANDABLE ADVANCED INTEL */}
          {(filterCategory === "all" || filterCategory === "advanced") && (
            <div className="manual-category-group">
              <div className="manual-category-header">
                <span className="cat-icon">⚡</span>
                <span className="cat-title">FIELD OPERATIONS & ADVANCED INTEL</span>
                <span className="cat-count">CAMPAIGN UNLOCKS</span>
              </div>

              <div className="manual-entries-list">
                {MANUAL_SECTIONS.filter((s) => s.category === "advanced").map((sec) => {
                  const unlocked = isSectionUnlocked(sec);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      className={`manual-entry-card ${unlocked ? "unlocked" : "locked"}`}
                      onClick={() => {
                        if (unlocked) handleOpenSection(sec.id);
                      }}
                      disabled={!unlocked}
                    >
                      <div className="entry-card-left">
                        <div className="entry-card-num">
                          {unlocked ? sec.code : "🔒"}
                        </div>
                        <div className="entry-card-info">
                          <strong className="entry-card-title">
                            {unlocked ? sec.title : `${sec.title} (LOCKED)`}
                          </strong>
                          <span className="entry-card-sub">
                            {unlocked ? sec.subtitle : "Requires further campaign directive progression"}
                          </span>
                        </div>
                      </div>

                      <div className="entry-card-right">
                        <span className={`entry-badge-pill ${unlocked ? "unlocked" : "locked"}`}>
                          {unlocked ? sec.badge : "🔒 LOCKED"}
                        </span>
                        {unlocked && <span className="entry-arrow">❯</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* FOOTER ACTION BANNER */}
        <div className="manual-index-footer">
          <button
            type="button"
            className="manual-field-rule-hero-btn"
            onClick={() => setViewMode("field_rule")}
          >
            <span className="hero-btn-badge">★ FINAL SURVIVOR PRINCIPLE</span>
            <strong className="hero-btn-title">VIEW THE GRAND FIELD RULE ❯</strong>
            <span className="hero-btn-sub">The core philosophy that guides all survivor decisions</span>
          </button>
        </div>
      </div>
    );
  }

  /* =========================================================
     VIEW: 2. DEDICATED MANUAL PAGE VIEW
  ========================================================= */
  if (viewMode === "page") {
    return (
      <div className="manual-container">
        {/* PAGE TOP NAV BAR */}
        <div className="manual-page-topbar">
          <button
            type="button"
            className="manual-back-index-btn"
            onClick={() => setViewMode("index")}
          >
            ❮ RETURN TO MANUAL CONTENTS
          </button>

          <div className="manual-doc-tracker">
            <span>ENTRY {currentSectionIndex + 1} OF {accessibleSections.length}</span>
          </div>
        </div>

        {/* MAIN MANUAL PAGE CARD */}
        <div className="manual-page-card">
          {/* CARD HEADER */}
          <div className="manual-page-header">
            <div className="manual-page-meta">
              <span className="manual-page-code">{currentSection.code}</span>
              <span className="manual-page-badge">{currentSection.badge}</span>
            </div>
            <h2 className="manual-page-title">{currentSection.title}</h2>
            <p className="manual-page-subtitle">{currentSection.subtitle}</p>
          </div>

          {/* SUMMARY CALLOUT */}
          <div className="manual-page-summary-box">
            <span className="summary-icon">💡</span>
            <div className="summary-text">{currentSection.content.summary}</div>
          </div>

          {/* TECHNICAL SCHEMATIC / DIAGNOSTIC */}
          {renderDiagram(currentSection.content.diagramType)}

          {/* PARAGRAPHS */}
          <div className="manual-page-body-text">
            {currentSection.content.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {/* HIGHLIGHTS */}
          {currentSection.content.highlights && (
            <div className="manual-highlights-card">
              <div className="highlights-title">KEY SYSTEM HIGHLIGHTS:</div>
              <ul className="highlights-list">
                {currentSection.content.highlights.map((h, idx) => (
                  <li key={idx}>
                    <span className="hl-check">✓</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* TECHNICAL DATA SPECS TABLE */}
          {currentSection.content.technicalData && (
            <div className="manual-specs-table">
              <div className="specs-table-title">OPERATIONAL TELEMETRY PARAMETERS</div>
              <div className="specs-table-grid">
                {currentSection.content.technicalData.map((d, idx) => (
                  <div key={idx} className="spec-item">
                    <span className="spec-label">{d.label}</span>
                    <strong className={`spec-value ${d.status || ""}`}>{d.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WARNING / TIP CALLOUT */}
          {currentSection.content.callout && (
            <div className={`manual-callout-box ${currentSection.content.callout.type}`}>
              <div className="callout-header">
                <span>
                  {currentSection.content.callout.type === "warning"
                    ? "⚠️ HAZARD WARNING"
                    : currentSection.content.callout.type === "important"
                    ? "🚨 CRITICAL DIRECTIVE"
                    : "💡 TACTICAL TIP"}
                </span>
                <strong>{currentSection.content.callout.title}</strong>
              </div>
              <p className="callout-text">{currentSection.content.callout.text}</p>
            </div>
          )}

          {/* BOTTOM NAVIGATION BUTTONS */}
          <div className="manual-page-nav-row">
            <button
              type="button"
              className="manual-page-nav-btn prev"
              disabled={currentSectionIndex === 0}
              onClick={handlePrevSection}
            >
              ❮ PREVIOUS ENTRY
            </button>

            <button
              type="button"
              className="manual-page-nav-btn index"
              onClick={() => setViewMode("index")}
            >
              📋 CONTENTS
            </button>

            <button
              type="button"
              className="manual-page-nav-btn next"
              onClick={handleNextSection}
            >
              {currentSectionIndex === accessibleSections.length - 1
                ? "SURVIVOR RULES ❯"
                : "NEXT ENTRY ❯"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     VIEW: 3. SURVIVOR RULES (10 DIRECTIVES)
  ========================================================= */
  if (viewMode === "rules") {
    const rule = SURVIVOR_RULES[selectedRuleIndex] || SURVIVOR_RULES[0];
    return (
      <div className="manual-container">
        {/* TOP BAR */}
        <div className="manual-page-topbar">
          <button
            type="button"
            className="manual-back-index-btn"
            onClick={() => setViewMode("index")}
          >
            ❮ RETURN TO MANUAL CONTENTS
          </button>

          <button
            type="button"
            className="manual-field-rule-btn-small"
            onClick={() => setViewMode("field_rule")}
          >
            ★ VIEW FIELD RULE ❯
          </button>
        </div>

        {/* RULES HERO CARD */}
        <div className="manual-rules-card">
          <div className="manual-rules-header">
            <span className="rules-header-tag">ESA CITIZEN CODE</span>
            <h2 className="rules-header-title">THE 10 SURVIVOR RULES</h2>
            <p className="rules-header-sub">
              Core operating principles for staying alive across the post-nuclear wasteland.
            </p>
          </div>

          {/* RULE STEPPER SELECTOR */}
          <div className="rules-stepper-bar">
            {SURVIVOR_RULES.map((r, idx) => (
              <button
                key={r.number}
                type="button"
                className={`rule-stepper-pill ${idx === selectedRuleIndex ? "active" : ""}`}
                onClick={() => setSelectedRuleIndex(idx)}
              >
                0{idx + 1}
              </button>
            ))}
          </div>

          {/* FOCUSED RULE SHOWCASE */}
          <div className="focused-rule-display">
            <div className="focused-rule-meta">
              <span className="focused-rule-num">{rule.number}</span>
              <span className="focused-rule-badge">{rule.badge}</span>
            </div>

            <h3 className="focused-rule-title">{rule.title}</h3>

            <div className="focused-rule-quote-box">
              <p className="focused-rule-quote">&quot;{rule.quote}&quot;</p>
            </div>

            <div className="focused-rule-elaboration">
              <div className="elaboration-label">TACTICAL ELABORATION:</div>
              <p className="elaboration-text">{rule.elaboration}</p>
            </div>
          </div>

          {/* RULES NAVIGATION */}
          <div className="rules-nav-row">
            <button
              type="button"
              className="rules-nav-btn"
              disabled={selectedRuleIndex === 0}
              onClick={() => setSelectedRuleIndex((prev) => Math.max(0, prev - 1))}
            >
              ❮ PREVIOUS RULE
            </button>

            <span className="rules-counter">
              RULE {selectedRuleIndex + 1} OF {SURVIVOR_RULES.length}
            </span>

            <button
              type="button"
              className="rules-nav-btn"
              onClick={() => {
                if (selectedRuleIndex < SURVIVOR_RULES.length - 1) {
                  setSelectedRuleIndex((prev) => prev + 1);
                } else {
                  setViewMode("field_rule");
                }
              }}
            >
              {selectedRuleIndex === SURVIVOR_RULES.length - 1
                ? "VIEW FIELD RULE ★"
                : "NEXT RULE ❯"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     VIEW: 4. FIELD RULE (SPECIAL GRAND DIRECTIVE)
  ========================================================= */
  return (
    <div className="manual-container">
      {/* TOP BAR */}
      <div className="manual-page-topbar">
        <button
          type="button"
          className="manual-back-index-btn"
          onClick={() => setViewMode("index")}
        >
          ❮ RETURN TO MANUAL CONTENTS
        </button>

        <button
          type="button"
          className="manual-back-index-btn"
          onClick={() => setViewMode("rules")}
        >
          📜 SURVIVOR RULES
        </button>
      </div>

      {/* SPECIAL FIELD RULE CARD */}
      <div className="manual-field-rule-grand-card">
        <div className="field-rule-glowing-crest">
          <div className="field-rule-symbol">☢</div>
          <span className="field-rule-authority">EMERGENCY SURVIVAL AUTHORITY // CITIZEN DIRECTIVE</span>
        </div>

        <div className="field-rule-badge-chip">SUPREME FIELD MANDATE</div>

        <h1 className="field-rule-statement-primary">
          THE DEVICE GIVES YOU INFORMATION.
        </h1>

        <h2 className="field-rule-statement-secondary">
          YOU MAKE THE DECISION.
        </h2>

        <div className="field-rule-divider-line" />

        <p className="field-rule-creed">
          No automated computer, sensor threshold, or satellite relay will live your life for you.
          In the wasteland, instruments observe the physics—but your character and caution determine your survival.
        </p>

        {/* SIX PILLARS OF SURVIVAL */}
        <div className="field-rule-pillars-grid">
          <div className="pillar-card">
            <span className="pillar-icon">🧭</span>
            <strong>EXPLORE</strong>
            <small>Chart safe paths</small>
          </div>
          <div className="pillar-card">
            <span className="pillar-icon">👁️</span>
            <strong>OBSERVE</strong>
            <small>Read environmental signs</small>
          </div>
          <div className="pillar-card">
            <span className="pillar-icon">🛡️</span>
            <strong>VERIFY</strong>
            <small>Test water & baseline ground</small>
          </div>
          <div className="pillar-card">
            <span className="pillar-icon">📡</span>
            <strong>COMMUNICATE</strong>
            <small>Keep frequency locked</small>
          </div>
          <div className="pillar-card">
            <span className="pillar-icon">🤝</span>
            <strong>HELP</strong>
            <small>Support allied survivors</small>
          </div>
          <div className="pillar-card primary">
            <span className="pillar-icon">✨</span>
            <strong>SURVIVE</strong>
            <small>Endure into the light</small>
          </div>
        </div>

        <div className="field-rule-stamp-footer">
          <div>DOCUMENT CLASSIFICATION: PERMANENT CITIZEN ARCHIVE</div>
          <div>REGISTERED SURVIVOR: {survivorName.toUpperCase()} ({survivorId})</div>
        </div>

        <div className="field-rule-actions">
          <button
            type="button"
            className="field-rule-return-btn"
            onClick={() => setViewMode("index")}
          >
            📋 RETURN TO MANUAL INDEX
          </button>
          {onNavigateTab && (
            <button
              type="button"
              className="field-rule-radar-btn"
              onClick={() => onNavigateTab("map")}
            >
              🧭 DEPLOY TO RADAR MAP
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
