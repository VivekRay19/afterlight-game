"use client";

import { useEffect, useRef, useState } from "react";

type GameState =
  | "menu"
  | "transition"
  | "intro-video"
  | "title";

export default function Home() {
  const [gameState, setGameState] =
    useState<GameState>("menu");

  const [soundOn, setSoundOn] =
    useState(true);

  const peacefulAudio =
    useRef<HTMLAudioElement | null>(null);

  const nuclearAudio =
    useRef<HTMLAudioElement | null>(null);

  /*
   * ==========================================
   * FADE IN AUDIO
   * ==========================================
   */

  const fadeInAudio = (
    audio: HTMLAudioElement,
    targetVolume: number,
    duration: number
  ) => {
    audio.volume = 0;

    const steps = 30;
    const intervalTime = duration / steps;
    const volumeStep = targetVolume / steps;

    let currentStep = 0;

    const fade = setInterval(() => {
      currentStep++;

      audio.volume = Math.min(
        targetVolume,
        volumeStep * currentStep
      );

      if (currentStep >= steps) {
        clearInterval(fade);
      }
    }, intervalTime);
  };

  /*
   * ==========================================
   * FADE OUT AUDIO
   * ==========================================
   */

  const fadeOutAudio = (
    audio: HTMLAudioElement,
    duration: number,
    onComplete?: () => void
  ) => {
    const startVolume = audio.volume;

    const steps = 30;
    const intervalTime = duration / steps;

    let currentStep = 0;

    const fade = setInterval(() => {
      currentStep++;

      audio.volume = Math.max(
        0,
        startVolume *
          (1 - currentStep / steps)
      );

      if (currentStep >= steps) {
        clearInterval(fade);

        audio.pause();
        audio.currentTime = 0;

        onComplete?.();
      }
    }, intervalTime);
  };

  /*
   * ==========================================
   * PEACEFUL MENU AUDIO (PLAYS BY DEFAULT)
   * ==========================================
   */

  useEffect(() => {
    if (gameState !== "menu") {
      return;
    }

    const audio = new Audio("/peaceful.mp3");
    audio.loop = true;
    audio.volume = 0;

    peacefulAudio.current = audio;

    const playPeaceful = () => {
      audio
        .play()
        .then(() => {
          fadeInAudio(audio, 0.45, 2000);
          setSoundOn(true);
        })
        .catch((err) => {
          console.warn("Autoplay policy: waiting for first user touch/interaction", err);
        });
    };

    // Try playing immediately
    playPeaceful();

    // Fallback: If browser autoplay policy blocked it, unlock & play on first touch/click anywhere!
    const unlockAudioOnInteraction = () => {
      if (peacefulAudio.current && (peacefulAudio.current.paused || peacefulAudio.current.volume === 0)) {
        playPeaceful();
      }
      window.removeEventListener("pointerdown", unlockAudioOnInteraction);
      window.removeEventListener("touchstart", unlockAudioOnInteraction);
      window.removeEventListener("click", unlockAudioOnInteraction);
    };

    window.addEventListener("pointerdown", unlockAudioOnInteraction, { once: true });
    window.addEventListener("touchstart", unlockAudioOnInteraction, { once: true });
    window.addEventListener("click", unlockAudioOnInteraction, { once: true });

    return () => {
      window.removeEventListener("pointerdown", unlockAudioOnInteraction);
      window.removeEventListener("touchstart", unlockAudioOnInteraction);
      window.removeEventListener("click", unlockAudioOnInteraction);

      audio.pause();
      audio.currentTime = 0;
      peacefulAudio.current = null;
    };
  }, [gameState]);

  /*
   * ==========================================
   * ENABLE SOUND
   * ==========================================
   */

  const enableSound = () => {
    if (!peacefulAudio.current) {
      return;
    }

    peacefulAudio.current
      .play()
      .then(() => {
        fadeInAudio(
          peacefulAudio.current!,
          0.45,
          1500
        );

        setSoundOn(true);
      })
      .catch(() => {});
  };

  /*
   * ==========================================
   * TOGGLE SOUND
   * ==========================================
   */

  const toggleSound = () => {
    if (!peacefulAudio.current) {
      return;
    }

    if (soundOn) {
      fadeOutAudio(
        peacefulAudio.current,
        700
      );

      setSoundOn(false);
    } else {
      enableSound();
    }
  };

  /*
   * ==========================================
   * BEGIN GAME
   * ==========================================
   */

  const startGame = () => {

    /*
     * Peaceful audio fades out
     */

    if (peacefulAudio.current) {
      fadeOutAudio(
        peacefulAudio.current,
        1800
      );

      setSoundOn(false);
    }

    /*
     * Nuclear sound
     */

    const nuclear =
      new Audio("/nuclear-boom.mp3");

    nuclear.volume = 0;

    /*
     * Single nuclear explosion
     */

    nuclear.loop = false;

    nuclearAudio.current = nuclear;

    nuclear
      .play()
      .then(() => {
        fadeInAudio(
          nuclear,
          0.8,
          1200
        );
      })
      .catch(() => {});

    /*
     * Start transition
     */

    setGameState("transition");

    /*
     * Start video after 3 seconds
     */

    setTimeout(() => {
      setGameState("intro-video");
    }, 3000);
  };

  /*
   * ==========================================
   * FINISH INTRO
   * ==========================================
   */

  const finishIntro = () => {

    /*
     * Fade nuclear sound out
     */

    if (nuclearAudio.current) {
      fadeOutAudio(
        nuclearAudio.current,
        2500,
        () => {
          nuclearAudio.current = null;
        }
      );
    }

    /*
     * Go to AFTERMATH
     */

    setGameState("title");
  };

  /*
   * ==========================================
   * MAIN MENU
   * ==========================================
   */

  if (gameState === "menu") {
    return (
      <main className="menu-screen">

        <div className="menu-overlay" />

        {/* Floating particles */}

        <div className="particles">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        {/* Menu */}

        <div className="menu-content">

          <div className="game-title">

            <div className="title-line">
              AFTERLIGHT
            </div>

          </div>

          <p className="subtitle">
            A STORY OF SURVIVAL.
          </p>

          <button
            className="begin-button"
            onClick={startGame}
          >
            BEGIN
          </button>

          <div className="begin-hint">

            <span>—</span>

            CLICK TO BEGIN YOUR JOURNEY

            <span>—</span>

          </div>

        </div>

        {/* Footer */}

        <div className="menu-footer">

          <div>

            <span className="footer-radiation">
              ☢
            </span>

            SURVIVE. ADAPT. ENDURE.

          </div>

          <span>
            v1.0.0
          </span>

        </div>

        {/* Sound */}

        <button
          className="sound-button"
          onClick={toggleSound}
          aria-label={
            soundOn
              ? "Mute peaceful ambience"
              : "Unmute peaceful ambience"
          }
        >
          {soundOn ? "🔊" : "🔇"}
        </button>

      </main>
    );
  }

  /*
   * ==========================================
   * TRANSITION
   * ==========================================
   */

  if (gameState === "transition") {
    return (
      <main className="transition-screen">

        <div className="transition-text">
          AFTERLIGHT
        </div>

      </main>
    );
  }

  /*
   * ==========================================
   * NUCLEAR VIDEO
   * ==========================================
   */

  if (gameState === "intro-video") {
    return (
      <main className="intro-video-screen">

        <video
          className="intro-video"
          src="/nuke-intro.mp4"
          autoPlay
          playsInline
          onEnded={finishIntro}
        />

        <div className="video-vignette" />

        <button
          className="skip-intro"
          onClick={finishIntro}
        >
          SKIP
        </button>

      </main>
    );
  }

  /*
   * ==========================================
   * CHAPTER 01 — AFTERMATH
   * ==========================================
   */

  return (
    <main className="chapter-screen">

      {/* Dark overlay */}

      <div className="chapter-overlay" />

      {/* Subtle particles */}

      <div className="aftermath-particles">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="chapter-content">

        <p className="chapter-number">
          CHAPTER 01
        </p>

        <h1>
          AFTERMATH
        </h1>

        <div className="chapter-line" />

        <div className="story-box">

          <p>
            A single light can change
            everything around you.
            In the seconds that follow,
            nothing will ever be the same.
          </p>

          <p>
            The world you knew is gone.
            Cities have fallen silent,
            the air has become dangerous,
            and survival is no longer
            guaranteed.
          </p>

          <p>
            Welcome to{" "}
            <strong>AFTERLIGHT.</strong>
          </p>

        </div>

        <button
          className="continue-button"
         onClick={() => {
    window.location.href = "/chapter1";
  }}
>
          CONTINUE
        </button>

      </div>

    </main>
  );
}