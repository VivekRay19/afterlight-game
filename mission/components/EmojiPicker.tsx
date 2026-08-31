"use client";

import React, { useState, useRef, useEffect } from "react";

export const EMOJI_LIST = [
  // Tactical & Survival
  { emoji: "☢️", label: "Radiation", category: "survival" },
  { emoji: "☣️", label: "Biohazard", category: "survival" },
  { emoji: "🛡️", label: "Shield", category: "survival" },
  { emoji: "📡", label: "Signal Beacon", category: "survival" },
  { emoji: "📍", label: "Rendezvous Pin", category: "survival" },
  { emoji: "💧", label: "Potable Water", category: "survival" },
  { emoji: "🎒", label: "Supplies Gear", category: "survival" },
  { emoji: "⚠️", label: "Danger Warning", category: "survival" },
  { emoji: "🆘", label: "SOS Distress", category: "survival" },
  { emoji: "🔋", label: "Battery Power", category: "survival" },
  { emoji: "⚡", label: "Quantum Energy", category: "survival" },
  { emoji: "🗺️", label: "Sector Map", category: "survival" },
  { emoji: "🔦", label: "Flashlight", category: "survival" },
  { emoji: "💊", label: "Medical Stim", category: "survival" },
  { emoji: "🏕️", label: "Safe Zone Camp", category: "survival" },
  { emoji: "🤖", label: "Tactical Rover", category: "survival" },
  { emoji: "👤", label: "Survivor Contact", category: "survival" },
  { emoji: "🧑‍🚀", label: "Hazmat Scout", category: "survival" },

  // Expressions & Actions
  { emoji: "🤝", label: "Ally Handshake", category: "reactions" },
  { emoji: "👍", label: "Affirmative", category: "reactions" },
  { emoji: "👎", label: "Negative", category: "reactions" },
  { emoji: "🫡", label: "Commander Salute", category: "reactions" },
  { emoji: "👋", label: "Transmission Wave", category: "reactions" },
  { emoji: "👀", label: "Eyes on Target", category: "reactions" },
  { emoji: "💀", label: "Lethal Area", category: "reactions" },
  { emoji: "🔥", label: "Hazard Fire", category: "reactions" },
  { emoji: "💥", label: "Shockwave Blast", category: "reactions" },
  { emoji: "🚨", label: "Emergency Alarm", category: "reactions" },
  { emoji: "🛑", label: "Halt Movement", category: "reactions" },
  { emoji: "❤️", label: "Vital Signs OK", category: "reactions" },
  { emoji: "🏃", label: "Evacuate Fast", category: "reactions" },
  { emoji: "🎯", label: "Objective Target", category: "reactions" },
  { emoji: "⏳", label: "Standby Delay", category: "reactions" },
  { emoji: "💬", label: "Radio Message", category: "reactions" },
  { emoji: "💯", label: "100% Verified", category: "reactions" },
  { emoji: "😊", label: "Friendly Smile", category: "reactions" },
  { emoji: "😎", label: "Mission Ready", category: "reactions" },
];

interface EmojiPickerProps {
  onSelectEmoji: (emoji: string) => void;
  onClose: () => void;
}

export default function EmojiPicker({ onSelectEmoji, onClose }: EmojiPickerProps) {
  const [filter, setFilter] = useState<"all" | "survival" | "reactions">("all");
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
          <span className="emoji-picker-icon">😀</span>
          <span className="emoji-picker-title">
            EMOJI TRANSMITTER ({EMOJI_LIST.length})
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
          ALL ({EMOJI_LIST.length})
        </button>
        <button
          type="button"
          className={`emoji-tab-pill ${filter === "survival" ? "active" : ""}`}
          onClick={() => setFilter("survival")}
        >
          SURVIVAL
        </button>
        <button
          type="button"
          className={`emoji-tab-pill ${filter === "reactions" ? "active" : ""}`}
          onClick={() => setFilter("reactions")}
        >
          REACTIONS
        </button>
      </div>

      <div className="emoji-picker-grid">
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
