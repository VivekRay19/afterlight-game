"use client";

import React, { useState } from "react";

interface Mission4FriendDecisionModalProps {
  onAddFriend: () => Promise<void>;
  onSkipFriend: () => void;
}

export default function Mission4FriendDecisionModal({
  onAddFriend,
  onSkipFriend,
}: Mission4FriendDecisionModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  const handleAdd = async () => {
    setIsProcessing(true);
    try {
      await onAddFriend();
      setAddedSuccess(true);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="m4-modal-backdrop">
      <div className="m4-decision-card">
        {/* HEADER */}
        <div className="m4-decision-header">
          <div className="m4-decision-tag">COMMUNICATION DIRECTIVE</div>
          <h2 className="m4-decision-title">SURVIVOR CONTACT ESTABLISHED</h2>
          <span className="m4-decision-subtitle">
            Choose how to register this survivor in your tactical field device
          </span>
        </div>

        {/* NPC CITIZEN PROFILE DOSSIER */}
        <div className="m4-npc-dossier">
          <div className="m4-dossier-top">
            <div className="m4-dossier-avatar">🧑‍🚀</div>
            <div className="m4-dossier-details">
              <span className="m4-dossier-name">KAELEN VANE</span>
              <strong className="m4-dossier-id">ID // SV-482913</strong>
              <span className="m4-dossier-status">STATUS: STRANDED (RESCUED)</span>
            </div>
          </div>

          <div className="m4-dossier-traits">
            <div className="m4-trait-pill">
              <span className="m4-trait-k">SECTOR KNOWLEDGE</span>
              <strong className="m4-trait-v">OUTER PERIMETERS</strong>
            </div>
            <div className="m4-trait-pill">
              <span className="m4-trait-k">ALLIANCE PERK</span>
              <strong className="m4-trait-v">TACTICAL HINTS UNLOCKED</strong>
            </div>
          </div>
        </div>

        {/* DECISION BRANCH CONTENT */}
        {!addedSuccess ? (
          <div className="m4-decision-body">
            <div className="m4-decision-impact-box">
              <span className="m4-impact-icon">💡</span>
              <div className="m4-impact-text">
                <strong>TACTICAL ADVANTAGE:</strong>
                <p>
                  Adding Kaelen as a verified friend links your devices. In future chapters and missions, Kaelen will occasionally broadcast environmental warnings and subtle tactical observations.
                </p>
              </div>
            </div>

            <div className="m4-decision-actions">
              <button
                type="button"
                className="m4-btn-add-friend"
                onClick={handleAdd}
                disabled={isProcessing}
              >
                {isProcessing ? "ESTABLISHING QUANTUM LINK..." : "🤝 ADD AS FRIEND / ALLY"}
              </button>

              <button
                type="button"
                className="m4-btn-skip-friend"
                onClick={onSkipFriend}
                disabled={isProcessing}
              >
                ❯ CONTINUE WITHOUT ADDING (CONTACT ONLY)
              </button>
            </div>
          </div>
        ) : (
          <div className="m4-decision-success-body">
            <div className="m4-success-banner">
              <span className="m4-success-icon">✓</span>
              <div>
                <strong>FRIENDSHIP LINK CONFIRMED</strong>
                <p>KAELEN VANE (SV-482913) HAS BEEN ADDED TO YOUR FRIENDS NETWORK</p>
              </div>
            </div>

            <div className="m4-npc-response-box">
              <p className="m4-npc-quote">
                &quot;Thanks. It&apos;s good to know I&apos;m not broadcasting into an empty wasteland. I&apos;ll keep my ear to the ground and notify you if I spot anything strange in upcoming sectors. Stay alive.&quot;
              </p>
            </div>

            <button
              type="button"
              className="m4-btn-confirm-complete"
              onClick={onSkipFriend}
            >
              PROCEED TO MISSION DEBRIEF ❯
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
