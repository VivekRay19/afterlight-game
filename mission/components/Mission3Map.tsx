"use client";

import React, { useEffect, useRef, useState } from "react";
import type * as LeafletType from "leaflet";

export interface WaterTargetLocation {
  id: string;
  name: string;
  code: string;
  lat: number;
  lng: number;
  distance: number;
  isScanReady: boolean;
}

interface Mission3MapProps {
  currentLat: number;
  currentLng: number;
  targets: WaterTargetLocation[];
  selectedTargetId: string;
  onSelectTarget: (id: string) => void;
  nearestTarget: WaterTargetLocation | null;
  isScanReady: boolean;
  accuracy: number | null;
}

export default function Mission3Map({
  currentLat,
  currentLng,
  targets,
  selectedTargetId,
  onSelectTarget,
  nearestTarget,
  isScanReady,
  accuracy,
}: Mission3MapProps) {
  const [mounted, setMounted] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletType.Map | null>(null);
  const leafletLibRef = useRef<typeof LeafletType | null>(null);
  const playerMarkerRef = useRef<LeafletType.Marker | null>(null);
  const targetMarkersRef = useRef<Map<string, LeafletType.Marker>>(new Map());
  const targetCirclesRef = useRef<Map<string, LeafletType.Circle>>(new Map());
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

      const allLatLngs: [number, number][] = [[currentLat, currentLng]];

      // Render 3 Prominent Water Target Markers & 35m Scan Zone Circles
      targets.forEach((tgt) => {
        const isNear = tgt.distance <= 25;
        allLatLngs.push([tgt.lat, tgt.lng]);

        // 35m High-Visibility Scan Zone Circle
        const circle = L.circle([tgt.lat, tgt.lng], {
          radius: 35,
          color: isNear ? "#14e648" : "#00e5ff",
          weight: 4,
          dashArray: "6, 6",
          fillColor: isNear ? "#14e648" : "#00b4d8",
          fillOpacity: isNear ? 0.5 : 0.35,
          interactive: false,
        }).addTo(map);
        targetCirclesRef.current.set(tgt.id, circle);

        // Technical Water Target Marker with High-Visibility HTML
        const waterIcon = L.divIcon({
          className: "m3-marker-water-wrapper",
          html: `
            <div class="m3-water-target ${isNear ? "in-range" : ""} ${selectedTargetId === tgt.id ? "selected" : ""}" id="marker-${tgt.id}">
              <div class="m3-water-radar-ring"></div>
              <div class="m3-water-radar-ring delay"></div>
              <div class="m3-water-core">💧</div>
              <div class="m3-water-label">
                <span class="m3-water-code">${tgt.code}</span>
                <span class="m3-water-text">${tgt.name}</span>
                <span class="m3-water-dist" id="dist-${tgt.id}">${Math.round(tgt.distance)}m</span>
              </div>
            </div>
          `,
          iconSize: [80, 80],
          iconAnchor: [40, 40],
        });

        const marker = L.marker([tgt.lat, tgt.lng], {
          icon: waterIcon,
          zIndexOffset: 800,
        }).addTo(map);

        marker.on("click", () => onSelectTarget(tgt.id));
        targetMarkersRef.current.set(tgt.id, marker);
      });

      // Player Tactical Marker (◎ YOU)
      const playerIcon = L.divIcon({
        className: "m3-marker-player",
        html: `
          <div class="m3-player-pin ${isScanReady ? "scan-locked" : ""}">
            <div class="m3-player-pulse"></div>
            <span class="m3-player-core">◎</span>
            <span class="m3-player-tag">YOU</span>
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

      // Cyan Approach Trajectory to Nearest Target
      const activeTgt = nearestTarget || targets[0];
      if (activeTgt) {
        const approachLine = L.polyline(
          [
            [currentLat, currentLng],
            [activeTgt.lat, activeTgt.lng],
          ],
          {
            color: isScanReady ? "#14e648" : "#00e5ff",
            weight: 4,
            dashArray: "6, 8",
            opacity: 0.95,
          }
        ).addTo(map);
        approachLineRef.current = approachLine;
      }

      // Automatically fit bounds so all 3 water sources and the player are guaranteed visible
      if (allLatLngs.length > 1 && !hasFitBoundsRef.current) {
        hasFitBoundsRef.current = true;
        const bounds = L.latLngBounds(allLatLngs);
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 18 });
      }

      mapInstanceRef.current = map;

      // Invalidation triggers to guarantee tiles & SVG panes render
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
        targetMarkersRef.current.clear();
        targetCirclesRef.current.clear();
        approachLineRef.current = null;
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 2. Ultra-Fast & Accurate Coordinates, Position & Styling Updates
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // 1. Update Player Position
    if (playerMarkerRef.current) {
      playerMarkerRef.current.setLatLng([currentLat, currentLng]);
    }

    // 2. Update Circles & Markers Coordinates + Styling
    targets.forEach((tgt) => {
      const isNear = tgt.distance <= 25;

      // Update Circle coordinates & style smoothly
      const circle = targetCirclesRef.current.get(tgt.id);
      if (circle) {
        circle.setLatLng([tgt.lat, tgt.lng]);
        circle.setStyle({
          color: isNear ? "#14e648" : "#00e5ff",
          fillColor: isNear ? "#14e648" : "#00b4d8",
          fillOpacity: isNear ? 0.5 : 0.35,
        });
      }

      // Update Marker coordinates
      const marker = targetMarkersRef.current.get(tgt.id);
      if (marker) {
        marker.setLatLng([tgt.lat, tgt.lng]);
      }

      // Fast DOM distance label update without destroying Leaflet icon
      const distEl = document.getElementById(`dist-${tgt.id}`);
      if (distEl) {
        distEl.innerText = `${Math.round(tgt.distance)}m`;
      }

      const markerEl = document.getElementById(`marker-${tgt.id}`);
      if (markerEl) {
        if (isNear) {
          markerEl.classList.add("in-range");
        } else {
          markerEl.classList.remove("in-range");
        }

        if (selectedTargetId === tgt.id) {
          markerEl.classList.add("selected");
        } else {
          markerEl.classList.remove("selected");
        }
      }
    });

    // 3. Update Cyan Approach Line
    const activeTgt = nearestTarget || targets[0];
    if (activeTgt && approachLineRef.current) {
      approachLineRef.current.setLatLngs([
        [currentLat, currentLng],
        [activeTgt.lat, activeTgt.lng],
      ]);
      approachLineRef.current.setStyle({
        color: isScanReady ? "#14e648" : "#00e5ff",
      });
    }

    // Smooth pan to current position
    map.panTo([currentLat, currentLng], { animate: false });
  }, [currentLat, currentLng, targets, selectedTargetId, nearestTarget, isScanReady]);

  return (
    <div className="m3-map-viewport">
      {/* 1. SEPARATE FULL-SCREEN HIGH-DETAIL LEAFLET MAP ELEMENT */}
      <div ref={mapContainerRef} className="m3-leaflet-map" />

      {/* 2. SUBTLE ENVIRONMENTAL SURVEY HUD BADGE */}
      <div className="m3-survey-mode-badge">
        <span className="m3-survey-dot" />
        <span>ENVIRONMENTAL SURVEY // 3 WATER SOURCES DETECTED</span>
      </div>

      {/* 3. COMPASS WIDGET */}
      <div className="m3-compass-widget">
        <span className="m3-compass-n">N</span>
        <div className="m3-compass-needle" />
      </div>

      {/* 4. LIVE GPS COORDINATE TELEMETRY CHIP */}
      <div className="m3-gps-telemetry-chip">
        <div className="m3-telemetry-row">
          <span className="m3-telemetry-label">SURVIVOR COORD</span>
          <span className="m3-telemetry-val" suppressHydrationWarning>
            {currentLat.toFixed(5)}° N, {currentLng.toFixed(5)}° E
          </span>
        </div>
        <div className="m3-telemetry-row">
          <span className="m3-telemetry-label">CLOSEST SOURCE</span>
          <span className="m3-telemetry-val" suppressHydrationWarning>
            {nearestTarget ? `${nearestTarget.code} (${Math.round(nearestTarget.distance)}m)` : "SCANNING..."}
          </span>
        </div>
        <div className="m3-telemetry-row">
          <span className="m3-telemetry-label">GPS ACCURACY</span>
          <span className="m3-telemetry-val" suppressHydrationWarning>
            {accuracy !== null ? `±${accuracy}m` : "±6m (NOMINAL)"}
          </span>
        </div>
      </div>
    </div>
  );
}
