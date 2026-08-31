"use client";

import React, { useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import type * as LeafletType from "leaflet";

export interface RendezvousBeacon {
  id: string;
  survivor_id: string;
  creator_name: string;
  creator_code: string;
  latitude: number;
  longitude: number;
  message: string;
  created_at: string;
  expires_at?: string;
}

export interface LiveFriendLocation {
  survivor_id: string;
  survivor_code: string;
  name: string;
  latitude: number;
  longitude: number;
  heading: number;
  updated_at: string;
}

export interface NavTarget {
  lat: number;
  lng: number;
  title: string;
  distance: string;
  eta: string;
}

export interface GpsMinimapRef {
  zoomIn: () => void;
  zoomOut: () => void;
  recenter: () => void;
  invalidateSize: () => void;
}

interface GpsMinimapProps {
  latitude: number;
  longitude: number;
  heading: number;
  survivorName: string;
  beacons: RendezvousBeacon[];
  friendLocations: Map<string, LiveFriendLocation>;
  onDeployBeacon: (coords: { lat: number; lng: number }) => void;
  onSelectBeacon: (beacon: RendezvousBeacon) => void;
  navTarget: NavTarget | null;
}

const GpsMinimap = forwardRef<GpsMinimapRef, GpsMinimapProps>(function GpsMinimap(
  {
    latitude,
    longitude,
    heading,
    survivorName,
    beacons,
    friendLocations,
    onDeployBeacon,
    onSelectBeacon,
    navTarget,
  },
  ref
) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletType.Map | null>(null);
  const leafletLibRef = useRef<typeof LeafletType | null>(null);
  const playerMarkerRef = useRef<LeafletType.Marker | null>(null);
  const beaconMarkersRef = useRef<Map<string, LeafletType.Marker>>(new Map());
  const friendMarkersRef = useRef<Map<string, LeafletType.Marker>>(new Map());
  const navPolylineRef = useRef<LeafletType.Polyline | null>(null);
  const navTargetMarkerRef = useRef<LeafletType.Marker | null>(null);

  // Expose imperative methods to parent
  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      if (mapInstanceRef.current) mapInstanceRef.current.zoomIn();
    },
    zoomOut: () => {
      if (mapInstanceRef.current) mapInstanceRef.current.zoomOut();
    },
    recenter: () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
        mapInstanceRef.current.setView([latitude, longitude], 18, { animate: true });
        if (playerMarkerRef.current) {
          playerMarkerRef.current.setLatLng([latitude, longitude]);
        }
      }
    },
    invalidateSize: () => {
      if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
    },
  }));

  // Build Player Chevron Marker HTML
  const buildPlayerHtml = (h: number, name: string) => {
    const label = name ? name.toUpperCase() : "YOU";
    return `
      <div class="leaflet-player-marker-container">
        <div class="minimap-player-aura"></div>
        <div class="minimap-player-chevron-container" style="transform: rotate(${h}deg)">
          <div class="minimap-player-chevron-icon"></div>
        </div>
        <div class="minimap-player-name-badge">● ${label}</div>
      </div>
    `;
  };

  // 1. Initialize Map
  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      if (!mapContainerRef.current) return;
      const L = await import("leaflet");
      leafletLibRef.current = L;

      if (!isMounted || !mapContainerRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(mapContainerRef.current, {
        center: [latitude, longitude],
        zoom: 18,
        minZoom: 4,
        maxZoom: 19,
        zoomControl: false,
        attributionControl: false,
        fadeAnimation: false,
        preferCanvas: true,
      });

      // OpenStreetMap High-Detail Street & Building Raster Tiles
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      }).addTo(map);

      // Player Marker
      const playerIcon = L.divIcon({
        className: "leaflet-player-icon-wrapper",
        html: buildPlayerHtml(heading, survivorName),
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      const pMarker = L.marker([latitude, longitude], {
        icon: playerIcon,
        zIndexOffset: 1000,
      }).addTo(map);
      playerMarkerRef.current = pMarker;

      // Click on map to deploy beacon
      map.on("click", (e: LeafletType.LeafletMouseEvent) => {
        onDeployBeacon({ lat: e.latlng.lat, lng: e.latlng.lng });
      });

      mapInstanceRef.current = map;

      // Multiple resize invalidation triggers to guarantee tiles render
      setTimeout(() => map.invalidateSize(), 50);
      setTimeout(() => map.invalidateSize(), 200);
      setTimeout(() => map.invalidateSize(), 500);
      setTimeout(() => map.invalidateSize(), 1000);
    };

    init();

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
        beaconMarkersRef.current.clear();
        friendMarkersRef.current.clear();
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 2. Update player position & rotation dynamically
  useEffect(() => {
    if (playerMarkerRef.current && mapInstanceRef.current) {
      playerMarkerRef.current.setLatLng([latitude, longitude]);
      mapInstanceRef.current.panTo([latitude, longitude], { animate: true });

      const el = playerMarkerRef.current.getElement();
      if (el) {
        const chevron = el.querySelector<HTMLElement>(".minimap-player-chevron-container");
        if (chevron) {
          chevron.style.transform = `rotate(${heading}deg)`;
        }
      }
    }
  }, [latitude, longitude, heading]);

  // 3. Render Beacons
  useEffect(() => {
    if (!mapInstanceRef.current || !leafletLibRef.current) return;
    const L = leafletLibRef.current;
    const map = mapInstanceRef.current;

    const activeIds = new Set(beacons.map((b) => b.id));

    // Remove old beacons
    beaconMarkersRef.current.forEach((marker, id) => {
      if (!activeIds.has(id)) {
        map.removeLayer(marker);
        beaconMarkersRef.current.delete(id);
      }
    });

    // Add new beacons
    beacons.forEach((beacon) => {
      if (!beaconMarkersRef.current.has(beacon.id)) {
        const beaconIcon = L.divIcon({
          className: "leaflet-beacon-icon-wrapper",
          html: `
            <div class="leaflet-beacon-marker">
              <div class="beacon-flare-wave"></div>
              <div class="beacon-flare-wave wave-2"></div>
              <div class="beacon-flare-core">📡</div>
              <div class="beacon-flare-label">● ${beacon.creator_name.toUpperCase()}</div>
            </div>
          `,
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        });

        const marker = L.marker([beacon.latitude, beacon.longitude], {
          icon: beaconIcon,
          zIndexOffset: 800,
        }).addTo(map);

        marker.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          onSelectBeacon(beacon);
        });

        beaconMarkersRef.current.set(beacon.id, marker);
      }
    });
  }, [beacons, onSelectBeacon]);

  // 4. Render Friends / Companions
  useEffect(() => {
    if (!mapInstanceRef.current || !leafletLibRef.current) return;
    const L = leafletLibRef.current;
    const map = mapInstanceRef.current;

    const activeCodes = new Set(Array.from(friendLocations.keys()));

    // Remove disconnected friends
    friendMarkersRef.current.forEach((marker, code) => {
      if (!activeCodes.has(code)) {
        map.removeLayer(marker);
        friendMarkersRef.current.delete(code);
      }
    });

    // Add or update friend markers
    friendLocations.forEach((friendLoc, code) => {
      if (friendMarkersRef.current.has(code)) {
        const existing = friendMarkersRef.current.get(code);
        if (existing) {
          existing.setLatLng([friendLoc.latitude, friendLoc.longitude]);
          const el = existing.getElement();
          if (el) {
            const chevron = el.querySelector<HTMLElement>(".friend-chevron-container");
            if (chevron) chevron.style.transform = `rotate(${friendLoc.heading}deg)`;
          }
        }
      } else {
        const friendIcon = L.divIcon({
          className: "leaflet-friend-icon-wrapper",
          html: `
            <div class="leaflet-friend-marker">
              <div class="friend-chevron-container" style="transform: rotate(${friendLoc.heading}deg)">
                <div class="friend-chevron-icon"></div>
              </div>
              <div class="friend-name-badge">● ${friendLoc.name.toUpperCase()}</div>
            </div>
          `,
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        });

        const marker = L.marker([friendLoc.latitude, friendLoc.longitude], {
          icon: friendIcon,
          zIndexOffset: 900,
        }).addTo(map);

        friendMarkersRef.current.set(code, marker);
      }
    });
  }, [friendLocations]);

  // 5. Render Navigation Path Target
  useEffect(() => {
    if (!mapInstanceRef.current || !leafletLibRef.current) return;
    const L = leafletLibRef.current;
    const map = mapInstanceRef.current;

    if (navPolylineRef.current) {
      map.removeLayer(navPolylineRef.current);
      navPolylineRef.current = null;
    }
    if (navTargetMarkerRef.current) {
      map.removeLayer(navTargetMarkerRef.current);
      navTargetMarkerRef.current = null;
    }

    if (navTarget) {
      const line = L.polyline(
        [
          [latitude, longitude],
          [navTarget.lat, navTarget.lng],
        ],
        {
          color: "#20eee4",
          weight: 4,
          dashArray: "6, 8",
          opacity: 0.8,
        }
      ).addTo(map);
      navPolylineRef.current = line;

      const targetIcon = L.divIcon({
        className: "leaflet-target-wrapper",
        html: `
          <div class="leaflet-target-pin">
            <div class="target-pulse-wave"></div>
            <div class="target-pin-core">🎯</div>
            <div class="target-pin-label">${navTarget.title}</div>
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      });

      const tMarker = L.marker([navTarget.lat, navTarget.lng], {
        icon: targetIcon,
        zIndexOffset: 950,
      }).addTo(map);
      navTargetMarkerRef.current = tMarker;
    }
  }, [navTarget, latitude, longitude]);

  return (
    <div className="stylized-minimap-circle">
      {/* CARDINAL COMPASS POINTS AT PERIMETER */}
      <div className="minimap-cardinal-badge minimap-cardinal-n">N</div>
      <div className="minimap-cardinal-badge minimap-cardinal-e">E</div>
      <div className="minimap-cardinal-badge minimap-cardinal-s">S</div>
      <div className="minimap-cardinal-badge minimap-cardinal-w">W</div>

      {/* REAL-WORLD LEAFLET MAP ELEMENT */}
      <div ref={mapContainerRef} className="gps-leaflet-map-element" />
    </div>
  );
});

export default GpsMinimap;
