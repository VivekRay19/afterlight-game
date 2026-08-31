"use client";

import React, { useState, useRef, useEffect } from "react";

export const EMOJI_LIST = [
  { emoji: "💧", label: "Hydration Refuel", category: "wellness" },
  { emoji: "🚶", label: "Physical Steps / Movement", category: "activity" },
  { emoji: "🧘", label: "Mindful Pause & Posture", category: "wellness" },
  { emoji: "📍", label: "Rendezvous Beacon / Meetup", category: "activity" },
  { emoji: "🔋", label: "Energy & Vitality Level", category: "wellness" },
  { emoji: "🤝", label: "Ally Support & Check-In", category: "social" },
  { emoji: "☀️", label: "Outdoor Sunlight & Air", category: "activity" },
  { emoji: "🎯", label: "Daily Goal Completed", category: "activity" },
  { emoji: "⚠️", label: "Sedentary / Fatigue Alert", category: "wellness" },
  { emoji: "💚", label: "Vital Signs Optimal", category: "social" },
];

interface EmojiPickerProps {
  onSelectEmoji: (emoji: string) => void;
  onClose: () => void;
}

export default function EmojiPicker({ onSelectEmoji, onClose }: EmojiPickerProps) {
  const [filter, setFilter] = useState<"all" | "activity" | "wellness" | "social">("all");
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

  const filteredEmojis =
    filter === "all" ? EMOJI_LIST : EMOJI_LIST.filter((item) => item.category === filter);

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
            TACTICAL EMOJI TRANSMITTER (10)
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

      <div className="emoji-picker-tabs">
        <button
          type="button"
          className={`emoji-tab-pill ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          ALL (10)
        </button>
        <button
          type="button"
          className={`emoji-tab-pill ${filter === "activity" ? "active" : ""}`}
          onClick={() => setFilter("activity")}
        >
          ACTIVITY
        </button>
        <button
          type="button"
          className={`emoji-tab-pill ${filter === "wellness" ? "active" : ""}`}
          onClick={() => setFilter("wellness")}
        >
          WELLNESS
        </button>
        <button
          type="button"
          className={`emoji-tab-pill ${filter === "social" ? "active" : ""}`}
          onClick={() => setFilter("social")}
        >
          SOCIAL
        </button>
      </div>

      <div className="emoji-picker-grid" style={{ gridTemplateColumns: "repeat(5, 1fr)" }}>
        {filteredEmojis.map((item, idx) => (
          <button
            key={idx}
            type="button"
            className="emoji-item-btn"
            title={`${item.label} (${item.emoji})`}
            onClick={() => onSelectEmoji(item.emoji)}
          >
            <span className="emoji-glyph">{item.emoji}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
