"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import type * as LeafletType from "leaflet";
import { MissionState, resetMission, saveMissionState } from "./missionTypes";

interface M1C1Props {
  missionState: MissionState;
  onUpdateState: (newState: MissionState) => void;
  onNavigateToMap: () => void;
  onSelectMission: (id: "M1C1" | "M2C1" | "M3C1" | "M4C1") => void;
  playerLat?: number;
  playerLng?: number;
  gpsDistanceTraveled?: number;
}

const DEFAULT_FALLBACK_LAT = 37.774929;
const DEFAULT_FALLBACK_LNG = -122.419416;

function getHaversineDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

type MissionPhase = "briefing" | "active" | "completed";

export default function M1C1({
  missionState,
  onUpdateState,
  onNavigateToMap,
  onSelectMission,
  playerLat = DEFAULT_FALLBACK_LAT,
  playerLng = DEFAULT_FALLBACK_LNG,
}: M1C1Props) {
  const isAlreadyCompleted = missionState.completedMissions.includes("M1C1");

  // Always allow player to view briefing and press START MISSION
  const [phase, setPhase] = useState<MissionPhase>("briefing");

  // Geolocation & Movement State
  const initialLat = playerLat || DEFAULT_FALLBACK_LAT;
  const initialLng = playerLng || DEFAULT_FALLBACK_LNG;

  const [startPos, setStartPos] = useState<{ lat: number; lng: number }>({
    lat: initialLat,
    lng: initialLng,
  });
  const startPosRef = useRef<{ lat: number; lng: number }>({
    lat: initialLat,
    lng: initialLng,
  });

  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number }>({
    lat: initialLat,
    lng: initialLng,
  });

  const [targetPos, setTargetPos] = useState<{ lat: number; lng: number }>({
    lat: initialLat + 0.00075,
    lng: initialLng + 0.00065,
  });

  const [distanceTraveled, setDistanceTraveled] = useState<number>(0);
  const [geoAccuracy, setGeoAccuracy] = useState<number | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);

  // Commander In-Field Transmission Toast
  const [radioMsg, setRadioMsg] = useState<string | null>(null);
  const radioTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Leaflet Map References
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletType.Map | null>(null);
  const playerMarkerRef = useRef<LeafletType.Marker | null>(null);
  const routeLineRef = useRef<LeafletType.Polyline | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const targetDistance = 100;
  const distanceRemaining = Math.max(0, targetDistance - Math.round(distanceTraveled));
  const progressPercent = Math.min(100, Math.round((distanceTraveled / targetDistance) * 100));

  // Show temporary Commander pop-in message
  const triggerRadioBroadcast = useCallback((text: string) => {
    if (radioTimeoutRef.current) clearTimeout(radioTimeoutRef.current);
    setRadioMsg(text);
    radioTimeoutRef.current = setTimeout(() => {
      setRadioMsg(null);
    }, 4500);
  }, []);

  /* =========================================================
     COMPLETION HANDLER
  ========================================================= */
  const completeMission = useCallback(() => {
    // 1. Stop tracking & clear watchers
    if (watchIdRef.current !== null && typeof navigator !== "undefined") {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    const updatedState: MissionState = {
      ...missionState,
      completedMissions: Array.from(new Set([...missionState.completedMissions, "M1C1"])),
      activeMissionId: "M2C1",
      m1Progress: {
        distanceWalked: 100,
        targetDistance: 100,
        isStabilized: true,
      },
      unlockedPerks: {
        ...missionState.unlockedPerks,
        signalStabilized: true,
      },
    };

    onUpdateState(updatedState);
    saveMissionState(updatedState);
    setPhase("completed");
  }, [missionState, onUpdateState]);

  /* =========================================================
     START ACTIVE MISSION MODE
  ========================================================= */
  const handleStartMission = () => {
    setGeoError(null);
    setDistanceTraveled(0);

    // 1. Try to get best current GPS coordinate immediately
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const newStart = { lat, lng };
          startPosRef.current = newStart;
          setStartPos(newStart);
          setCurrentPos(newStart);
          setTargetPos({ lat: lat + 0.00075, lng: lng + 0.00065 });
          setGeoAccuracy(Math.round(pos.coords.accuracy));
        },
        (err) => {
          console.warn("GPS direct lock:", err);
          if (err.code === err.PERMISSION_DENIED) {
            setGeoError("LOCATION ACCESS REQUIRED: Your field device cannot calibrate without access to your position.");
          }
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }

    // 2. Set phase to active
    setPhase("active");

    setTimeout(() => {
      triggerRadioBroadcast("Commander Vance: Telemetry link initialized. Begin moving 100 meters across your sector.");
    }, 800);
  };

  /* =========================================================
     REAL-TIME GEOLOCATION WATCHER (ACTIVE MODE ONLY)
  ========================================================= */
  useEffect(() => {
    if (phase !== "active" || typeof window === "undefined" || !navigator.geolocation) {
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setCurrentPos({ lat: latitude, lng: longitude });
        setGeoAccuracy(Math.round(accuracy));
        setGeoError(null);

        // Compute Haversine distance from locked starting point
        const origin = startPosRef.current || { lat: initialLat, lng: initialLng };
        const dist = getHaversineDistanceMeters(origin.lat, origin.lng, latitude, longitude);
        
        if (dist > 0) {
          setDistanceTraveled((prev) => {
            const next = Math.max(prev, dist);
            if (next >= targetDistance) {
              completeMission();
            }
            return next;
          });

          if (dist >= 25 && dist < 35) {
            triggerRadioBroadcast("Commander Vance: Keep moving. The signal is stabilizing.");
          } else if (dist >= 70 && dist < 80) {
            triggerRadioBroadcast("Commander Vance: Satellite lock at 75%. Final coordinates calibrating.");
          }
        }
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError("LOCATION ACCESS REQUIRED: Your field device cannot calibrate without access to your position.");
        }
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
    );

    watchIdRef.current = watchId;

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [phase, completeMission, triggerRadioBroadcast, initialLat, initialLng]);

  /* =========================================================
     LEAFLET FULL-SCALE TACTICAL MAP INITIALIZATION
  ========================================================= */
  useEffect(() => {
    if (phase !== "active") return;

    let isMounted = true;

    const initMap = async () => {
      if (!mapContainerRef.current) return;

      const L = await import("leaflet");

      if (!isMounted || !mapContainerRef.current) return;

      const centerLat = currentPos.lat;
      const centerLng = currentPos.lng;

      // Clean up previous map if exists
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(mapContainerRef.current, {
        center: [centerLat, centerLng],
        zoom: 18,
        zoomControl: false,
        attributionControl: false,
        fadeAnimation: false,
      });

      // Apocalyptic Dark CartoDB Tiles
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 20,
        subdomains: "abcd",
      }).addTo(map);

      // Start Point Marker
      const startIcon = L.divIcon({
        className: "mission-map-marker-start",
        html: `
          <div class="active-map-start-pin">
            <div class="start-pin-core">🚩</div>
            <div class="start-pin-label">START</div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const sPos = startPosRef.current || startPos;
      L.marker([sPos.lat, sPos.lng], { icon: startIcon }).addTo(map);

      // Target Destination Marker (~100m away)
      const targetIcon = L.divIcon({
        className: "mission-map-marker-target",
        html: `
          <div class="active-map-target-pin">
            <div class="target-pin-pulse"></div>
            <div class="target-pin-core">🎯</div>
            <div class="target-pin-label">OBJECTIVE (100M)</div>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      L.marker([targetPos.lat, targetPos.lng], { icon: targetIcon }).addTo(map);

      // Player Pulsing Marker
      const playerIcon = L.divIcon({
        className: "mission-map-player-pin",
        html: `
          <div class="active-map-player-marker">
            <div class="player-marker-radar-wave"></div>
            <div class="player-marker-radar-wave wave-2"></div>
            <div class="player-marker-core">◉</div>
            <div class="player-marker-tag">YOU</div>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      const pMarker = L.marker([centerLat, centerLng], {
        icon: playerIcon,
        zIndexOffset: 1000,
      }).addTo(map);
      playerMarkerRef.current = pMarker;

      // Dynamic Connecting Route Line
      const routeLine = L.polyline(
        [[sPos.lat, sPos.lng], [centerLat, centerLng], [targetPos.lat, targetPos.lng]],
        {
          color: "#20eee4",
          weight: 3,
          dashArray: "6, 8",
          opacity: 0.85,
        }
      ).addTo(map);
      routeLineRef.current = routeLine;

      mapInstanceRef.current = map;

      // Ensure proper Leaflet container sizing
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 200);
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 600);
    };

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        playerMarkerRef.current = null;
        routeLineRef.current = null;
      }
    };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Realtime Map Marker & Route Polyline Position Sync
  useEffect(() => {
    if (phase !== "active" || !mapInstanceRef.current || !playerMarkerRef.current) return;

    playerMarkerRef.current.setLatLng([currentPos.lat, currentPos.lng]);
    mapInstanceRef.current.panTo([currentPos.lat, currentPos.lng], { animate: true, duration: 0.4 });

    if (routeLineRef.current) {
      const sPos = startPosRef.current || startPos;
      routeLineRef.current.setLatLngs([
        [sPos.lat, sPos.lng],
        [currentPos.lat, currentPos.lng],
        [targetPos.lat, targetPos.lng],
      ]);
    }
  }, [currentPos, startPos, targetPos, phase]);

  // Simulation Walk Controls (Testing Indoors / Desktop)
  const handleSimulateWalk = (stepMeters: number) => {
    const nextDist = Math.min(100, distanceTraveled + stepMeters);
    setDistanceTraveled(nextDist);

    // Simulate small coordinate offset toward target
    const latOffset = (stepMeters / 100) * 0.00075;
    const lngOffset = (stepMeters / 100) * 0.00065;
    setCurrentPos((prev) => ({
      lat: prev.lat + latOffset,
      lng: prev.lng + lngOffset,
    }));

    if (nextDist >= 25 && nextDist < 35) {
      triggerRadioBroadcast("Commander Vance: Keep moving. The signal is stabilizing.");
    } else if (nextDist >= 70 && nextDist < 80) {
      triggerRadioBroadcast("Commander Vance: Satellite lock at 75%. Final coordinates calibrating.");
    }

    if (nextDist >= 100) {
      setTimeout(() => completeMission(), 200);
    }
  };

  const handleReplayMission = () => {
    const updated = resetMission("M1C1", missionState);
    onUpdateState(updated);
    saveMissionState(updated);
    setDistanceTraveled(0);
    setPhase("briefing");
  };

  /* =========================================================================
     STAGE 1: COMMANDER BRIEFING (BEFORE ACTIVE MODE)
  ========================================================================= */
  if (phase === "briefing") {
    return (
      <div className="mission-detail-container">
        {/* MISSION HEADER */}
        <div className="mission-header-bar">
          <div className="mission-header-left">
            <span className="mission-tag-pill">CHAPTER 1 // DIRECTIVE 01</span>
            <h2 className="mission-title-text">MISSION 01: FIND THE SIGNAL</h2>
            <span className="mission-subtitle-text">SYSTEM RECALIBRATION & SATELLITE LOCK</span>
          </div>
          <div className="mission-status-badge">
            {isAlreadyCompleted ? (
              <span className="mission-badge-completed">✓ COMPLETED (REPLAYABLE)</span>
            ) : (
              <span className="mission-badge-active">● READY TO DEPLOY</span>
            )}
          </div>
        </div>

        {/* COMMANDER TRANSMISSION BRIEFING */}
        <div className="mission-commander-card">
          <div className="mission-commander-header">
            <div className="mission-commander-avatar">🎙️</div>
            <div>
              <div className="mission-commander-rank">CMDR. VANCE // SECTOR 4 COMMAND</div>
              <div className="mission-commander-channel">ENCRYPTED TACTICAL FEED • FREQ 142.85 MHz</div>
            </div>
          </div>
          <div className="mission-commander-dialogue">
            <p>&quot;Your communication device is online, but the satellite signal is unstable.&quot;</p>
            <p>&quot;The nuclear event damaged communication infrastructure across the entire region.&quot;</p>
            <p>&quot;We need to know whether your position telemetry is reliable. <strong>Walk approximately 100 meters</strong> in any direction. The device will recalibrate as you move through physical street coordinates.&quot;</p>
          </div>
        </div>

        {/* OBJECTIVE PREVIEW CARD */}
        <div className="mission-objective-card">
          <div className="mission-objective-header">
            <span className="mission-objective-title">FIELD OPERATION PARAMETERS</span>
            <span className="mission-objective-metric" style={{ color: "#20eee4" }}>100 METERS</span>
          </div>
          <p style={{ fontSize: "13px", color: "#d1ded5", lineHeight: "1.6", margin: "8px 0" }}>
            Press <strong>START MISSION</strong> to switch into <strong>ACTIVE MISSION MODE</strong>. Normal device menus will disappear, locking onto an interactive full-scale radar map with live Haversine distance countdown.
          </p>
        </div>

        {/* MISSION REWARDS PREVIEW */}
        <div className="mission-reward-card">
          <div className="mission-reward-header">
            <span>🎖️ EXPECTED DIRECTIVE UNLOCKS</span>
          </div>
          <div className="mission-reward-grid">
            <div className="mission-reward-item unlocked">
              <div className="mission-reward-icon">🎖️</div>
              <div className="mission-reward-info">
                <strong>SIGNAL STABILIZED</strong>
                <span>Permanent survivor status & baseline GPS satellite calibration</span>
              </div>
            </div>
            <div className="mission-reward-item unlocked">
              <div className="mission-reward-icon">⭐</div>
              <div className="mission-reward-info">
                <strong>+100 SURVIVAL POINTS</strong>
                <span>National Citizen Database security clearance level boost</span>
              </div>
            </div>
          </div>
        </div>

        {/* PRIMARY ACTION BUTTONS */}
        <div className="mission-actions-bar">
          <button
            type="button"
            className="mission-action-btn secondary"
            onClick={onNavigateToMap}
          >
            ❮ RETURN TO RADAR
          </button>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {isAlreadyCompleted && (
              <button
                type="button"
                className="mission-action-btn secondary"
                onClick={() => onSelectMission("M2C1")}
              >
                PROCEED TO MISSION 02 ❯
              </button>
            )}

            <button
              type="button"
              className="mission-action-btn primary"
              style={{ fontSize: "14px", padding: "16px 36px", fontWeight: 900 }}
              onClick={handleStartMission}
            >
              🚀 START MISSION ❯
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================================
     STAGE 2: ACTIVE MISSION MODE (IMMERSIVE FULL MAP HUD)
  ========================================================================= */
  if (phase === "active") {
    return (
      <div className="active-mission-screen">
        {/* TOP MISSION HUD: DISTANCE REMAINING & OBJECTIVE */}
        <div className="active-mission-top-hud">
          <div className="active-mission-top-bar">
            <div className="active-mission-code-badge">
              <span className="active-mission-code">MISSION 01</span>
              <span className="active-mission-title">FIND THE SIGNAL</span>
            </div>

            <button
              type="button"
              className="active-mission-abort-btn"
              onClick={() => setPhase("briefing")}
              title="Pause active mission and return to briefing"
            >
              ✕ PAUSE
            </button>
          </div>

          {/* LARGE DISTANCE REMAINING TYPOGRAPHY */}
          <div className="active-mission-distance-box">
            <span className="active-distance-label">DISTANCE TO OBJECTIVE</span>
            <div className="active-distance-value">
              <strong>{distanceRemaining}</strong>
              <span>METERS</span>
            </div>
          </div>

          {/* COMPACT OBJECTIVE STRIP */}
          <div className="active-mission-objective-strip">
            <div className="obj-strip-col">
              <span className="obj-strip-label">OBJECTIVE</span>
              <strong className="obj-strip-val">CALIBRATE GPS SIGNAL</strong>
            </div>
            <div className="obj-strip-col" style={{ textAlign: "right" }}>
              <span className="obj-strip-label">STATUS</span>
              <strong className="obj-strip-val status-live">● IN PROGRESS</strong>
            </div>
          </div>
        </div>

        {/* EMERGENCY IN-WORLD GPS PERMISSION ALERT (IF DENIED) */}
        {geoError && (
          <div className="active-mission-geo-error">
            <div className="geo-error-icon">⚠️</div>
            <div className="geo-error-content">
              <strong>LOCATION ACCESS REQUIRED</strong>
              <p>{geoError}</p>
            </div>
          </div>
        )}

        {/* LARGE FULL-SCALE INTERACTIVE TACTICAL MAP CONTAINER */}
        <div className="active-mission-map-viewport">
          <div ref={mapContainerRef} className="active-mission-leaflet-map" />

          {/* SUBTLE SCANLINE OVERLAY */}
          <div className="active-map-scanline-grid" />

          {/* COMPASS HUD (NORTH INDICATOR) */}
          <div className="active-mission-compass-hud">
            <div className="compass-dial">
              <span className="compass-n">N</span>
              <span className="compass-arrow">↑</span>
              <div className="compass-cross">
                <span className="compass-w">W</span>
                <span className="compass-center">●</span>
                <span className="compass-e">E</span>
              </div>
              <span className="compass-s">S</span>
            </div>
          </div>

          {/* REAL-TIME TELEMETRY COORDINATES CHIP */}
          <div className="active-mission-coords-chip">
            <span>LAT: {currentPos.lat.toFixed(6)}</span>
            <span>LNG: {currentPos.lng.toFixed(6)}</span>
            <span>ACC: ±{geoAccuracy ?? 5}M</span>
          </div>

          {/* TEMPORARY COMMANDER RADIO TRANSMISSION POPUP */}
          {radioMsg && (
            <div className="active-mission-radio-toast">
              <div className="radio-toast-speaker">🎙️ CMDR. VANCE ●</div>
              <div className="radio-toast-body">&quot;{radioMsg}&quot;</div>
            </div>
          )}
        </div>

        {/* BOTTOM MISSION HUD: COMPACT CALIBRATION STATUS & CONTROLS */}
        <div className="active-mission-bottom-hud">
          <div className="active-bottom-status-row">
            <div className="active-bottom-col">
              <span className="active-bottom-label">CALIBRATION PROGRESS</span>
              <div className="active-signal-meter-track">
                <div
                  className="active-signal-meter-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="active-bottom-col" style={{ textAlign: "right" }}>
              <span className="active-bottom-label">DISTANCE TRAVELED</span>
              <strong className="active-bottom-metric">
                {Math.round(distanceTraveled)} / {targetDistance} M
              </strong>
            </div>
          </div>

          {/* INDOOR / TEST SIMULATION CONTROLS */}
          <div className="active-bottom-sim-bar">
            <span className="active-sim-label">📡 GPS Active (Walk outside or simulate below):</span>
            <div className="active-sim-btn-group">
              <button
                type="button"
                className="active-sim-button"
                onClick={() => handleSimulateWalk(25)}
              >
                👣 WALK +25M
              </button>
              <button
                type="button"
                className="active-sim-button highlight"
                onClick={() => handleSimulateWalk(100)}
              >
                ⚡ COMPLETE 100M
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================================
     STAGE 3: MISSION COMPLETION SCREEN
  ========================================================================= */
  return (
    <div className="mission-completion-modal">
      <div className="mission-completion-card">
        {/* COMPLETION BADGE & ANIMATION */}
        <div className="completion-badge-icon">✓</div>

        <span className="completion-tag">SIGNAL CALIBRATION COMPLETE</span>
        <h2 className="completion-title">MISSION 01 COMPLETE</h2>
        <span className="completion-subtitle">FIND THE SIGNAL</span>

        <div className="completion-divider" />

        {/* COMMANDER COMPLETION MESSAGE */}
        <div className="completion-commander-box">
          <div className="completion-commander-header">
            <span className="commander-avatar">🎙️</span>
            <strong>COMMANDER VANCE // SECTOR 4</strong>
          </div>
          <div className="completion-commander-text">
            <p>&quot;Good.&quot;</p>
            <p>&quot;Your position is stable.&quot;</p>
            <p>&quot;We know where you are now.&quot;</p>
          </div>
        </div>

        {/* REWARDS UNLOCKED */}
        <div className="completion-rewards-container">
          <div className="completion-reward-pill">
            <span>🎖️</span>
            <strong>SIGNAL STABILIZED</strong>
          </div>
          <div className="completion-reward-pill">
            <span>☢️</span>
            <strong>ENVIRONMENTAL SCAN UNLOCKED</strong>
          </div>
          <div className="completion-reward-pill highlight">
            <span>⭐</span>
            <strong>+100 SURVIVAL POINTS</strong>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="completion-actions-bar">
          <button
            type="button"
            className="completion-replay-btn"
            onClick={handleReplayMission}
          >
            🔄 REPLAY MISSION 01
          </button>

          <button
            type="button"
            className="completion-continue-btn"
            onClick={() => onSelectMission("M2C1")}
          >
            CONTINUE TO MISSION 02 ❯
          </button>
        </div>
      </div>
    </div>
  );
}
