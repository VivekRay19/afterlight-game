"use client";

import React, { useEffect, useRef, useState } from "react";
import type * as LeafletType from "leaflet";

interface Mission4MapProps {
  currentLat: number;
  currentLng: number;
  beaconLat: number;
  beaconLng: number;
  distanceMeters: number;
  signalStrengthPct: number;
  phase: string;
  isBeaconLost: boolean;
  survivorRevealed: boolean;
  accuracy: number | null;
}

export default function Mission4Map({
  currentLat,
  currentLng,
  beaconLat,
  beaconLng,
  distanceMeters,
  signalStrengthPct,
  phase,
  isBeaconLost,
  survivorRevealed,
  accuracy,
}: Mission4MapProps) {
  const [mounted, setMounted] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletType.Map | null>(null);
  const leafletLibRef = useRef<typeof LeafletType | null>(null);
  const playerMarkerRef = useRef<LeafletType.Marker | null>(null);
  const beaconMarkerRef = useRef<LeafletType.Marker | null>(null);
  const beaconCircleRef = useRef<LeafletType.Circle | null>(null);
  const approachLineRef = useRef<LeafletType.Polyline | null>(null);
  const hasFitBoundsRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. Leaflet Map Initialization
  useEffect(() => {
    let isMounted = true;

    const initMap = async () => {
      if (!mapContainerRef.current) return;
      const L = await import("leaflet");
      leafletLibRef.current = L;

      if (!isMounted || !mapContainerRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(mapContainerRef.current, {
        center: [currentLat, currentLng],
        zoom: 18,
        minZoom: 14,
        maxZoom: 19,
        zoomControl: false,
        attributionControl: false,
        fadeAnimation: true,
        preferCanvas: true,
      });

      // High-Detail OpenStreetMap Real-World Street & Building Tiles
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      }).addTo(map);

      // 30m High-Visibility Beacon / Search Zone Circle
      const circle = L.circle([beaconLat, beaconLng], {
        radius: 30,
        color: survivorRevealed ? "#14e648" : isBeaconLost ? "#ff3b69" : "#ffaa00",
        weight: 3.5,
        dashArray: "6, 6",
        fillColor: survivorRevealed ? "#14e648" : isBeaconLost ? "#ff0055" : "#ffaa00",
        fillOpacity: survivorRevealed ? 0.45 : isBeaconLost ? 0.2 : 0.35,
        interactive: false,
      }).addTo(map);
      beaconCircleRef.current = circle;

      // Beacon / Stranded Survivor Marker
      const beaconIcon = L.divIcon({
        className: "m4-marker-beacon-wrapper",
        html: `
          <div class="m4-beacon-target ${survivorRevealed ? "survivor-revealed" : ""} ${isBeaconLost ? "beacon-lost" : ""}" id="m4-beacon-elem">
            <div class="m4-beacon-pulse-ring"></div>
            <div class="m4-beacon-pulse-ring delay"></div>
            <div class="m4-beacon-core">${survivorRevealed ? "🧑‍🚀" : isBeaconLost ? "⚠️" : "📡"}</div>
            <div class="m4-beacon-label">
              <span class="m4-beacon-code">${survivorRevealed ? "SV-482913" : "EMERGENCY BEACON"}</span>
              <span class="m4-beacon-text">${survivorRevealed ? "Kaelen Vane" : "147.65 MHz"}</span>
              <span class="m4-beacon-dist" id="m4-beacon-dist-label">${Math.round(distanceMeters)}m</span>
            </div>
          </div>
        `,
        iconSize: [80, 80],
        iconAnchor: [40, 40],
      });

      const bMarker = L.marker([beaconLat, beaconLng], {
        icon: beaconIcon,
        zIndexOffset: 850,
      }).addTo(map);
      beaconMarkerRef.current = bMarker;

      // Player Tactical Marker (◎ YOU)
      const playerIcon = L.divIcon({
        className: "m4-marker-player",
        html: `
          <div class="m4-player-pin ${survivorRevealed ? "contact-made" : ""}">
            <div class="m4-player-pulse"></div>
            <span class="m4-player-core">◎</span>
            <span class="m4-player-tag">YOU</span>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      const pMarker = L.marker([currentLat, currentLng], {
        icon: playerIcon,
        zIndexOffset: 1200,
      }).addTo(map);
      playerMarkerRef.current = pMarker;

      // Cyan / Gold Approach Trajectory Line
      const approachLine = L.polyline(
        [
          [currentLat, currentLng],
          [beaconLat, beaconLng],
        ],
        {
          color: survivorRevealed ? "#14e648" : isBeaconLost ? "#ff3b69" : "#20eee4",
          weight: 4,
          dashArray: "6, 8",
          opacity: 0.95,
        }
      ).addTo(map);
      approachLineRef.current = approachLine;

      // Auto-fit initial bounds
      if (!hasFitBoundsRef.current) {
        hasFitBoundsRef.current = true;
        const bounds = L.latLngBounds([
          [currentLat, currentLng],
          [beaconLat, beaconLng],
        ]);
        map.fitBounds(bounds, { padding: [65, 65], maxZoom: 18 });
      }

      mapInstanceRef.current = map;

      // Multi-stage invalidations to ensure raster tiles render cleanly
      setTimeout(() => map.invalidateSize(), 50);
      setTimeout(() => map.invalidateSize(), 200);
      setTimeout(() => map.invalidateSize(), 600);
    };

    initMap();

    const handleResize = () => {
      if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      isMounted = false;
      window.removeEventListener("resize", handleResize);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        playerMarkerRef.current = null;
        beaconMarkerRef.current = null;
        beaconCircleRef.current = null;
        approachLineRef.current = null;
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 2. Dynamic Real-Time Coordinates & Styling Sync
  useEffect(() => {
    if (!mapInstanceRef.current || !leafletLibRef.current) return;
    const L = leafletLibRef.current;
    const map = mapInstanceRef.current;

    // 1. Update Player Position
    if (playerMarkerRef.current) {
      playerMarkerRef.current.setLatLng([currentLat, currentLng]);
    }

    // 2. Update Beacon / Circle Position & Styling
    if (beaconCircleRef.current) {
      beaconCircleRef.current.setLatLng([beaconLat, beaconLng]);
      beaconCircleRef.current.setStyle({
        color: survivorRevealed ? "#14e648" : isBeaconLost ? "#ff3b69" : "#ffaa00",
        fillColor: survivorRevealed ? "#14e648" : isBeaconLost ? "#ff0055" : "#ffaa00",
        fillOpacity: survivorRevealed ? 0.45 : isBeaconLost ? 0.2 : 0.35,
      });
    }

    if (beaconMarkerRef.current) {
      beaconMarkerRef.current.setLatLng([beaconLat, beaconLng]);

      // Update marker appearance on reveal or signal loss
      const beaconIcon = L.divIcon({
        className: "m4-marker-beacon-wrapper",
        html: `
          <div class="m4-beacon-target ${survivorRevealed ? "survivor-revealed" : ""} ${isBeaconLost ? "beacon-lost" : ""}" id="m4-beacon-elem">
            <div class="m4-beacon-pulse-ring"></div>
            <div class="m4-beacon-pulse-ring delay"></div>
            <div class="m4-beacon-core">${survivorRevealed ? "🧑‍🚀" : isBeaconLost ? "⚠️" : "📡"}</div>
            <div class="m4-beacon-label">
              <span class="m4-beacon-code">${survivorRevealed ? "SV-482913" : "EMERGENCY BEACON"}</span>
              <span class="m4-beacon-text">${survivorRevealed ? "Kaelen Vane" : "147.65 MHz"}</span>
              <span class="m4-beacon-dist" id="m4-beacon-dist-label">${Math.round(distanceMeters)}m</span>
            </div>
          </div>
        `,
        iconSize: [80, 80],
        iconAnchor: [40, 40],
      });
      beaconMarkerRef.current.setIcon(beaconIcon);
    }

    // 3. Update Approach Trajectory
    if (approachLineRef.current) {
      approachLineRef.current.setLatLngs([
        [currentLat, currentLng],
        [beaconLat, beaconLng],
      ]);
      approachLineRef.current.setStyle({
        color: survivorRevealed ? "#14e648" : isBeaconLost ? "#ff3b69" : "#20eee4",
      });
    }

    // Smooth pan
    map.panTo([currentLat, currentLng], { animate: false });
  }, [currentLat, currentLng, beaconLat, beaconLng, distanceMeters, isBeaconLost, survivorRevealed]);

  return (
    <div className="m4-map-viewport">
      {/* Real-World High-Detail Leaflet Map */}
      <div ref={mapContainerRef} className="m4-leaflet-map" />

      {/* Sector Directive Badge */}
      <div className="m4-survey-mode-badge">
        <span className={`m4-survey-dot ${isBeaconLost ? "lost" : survivorRevealed ? "ally" : "active"}`} />
        <span>
          {survivorRevealed
            ? "SURVIVOR IDENTIFIED // KAELEN VANE (SV-482913)"
            : isBeaconLost
            ? "SIGNAL CUTOUT // SEARCHING LAST KNOWN LOCATION"
            : "EMERGENCY BEACON DETECTED // 147.65 MHz"}
        </span>
      </div>

      {/* Compass Widget */}
      <div className="m4-compass-widget">
        <span className="m4-compass-n">N</span>
        <div className="m4-compass-needle" />
      </div>

      {/* Live GPS Coordinate Telemetry */}
      <div className="m4-gps-telemetry-chip">
        <div className="m4-telemetry-row">
          <span className="m4-telemetry-label">SURVIVOR COORD</span>
          <span className="m4-telemetry-val" suppressHydrationWarning>
            {currentLat.toFixed(5)}° N, {currentLng.toFixed(5)}° E
          </span>
        </div>
        <div className="m4-telemetry-row">
          <span className="m4-telemetry-label">BEACON BEARING</span>
          <span className="m4-telemetry-val" suppressHydrationWarning>
            {isBeaconLost ? "LOCAL AREA SEARCH" : `${Math.round(distanceMeters)}m // TRACKING`}
          </span>
        </div>
        <div className="m4-telemetry-row">
          <span className="m4-telemetry-label">SIGNAL FIDELITY</span>
          <span className="m4-telemetry-val" suppressHydrationWarning>
            {isBeaconLost ? "OFFLINE (REACQUIRING)" : `${Math.round(signalStrengthPct)}%`}
          </span>
        </div>
      </div>
    </div>
  );
}
