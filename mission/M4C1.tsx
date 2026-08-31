"use client";

import React, { useState } from "react";
import { MissionState, resetMission, saveMissionState } from "./missionTypes";
import Mission4Chapter1CompleteModal from "./components/Mission4Chapter1CompleteModal";
import EmojiPicker from "./components/EmojiPicker";

interface M4C1Props {
  missionState: MissionState;
  onUpdateState: (newState: MissionState) => void;
  onNavigateToMap: () => void;
  onOpenCommsWithBot: () => void;
  survivorName: string;
}

type BotMessage = {
  id: string;
  sender: "player" | "bot";
  text: string;
  timestamp: string;
};

export default function M4C1({
  missionState,
  onUpdateState,
  onNavigateToMap,
  onOpenCommsWithBot,
  survivorName,
}: M4C1Props) {
  const isCompleted = missionState.completedMissions.includes("M4C1");
  const isM3Completed = missionState.completedMissions.includes("M3C1");
  const [replayToast, setReplayToast] = useState(false);
  const [showFinale, setShowFinale] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const initialBotMsg: BotMessage = {
    id: "bot-init",
    sender: "bot",
    text: `[EMERGENCY TACTICAL RELAY] Signal acquired from citizen ${survivorName.toUpperCase()}. I am ECHO-7, an automated Tactical Survivor Rover deployed in Sector 4. I can provide survival clues, hazard analysis, and sector guidance. Transmit your message to establish link.`,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };

  const [inputMsg, setInputMsg] = useState("");
  const [messages, setMessages] = useState<BotMessage[]>([initialBotMsg]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = (customText?: string) => {
    const textToSend = (customText || inputMsg).trim();
    if (!textToSend) return;

    const userMsg: BotMessage = {
      id: `usr-${Date.now()}`,
      sender: "player",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMsg("");
    setIsTyping(true);

    // Complete Mission 4 on first handshake
    if (!isCompleted) {
      const updated: MissionState = {
        ...missionState,
        completedMissions: Array.from(new Set([...missionState.completedMissions, "M4C1"])),
        m4Progress: {
          contactedSurvivorId: "SV-381204",
          handshakeCompleted: true,
        },
        unlockedPerks: {
          ...missionState.unlockedPerks,
          survivorNetworkLvl1: true,
        },
      };
      onUpdateState(updated);
      saveMissionState(updated);
    }

    // Bot intelligence reply
    setTimeout(() => {
      let botResponse = "";
      const lower = textToSend.toLowerCase();

      if (lower.includes("clue") || lower.includes("mission") || lower.includes("help") || lower.includes("next")) {
        botResponse = "TACTICAL CLUE: You have established stable telemetry and confirmed clean water. Deploy Rendezvous Beacons on your Map to guide human survivors to your safe zone, or switch to the Survivors Scanner to link companion IDs.";
      } else if (lower.includes("radiation") || lower.includes("geiger") || lower.includes("safe")) {
        botResponse = "DOSIMETER REPORT: Heavy fallout concentrates in low-lying gutters, roof runoff, and exposed soil. Maintain distance from contaminated hotspots (above 1.5 µSv/h) and stay within shielded masonry structures.";
      } else if (lower.includes("water") || lower.includes("drink") || lower.includes("source")) {
        botResponse = "WATER ADVISORY: Never drink surface rainwater directly after a blast. Sealed subterranean aquifers and deep wells provide the safest potable hydration. Boiling kills bacteria, but only distillation or certified carbon filtration removes dissolved radioactive iodine.";
      } else if (lower.includes("beacon") || lower.includes("map")) {
        botResponse = "BEACON PROTOCOL: Tap any coordinate on your Map to drop an emergency signal. Other nearby survivors will receive proximity alerts within 35 meters and can calculate Google Maps-style walking routes to your position.";
      } else {
        botResponse = `Link confirmed, Citizen ${survivorName}. Signal frequency 142.85 MHz is locked. Keep your communication device powered. I will monitor sector hazards and relay incoming survivor distress broadcasts.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: botResponse,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setIsTyping(false);
    }, 900);
  };

  const handleReplayMission = () => {
    setMessages([initialBotMsg]);
    setInputMsg("");
    const updated = resetMission("M4C1", missionState);
    onUpdateState(updated);
    saveMissionState(updated);
    setReplayToast(true);
    setTimeout(() => setReplayToast(false), 2500);
  };

  return (
    <div className="mission-detail-container">
      {/* REPLAY TOAST NOTIFICATION */}
      {replayToast && (
        <div className="mission-replay-toast">
          🔄 MISSION 04 RESET: Rover radio handshake reset and frequency reopened.
        </div>
      )}

      {/* MISSION HEADER */}
      <div className="mission-header-bar">
        <div className="mission-header-left">
          <span className="mission-tag-pill">CHAPTER 1 // THE FIRST SIGNAL</span>
          <h2 className="mission-title-text">MISSION 04: STAY CONNECTED</h2>
          <span className="mission-subtitle-text">QUANTUM RADIO HANDSHAKE // ECHO-7 SURVIVOR ROVER</span>
        </div>
        <div className="mission-status-badge-row">
          <div className="mission-status-badge">
            {isCompleted ? (
              <span className="mission-badge-completed">✓ 256-BIT LINK VERIFIED</span>
            ) : !isM3Completed ? (
              <span className="mission-badge-locked">🔒 LOCKED (COMPLETE M3 FIRST)</span>
            ) : (
              <span className="mission-badge-active">● FREQUENCY OPEN (AWAITING INPUT)</span>
            )}
          </div>
          <button
            type="button"
            className="mission-replay-header-btn"
            onClick={handleReplayMission}
            title="Restart rover comms handshake"
          >
            🔄 REPLAY MISSION
          </button>
        </div>
      </div>

      {/* COMMANDER AUDIO TRANSMISSION BOX */}
      <div className="mission-commander-card">
        <div className="mission-commander-header">
          <div className="mission-commander-avatar">🎙️</div>
          <div>
            <div className="mission-commander-rank">CMDR. VANCE // SECTOR 4 COMMAND</div>
            <div className="mission-commander-channel">ENCRYPTED TACTICAL FEED • FREQ 142.85 MHz</div>
          </div>
        </div>
        <div className="mission-commander-dialogue">
          <p>&quot;You have survived the initial blast wave, secured clean water, and established your coordinates.&quot;</p>
          <p>&quot;Now test your long-range communication module. We have an autonomous <strong>Tactical Survivor Rover (ECHO-7, ID: SV-381204)</strong> patrolling Sector 4.&quot;</p>
          <p>&quot;Transmit a handshake message to verify your two-way radio terminal. ECHO-7 will provide sector clues and remain in your Companion roster.&quot;</p>
        </div>
      </div>

      {/* OBJECTIVE PROGRESS CARD & INTERACTIVE RADIO TERMINAL */}
      <div className="mission-objective-card">
        <div className="mission-objective-header">
          <span className="mission-objective-title">PRIMARY OBJECTIVE: TRANSMIT QUANTUM RADIO HANDSHAKE</span>
          <span className="mission-objective-metric" style={{ color: isCompleted ? "#14e648" : "#20eee4" }}>
            {isCompleted ? "HANDSHAKE CONFIRMED" : "TRANSMISSION REQUIRED"}
          </span>
        </div>

        {/* CHAT MESSAGES LOG */}
        <div className="mission-chat-box">
          {messages.map((msg) => (
            <div key={msg.id} className={`mission-chat-bubble ${msg.sender}`}>
              <div className="mission-chat-meta">
                <span>{msg.sender === "bot" ? "🤖 ECHO-7 (ROVER BOT // SV-381204)" : `👤 ${survivorName.toUpperCase()} (YOU)`}</span>
                <span>{msg.timestamp}</span>
              </div>
              <div>{msg.text}</div>
            </div>
          ))}
          {isTyping && (
            <div className="mission-chat-typing">
              🤖 ECHO-7 is decrypting and preparing reply...
            </div>
          )}
        </div>

        {/* QUICK TACTICAL PRESET QUESTIONS */}
        <div className="mission-quick-queries">
          <button
            type="button"
            className="mission-quick-btn"
            onClick={() => handleSendMessage("Give me a tactical survival clue for this sector.")}
          >
            💡 Ask for Mission Clues
          </button>
          <button
            type="button"
            className="mission-quick-btn"
            onClick={() => handleSendMessage("What are the primary radiation hazards nearby?")}
          >
            ☢️ Radiation Safety Advice
          </button>
          <button
            type="button"
            className="mission-quick-btn"
            onClick={() => handleSendMessage("How do I identify safe drinking water?")}
          >
            💧 Water Purification Tips
          </button>
          <button
            type="button"
            className="mission-quick-btn"
            onClick={() => handleSendMessage("How do Rendezvous Beacons work on the map?")}
          >
            📡 Beacon Rendezvous Guide
          </button>
        </div>

        {/* CHAT INPUT BAR */}
        <div style={{ position: "relative" }}>
          {showEmojiPicker && (
            <EmojiPicker
              onSelectEmoji={(emoji) => {
                setInputMsg((prev) => prev + emoji);
              }}
              onClose={() => setShowEmojiPicker(false)}
            />
          )}
          <form
            className="mission-input-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
              setShowEmojiPicker(false);
            }}
          >
            <button
              type="button"
              className={`mission-emoji-btn ${showEmojiPicker ? "active" : ""}`}
              onClick={() => setShowEmojiPicker((prev) => !prev)}
              title="Open Emoji Panel"
            >
              😀
            </button>
            <input
              type="text"
              className="mission-chat-input"
              placeholder="Transmit encrypted message or question to ECHO-7..."
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
            />
            <button
              type="submit"
              className="mission-chat-submit"
              disabled={!inputMsg.trim() || isTyping}
            >
              TRANSMIT
            </button>
          </form>
        </div>
      </div>

      {/* MISSION REWARDS & UNLOCKS */}
      <div className="mission-reward-card">
        <div className="mission-reward-header">
          <span>🎖️ MISSION REWARD & SURVIVOR NETWORK ACCESS</span>
        </div>
        <div className="mission-reward-grid">
          <div className={`mission-reward-item ${isCompleted ? "unlocked" : "locked"}`}>
            <div className="mission-reward-icon">📡</div>
            <div className="mission-reward-info">
              <strong>SURVIVOR NETWORK LEVEL 1</strong>
              <span>Full authorization to exchange tactical messages and coordinate with players & bots</span>
            </div>
            <div className="mission-reward-status">
              {isCompleted ? "UNLOCKED" : "LOCKED"}
            </div>
          </div>

          <div className={`mission-reward-item ${isCompleted ? "unlocked" : "locked"}`}>
            <div className="mission-reward-icon">🤖</div>
            <div className="mission-reward-info">
              <strong>PERMANENT AI ADVISOR ROVER</strong>
              <span>Access ECHO-7 directly in your Friends / Comms tab for round-the-clock guidance</span>
            </div>
            <div className="mission-reward-status">
              {isCompleted ? "UNLOCKED" : "LOCKED"}
            </div>
          </div>
        </div>
      </div>

      {/* ACTION NAVIGATION FOOTER */}
      <div className="mission-actions-bar">
        <button
          type="button"
          className="mission-action-btn secondary"
          onClick={onNavigateToMap}
        >
          🧭 RETURN TO SATELLITE MAP
        </button>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {isCompleted && (
            <>
              <button
                type="button"
                className="mission-action-btn replay"
                onClick={handleReplayMission}
              >
                🔄 REPLAY THIS MISSION
              </button>
              <button
                type="button"
                className="mission-action-btn"
                style={{
                  background: "linear-gradient(135deg, rgba(20, 230, 72, 0.25), rgba(32, 238, 228, 0.25))",
                  border: "1.5px solid #14e648",
                  color: "#14e648",
                  fontWeight: 900,
                  boxShadow: "0 0 12px rgba(20, 230, 72, 0.4)",
                }}
                onClick={() => setShowFinale(true)}
              >
                🎉 CHAPTER 1 FINALE & CREDITS
              </button>
            </>
          )}
          <button
            type="button"
            className="mission-action-btn primary"
            onClick={onOpenCommsWithBot}
          >
            💬 OPEN DIRECT ENCRYPTED COMMS
          </button>
        </div>
      </div>

      {/* CHAPTER 1 GRAND FINALE & THANK YOU / CREDITS MODAL */}
      {showFinale && (
        <Mission4Chapter1CompleteModal
          friendAdded={Boolean(missionState.unlockedPerks.survivorNetworkLvl1)}
          onReturnToGps={() => {
            setShowFinale(false);
            onNavigateToMap();
          }}
          onReplayMission={() => {
            setShowFinale(false);
            handleReplayMission();
          }}
        />
      )}
    </div>
  );
}
