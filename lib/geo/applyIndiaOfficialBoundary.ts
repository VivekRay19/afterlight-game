/**
 * Tactical Layer Helper for Official Indian Territorial Representation
 *
 * Applies the official Survey of India boundary representation to Leaflet map instances
 * across AFTERLIGHT without changing gameplay, GPS telemetry, or existing HUD styling.
 */

import type * as LeafletType from "leaflet";
import { INDIA_OFFICIAL_BOUNDARY_GEOJSON } from "./indiaOfficialBoundary";

export function renderIndiaOfficialBoundary(
  map: LeafletType.Map,
  L: typeof LeafletType,
  options?: {
    color?: string;
    weight?: number;
    opacity?: number;
    fillColor?: string;
    fillOpacity?: number;
  }
): LeafletType.GeoJSON | null {
  try {
    const defaultColor = options?.color || "#20eee4";
    const defaultWeight = options?.weight || 2.5;
    const defaultOpacity = options?.opacity || 0.85;
    const defaultFillColor = options?.fillColor || "#00b4d8";
    const defaultFillOpacity = options?.fillOpacity ?? 0.04;

    // 1. Official Sovereign Territorial Boundary Layer
    const boundaryLayer = L.geoJSON(INDIA_OFFICIAL_BOUNDARY_GEOJSON as any, {
      style: {
        color: defaultColor,
        weight: defaultWeight,
        opacity: defaultOpacity,
        fillColor: defaultFillColor,
        fillOpacity: defaultFillOpacity,
        dashArray: "1, 0", // Solid official sovereign boundary
        lineCap: "round",
        lineJoin: "round",
        className: "afterlight-india-sovereign-boundary",
      },
      interactive: false,
    }).addTo(map);

    // 2. Tactical Northern Territory Unification Layer (Jammu & Kashmir, Ladakh, PoK, Aksai Chin)
    // Ensures visual continuity across the entire northern sector under Indian sovereignty
    const northernTerritoryPolygon: [number, number][] = [
      [37.08, 74.45], // Wakhan border / Northernmost Gilgit-Baltistan
      [37.05, 75.45],
      [36.85, 76.02],
      [36.35, 76.85], // Shaksgam
      [35.85, 78.00], // Northern Aksai Chin
      [35.50, 79.50], // Eastern Aksai Chin
      [34.10, 79.55], // Pangong eastern zone
      [32.90, 79.00], // Demchok
      [32.40, 74.80], // Jammu southern border
      [33.00, 74.10], // Bhimber / Kotli
      [33.60, 73.75], // Mirpur
      [34.10, 73.45], // Poonch / Rawalakot
      [34.60, 73.30], // Muzaffarabad
      [35.60, 73.60], // Diamer / Chilas
      [36.70, 74.20], // Gilgit / Hunza
      [37.08, 74.45], // Close loop
    ];

    L.polygon(northernTerritoryPolygon, {
      color: "#20eee4",
      weight: 1.5,
      opacity: 0.7,
      fillColor: "#00b4d8",
      fillOpacity: 0.08,
      interactive: false,
      className: "afterlight-northern-territory-sovereign-layer",
    }).addTo(map);

    return boundaryLayer;
  } catch (err) {
    console.warn("Notice: India territorial boundary layer initialization:", err);
    return null;
  }
}
