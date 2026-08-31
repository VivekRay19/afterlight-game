"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Stage =
  | "awakening"
  | "video"
  | "registration"
  | "registered";

type MessageType = "error" | "success" | "";

type Survivor = {
  id: string;
  survivor_id: string;
  name: string;
  gender: string;
  status?: string;
  user_id?: string;
};

type SavedDeviceAccount = {
  survivor_id: string;
  name: string;
  gender?: string;
  email: string;
  last_active?: string;
};

export default function Chapter1() {
  const router = useRouter();
  const supabase = createClient();

  const [stage, setStage] =
    useState<Stage>("awakening");

  const [videoStarted, setVideoStarted] =
    useState(false);

  const [returningPlayer, setReturningPlayer] =
    useState(false);

  const [savedAccounts, setSavedAccounts] =
    useState<SavedDeviceAccount[]>([]);

  const [playerName, setPlayerName] =
    useState("");

  const [playerGender, setPlayerGender] =
    useState("");

  const [playerEmail, setPlayerEmail] =
    useState("");

  const [playerPassword, setPlayerPassword] =
    useState("");

  const [survivorId, setSurvivorId] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState<MessageType>("");

  const videoRef =
    useRef<HTMLVideoElement>(null);

  /* =====================================================
     LOAD SAVED DEVICE ACCOUNTS
  ===================================================== */

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("afterlight_saved_accounts");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedAccounts(parsed);
        }
      }
    } catch (err) {
      console.warn("Unable to load saved accounts from device:", err);
    }
  }, []);

  /* =====================================================
     SAVE / REMOVE DEVICE ACCOUNT HELPERS
  ===================================================== */

  const saveAccountToDevice = (account: {
    survivor_id: string;
    name: string;
    gender?: string;
    email: string;
  }) => {
    if (typeof window === "undefined" || !account.email) return;
    try {
      const newEntry: SavedDeviceAccount = {
        survivor_id: account.survivor_id,
        name: account.name,
        gender: account.gender || "",
        email: account.email.trim().toLowerCase(),
        last_active: new Date().toISOString(),
      };

      setSavedAccounts((prev) => {
        const filtered = prev.filter(
          (a) => a.email.toLowerCase() !== newEntry.email
        );
        const updated = [newEntry, ...filtered];
        try {
          localStorage.setItem(
            "afterlight_saved_accounts",
            JSON.stringify(updated)
          );
        } catch {
          // ignore
        }
        return updated;
      });
    } catch (err) {
      console.warn("Unable to save account to device:", err);
    }
  };

  const removeAccountFromDevice = (emailToRemove: string) => {
    if (typeof window === "undefined") return;
    try {
      setSavedAccounts((prev) => {
        const updated = prev.filter(
          (a) => a.email.toLowerCase() !== emailToRemove.trim().toLowerCase()
        );
        try {
          localStorage.setItem(
            "afterlight_saved_accounts",
            JSON.stringify(updated)
          );
        } catch {
          // ignore
        }
        return updated;
      });
    } catch (err) {
      console.warn("Unable to remove account from device:", err);
    }
  };

  /* =====================================================
     QUICK PLAY AS SAVED ACCOUNT
  ===================================================== */

  const handlePlaySavedAccount = async (account: SavedDeviceAccount) => {
    setLoading(true);
    clearMessage();
    setPlayerEmail(account.email);
    setPlayerName(account.name);

    try {
      // 1. Check if user already has active Supabase session
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user && user.email?.toLowerCase() === account.email.toLowerCase()) {
        const survivor = await getExistingSurvivor(user.id);
        if (survivor) {
          setPlayerName(survivor.name);
          setPlayerGender(survivor.gender);
          setSurvivorId(survivor.survivor_id);

          saveAccountToDevice({
            survivor_id: survivor.survivor_id,
            name: survivor.name,
            gender: survivor.gender,
            email: account.email,
          });

          showSuccess(`Welcome back, Survivor ${survivor.name}! Loading dossier...`);
          setTimeout(() => {
            setStage("registered");
          }, 300);
          return;
        }
      }

      // If password required, notify user to enter password
      showSuccess(
        `Selected ${account.name} (${account.survivor_id}). Enter your password below to access the game.`
      );
    } catch (err) {
      console.warn("Quick play check:", err);
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     MESSAGE HELPERS
  ===================================================== */

  const clearMessage = () => {
    setMessage("");
    setMessageType("");
  };

  const showError = (text: string) => {
    setMessage(text);
    setMessageType("error");
  };

  const showSuccess = (text: string) => {
    setMessage(text);
    setMessageType("success");
  };

  /* =====================================================
     OPEN EYES
  ===================================================== */

  const openEyes = () => {
    clearMessage();
    setStage("video");
  };

  /* =====================================================
     COMMANDER VIDEO
  ===================================================== */

  useEffect(() => {
    if (stage !== "video") {
      return;
    }

    const video = videoRef.current;

    if (!video) {
      return;
    }

    video.currentTime = 0;

    video
      .play()
      .then(() => {
        console.log(
          "COMMANDER VIDEO PLAYING"
        );

        setVideoStarted(true);
      })
      .catch((error) => {
        console.error(
          "VIDEO PLAY ERROR:",
          error
        );

        /*
         * The dialogue and skip button should
         * still appear even if browser autoplay
         * is blocked.
         */
        setVideoStarted(true);
      });
  }, [stage]);

  /* =====================================================
     COMMANDER VIDEO ENDS
  ===================================================== */

  const finishCommanderScene = () => {
    setVideoStarted(false);

    setStage("registration");
  };

  /* =====================================================
     SKIP VIDEO
  ===================================================== */

  const skipCommanderVideo = () => {
    const video = videoRef.current;

    if (video) {
      video.pause();
      video.currentTime = 0;
    }

    setVideoStarted(false);
    setStage("registration");
  };

  /* =====================================================
     GENERATE UNIQUE SURVIVOR ID
  ===================================================== */

  const generateSurvivorId =
    async (): Promise<string> => {
      for (
        let attempt = 0;
        attempt < 10;
        attempt++
      ) {
        const randomNumber =
          Math.floor(
            100000 +
              Math.random() *
                900000
          );

        const generatedId =
          `SV-${randomNumber}`;

        const {
          data,
          error,
        } =
          await supabase
            .from("survivors")
            .select("id")
            .eq(
              "survivor_id",
              generatedId
            )
            .maybeSingle();

        if (error) {
          console.error(
            "SURVIVOR ID CHECK ERROR:",
            error
          );

          throw error;
        }

        if (!data) {
          return generatedId;
        }
      }

      throw new Error(
        "Unable to generate a unique Survivor ID."
      );
    };

  /* =====================================================
     FIND SURVIVOR BY USER ID
  ===================================================== */

  const getExistingSurvivor =
    async (
      userId: string
    ): Promise<Survivor | null> => {
      const {
        data,
        error,
      } =
        await supabase
          .from("survivors")
          .select(
            "id, survivor_id, name, gender, status, user_id"
          )
          .eq(
            "user_id",
            userId
          )
          .maybeSingle();

      if (error) {
        console.error(
          "SURVIVOR LOOKUP ERROR:",
          error
        );

        throw error;
      }

      return data as Survivor | null;
    };

  /* =====================================================
     CREATE SURVIVOR
  ===================================================== */

  const createSurvivor =
    async (
      userId: string
    ) => {
      const generatedId =
        await generateSurvivorId();

      /*
       * Your current database requires an ID,
       * so explicitly create a UUID.
       */

      const databaseId =
        crypto.randomUUID();

      const {
        data,
        error,
      } =
        await supabase
          .from("survivors")
          .insert({
            id: databaseId,

            survivor_id:
              generatedId,

            name:
              playerName.trim(),

            gender:
              playerGender,

            user_id:
              userId,

            status:
              "ACTIVE",
          })
          .select(
            "id, survivor_id, name, gender, status, user_id"
          )
          .single();

      if (error) {
        console.error(
          "SURVIVOR INSERT ERROR:",
          error
        );

        throw error;
      }

      return data as Survivor;
    };

  /* =====================================================
     LOAD RETURNING SURVIVOR
  ===================================================== */

  const loadReturningSurvivor =
    async (
      userId: string
    ) => {
      const survivor =
        await getExistingSurvivor(
          userId
        );

      if (!survivor) {
        return false;
      }

      setPlayerName(
        survivor.name
      );

      setPlayerGender(
        survivor.gender
      );

      setSurvivorId(
        survivor.survivor_id
      );

      return true;
    };

  /* =====================================================
     REGISTER / LOGIN
  ===================================================== */

  const registerSurvivor =
    async () => {
      clearMessage();

      const name =
        playerName.trim();

      const email =
        playerEmail
          .trim()
          .toLowerCase();

      const password =
        playerPassword;

      /* -----------------------------------------------
         VALIDATION
      ------------------------------------------------ */

      if (!returningPlayer) {
        if (!name) {
          showError(
            "Please enter your survivor name."
          );
          return;
        }

        if (!playerGender) {
          showError(
            "Please select your gender."
          );
          return;
        }
      }

      if (!email) {
        showError(
          "Please enter your email."
        );
        return;
      }

      if (!email.includes("@")) {
        showError(
          "Please enter a valid email address."
        );
        return;
      }

      if (!password) {
        showError(
          "Please enter your access password."
        );
        return;
      }

      if (password.length < 6) {
        showError(
          "Password must contain at least 6 characters."
        );
        return;
      }

      setLoading(true);

      try {
        /* =============================================
           RETURNING SURVIVOR
        ============================================= */

        if (returningPlayer) {
          const {
            data,
            error,
          } =
            await supabase.auth.signInWithPassword(
              {
                email,
                password,
              }
            );

          if (error) {
            console.error(
              "RETURNING SURVIVOR LOGIN ERROR:",
              error
            );

            showError(
              "Invalid survivor email or password."
            );

            return;
          }

          if (!data.user) {
            showError(
              "Survivor account could not be found."
            );

            return;
          }

          const survivor =
            await getExistingSurvivor(
              data.user.id
            );

          if (!survivor) {
            showError(
              "Your account exists, but your survivor record could not be found."
            );

            return;
          }

          setPlayerName(
            survivor.name
          );

          setPlayerGender(
            survivor.gender
          );

          setSurvivorId(
            survivor.survivor_id
          );

          saveAccountToDevice({
            survivor_id: survivor.survivor_id,
            name: survivor.name,
            gender: survivor.gender,
            email: email,
          });

          showSuccess(
            "Survivor record found."
          );

          setTimeout(() => {
            setStage("registered");
          }, 500);

          return;
        }

        /* =============================================
           NEW SURVIVOR
        ============================================= */

        /*
         * First attempt login.
         *
         * If the email/password already belongs
         * to a survivor, we load that survivor
         * instead of creating another one.
         */

        const {
          data: existingLogin,
          error: existingLoginError,
        } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (
          !existingLoginError &&
          existingLogin.user
        ) {
          const existingSurvivor =
            await getExistingSurvivor(
              existingLogin.user.id
            );

          if (existingSurvivor) {
            setPlayerName(
              existingSurvivor.name
            );

            setPlayerGender(
              existingSurvivor.gender
            );

            setSurvivorId(
              existingSurvivor.survivor_id
            );

            saveAccountToDevice({
              survivor_id: existingSurvivor.survivor_id,
              name: existingSurvivor.name,
              gender: existingSurvivor.gender,
              email: email,
            });

            showSuccess(
              "Existing survivor record found."
            );

            setTimeout(() => {
              setStage("registered");
            }, 500);

            return;
          }

          /*
           * Auth user exists but database
           * record doesn't.
           */

          const survivor =
            await createSurvivor(
              existingLogin.user.id
            );

          setPlayerName(
            survivor.name
          );

          setPlayerGender(
            survivor.gender
          );

          setSurvivorId(
            survivor.survivor_id
          );

          saveAccountToDevice({
            survivor_id: survivor.survivor_id,
            name: survivor.name,
            gender: survivor.gender,
            email: email,
          });

          setStage("registered");

          return;
        }

        /* =============================================
           CREATE AUTH ACCOUNT
        ============================================= */

        const {
          data: signUpData,
          error: signUpError,
        } =
          await supabase.auth.signUp({
            email,
            password,
          });

        if (signUpError) {
          console.error(
            "SIGN UP ERROR:",
            signUpError
          );

          if (
            signUpError.message
              .toLowerCase()
              .includes(
                "already registered"
              )
          ) {
            showError(
              "A survivor account already exists with this email. Use the Returning Survivor button and enter your existing password."
            );

            return;
          }

          showError(
            signUpError.message
          );

          return;
        }

        if (!signUpData.user) {
          showError(
            "Unable to create survivor account."
          );

          return;
        }

        let userId =
          signUpData.user.id;

        /* =============================================
           EMAIL CONFIRMATION
        ============================================= */

        if (!signUpData.session) {
          const {
            data:
              loginAfterSignup,
            error:
              loginAfterSignupError,
          } =
            await supabase.auth.signInWithPassword({
              email,
              password,
            });

          if (
            loginAfterSignupError ||
            !loginAfterSignup.user
          ) {
            showError(
              "Your account was created, but Supabase requires email verification before the survivor record can be created."
            );

            return;
          }

          userId =
            loginAfterSignup.user.id;
        }

        /* =============================================
           CREATE DATABASE RECORD
        ============================================= */

        const survivor =
          await createSurvivor(
            userId
          );

        console.log(
          "SURVIVOR CREATED:",
          survivor
        );

        /* =============================================
           DISPLAY SURVIVOR ID
        ============================================= */

        setPlayerName(
          survivor.name
        );

        setPlayerGender(
          survivor.gender
        );

        setSurvivorId(
          survivor.survivor_id
        );

        saveAccountToDevice({
          survivor_id: survivor.survivor_id,
          name: survivor.name,
          gender: survivor.gender,
          email: email,
        });

        showSuccess(
          "Registration complete."
        );

        setTimeout(() => {
          setStage("registered");
        }, 700);
      } catch (error: any) {
        console.error(
          "SURVIVOR REGISTRATION ERROR:",
          error
        );

        showError(
          error?.message ||
            "Something went wrong while accessing the National Survivor Database."
        );
      } finally {
        setLoading(false);
      }
    };

  /* =====================================================
     AWAKENING SCREEN
  ===================================================== */

  if (stage === "awakening") {
    return (
      <main className="awakening-screen">

        <div className="eye-vision" />

        <div className="eye-blur" />

        <div className="eye-vignette" />

        <div className="awakening-content">
          <div className="wake-text">
            WAKE UP
          </div>

          <div className="breathing-indicator">
            ●
          </div>

          <button
            className="wake-button"
            onClick={openEyes}
          >
            OPEN EYES
          </button>
        </div>

      </main>
    );
  }

  /* =====================================================
     COMMANDER VIDEO
  ===================================================== */

  if (stage === "video") {
    return (
      <main className="commander-screen">

        <video
          ref={videoRef}
          className="commander-video"
          src="/commander.mp4"
          autoPlay
          playsInline
          preload="auto"
          controls={false}
          onEnded={
            finishCommanderScene
          }
          onLoadedData={() => {
            console.log(
              "COMMANDER VIDEO LOADED"
            );
          }}
          onError={(event) => {
            console.error(
              "COMMANDER VIDEO ERROR:",
              event
            );
          }}
        />

        <div className="commander-vignette" />

        {videoStarted && (
          <div className="game-dialogue-wrapper">

            <div className="game-dialogue-box">

              <div className="dialogue-header">

                <span className="dialogue-speaker">
                  COMMANDER
                </span>

                <span className="dialogue-dot">
                  ●
                </span>

              </div>

              <div className="dialogue-text">
                Wake up. You have been
                unconscious, but we saved
                you. There was a nuclear
                attack on the city, and now
                you're one of the survivors.
              </div>

            </div>

          </div>
        )}

        {/* SKIP */}

        <button
          type="button"
          className="skip-video-button"
          onClick={
            skipCommanderVideo
          }
        >
          SKIP
        </button>

      </main>
    );
  }

  /* =====================================================
     NATIONAL REGISTER
  ===================================================== */

  if (stage === "registration") {
    return (
      <main className="registration-screen">

        <div className="registration-overlay" />

        <div className="registration-panel">

          {/* HEADER */}

          <div className="registration-top">

            <div className="registration-symbol">
              N
            </div>

            <div>

              <p className="registration-government">
                EMERGENCY SURVIVAL AUTHORITY
              </p>

              <h1>
                NATIONAL REGISTER
              </h1>

              <span>
                OF SURVIVORS
              </span>

            </div>

          </div>

          <div className="registration-line" />

          {/* =========================================
              NEW SURVIVOR
          ========================================= */}

          {!returningPlayer && (
            <div className="registration-form">

              <label>
                SURVIVOR NAME

                <input
                  type="text"
                  value={playerName}
                  onChange={(event) =>
                    setPlayerName(
                      event.target.value
                    )
                  }
                  placeholder="Enter your name"
                  autoComplete="name"
                  disabled={loading}
                />
              </label>

              <label>
                GENDER

                <select
                  value={playerGender}
                  onChange={(event) =>
                    setPlayerGender(
                      event.target.value
                    )
                  }
                  disabled={loading}
                >

                  <option value="">
                    Select
                  </option>

                  <option value="Male">
                    Male
                  </option>

                  <option value="Female">
                    Female
                  </option>

                  <option value="Other">
                    Other
                  </option>

                </select>

              </label>

              <label>
                EMAIL

                <input
                  type="email"
                  value={playerEmail}
                  onChange={(event) =>
                    setPlayerEmail(
                      event.target.value
                    )
                  }
                  placeholder="Enter your email"
                  autoComplete="email"
                  disabled={loading}
                />
              </label>

              <label>
                ACCESS PASSWORD

                <input
                  type="password"
                  value={playerPassword}
                  onChange={(event) =>
                    setPlayerPassword(
                      event.target.value
                    )
                  }
                  placeholder="Create a password"
                  autoComplete="new-password"
                  disabled={loading}
                />
              </label>

            </div>
          )}

          {/* =========================================
              RETURNING SURVIVOR
          ========================================= */}

          {returningPlayer && (
            <div className="registration-login-form">

              <div className="returning-survivor-title">
                RETURNING SURVIVOR ACCESS
              </div>

              <p className="returning-survivor-description">
                Select a saved survivor identity from this device or log in with your credentials.
              </p>

              {/* SAVED ACCOUNTS STORED ON THIS DEVICE */}
              {savedAccounts.length > 0 && (
                <div className="saved-accounts-container">
                  <div className="saved-accounts-heading">
                    <span>● SAVED PROFILES ON THIS DEVICE ({savedAccounts.length})</span>
                  </div>

                  <div className="saved-accounts-grid">
                    {savedAccounts.map((account) => (
                      <div
                        key={account.email}
                        className={`saved-account-card ${
                          playerEmail.toLowerCase() === account.email.toLowerCase()
                            ? "active"
                            : ""
                        }`}
                        onClick={() => handlePlaySavedAccount(account)}
                      >
                        <div className="saved-account-avatar">
                          {account.name.charAt(0).toUpperCase() || "S"}
                        </div>

                        <div className="saved-account-info">
                          <div className="saved-account-name-row">
                            <strong>{account.name}</strong>
                            <span className="saved-account-id-chip">
                              {account.survivor_id}
                            </span>
                          </div>
                          <span className="saved-account-email">
                            {account.email}
                          </span>
                        </div>

                        <div className="saved-account-actions">
                          <button
                            type="button"
                            className="saved-account-select-btn"
                            disabled={loading}
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePlaySavedAccount(account);
                            }}
                          >
                            ▶ PLAY
                          </button>

                          <button
                            type="button"
                            className="saved-account-delete-btn"
                            title="Remove account from this device"
                            disabled={loading}
                            onClick={(e) => {
                              e.stopPropagation();
                              removeAccountFromDevice(account.email);
                              if (
                                playerEmail.toLowerCase() === account.email.toLowerCase()
                              ) {
                                setPlayerEmail("");
                                setPlayerName("");
                              }
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ marginTop: savedAccounts.length > 0 ? "8px" : "0" }}>
                <label>
                  SURVIVOR EMAIL

                  <input
                    type="email"
                    value={playerEmail}
                    onChange={(event) =>
                      setPlayerEmail(
                        event.target.value
                      )
                    }
                    placeholder="Enter your registered email"
                    autoComplete="email"
                    disabled={loading}
                  />
                </label>

                <label style={{ marginTop: "16px" }}>
                  ACCESS PASSWORD

                  <input
                    type="password"
                    value={playerPassword}
                    onChange={(event) =>
                      setPlayerPassword(
                        event.target.value
                      )
                    }
                    placeholder="Enter your access password"
                    autoComplete="current-password"
                    disabled={loading}
                  />
                </label>
              </div>

            </div>
          )}

          {/* MESSAGE */}

          {message && (
            <div
              className={
                messageType === "error"
                  ? "registration-message registration-error"
                  : "registration-message registration-success"
              }
            >
              {message}
            </div>
          )}

          {/* MAIN BUTTON */}

          <button
            type="button"
            className="register-button"
            onClick={
              registerSurvivor
            }
            disabled={loading}
          >
            {loading
              ? "ACCESSING DATABASE..."
              : returningPlayer
                ? "ACCESS SURVIVOR RECORD"
                : "REGISTER SURVIVOR"}
          </button>

          {/* RETURNING PLAYER BUTTON */}

          <button
            type="button"
            className="returning-player-button"
            onClick={() => {
              setReturningPlayer(
                !returningPlayer
              );

              clearMessage();

              /*
               * Clear registration-only
               * information when switching
               * to returning mode.
               */

              if (!returningPlayer) {
                setPlayerName("");
                setPlayerGender("");
              }
            }}
            disabled={loading}
          >
            {returningPlayer
              ? "NEW SURVIVOR — REGISTER"
              : "RETURNING SURVIVOR — LOGIN"}
          </button>

          <p className="registration-warning">
            YOUR INFORMATION WILL BE ADDED TO
            THE NATIONAL SURVIVOR DATABASE
          </p>

        </div>

        {/* COMMANDER */}

        <div className="registration-commander">

          <div className="registration-commander-label">
            COMMANDER
          </div>

          <p>
            {returningPlayer
              ? "Welcome back, survivor. Enter your existing credentials to access your survivor record."
              : "If this is your first time here, register yourself in the National Survivor Database. Returning survivors may log in to access their existing record."}
          </p>

        </div>

      </main>
    );
  }

  /* =====================================================
     SURVIVOR ID / WELCOME SCREEN
  ===================================================== */

  if (stage === "registered") {
    return (
      <main className="registered-screen">

        <div className="registered-panel">

          <div className="success-icon">
            ✓
          </div>

          <p className="registered-label">
            REGISTRATION COMPLETE
          </p>

          <h1 className="registered-title">
            WELCOME,
            <br />
            {playerName}
          </h1>

          <div className="registered-divider" />

          {/* COMMANDER */}

          <div className="registered-commander">

            <div className="registered-commander-header">
              COMMANDER
              <span>●</span>
            </div>

            <p>
              Your registration has been
              confirmed. You are now officially
              listed among the survivors.
            </p>

            <p>
              Keep your identification number
              safe. You will use it when
              connecting with other survivors.
            </p>

          </div>

          {/* SURVIVOR ID */}

          <div className="survivor-id-box">

            <span>
              YOUR SURVIVOR ID
            </span>

            <strong>
              {survivorId ||
                "LOADING..."}
            </strong>

          </div>

          <p className="survivor-id-note">
            This identification number is
            unique to you within the survivor
            network.
          </p>

          {/* GPS HANDOVER */}

          <div className="gps-handover">

            <div className="gps-device-icon">
              GPS
            </div>

            <div>

              <span>
                COMMANDER
              </span>

              <p>
                Take this device. It will keep
                you connected to the survivor
                network.
              </p>

            </div>

          </div>

          {/* GPS BUTTON */}

          <button
            type="button"
            className="continue-button"
            onClick={() =>
              router.push("/gps")
            }
          >
            RECEIVE GPS DEVICE
          </button>

        </div>

      </main>
    );
  }

  return null;
}