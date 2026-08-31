"use client";

import React, { useEffect, useRef, useState } from "react";
import type * as LeafletType from "leaflet";
import { GlitchIntensity } from "./MissionMap";

interface Mission2MapProps {
  currentLat: number;
  currentLng: number;
  startLat: number;
  startLng: number;
  accuracy: number | null;
  glitchIntensity: GlitchIntensity;
  isSafeZoneEstablished: boolean;
}

export default function Mission2Map({
  currentLat,
  currentLng,
  startLat,
  startLng,
  accuracy,
  glitchIntensity,
  isSafeZoneEstablished,
}: Mission2MapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletType.Map | null>(null);
  const playerMarkerRef = useRef<LeafletType.Marker | null>(null);
  const pathPolylineRef = useRef<LeafletType.Polyline | null>(null);
  const pathHistoryRef = useRef<[number, number][]>([]);

  const [jitterCoords, setJitterCoords] = useState<{ lat: string; lng: string }>({
    lat: currentLat.toFixed(5),
    lng: currentLng.toFixed(5),
  });

  // Glitch jitter effect for coordinates readout based on radiation intensity
  useEffect(() => {
    if (glitchIntensity === "none") {
      setJitterCoords({ lat: currentLat.toFixed(5), lng: currentLng.toFixed(5) });
      return;
    }

    const intervalTime =
      glitchIntensity === "high" ? 140 : glitchIntensity === "medium" ? 380 : 800;

    const interval = setInterval(() => {
      const offsetLat =
        (Math.random() - 0.5) * (glitchIntensity === "high" ? 0.004 : glitchIntensity === "medium" ? 0.0015 : 0.0005);
      const offsetLng =
        (Math.random() - 0.5) * (glitchIntensity === "high" ? 0.004 : glitchIntensity === "medium" ? 0.0015 : 0.0005);

      setJitterCoords({
        lat: (currentLat + offsetLat).toFixed(5),
        lng: (currentLng + offsetLng).toFixed(5),
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [currentLat, currentLng, glitchIntensity]);

  // Track path history for breadcrumbs
  useEffect(() => {
    pathHistoryRef.current.push([currentLat, currentLng]);
    if (pathPolylineRef.current) {
      pathPolylineRef.current.setLatLngs(pathHistoryRef.current);
    }
  }, [currentLat, currentLng]);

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
        zoom: 17,
        minZoom: 15,
        maxZoom: 19,
        zoomControl: false,
        attributionControl: false,
        fadeAnimation: false,
      });

      // CartoDB Dark tiles
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
        subdomains: "abcd",
      }).addTo(map);

      // Subtle Local Radiation Field Overlays (Neighborhood Scale ~80m)
      const baseLat = startLat;
      const baseLng = startLng;

      // 1. Local Hazard Area (North-East: +0.0008, +0.0008)
      const hazardCenterLat = baseLat + 0.0008;
      const hazardCenterLng = baseLng + 0.0008;
      L.circle([hazardCenterLat, hazardCenterLng], {
        radius: 60,
        color: "#ff3b69",
        weight: 1.5,
        dashArray: "4, 6",
        fillColor: "#ff0055",
        fillOpacity: 0.12,
      }).addTo(map);

      // 2. Local Safe Baseline Area (South-West: -0.0008, -0.0008)
      const safeCenterLat = baseLat - 0.0008;
      const safeCenterLng = baseLng - 0.0008;
      L.circle([safeCenterLat, safeCenterLng], {
        radius: 60,
        color: "#14e648",
        weight: 1.5,
        dashArray: "4, 6",
        fillColor: "#14e648",
        fillOpacity: 0.12,
      }).addTo(map);

      // Player Tactical Marker (◎ YOU)
      const playerIcon = L.divIcon({
        className: "m2-marker-player",
        html: `
          <div class="m2-player-pin ${isSafeZoneEstablished ? "safe-stabilized" : ""}">
            <div class="m2-player-pulse"></div>
            <div class="m2-player-pulse delay"></div>
            <span class="m2-player-core">◎</span>
            <span class="m2-player-tag">YOU</span>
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

      mapInstanceRef.current = map;

      // Multiple resize invalidation triggers to guarantee tiles render
      setTimeout(() => {
        if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
      }, 100);
      setTimeout(() => {
        if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
      }, 350);
      setTimeout(() => {
        if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
      }, 700);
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
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Update player position dynamically
  useEffect(() => {
    if (playerMarkerRef.current && mapInstanceRef.current) {
      playerMarkerRef.current.setLatLng([currentLat, currentLng]);
      mapInstanceRef.current.setView([currentLat, currentLng], 17, { animate: true });
    }
  }, [currentLat, currentLng]);

  return (
    <div className={`m2-map-viewport ${glitchIntensity !== "none" ? `glitch-${glitchIntensity}` : ""}`}>
      {/* 1. GLITCH & SCANLINE OVERLAYS */}
      <div className="m2-scanlines" />
      <div className={`m2-static-layer ${glitchIntensity}`} />

      {/* 2. SAFE ZONE CONFIRMATION AURA */}
      {isSafeZoneEstablished && <div className="m2-safe-established-aura" />}

      {/* 3. LEAFLET MAP ELEMENT */}
      <div ref={mapContainerRef} className="m2-leaflet-map" />

      {/* 4. COMPASS OVERLAY (INSIDE MAP TOP-RIGHT) */}
      <div className="m2-compass-widget">
        <div className="m2-compass-dial">
          <span className="compass-n">N</span>
          <span className="compass-needle">▲</span>
        </div>
      </div>

      {/* 5. TACTICAL HUD OVERLAYS (INSIDE MAP BOTTOM-LEFT & TOP-LEFT) */}
      <div className="m2-map-top-banner">
        <span className="m2-map-tag">NO DIRECT WAYPOINT • NAVIGATE USING RADIATION METER</span>
      </div>

      <div className="m2-gps-telemetry-chip">
        <div className="m2-telemetry-row">
          <span className="m2-telemetry-label">POSITION</span>
          <span className="m2-telemetry-val">
            {jitterCoords.lat}° N, {jitterCoords.lng}° E
          </span>
        </div>
        <div className="m2-telemetry-row">
          <span className="m2-telemetry-label">GPS ACCURACY</span>
          <span className="m2-telemetry-val accuracy">
            {accuracy ? `±${accuracy}m` : "LOCKED"}
          </span>
        </div>
      </div>
    </div>
  );
}
