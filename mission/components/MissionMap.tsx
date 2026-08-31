"use client";

import React, { useEffect, useRef, useState } from "react";
import type * as LeafletType from "leaflet";

export type GlitchIntensity = "high" | "medium" | "low" | "none";

interface MissionMapProps {
  currentLat: number;
  currentLng: number;
  startLat: number;
  startLng: number;
  targetLat: number;
  targetLng: number;
  accuracy: number | null;
  glitchIntensity: GlitchIntensity;
  isStabilized: boolean;
  onSimulateStep?: (meters: number) => void;
}

export default function MissionMap({
  currentLat,
  currentLng,
  startLat,
  startLng,
  targetLat,
  targetLng,
  accuracy,
  glitchIntensity,
  isStabilized,
  onSimulateStep,
}: MissionMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletType.Map | null>(null);
  const playerMarkerRef = useRef<LeafletType.Marker | null>(null);
  const routeLineRef = useRef<LeafletType.Polyline | null>(null);

  const [jitterCoords, setJitterCoords] = useState<{ lat: string; lng: string }>({
    lat: currentLat.toFixed(6),
    lng: currentLng.toFixed(6),
  });

  // Glitch jitter effect for coordinates readout
  useEffect(() => {
    if (glitchIntensity === "none") {
      setJitterCoords({ lat: currentLat.toFixed(6), lng: currentLng.toFixed(6) });
      return;
    }

    const intervalTime = glitchIntensity === "high" ? 180 : glitchIntensity === "medium" ? 450 : 900;
    const interval = setInterval(() => {
      const offsetLat = (Math.random() - 0.5) * (glitchIntensity === "high" ? 0.005 : 0.001);
      const offsetLng = (Math.random() - 0.5) * (glitchIntensity === "high" ? 0.005 : 0.001);
      setJitterCoords({
        lat: (currentLat + offsetLat).toFixed(6),
        lng: (currentLng + offsetLng).toFixed(6),
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [currentLat, currentLng, glitchIntensity]);

  // Leaflet Map Initialization
  useEffect(() => {
    let isMounted = true;

    const initMap = async () => {
      if (!mapContainerRef.current) return;

      const L = await import("leaflet");

      if (!isMounted || !mapContainerRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(mapContainerRef.current, {
        center: [currentLat, currentLng],
        zoom: 18,
        zoomControl: false,
        attributionControl: false,
        fadeAnimation: false,
      });

      // CartoDB Dark tiles
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 20,
        subdomains: "abcd",
      }).addTo(map);

      // Start Marker
      const startIcon = L.divIcon({
        className: "m1-marker-start",
        html: `
          <div class="m1-start-pin">
            <span class="pin-icon">🚩</span>
            <span class="pin-label">ORIGIN</span>
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      });
      L.marker([startLat, startLng], { icon: startIcon }).addTo(map);

      // Target Marker
      const targetIcon = L.divIcon({
        className: "m1-marker-target",
        html: `
          <div class="m1-target-pin">
            <div class="target-radar-ring"></div>
            <span class="target-icon">🎯</span>
            <span class="target-label">TARGET 100M</span>
          </div>
        `,
        iconSize: [48, 48],
        iconAnchor: [24, 24],
      });
      L.marker([targetLat, targetLng], { icon: targetIcon }).addTo(map);

      // Player Pulsing Marker
      const playerIcon = L.divIcon({
        className: "m1-marker-player",
        html: `
          <div class="m1-player-pin">
            <div class="player-pulse-wave"></div>
            <div class="player-pulse-wave delay-wave"></div>
            <span class="player-core">◉</span>
            <span class="player-tag">YOU</span>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      const pMarker = L.marker([currentLat, currentLng], {
        icon: playerIcon,
        zIndexOffset: 1000,
      }).addTo(map);
      playerMarkerRef.current = pMarker;

      // Connecting Dotted Polyline Route
      const routeLine = L.polyline(
        [[startLat, startLng], [currentLat, currentLng], [targetLat, targetLng]],
        {
          color: "#20eee4",
          weight: 3,
          dashArray: "6, 8",
          opacity: 0.85,
        }
      ).addTo(map);
      routeLineRef.current = routeLine;

      mapInstanceRef.current = map;

      setTimeout(() => {
        if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
      }, 200);
      setTimeout(() => {
        if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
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
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Marker & Polyline Position Updates
  useEffect(() => {
    if (!mapInstanceRef.current || !playerMarkerRef.current) return;

    playerMarkerRef.current.setLatLng([currentLat, currentLng]);
    mapInstanceRef.current.panTo([currentLat, currentLng], { animate: true, duration: 0.4 });

    if (routeLineRef.current) {
      routeLineRef.current.setLatLngs([
        [startLat, startLng],
        [currentLat, currentLng],
        [targetLat, targetLng],
      ]);
    }
  }, [currentLat, currentLng, startLat, startLng, targetLat, targetLng]);

  const glitchContainerClass =
    glitchIntensity === "high"
      ? "glitch-high"
      : glitchIntensity === "medium"
      ? "glitch-medium"
      : glitchIntensity === "low"
      ? "glitch-low"
      : "glitch-none";

  return (
    <div className={`m1-map-viewport ${glitchContainerClass} ${isStabilized ? "map-stabilized" : ""}`}>
      {/* LEAFLET CONTAINER */}
      <div ref={mapContainerRef} className="m1-leaflet-container" />

      {/* SCANLINES & CHROMATIC STATIC OVERLAY */}
      <div className="m1-scanline-overlay" />
      {glitchIntensity !== "none" && <div className="m1-static-glitch-layer" />}

      {/* COMPASS OVERLAY */}
      <div className="m1-compass-dial">
        <span className="compass-n">N</span>
        <span className="compass-arrow">↑</span>
      </div>

      {/* REAL-TIME TELEMETRY COORDINATES CHIP */}
      <div className="m1-telemetry-chip">
        <span>LAT: {jitterCoords.lat}</span>
        <span>LNG: {jitterCoords.lng}</span>
        <span>ACC: ±{accuracy ?? 5}M</span>
      </div>

      {/* GLITCH WARNING BADGE (WHEN ACTIVE) */}
      {glitchIntensity !== "none" && (
        <div className="m1-glitch-warning-tag">
          <span>⚡ INTERFERENCE LEVEL: {glitchIntensity.toUpperCase()}</span>
        </div>
      )}

      {/* STABILIZATION PULSE OVERLAY */}
      {isStabilized && (
        <div className="m1-stabilization-banner">
          <span className="stab-icon">✓</span>
          <span className="stab-text">SIGNAL STABILIZED // TELEMETRY RESTORED</span>
        </div>
      )}

      {/* TESTING / INDOOR SIMULATION CONTROLS */}
      {onSimulateStep && (
        <div className="m1-sim-controls-bar">
          <span className="m1-sim-label">GPS Active (Simulate movement indoors):</span>
          <div className="m1-sim-btn-group">
            <button
              type="button"
              className="m1-sim-btn"
              onClick={() => onSimulateStep(25)}
            >
              👣 WALK +25M
            </button>
            <button
              type="button"
              className="m1-sim-btn highlight"
              onClick={() => onSimulateStep(100)}
            >
              ⚡ COMPLETE 100M
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
