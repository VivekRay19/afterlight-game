"use client";

import React from "react";

export type RadiationState = "LOW" | "MODERATE" | "ELEVATED" | "HIGH";
export type RadiationTrend = "INCREASING" | "STABLE" | "DECREASING";

interface RadiationMeterProps {
  level: RadiationState;
  trend: RadiationTrend;
  value: number; // in µSv/h
  compact?: boolean;
}

export default function RadiationMeter({
  level,
  trend,
  value,
  compact = false,
}: RadiationMeterProps) {
  // Determine block fill count (out of 10)
  let activeBlocks = 7;
  let themeColor = "#ffaa00"; // default amber for ELEVATED
  let glowColor = "rgba(255, 170, 0, 0.4)";
  let badgeClass = "trend-stable";

  if (level === "LOW") {
    activeBlocks = 2;
    themeColor = "#14e648";
    glowColor = "rgba(20, 230, 72, 0.4)";
  } else if (level === "MODERATE") {
    activeBlocks = 4;
    themeColor = "#c2ff38";
    glowColor = "rgba(194, 255, 56, 0.4)";
  } else if (level === "ELEVATED") {
    activeBlocks = 7;
    themeColor = "#ff9b26";
    glowColor = "rgba(255, 155, 38, 0.5)";
  } else if (level === "HIGH") {
    activeBlocks = 10;
    themeColor = "#ff3b69";
    glowColor = "rgba(255, 59, 105, 0.7)";
  }

  // Trend formatting
  let trendIcon = "→";
  let trendLabel = "STABLE";
  let trendColor = "#c2ff38";

  if (trend === "INCREASING") {
    trendIcon = "↑";
    trendLabel = "INCREASING";
    trendColor = "#ff3b69";
    badgeClass = "trend-increasing";
  } else if (trend === "DECREASING") {
    trendIcon = "↓";
    trendLabel = "DECREASING";
    trendColor = "#14e648";
    badgeClass = "trend-decreasing";
  }

  return (
    <div
      className={`rad-meter-container ${level.toLowerCase()} ${compact ? "compact" : ""}`}
      style={{
        borderColor: themeColor,
        boxShadow: `0 0 16px ${glowColor}`,
      }}
    >
      {/* HEADER: TITLE + EXACT TELEMETRY */}
      <div className="rad-meter-header">
        <div className="rad-meter-title-box">
          <span className="rad-meter-subtag">ENVIRONMENTAL GEIGER SENSOR</span>
          <strong className="rad-meter-title" style={{ color: themeColor }}>
            RADIATION LEVEL: {level}
          </strong>
        </div>

        <div className="rad-meter-value-box">
          <span className="rad-meter-units">DOSIMETER</span>
          <span className="rad-meter-number" style={{ color: themeColor }}>
            {value.toFixed(2)} <small>µSv/h</small>
          </span>
        </div>
      </div>

      {/* SEGMENTED 10-BLOCK VISUAL METER */}
      <div className="rad-meter-segments-bar">
        {Array.from({ length: 10 }).map((_, idx) => {
          const isFilled = idx < activeBlocks;
          return (
            <div
              key={idx}
              className={`rad-meter-segment ${isFilled ? "filled" : "empty"}`}
              style={{
                backgroundColor: isFilled ? themeColor : "rgba(255, 255, 255, 0.06)",
                boxShadow: isFilled ? `0 0 8px ${glowColor}` : "none",
              }}
            />
          );
        })}
      </div>

      {/* FOOTER: TREND BADGE + SENSOR ADVICE */}
      <div className="rad-meter-footer">
        <div
          className={`rad-trend-badge ${badgeClass}`}
          style={{
            borderColor: trendColor,
            color: trendColor,
          }}
        >
          <span className="rad-trend-arrow">{trendIcon}</span>
          <span className="rad-trend-text">TREND: {trendLabel}</span>
        </div>

        <div className="rad-meter-state-desc">
          {level === "LOW" && "SAFE BASELINE // NOMINAL BACKGROUND RADIATION"}
          {level === "MODERATE" && "MONITOR READINGS // MOVING TOWARD THRESHOLD"}
          {level === "ELEVATED" && "HAZARD DETECTED // NAVIGATE AWAY FROM CONTAMINATION"}
          {level === "HIGH" && "CRITICAL EXPOSURE // TURN BACK IMMEDIATELY"}
        </div>
      </div>
    </div>
  );
}
