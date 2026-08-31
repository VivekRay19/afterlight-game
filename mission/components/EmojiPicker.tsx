"use client";

import React, { useRef, useEffect } from "react";

export const EMOJI_LIST = [
  { emoji: "💧", label: "Hydration Refuel", description: "Drink water / Hydration log" },
  { emoji: "🚶", label: "Physical Steps / Movement", description: "Active outdoor walking" },
  { emoji: "🧘", label: "Mindful Pause & Posture", description: "60s posture & breathing reset" },
  { emoji: "📍", label: "Rendezvous Beacon / Meetup", description: "Deploy meetup point for walk" },
  { emoji: "🔋", label: "Energy & Vitality Level", description: "Rested & ready for activity" },
  { emoji: "🤝", label: "Ally Support & Check-In", description: "Peer encouragement check-in" },
  { emoji: "☀️", label: "Outdoor Sunlight & Air", description: "Fresh air / outdoor exposure" },
  { emoji: "🎯", label: "Daily Goal Completed", description: "Physical milestone achieved" },
  { emoji: "⚠️", label: "Sedentary / Fatigue Alert", description: "Urgent screen break needed" },
  { emoji: "💚", label: "Vital Signs Optimal", description: "High mental & physical mood" },
];

interface EmojiPickerProps {
  onSelectEmoji: (emoji: string) => void;
  onClose: () => void;
}

export default function EmojiPicker({ onSelectEmoji, onClose }: EmojiPickerProps) {
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [onClose]);

  return (
    <div
      className="emoji-picker-popover"
      ref={pickerRef}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="emoji-picker-header">
        <div className="emoji-picker-title-row">
          <span className="emoji-picker-icon">💚</span>
          <span className="emoji-picker-title">
            WELLNESS EMOJI TRANSMITTER (10)
          </span>
        </div>
        <button
          type="button"
          className="emoji-picker-close-btn"
          onClick={onClose}
          title="Close Emoji Picker"
        >
          ✕
        </button>
      </div>

      <div style={{ fontSize: "9px", color: "#8fa896", padding: "0 2px" }}>
        SELECT FROM THE 10 OFFICIAL WELLNESS & SURVIVAL GLYPHS:
      </div>

      <div
        className="emoji-picker-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: "8px",
          padding: "4px 0",
        }}
      >
        {EMOJI_LIST.map((item, idx) => (
          <button
            key={idx}
            type="button"
            className="emoji-item-btn"
            title={`${item.label} — ${item.description}`}
            onClick={() => onSelectEmoji(item.emoji)}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "2px",
              padding: "8px 4px",
            }}
          >
            <span className="emoji-glyph" style={{ fontSize: "22px" }}>
              {item.emoji}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
