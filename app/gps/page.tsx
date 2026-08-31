"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type * as LeafletType from "leaflet";
import MissionHub from "@/mission/MissionHub";
import { loadMissionState, saveMissionState, type MissionState } from "@/mission/missionTypes";
import GpsMinimap, { GpsMinimapRef } from "./GpsMinimap";
import EmojiPicker from "@/mission/components/EmojiPicker";
import FieldManual from "@/mission/manual/FieldManual";

type Tab = "map" | "survivors" | "friends" | "profile" | "missions" | "manual" | "credits";

type SurvivorRecord = {
  id: string;
  survivor_id: string;
  name: string;
  gender: string;
  status?: string;
  user_id?: string;
  created_at?: string;
};

type SearchedSurvivor = {
  id: string;
  survivor_id: string;
  name: string;
  status: string;
  created_at?: string;
};

type FriendshipRecord = {
  id: string;
  requester_id: string;
  requester_code?: string;
  requester_name?: string;
  receiver_id: string;
  receiver_code?: string;
  receiver_name?: string;
  status: string;
  created_at?: string;
  friend_id?: string;
  friend_code?: string;
  friend_name?: string;
  requester?: {
    id: string;
    survivor_id: string;
    name: string;
    status: string;
  } | null;
  receiver?: {
    id: string;
    survivor_id: string;
    name: string;
    status: string;
  } | null;
};

// Helper: Safely extract friend metadata regardless of schema variation or relational joins
function resolveFriendInfo(f: FriendshipRecord, currentSurvivor: SurvivorRecord) {
  const isRequester =
    f.requester_id === currentSurvivor.id ||
    (f.requester_code && f.requester_code === currentSurvivor.survivor_id);

  let id = isRequester
    ? (f.receiver_id || f.receiver?.id || f.friend_id || "")
    : (f.requester_id || f.requester?.id || f.friend_id || "");

  let code = isRequester
    ? (f.receiver_code || f.receiver?.survivor_id || f.friend_code || "")
    : (f.requester_code || f.requester?.survivor_id || f.friend_code || "");

  let name = isRequester
    ? (f.receiver_name || f.receiver?.name || f.friend_name || "")
    : (f.requester_name || f.requester?.name || f.friend_name || "");

  // Fallbacks if names are missing
  if (!name || name === "SURVIVOR") {
    if (code) name = `Survivor ${code}`;
    else if (id) name = `Survivor ${id.substring(0, 8).toUpperCase()}`;
    else name = "Survivor Companion";
  }

  if (!code) {
    if (id) code = `SV-${id.substring(0, 6).toUpperCase()}`;
    else code = "SV-ACTIVE";
  }

  return { id, code, name };
}

type GeoLocationState = {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  heading: number; // 0-360 degrees
  speed: number; // km/h
  distanceTraveled: number; // meters
  status: "idle" | "acquiring" | "live" | "unavailable";
  errorMessage: string;
};

type RendezvousBeacon = {
  id: string;
  survivor_id: string;
  creator_name: string;
  creator_code: string;
  latitude: number;
  longitude: number;
  message: string;
  created_at: string;
  expires_at?: string;
};

type PendingFriendRequest = {
  id: string;
  requester_id: string;
  requester_survivor_id: string;
  requester_name: string;
  timestamp: string;
};

type ChatMessage = {
  id: string;
  sender_id: string;
  sender_code: string;
  sender_name: string;
  receiver_id: string;
  receiver_code: string;
  text: string;
  timestamp: string;
};

type LiveFriendLocation = {
  survivor_id: string;
  survivor_code: string;
  name: string;
  latitude: number;
  longitude: number;
  heading: number;
  updated_at: string;
};

type NavTarget = {
  lat: number;
  lng: number;
  title: string;
  distance: string;
  eta: string;
};

// Helper: Haversine distance in meters
function getHaversineDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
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

// Helper: Bearing calculation in degrees (0 = North, 90 = East, etc.)
function getBearingDegrees(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const lambda1 = (lon1 * Math.PI) / 180;
  const lambda2 = (lon2 * Math.PI) / 180;

  const y = Math.sin(lambda2 - lambda1) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(lambda2 - lambda1);
  const theta = Math.atan2(y, x);
  return ((theta * 180) / Math.PI + 360) % 360;
}

// Helper: Cardinal direction string
function getCardinalDirection(degrees: number): string {
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const index = Math.round((degrees % 360) / 45) % 8;
  return directions[index];
}

const DEFAULT_FALLBACK_LAT = 37.774929;
const DEFAULT_FALLBACK_LNG = -122.419416;

const BRIEFING_STEPS = [
  {
    module: "TCND-7 INITIALIZATION",
    title: "WELCOME TO YOUR COMMUNICATION DEVICE",
    badge: "TAC-COM OVERWATCH",
    text: "Congratulations on acquiring your personal Tactical Communication & Navigation Device (TCND-7). This unit is your lifeline across the wasteland sectors. Let me brief you on its core operating modules one by one.",
    targetTab: "map" as Tab,
    actionLabel: "BEGIN ORIENTATION ❯",
  },
  {
    module: "MODULE 1 // SATELLITE MAP & RADAR",
    title: "MAP NAVIGATION & RENDEZVOUS BEACONS",
    badge: "GPS SECTOR RADAR",
    text: "The MAP module is your real-time satellite street radar with heading compass and zero-lag motion smoothing. Tap anywhere on the grid to deploy a Rendezvous Beacon to invite nearby players. When allies drop beacons, tap on them to calculate a step-by-step Google Maps-style walking route!",
    targetTab: "map" as Tab,
    actionLabel: "NEXT: SURVIVOR SCANNER ❯",
  },
  {
    module: "MODULE 2 // CITIZEN REGISTRY",
    title: "SURVIVOR SEARCH & IDENTIFICATION",
    badge: "SV- CITIZEN REGISTRY",
    text: "The SURVIVORS module allows you to locate any registered citizen across the emergency frequency. Every survivor is assigned a permanent 6-digit identification code with prefix 'SV-'. Simply enter their 6 digits or character name to scan the frequency and send friend requests.",
    targetTab: "survivors" as Tab,
    actionLabel: "NEXT: COMPANIONS & RADAR ❯",
  },
  {
    module: "MODULE 3 // COMPANIONS & COMMS",
    title: "SURVIVOR CONNECTIONS & LIVE RADAR",
    badge: "256-BIT QUANTUM LINK",
    text: "The FRIENDS module connects you with verified allies. You can engage in 256-bit quantum encrypted direct messaging with tactical presets. Furthermore, when Live Location Sharing is enabled, your companions' live positions appear right on your minimap in real-time!",
    targetTab: "friends" as Tab,
    actionLabel: "NEXT: CITIZEN DOSSIER ❯",
  },
  {
    module: "MODULE 4 // CITIZEN DOSSIER",
    title: "PROFILE & ACCOUNT AUTONOMY",
    badge: "ESA CITIZEN DOSSIER",
    text: "The PROFILE module houses your Citizen Dossier, security clearance level, and saved device accounts. You can safely log out, switch between accounts on this device, or purge records with full autonomy.",
    targetTab: "profile" as Tab,
    actionLabel: "NEXT: TACTICAL DIRECTIVES ❯",
  },
  {
    module: "MODULE 5 // DIRECTIVES & MISSIONS",
    title: "TACTICAL DIRECTIVES & SECTOR BULLETINS",
    badge: "SECTOR DIRECTIVES",
    text: "The MISSIONS module keeps you informed of emergency sector broadcasts, upcoming extraction drop zones, and survival missions. Keep your device active, deploy beacons to regroup with allies, and stay alive. Dismissed!",
    targetTab: "missions" as Tab,
    actionLabel: "COMPLETE BRIEFING ✓",
  },
];

export default function GPSPage() {
  const supabase = createClient();

  // Authentication & Survivor State
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [survivor, setSurvivor] = useState<SurvivorRecord | null>(null);

  // Device UI State
  const [activeTab, setActiveTab] = useState<Tab>("map");
  const [deviceTime, setDeviceTime] = useState<string>("");

  // Chapter 1 Survival Missions State
  const [missionState, setMissionState] = useState<MissionState>(loadMissionState);

  // Commander Briefing / Orientation Walkthrough State
  const [commanderBriefingOpen, setCommanderBriefingOpen] = useState(false);
  const [briefingStep, setBriefingStep] = useState(0);

  // Geolocation & Movement State (Real-world physical live tracking)
  const [geo, setGeo] = useState<GeoLocationState>({
    latitude: null,
    longitude: null,
    accuracy: null,
    heading: 0,
    speed: 0,
    distanceTraveled: 0,
    status: "idle",
    errorMessage: "",
  });

  // Multiplayer Rendezvous Beacons State
  const [beacons, setBeacons] = useState<RendezvousBeacon[]>([]);
  const [selectedBeacon, setSelectedBeacon] = useState<RendezvousBeacon | null>(null);
  const [deployModalOpen, setDeployModalOpen] = useState(false);
  const [deployCoord, setDeployCoord] = useState<{ lat: number; lng: number } | null>(null);
  const [deployMessage, setDeployMessage] = useState("");
  const [deploying, setDeploying] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Google Maps-Style Route Navigation State
  const [navTarget, setNavTarget] = useState<NavTarget | null>(null);
  const [calculatingRoute, setCalculatingRoute] = useState(false);
  const routeLineAuraRef = useRef<LeafletType.Polyline | null>(null);
  const routeLineCoreRef = useRef<LeafletType.Polyline | null>(null);
  const minimapRef = useRef<GpsMinimapRef | null>(null);

  // Real-time Friend Requests & Notifications
  const [incomingRequests, setIncomingRequests] = useState<PendingFriendRequest[]>([]);
  const [activeToastRequest, setActiveToastRequest] = useState<PendingFriendRequest | null>(null);

  // Encrypted Direct Messaging State
  const [activeCommsFriend, setActiveCommsFriend] = useState<{
    id: string;
    survivor_id: string;
    name: string;
  } | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInputText, setChatInputText] = useState("");
  const [showChatEmojiPicker, setShowChatEmojiPicker] = useState(false);
  const [activeToastMessage, setActiveToastMessage] = useState<ChatMessage | null>(null);

  // Live Companion Location Sharing State
  const [shareLocationWithFriends, setShareLocationWithFriends] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    const stored = localStorage.getItem("afterlight_share_location");
    return stored !== null ? stored === "true" : true;
  });
  const [friendLocations, setFriendLocations] = useState<Map<string, LiveFriendLocation>>(new Map());
  const friendMarkersRef = useRef<Map<string, LeafletType.Marker>>(new Map());

  // Proximity Meetup State
  const [nearbyRendezvous, setNearbyRendezvous] = useState<RendezvousBeacon | null>(null);
  const [connectingFriend, setConnectingFriend] = useState(false);
  const [friendshipAlert, setFriendshipAlert] = useState<string | null>(null);

  // Leaflet Map References
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletType.Map | null>(null);
  const playerMarkerRef = useRef<LeafletType.Marker | null>(null);
  const beaconMarkersRef = useRef<Map<string, LeafletType.Marker>>(new Map());
  const leafletLibRef = useRef<typeof LeafletType | null>(null);

  // Smooth Motion Engine References (Zero-Lag RAF Lerping)
  const targetPosRef = useRef({ lat: DEFAULT_FALLBACK_LAT, lng: DEFAULT_FALLBACK_LNG });
  const currentPosRef = useRef({ lat: DEFAULT_FALLBACK_LAT, lng: DEFAULT_FALLBACK_LNG });
  const targetHeadingRef = useRef<number>(0);
  const currentHeadingRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);

  // Tracking references
  const prevPositionRef = useRef<{ lat: number; lng: number; time: number } | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const originCoordRef = useRef<{ lat: number; lng: number } | null>(null);
  const lastHeadingStateUpdateRef = useRef<number>(0);

  // Survivor Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<SearchedSurvivor | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Friendships State
  const [friendships, setFriendships] = useState<FriendshipRecord[]>([]);
  const [loadingFriends, setLoadingFriends] = useState(false);

  /* =========================================================
     TACTICAL DIGITAL CLOCK
  ========================================================= */
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hours = String(now.getUTCHours()).padStart(2, "0");
      const minutes = String(now.getUTCMinutes()).padStart(2, "0");
      const seconds = String(now.getUTCSeconds()).padStart(2, "0");
      setDeviceTime(`${hours}:${minutes}:${seconds} UTC`);
    };

    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  /* =========================================================
     AUTHENTICATION & SURVIVOR RECORD LOOKUP
  ========================================================= */
  useEffect(() => {
    const fetchAuthenticatedSurvivor = async () => {
      setLoading(true);
      setAuthError(null);

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          console.error("GPS AUTH ERROR: User not authenticated", userError);
          setAuthError("AUTHENTICATION_REQUIRED");
          setLoading(false);
          return;
        }

        const { data: survivorData, error: survivorError } = await supabase
          .from("survivors")
          .select("id, survivor_id, name, gender, status, user_id, created_at")
          .eq("user_id", user.id)
          .maybeSingle();

        if (survivorError) {
          console.error("GPS SURVIVOR QUERY ERROR:", survivorError);
          setAuthError("DATABASE_QUERY_ERROR");
          setLoading(false);
          return;
        }

        if (!survivorData) {
          console.error("GPS SURVIVOR RECORD NOT FOUND for user_id:", user.id);
          setAuthError("RECORD_NOT_FOUND");
          setLoading(false);
          return;
        }

        const activeSurvivor = survivorData as SurvivorRecord;
        setSurvivor(activeSurvivor);

        // Fetch persisted game_progress from Supabase for this survivor
        try {
          const { data: gpData, error: gpErr } = await supabase
            .from("game_progress")
            .select("*")
            .eq("survivor_id", activeSurvivor.id)
            .maybeSingle();

          if (gpData && !gpErr) {
            setMissionState((prev) => {
              const mergedMissions =
                Array.isArray(gpData.completed_missions) && gpData.completed_missions.length > 0
                  ? Array.from(new Set([...prev.completedMissions, ...gpData.completed_missions]))
                  : prev.completedMissions;

              const mergedAchievements =
                Array.isArray(gpData.achievements) && gpData.achievements.length > 0
                  ? Array.from(new Set([...(prev.achievements || []), ...gpData.achievements]))
                  : prev.achievements;

              const mergedPoints =
                typeof gpData.survival_points === "number"
                  ? Math.max(prev.survivalPoints || 0, gpData.survival_points)
                  : prev.survivalPoints;

              const mergedPerks = gpData.unlocked_perks
                ? { ...prev.unlockedPerks, ...gpData.unlocked_perks }
                : prev.unlockedPerks;

              const mergedState: MissionState = {
                ...prev,
                completedMissions: mergedMissions,
                achievements: mergedAchievements,
                survivalPoints: mergedPoints,
                unlockedPerks: mergedPerks,
                activeMissionId: gpData.active_mission || prev.activeMissionId,
                m1Progress: {
                  ...prev.m1Progress,
                  isStabilized: mergedMissions.includes("M1C1"),
                  distanceWalked: mergedMissions.includes("M1C1") ? 100 : prev.m1Progress.distanceWalked,
                },
              };
              saveMissionState(mergedState);
              return mergedState;
            });
          }
        } catch (gpErr) {
          console.warn("Notice: game_progress fetch in GPS", gpErr);
        }

        // Cache survivor profile to device accounts
        if (user.email) {
          try {
            const raw = localStorage.getItem("afterlight_saved_accounts");
            const existing = raw ? JSON.parse(raw) : [];
            const filtered = Array.isArray(existing)
              ? existing.filter((a: any) => a.email.toLowerCase() !== user.email!.toLowerCase())
              : [];
            const newEntry = {
              survivor_id: activeSurvivor.survivor_id,
              name: activeSurvivor.name,
              gender: activeSurvivor.gender || "",
              email: user.email.toLowerCase(),
              last_active: new Date().toISOString(),
            };
            localStorage.setItem("afterlight_saved_accounts", JSON.stringify([newEntry, ...filtered]));
          } catch {
            // ignore
          }
        }
      } catch (err: unknown) {
        console.error("GPS INITIALIZATION ERROR:", err);
        setAuthError("UNKNOWN_ERROR");
      } finally {
        setLoading(false);
      }
    };

    fetchAuthenticatedSurvivor();
  }, [supabase]);

  /* =========================================================
     SUPABASE GAME PROGRESS SYNC HELPER
  ========================================================= */
  const syncGameProgressToSupabase = useCallback(
    async (st: MissionState, survivorUuid?: string) => {
      const sId = survivorUuid || survivor?.id;
      if (!sId) return;

      try {
        const { data: existingProgress } = await supabase
          .from("game_progress")
          .select("id")
          .eq("survivor_id", sId)
          .maybeSingle();

        const payload: Record<string, any> = {
          survivor_id: sId,
          current_chapter: 1,
          completed_missions: st.completedMissions,
          active_mission: st.activeMissionId || "M1C1",
          survival_points: st.survivalPoints || 0,
          achievements: st.achievements || [],
          unlocked_perks: st.unlockedPerks,
          updated_at: new Date().toISOString(),
        };

        if (existingProgress?.id) {
          const { error: updErr } = await supabase
            .from("game_progress")
            .update(payload)
            .eq("id", existingProgress.id);

          if (updErr) {
            console.warn("Notice: game_progress update fallback:", updErr);
            await supabase
              .from("game_progress")
              .update({
                current_chapter: 1,
                updated_at: new Date().toISOString(),
              })
              .eq("id", existingProgress.id);
          }
        } else {
          payload.id = crypto.randomUUID();
          const { error: insErr } = await supabase.from("game_progress").insert(payload);
          if (insErr) {
            console.warn("Notice: game_progress insert fallback:", insErr);
            await supabase.from("game_progress").insert({
              id: crypto.randomUUID(),
              survivor_id: sId,
              current_chapter: 1,
              updated_at: new Date().toISOString(),
            });
          }
        }
      } catch (err) {
        console.warn("Notice: game_progress sync error", err);
      }
    },
    [supabase, survivor]
  );

  /* =========================================================
     LOAD PERSISTED CHAT, BEACONS, FRIENDSHIPS & LIVE LOCATIONS
  ========================================================= */
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedMsgs = localStorage.getItem("afterlight_comms_messages");
      if (savedMsgs) {
        setChatMessages(JSON.parse(savedMsgs));
      }
      const savedFriends = localStorage.getItem("afterlight_friendships");
      if (savedFriends) {
        setFriendships(JSON.parse(savedFriends));
      }
      const cachedLocs = localStorage.getItem("afterlight_friend_locations");
      if (cachedLocs) {
        const parsed = JSON.parse(cachedLocs);
        const map = new Map<string, LiveFriendLocation>();
        Object.entries(parsed).forEach(([code, loc]: [string, any]) => {
          map.set(code, loc);
        });
        setFriendLocations(map);
      }
    } catch {
      // ignore
    }
  }, []);

  // Automatic Commander Orientation Trigger on First Arrival
  useEffect(() => {
    if (typeof window === "undefined" || !survivor) return;
    try {
      const seen = localStorage.getItem("afterlight_comms_briefing_seen");
      if (!seen) {
        setCommanderBriefingOpen(true);
      }
    } catch {
      // ignore
    }
  }, [survivor]);

  /* =========================================================
     LOAD FRIENDSHIPS (SUPABASE + LOCAL MESH RESILIENCY)
  ========================================================= */
  const loadFriendships = useCallback(async () => {
    if (!survivor) return;

    setLoadingFriends(true);

    // 1. Check local storage cache
    let cachedFriends: FriendshipRecord[] = [];
    try {
      const raw = localStorage.getItem("afterlight_friendships");
      if (raw) {
        cachedFriends = JSON.parse(raw);
        if (Array.isArray(cachedFriends)) {
          setFriendships(cachedFriends);
        }
      }
    } catch {
      // ignore
    }

    try {
      // 2. Query Supabase friendships table
      const { data, error } = await supabase
        .from("friendships")
        .select("*")
        .or(`requester_id.eq.${survivor.id},receiver_id.eq.${survivor.id},requester_code.eq.${survivor.survivor_id},receiver_code.eq.${survivor.survivor_id}`)
        .eq("status", "accepted");

      if (!error && data && data.length > 0) {
        // 3. For any records with missing names, look up in survivors table
        const missingIds: string[] = [];
        data.forEach((row: any) => {
          if (!row.requester_name && row.requester_id) missingIds.push(row.requester_id);
          if (!row.receiver_name && row.receiver_id) missingIds.push(row.receiver_id);
        });

        const survivorMap: Record<string, { name: string; code: string }> = {};
        if (missingIds.length > 0) {
          try {
            const { data: sData } = await supabase
              .from("survivors")
              .select("id, survivor_id, name")
              .in("id", missingIds);
            if (sData) {
              sData.forEach((s: any) => {
                survivorMap[s.id] = { name: s.name, code: s.survivor_id };
              });
            }
          } catch {
            // ignore
          }
        }

        const enriched: FriendshipRecord[] = data.map((row: any) => ({
          id: row.id,
          requester_id: row.requester_id,
          requester_code: row.requester_code || survivorMap[row.requester_id]?.code || "",
          requester_name: row.requester_name || survivorMap[row.requester_id]?.name || "",
          receiver_id: row.receiver_id,
          receiver_code: row.receiver_code || survivorMap[row.receiver_id]?.code || "",
          receiver_name: row.receiver_name || survivorMap[row.receiver_id]?.name || "",
          status: row.status || "accepted",
          created_at: row.created_at,
        }));

        // Merge with local list without duplicates
        const map = new Map<string, FriendshipRecord>();
        cachedFriends.forEach((f) => map.set(f.id, f));
        enriched.forEach((f) => map.set(f.id, f));

        const merged = Array.from(map.values()).filter((f) => f.status === "accepted");
        setFriendships(merged);
        try {
          localStorage.setItem("afterlight_friendships", JSON.stringify(merged));
        } catch {
          // ignore
        }
      }
    } catch (err: unknown) {
      console.warn("Notice: friendships fetch fallback", err);
    } finally {
      setLoadingFriends(false);
    }
  }, [supabase, survivor]);

  /* =========================================================
     FETCH & SYNC MULTIPLAYER RENDEZVOUS BEACONS
  ========================================================= */
  const fetchBeacons = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("rendezvous_beacons")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        setBeacons((prev) => {
          const map = new Map<string, RendezvousBeacon>();
          data.forEach((b: any) => map.set(b.id, b));
          prev.forEach((b) => {
            if (!map.has(b.id)) map.set(b.id, b);
          });
          const merged = Array.from(map.values());
          try {
            localStorage.setItem("afterlight_rendezvous_beacons", JSON.stringify(merged));
          } catch {
            // ignore
          }
          return merged;
        });
      } else {
        // Fallback to local storage if table doesn't exist yet
        try {
          const cached = localStorage.getItem("afterlight_rendezvous_beacons");
          if (cached) {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed)) {
              setBeacons(parsed);
            }
          }
        } catch {
          // ignore
        }
      }
    } catch (err) {
      console.warn("Notice: rendezvous_beacons query fallback", err);
    }
  }, [supabase]);

  // Realtime Global Multiplayer Grid & Broadcast Sync
  useEffect(() => {
    fetchBeacons();

    const channel = supabase.channel("afterlight_global_grid", {
      config: { broadcast: { self: false } },
    });

    channel
      .on("broadcast", { event: "BEACON_DEPLOYED" }, ({ payload }) => {
        if (!payload || !payload.id) return;
        setBeacons((prev) => {
          if (prev.some((b) => b.id === payload.id)) return prev;
          const updated = [payload, ...prev];
          try {
            localStorage.setItem("afterlight_rendezvous_beacons", JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });
      })
      .on("broadcast", { event: "BEACON_REMOVED" }, ({ payload }) => {
        if (!payload || !payload.id) return;
        setBeacons((prev) => {
          const updated = prev.filter((b) => b.id !== payload.id);
          try {
            localStorage.setItem("afterlight_rendezvous_beacons", JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });
      })
      .on("broadcast", { event: "SYNC_BEACONS_REQ" }, () => {
        try {
          const current = localStorage.getItem("afterlight_rendezvous_beacons");
          if (current) {
            channel.send({
              type: "broadcast",
              event: "SYNC_BEACONS_RES",
              payload: JSON.parse(current),
            });
          }
        } catch {
          // ignore
        }
      })
      .on("broadcast", { event: "SYNC_BEACONS_RES" }, ({ payload }) => {
        if (Array.isArray(payload) && payload.length > 0) {
          setBeacons((prev) => {
            const map = new Map<string, RendezvousBeacon>();
            prev.forEach((b) => map.set(b.id, b));
            payload.forEach((b: RendezvousBeacon) => {
              if (!map.has(b.id)) map.set(b.id, b);
            });
            const merged = Array.from(map.values());
            try {
              localStorage.setItem("afterlight_rendezvous_beacons", JSON.stringify(merged));
            } catch {
              // ignore
            }
            return merged;
          });
        }
      })
      .on("broadcast", { event: "FRIEND_REQUEST" }, ({ payload }) => {
        if (!payload || !survivor) return;
        if (
          payload.receiver_survivor_id === survivor.survivor_id ||
          payload.receiver_id === survivor.id
        ) {
          setIncomingRequests((prev) => [payload, ...prev.filter((r) => r.id !== payload.id)]);
          setActiveToastRequest(payload);
        }
      })
      .on("broadcast", { event: "FRIEND_ACCEPTED" }, ({ payload }) => {
        if (!payload || !survivor) return;
        if (
          payload.target_code === survivor.survivor_id ||
          payload.target_id === survivor.id
        ) {
          if (payload.friendship) {
            setFriendships((prev) => {
              const newF = payload.friendship as FriendshipRecord;
              const exists = prev.some(
                (f) =>
                  f.id === newF.id ||
                  (f.requester_code === newF.requester_code && f.receiver_code === newF.receiver_code) ||
                  (f.requester_code === newF.receiver_code && f.receiver_code === newF.requester_code)
              );
              if (exists) return prev;
              const updated = [newF, ...prev];
              try {
                localStorage.setItem("afterlight_friendships", JSON.stringify(updated));
              } catch {
                // ignore
              }
              return updated;
            });
          }
          loadFriendships();
          alert(`🤝 SIGNAL LINK CONFIRMED: ${payload.acceptor_name} (${payload.acceptor_code}) accepted your friend connection!`);
        }
      })
      .on("broadcast", { event: "FRIEND_REMOVED" }, ({ payload }) => {
        if (!payload || !survivor) return;
        if (
          payload.removed_code === survivor.survivor_id ||
          payload.removed_id === survivor.id ||
          payload.remover_code === survivor.survivor_id ||
          payload.remover_id === survivor.id
        ) {
          setFriendships((prev) => {
            const updated = prev.filter(
              (f) =>
                f.id !== payload.friendship_id &&
                !(
                  (f.requester_code === payload.remover_code && f.receiver_code === payload.removed_code) ||
                  (f.requester_code === payload.removed_code && f.receiver_code === payload.remover_code)
                )
            );
            try {
              localStorage.setItem("afterlight_friendships", JSON.stringify(updated));
            } catch {
              // ignore
            }
            return updated;
          });
        }
      })
      .on("broadcast", { event: "CHAT_MESSAGE" }, ({ payload }) => {
        if (!payload || !survivor) return;
        if (
          payload.receiver_code === survivor.survivor_id ||
          payload.sender_code === survivor.survivor_id
        ) {
          setChatMessages((prev) => {
            const updated = [...prev, payload];
            try {
              localStorage.setItem("afterlight_comms_messages", JSON.stringify(updated));
            } catch {
              // ignore
            }
            return updated;
          });

          // If incoming message and direct comms is NOT currently open with sender -> trigger toast notification
          if (
            payload.receiver_code === survivor.survivor_id &&
            (!activeCommsFriend || activeCommsFriend.survivor_id !== payload.sender_code)
          ) {
            setActiveToastMessage(payload);
          }
        }
      })
      .on("broadcast", { event: "FRIEND_LOCATION_UPDATE" }, ({ payload }) => {
        if (!payload || !survivor) return;
        if (payload.survivor_code === survivor.survivor_id) return;

        setFriendLocations((prev) => {
          const updated = new Map(prev);
          updated.set(payload.survivor_code, payload as LiveFriendLocation);
          try {
            const obj: Record<string, LiveFriendLocation> = {};
            updated.forEach((v, k) => {
              obj[k] = v;
            });
            localStorage.setItem("afterlight_friend_locations", JSON.stringify(obj));
          } catch {
            // ignore
          }
          return updated;
        });
      })
      .on("broadcast", { event: "SYNC_LOCATIONS_REQ" }, () => {
        if (!survivor || !shareLocationWithFriends) return;
        const currentLat = geo.latitude ?? targetPosRef.current.lat;
        const currentLng = geo.longitude ?? targetPosRef.current.lng;
        if (currentLat === null || currentLng === null) return;

        channel.send({
          type: "broadcast",
          event: "FRIEND_LOCATION_UPDATE",
          payload: {
            survivor_id: survivor.id,
            survivor_code: survivor.survivor_id,
            name: survivor.name,
            latitude: currentLat,
            longitude: currentLng,
            heading: geo.heading || targetHeadingRef.current || 0,
            updated_at: new Date().toISOString(),
          },
        });
      })
      .on("broadcast", { event: "LOCATION_SHARING_OFF" }, ({ payload }) => {
        if (!payload || !survivor) return;
        setFriendLocations((prev) => {
          const updated = new Map(prev);
          updated.delete(payload.survivor_code);
          try {
            const obj: Record<string, LiveFriendLocation> = {};
            updated.forEach((v, k) => {
              obj[k] = v;
            });
            localStorage.setItem("afterlight_friend_locations", JSON.stringify(obj));
          } catch {
            // ignore
          }
          return updated;
        });
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          channel.send({
            type: "broadcast",
            event: "SYNC_BEACONS_REQ",
            payload: {},
          });
          channel.send({
            type: "broadcast",
            event: "SYNC_LOCATIONS_REQ",
            payload: {},
          });
        }
      });

    // Also poll beacons every 8s for extra cross-device reliability
    const interval = setInterval(() => {
      fetchBeacons();
    }, 8000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [supabase, fetchBeacons, survivor, activeCommsFriend, shareLocationWithFriends, geo.latitude, geo.longitude, geo.heading, loadFriendships]);

  /* =========================================================
     CONTINUOUS LIVE LOCATION HEARTBEAT (BROADCAST TO COMPANIONS)
  ========================================================= */
  useEffect(() => {
    if (!survivor || !shareLocationWithFriends) return;

    const broadcastMyLoc = () => {
      const currentLat = geo.latitude ?? targetPosRef.current.lat;
      const currentLng = geo.longitude ?? targetPosRef.current.lng;
      if (currentLat === null || currentLng === null) return;

      const channel = supabase.channel("afterlight_global_grid");
      channel.send({
        type: "broadcast",
        event: "FRIEND_LOCATION_UPDATE",
        payload: {
          survivor_id: survivor.id,
          survivor_code: survivor.survivor_id,
          name: survivor.name,
          latitude: currentLat,
          longitude: currentLng,
          heading: geo.heading || targetHeadingRef.current || 0,
          updated_at: new Date().toISOString(),
        },
      });
    };

    broadcastMyLoc();
    const heartbeatTimer = setInterval(broadcastMyLoc, 3500);

    return () => clearInterval(heartbeatTimer);
  }, [survivor, shareLocationWithFriends, geo.latitude, geo.longitude, geo.heading, supabase]);

  /* =========================================================
     LEAFLET CUSTOM SURVIVOR NAVIGATION CHEVRON BUILDER
  ========================================================= */
  const buildPlayerIconHtml = useCallback(
    (headingDeg: number) => {
      const survivorLabel = survivor?.name ? survivor.name.toUpperCase() : "YOU";
      return `
        <div class="leaflet-player-marker-container">
          <div class="minimap-player-aura"></div>
          <div class="minimap-player-chevron-container" style="transform: rotate(${headingDeg}deg)">
            <div class="minimap-player-chevron-icon"></div>
          </div>
          <div class="minimap-player-name-badge">● ${survivorLabel}</div>
        </div>
      `;
    },
    [survivor]
  );

  /* Fast direct DOM rotation without triggering React re-renders */
  const updateMarkerRotation = useCallback((headingDeg: number) => {
    if (playerMarkerRef.current) {
      const markerEl = playerMarkerRef.current.getElement();
      if (markerEl) {
        const chevronEl = markerEl.querySelector<HTMLElement>(".minimap-player-chevron-container");
        if (chevronEl) {
          chevronEl.style.transform = `rotate(${headingDeg}deg)`;
        }
      }
    }
  }, []);

  /* =========================================================
     ADVANCED 60+ FPS MOTION SMOOTHING ENGINE (RAF LERP)
  ========================================================= */
  useEffect(() => {
    if (activeTab !== "map") return;

    let isRunning = true;

    const smoothMotionLoop = () => {
      if (!isRunning) return;

      // 1. Smooth Position Lerp (smooth gliding across streets)
      const targetLat = targetPosRef.current.lat;
      const targetLng = targetPosRef.current.lng;
      const curLat = currentPosRef.current.lat;
      const curLng = currentPosRef.current.lng;

      const latDelta = targetLat - curLat;
      const lngDelta = targetLng - curLng;

      if (Math.abs(latDelta) > 0.00000005 || Math.abs(lngDelta) > 0.00000005) {
        currentPosRef.current.lat += latDelta * 0.15;
        currentPosRef.current.lng += lngDelta * 0.15;

        if (playerMarkerRef.current) {
          playerMarkerRef.current.setLatLng([currentPosRef.current.lat, currentPosRef.current.lng]);
        }

        if (mapInstanceRef.current) {
          mapInstanceRef.current.panTo([currentPosRef.current.lat, currentPosRef.current.lng], {
            animate: false,
          });
        }
      }

      // 2. Smooth Heading Rotation Lerp (shortest angular distance)
      const targetH = targetHeadingRef.current;
      const curH = currentHeadingRef.current;
      let diff = ((targetH - curH + 540) % 360) - 180;

      if (Math.abs(diff) > 0.05) {
        currentHeadingRef.current = (curH + diff * 0.18 + 360) % 360;
        updateMarkerRotation(currentHeadingRef.current);
      }

      rafIdRef.current = requestAnimationFrame(smoothMotionLoop);
    };

    rafIdRef.current = requestAnimationFrame(smoothMotionLoop);

    return () => {
      isRunning = false;
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [activeTab, updateMarkerRotation]);

  /* =========================================================
     INITIALIZE REAL-WORLD LEAFLET STREET MAP (CIRCULAR FRAME)
  ========================================================= */
  useEffect(() => {
    if (activeTab !== "map") return;

    let isMounted = true;

    const initMap = async () => {
      if (typeof window === "undefined" || !mapContainerRef.current) return;

      const L = await import("leaflet");
      leafletLibRef.current = L;

      if (!isMounted || !mapContainerRef.current) return;

      // Check for last known position in localStorage or fallback
      let defaultLat = geo.latitude;
      let defaultLng = geo.longitude;

      if (defaultLat === null || defaultLng === null) {
        try {
          const cached = localStorage.getItem("afterlight_last_known_pos");
          if (cached) {
            const parsed = JSON.parse(cached);
            if (typeof parsed?.lat === "number" && typeof parsed?.lng === "number") {
              defaultLat = parsed.lat;
              defaultLng = parsed.lng;
            }
          }
        } catch {
          // ignore
        }
      }

      defaultLat = defaultLat ?? DEFAULT_FALLBACK_LAT;
      defaultLng = defaultLng ?? DEFAULT_FALLBACK_LNG;

      targetPosRef.current = { lat: defaultLat, lng: defaultLng };
      currentPosRef.current = { lat: defaultLat, lng: defaultLng };

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [defaultLat, defaultLng],
          zoom: 17,
          minZoom: 4,
          maxZoom: 19,
          zoomControl: false,
          attributionControl: false,
          preferCanvas: true,
          fadeAnimation: false,
          wheelDebounceTime: 20,
        });

        // Fast, reliable CartoDB Dark tiles
        L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
          attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
          maxZoom: 19,
          subdomains: "abcd",
          keepBuffer: 8,
          updateWhenIdle: false,
          updateWhenZooming: false,
        }).addTo(map);

        // Add Player Character Marker (Modern Navigation Chevron)
        const playerIcon = L.divIcon({
          className: "leaflet-player-icon-wrapper",
          html: buildPlayerIconHtml(geo.heading || 0),
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        });

        const playerMarker = L.marker([defaultLat, defaultLng], {
          icon: playerIcon,
          zIndexOffset: 1000,
        }).addTo(map);

        playerMarkerRef.current = playerMarker;

        // Click anywhere on map to mark a Rendezvous Beacon!
        map.on("click", (e: LeafletType.LeafletMouseEvent) => {
          setDeployCoord({ lat: e.latlng.lat, lng: e.latlng.lng });
          setDeployModalOpen(true);
        });

        mapInstanceRef.current = map;

        // Ensure Leaflet computes correct tile container bounds on mount
        setTimeout(() => map.invalidateSize(), 50);
        setTimeout(() => map.invalidateSize(), 200);
        setTimeout(() => map.invalidateSize(), 500);
        setTimeout(() => map.invalidateSize(), 1000);
      } else {
        setTimeout(() => mapInstanceRef.current?.invalidateSize(), 50);
        setTimeout(() => mapInstanceRef.current?.invalidateSize(), 300);
      }
    };

    initMap();

    const handleResize = () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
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
      }
    };
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  /* =========================================================
     RENDER MULTIPLAYER RENDEZVOUS BEACONS ON MAP
  ========================================================= */
  useEffect(() => {
    if (!mapInstanceRef.current || !leafletLibRef.current) return;
    const L = leafletLibRef.current;
    const map = mapInstanceRef.current;

    // Track active IDs
    const activeIds = new Set(beacons.map((b) => b.id));

    // Remove old markers
    beaconMarkersRef.current.forEach((marker, id) => {
      if (!activeIds.has(id)) {
        map.removeLayer(marker);
        beaconMarkersRef.current.delete(id);
      }
    });

    // Add or update markers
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
          setSelectedBeacon(beacon);
        });

        beaconMarkersRef.current.set(beacon.id, marker);
      }
    });
  }, [beacons]);

  /* =========================================================
     RENDER LIVE COMPANIONS / FRIENDS ON MAP
  ========================================================= */
  useEffect(() => {
    if (!mapInstanceRef.current || !leafletLibRef.current || !survivor) return;
    const L = leafletLibRef.current;
    const map = mapInstanceRef.current;

    // Active companion IDs
    const activeCodes = new Set(Array.from(friendLocations.keys()));

    // Remove markers for companions who turned off sharing or disconnected
    friendMarkersRef.current.forEach((marker, code) => {
      if (!activeCodes.has(code)) {
        map.removeLayer(marker);
        friendMarkersRef.current.delete(code);
      }
    });

    // Add or update markers for each active live companion
    friendLocations.forEach((friendLoc, code) => {
      if (friendMarkersRef.current.has(code)) {
        const existing = friendMarkersRef.current.get(code);
        if (existing) {
          existing.setLatLng([friendLoc.latitude, friendLoc.longitude]);
          const el = existing.getElement();
          if (el) {
            const chevronEl = el.querySelector<HTMLElement>(".friend-chevron-container");
            if (chevronEl) chevronEl.style.transform = `rotate(${friendLoc.heading}deg)`;
          }
        }
      } else {
        const friendIcon = L.divIcon({
          className: "leaflet-friend-icon-wrapper",
          html: `
            <div class="leaflet-friend-marker">
              <div class="friend-aura"></div>
              <div class="friend-chevron-container" style="transform: rotate(${friendLoc.heading}deg)">
                <div class="friend-chevron-icon"></div>
              </div>
              <div class="friend-name-badge">● ${friendLoc.name.toUpperCase()}</div>
            </div>
          `,
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        });

        const marker = L.marker([friendLoc.latitude, friendLoc.longitude], {
          icon: friendIcon,
          zIndexOffset: 920,
        }).addTo(map);

        marker.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          setActiveCommsFriend({
            id: friendLoc.survivor_id,
            survivor_id: friendLoc.survivor_code,
            name: friendLoc.name,
          });
        });

        friendMarkersRef.current.set(code, marker);
      }
    });
  }, [friendLocations, survivor]);

  /* =========================================================
     BROADCAST LIVE LOCATION TO COMPANIONS (IF ENABLED)
  ========================================================= */
  useEffect(() => {
    if (!survivor || !shareLocationWithFriends || geo.latitude === null || geo.longitude === null) return;

    const channel = supabase.channel("afterlight_global_grid");
    channel.send({
      type: "broadcast",
      event: "FRIEND_LOCATION_UPDATE",
      payload: {
        survivor_id: survivor.id,
        survivor_code: survivor.survivor_id,
        name: survivor.name,
        latitude: geo.latitude,
        longitude: geo.longitude,
        heading: geo.heading,
        updated_at: new Date().toISOString(),
      },
    });
  }, [geo.latitude, geo.longitude, geo.heading, shareLocationWithFriends, survivor, supabase]);

  const toggleLocationSharing = (enabled: boolean) => {
    setShareLocationWithFriends(enabled);
    try {
      localStorage.setItem("afterlight_share_location", String(enabled));
    } catch {
      // ignore
    }

    if (!enabled && survivor) {
      const channel = supabase.channel("afterlight_global_grid");
      channel.send({
        type: "broadcast",
        event: "LOCATION_SHARING_OFF",
        payload: {
          survivor_code: survivor.survivor_id,
        },
      });
    }
  };

  /* =========================================================
     PROXIMITY CHECK: DETECT WHEN PLAYER REACHES BEACON
  ========================================================= */
  useEffect(() => {
    if (!survivor) return;

    const currentLat = geo.latitude ?? DEFAULT_FALLBACK_LAT;
    const currentLng = geo.longitude ?? DEFAULT_FALLBACK_LNG;

    let foundNearby: RendezvousBeacon | null = null;

    for (const beacon of beacons) {
      // Check distance
      const dist = getHaversineDistanceMeters(
        currentLat,
        currentLng,
        beacon.latitude,
        beacon.longitude
      );

      // Within 35 meters meetup radius!
      if (dist <= 35 && beacon.survivor_id !== survivor.id) {
        foundNearby = beacon;
        break;
      }
    }

    setNearbyRendezvous(foundNearby);
  }, [geo.latitude, geo.longitude, beacons, survivor]);

  /* =========================================================
     LIVE REAL-WORLD CONTINUOUS GPS TRACKING (WATCHPOSITION)
  ========================================================= */
  const startLiveTracking = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGeo((prev) => ({
        ...prev,
        status: "unavailable",
        errorMessage: "GEOLOCATION NOT SUPPORTED BY HARDWARE",
      }));
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    setGeo((prev) => ({
      ...prev,
      status: "acquiring",
      errorMessage: "",
    }));

    const onLocationUpdate = (position: GeolocationPosition) => {
      const currentLat = position.coords.latitude;
      const currentLng = position.coords.longitude;
      const currentTime = position.timestamp || Date.now();

      if (!originCoordRef.current) {
        originCoordRef.current = { lat: currentLat, lng: currentLng };
      }

      try {
        localStorage.setItem(
          "afterlight_last_known_pos",
          JSON.stringify({ lat: currentLat, lng: currentLng })
        );
      } catch {
        // ignore
      }

      // Update target coordinate for smooth RAF lerp
      targetPosRef.current = { lat: currentLat, lng: currentLng };

      setGeo((prev) => {
        let newDistance = prev.distanceTraveled;
        let newHeading = prev.heading;
        let calculatedSpeed = position.coords.speed !== null ? position.coords.speed * 3.6 : 0;

        if (prevPositionRef.current && prev.latitude !== null && prev.longitude !== null) {
          const distDelta = getHaversineDistanceMeters(
            prevPositionRef.current.lat,
            prevPositionRef.current.lng,
            currentLat,
            currentLng
          );

          if (distDelta > 0.8) {
            newDistance += distDelta;
            newHeading = getBearingDegrees(
              prevPositionRef.current.lat,
              prevPositionRef.current.lng,
              currentLat,
              currentLng
            );

            const timeDeltaSeconds = (currentTime - prevPositionRef.current.time) / 1000;
            if (timeDeltaSeconds > 0 && position.coords.speed === null) {
              calculatedSpeed = (distDelta / timeDeltaSeconds) * 3.6;
            }
          }
        }

        if (position.coords.heading !== null && !isNaN(position.coords.heading)) {
          newHeading = position.coords.heading;
          targetHeadingRef.current = newHeading;
        }

        const headingRounded = Math.round(newHeading);
        prevPositionRef.current = { lat: currentLat, lng: currentLng, time: currentTime };

        return {
          latitude: currentLat,
          longitude: currentLng,
          accuracy: position.coords.accuracy,
          heading: headingRounded,
          speed: Math.max(0, Math.min(60, Math.round(calculatedSpeed * 10) / 10)),
          distanceTraveled: Math.round(newDistance),
          status: "live",
          errorMessage: "",
        };
      });
    };

    const onLocationError = (error: GeolocationPositionError) => {
      console.warn("GPS GEOLOCATION NOTICE:", error.message || `Code ${error.code}`);
      let errorMsg = "LOCATION UNAVAILABLE";
      if (error.code === error.PERMISSION_DENIED) {
        errorMsg = "PERMISSION DENIED — ALLOW LOCATION ACCESS IN BROWSER";
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        errorMsg = "POSITION UNAVAILABLE — LOCATION SERVICES INACTIVE";
      } else if (error.code === error.TIMEOUT) {
        errorMsg = "SATELLITE SIGNAL TIMED OUT — RETRYING FIX";
      }

      setGeo((prev) => ({
        ...prev,
        status: "unavailable",
        errorMessage: errorMsg,
      }));
    };

    watchIdRef.current = navigator.geolocation.watchPosition(onLocationUpdate, onLocationError, {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 10000,
    });
  }, []);

  // Real-time Compass & Mobile Orientation
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha !== null && !isNaN(e.alpha)) {
        const compassHeading = Math.round(360 - e.alpha!);
        targetHeadingRef.current = compassHeading;

        const now = Date.now();
        if (
          Math.abs(compassHeading - lastHeadingStateUpdateRef.current) >= 2 ||
          now - lastHeadingStateUpdateRef.current > 200
        ) {
          lastHeadingStateUpdateRef.current = compassHeading;
          setGeo((prev) => ({
            ...prev,
            heading: compassHeading,
          }));
        }
      }
    };

    if (typeof window !== "undefined" && "DeviceOrientationEvent" in window) {
      window.addEventListener("deviceorientation", handleOrientation, true);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("deviceorientation", handleOrientation, true);
      }
    };
  }, []);

  // Initialize tracking on map tab
  useEffect(() => {
    if (survivor && activeTab === "map") {
      startLiveTracking();
    }

    return () => {
      if (watchIdRef.current !== null && typeof navigator !== "undefined") {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [survivor, activeTab, startLiveTracking]);

  // Recenter map on player
  const recenterMap = () => {
    if (minimapRef.current) {
      minimapRef.current.recenter();
    }
  };

  // Zoom controls
  const handleZoomIn = () => {
    if (minimapRef.current) {
      minimapRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (minimapRef.current) {
      minimapRef.current.zoomOut();
    }
  };

  /* =========================================================
     GOOGLE MAPS-STYLE ROUTE PATHWAY NAVIGATION
  ========================================================= */
  const handleStartNavigation = async (destLat: number, destLng: number, title: string) => {
    if (!mapInstanceRef.current || !leafletLibRef.current) return;
    const L = leafletLibRef.current;
    const map = mapInstanceRef.current;

    const currentLat = geo.latitude ?? DEFAULT_FALLBACK_LAT;
    const currentLng = geo.longitude ?? DEFAULT_FALLBACK_LNG;

    setCalculatingRoute(true);

    // Clear existing polyline
    if (routeLineAuraRef.current) {
      map.removeLayer(routeLineAuraRef.current);
      routeLineAuraRef.current = null;
    }
    if (routeLineCoreRef.current) {
      map.removeLayer(routeLineCoreRef.current);
      routeLineCoreRef.current = null;
    }

    let routeLatLngs: [number, number][] = [
      [currentLat, currentLng],
      [destLat, destLng],
    ];

    let distanceMeters = Math.round(
      getHaversineDistanceMeters(currentLat, currentLng, destLat, destLng)
    );
    let durationMinutes = Math.max(1, Math.round((distanceMeters / 1000) * 12));

    try {
      const url = `https://router.project-osrm.org/route/v1/walking/${currentLng},${currentLat};${destLng},${destLat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.routes && data.routes[0]) {
          const route = data.routes[0];
          distanceMeters = Math.round(route.distance);
          durationMinutes = Math.max(1, Math.round(route.duration / 60));
          routeLatLngs = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);
        }
      }
    } catch (err) {
      console.warn("OSRM routing fallback to direct tactical vector", err);
    }

    // Glowing cyan aura line
    const auraLine = L.polyline(routeLatLngs, {
      color: "#20eee4",
      weight: 8,
      opacity: 0.45,
      lineCap: "round",
      lineJoin: "round",
    }).addTo(map);

    // Tactical dash line
    const coreLine = L.polyline(routeLatLngs, {
      color: "#c2ff38",
      weight: 4,
      opacity: 0.95,
      dashArray: "8, 10",
      lineCap: "round",
      lineJoin: "round",
    }).addTo(map);

    routeLineAuraRef.current = auraLine;
    routeLineCoreRef.current = coreLine;

    const distStr = distanceMeters >= 1000 ? `${(distanceMeters / 1000).toFixed(2)} KM` : `${distanceMeters} M`;
    const etaStr = `~${durationMinutes} MIN`;

    setNavTarget({
      lat: destLat,
      lng: destLng,
      title,
      distance: distStr,
      eta: etaStr,
    });

    try {
      map.fitBounds(L.latLngBounds(routeLatLngs), { padding: [50, 50] });
    } catch {
      // ignore
    }

    setCalculatingRoute(false);
  };

  const handleCancelNavigation = () => {
    if (mapInstanceRef.current) {
      if (routeLineAuraRef.current) {
        mapInstanceRef.current.removeLayer(routeLineAuraRef.current);
        routeLineAuraRef.current = null;
      }
      if (routeLineCoreRef.current) {
        mapInstanceRef.current.removeLayer(routeLineCoreRef.current);
        routeLineCoreRef.current = null;
      }
    }
    setNavTarget(null);
  };

  /* =========================================================
     DEPLOY RENDEZVOUS BEACON (MARK LOCATION & BROADCAST)
  ========================================================= */
  const handleDeployBeacon = async () => {
    if (!survivor || !deployCoord) return;

    setDeploying(true);
    const newBeacon: RendezvousBeacon = {
      id: crypto.randomUUID ? crypto.randomUUID() : `beacon-${Date.now()}`,
      survivor_id: survivor.id,
      creator_name: survivor.name,
      creator_code: survivor.survivor_id,
      latitude: deployCoord.lat,
      longitude: deployCoord.lng,
      message: deployMessage.trim() || "Survivor Signal Flare // Meetup Point",
      created_at: new Date().toISOString(),
    };

    try {
      // 1. Try DB insert
      await supabase.from("rendezvous_beacons").insert([newBeacon]);

      // 2. Broadcast over realtime mesh
      const channel = supabase.channel("afterlight_global_grid");
      channel.send({
        type: "broadcast",
        event: "BEACON_DEPLOYED",
        payload: newBeacon,
      });

      // 3. Update local state and cache
      setBeacons((prev) => [newBeacon, ...prev]);
      try {
        const cached = [newBeacon, ...beacons];
        localStorage.setItem("afterlight_rendezvous_beacons", JSON.stringify(cached));
      } catch {
        // ignore
      }

      setDeployModalOpen(false);
      setDeployMessage("");
      alert(`📡 SIGNAL BEACON BROADCAST! Visible to all survivors across the network.`);
    } catch (err) {
      console.error("Deploy beacon exception:", err);
    } finally {
      setDeploying(false);
    }
  };

  /* =========================================================
     DELETE / DEACTIVATE RENDEZVOUS BEACON
  ========================================================= */
  const handleDeleteBeacon = async (beaconId: string) => {
    if (!survivor) return;

    try {
      // 1. Try DB delete
      await supabase.from("rendezvous_beacons").delete().eq("id", beaconId);

      // 2. Broadcast removal
      const channel = supabase.channel("afterlight_global_grid");
      channel.send({
        type: "broadcast",
        event: "BEACON_REMOVED",
        payload: { id: beaconId },
      });

      // 3. Remove from local state and cache
      setBeacons((prev) => {
        const updated = prev.filter((b) => b.id !== beaconId);
        try {
          localStorage.setItem("afterlight_rendezvous_beacons", JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });

      if (selectedBeacon?.id === beaconId) {
        setSelectedBeacon(null);
      }

      alert("📡 RENDEZVOUS BEACON DEACTIVATED ACROSS NETWORK.");
    } catch (err) {
      console.error("Delete beacon exception:", err);
    }
  };

  /* =========================================================
     ESTABLISH FRIENDSHIP LINK (MEETUP IN PERSON)
  ========================================================= */
  const handleEstablishFriendship = async (targetBeacon: RendezvousBeacon) => {
    if (!survivor) return;

    setConnectingFriend(true);
    setFriendshipAlert(null);

    const newFriendship: FriendshipRecord = {
      id: crypto.randomUUID ? crypto.randomUUID() : `friendship-${Date.now()}`,
      requester_id: survivor.id,
      requester_code: survivor.survivor_id,
      requester_name: survivor.name,
      receiver_id: targetBeacon.survivor_id,
      receiver_code: targetBeacon.creator_code,
      receiver_name: targetBeacon.creator_name,
      status: "accepted",
      created_at: new Date().toISOString(),
    };

    try {
      // 1. Insert into Supabase
      try {
        await supabase.from("friendships").upsert([newFriendship]);
      } catch (dbErr) {
        console.warn("DB friendship note:", dbErr);
      }

      // 2. Broadcast over realtime network
      const channel = supabase.channel("afterlight_global_grid");
      channel.send({
        type: "broadcast",
        event: "FRIEND_ACCEPTED",
        payload: {
          friendship: newFriendship,
          acceptor_name: survivor.name,
          acceptor_code: survivor.survivor_id,
          target_code: targetBeacon.creator_code,
          target_id: targetBeacon.survivor_id,
        },
      });

      // 3. Update local state and localStorage
      setFriendships((prev) => {
        const exists = prev.some(
          (f) =>
            f.id === newFriendship.id ||
            (f.requester_code === newFriendship.requester_code && f.receiver_code === newFriendship.receiver_code) ||
            (f.requester_code === newFriendship.receiver_code && f.receiver_code === newFriendship.requester_code)
        );
        if (exists) return prev;
        const updated = [newFriendship, ...prev];
        try {
          localStorage.setItem("afterlight_friendships", JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });

      setFriendshipAlert(
        `🤝 SIGNAL LINK ESTABLISHED! You and ${targetBeacon.creator_name} are now verified survivor companions.`
      );
    } catch (err) {
      console.error("Establish friendship exception:", err);
    } finally {
      setConnectingFriend(false);
    }
  };

  // Distance calculator to beacon
  const calculateDistanceToBeacon = (beacon: RendezvousBeacon) => {
    const currentLat = geo.latitude ?? DEFAULT_FALLBACK_LAT;
    const currentLng = geo.longitude ?? DEFAULT_FALLBACK_LNG;

    const distMeters = Math.round(
      getHaversineDistanceMeters(currentLat, currentLng, beacon.latitude, beacon.longitude)
    );
    return distMeters >= 1000 ? `${(distMeters / 1000).toFixed(2)} KM` : `${distMeters} M`;
  };

  /* =========================================================
     SURVIVOR SEARCH (OPERATIONAL ACROSS NETWORK)
  ========================================================= */
  const handleSearchSurvivor = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const rawQuery = searchQuery.trim();
    if (!rawQuery) {
      setSearchError("Please enter a 6-digit Survivor ID or Name.");
      return;
    }

    // Auto-normalize: if user typed raw digits e.g. "849201", prefix with "SV-"
    const cleanDigits = rawQuery.replace(/^SV-?/i, "").trim();
    const query = cleanDigits.length === 6 && /^\d+$/.test(cleanDigits)
      ? `SV-${cleanDigits}`
      : rawQuery.toUpperCase().startsWith("SV-")
      ? rawQuery.toUpperCase()
      : rawQuery;

    setSearching(true);
    setSearchError(null);
    setSearchResult(null);
    setHasSearched(true);

    try {
      // 1. Search by exact or partial Survivor ID
      const { data: idData, error: idError } = await supabase
        .from("survivors")
        .select("id, survivor_id, name, status, created_at")
        .or(`survivor_id.ilike.%${query}%,survivor_id.ilike.%${cleanDigits}%`)
        .limit(1);

      if (!idError && idData && idData.length > 0) {
        setSearchResult(idData[0] as SearchedSurvivor);
        setSearching(false);
        return;
      }

      // 2. Search by Name
      const { data: nameData, error: nameError } = await supabase
        .from("survivors")
        .select("id, survivor_id, name, status, created_at")
        .ilike("name", `%${rawQuery}%`)
        .limit(1);

      if (!nameError && nameData && nameData.length > 0) {
        setSearchResult(nameData[0] as SearchedSurvivor);
        setSearching(false);
        return;
      }

      // 3. Fallback: Search from peer beacons in memory
      const matchedBeacon = beacons.find(
        (b) =>
          b.creator_code.toUpperCase().includes(query.toUpperCase()) ||
          b.creator_code.toUpperCase().includes(cleanDigits.toUpperCase()) ||
          b.creator_name.toLowerCase().includes(rawQuery.toLowerCase())
      );

      if (matchedBeacon) {
        setSearchResult({
          id: matchedBeacon.survivor_id,
          survivor_id: matchedBeacon.creator_code,
          name: matchedBeacon.creator_name,
          status: "ACTIVE",
          created_at: matchedBeacon.created_at,
        });
        setSearching(false);
        return;
      }

      setSearchResult(null);
    } catch (err: unknown) {
      console.error("SURVIVOR SEARCH EXCEPTION:", err);
      setSearchError("An unexpected error occurred during network scan.");
    } finally {
      setSearching(false);
    }
  };

  /* =========================================================
     FRIEND REQUEST SEND / ACCEPT / DECLINE / UNFRIEND
  ========================================================= */
  const handleSendFriendRequest = async (target: SearchedSurvivor) => {
    if (!survivor) return;

    if (target.survivor_id === survivor.survivor_id) {
      alert("This is your own Survivor ID.");
      return;
    }

    const newRequest: FriendshipRecord = {
      id: crypto.randomUUID ? crypto.randomUUID() : `req-${Date.now()}`,
      requester_id: survivor.id,
      requester_code: survivor.survivor_id,
      requester_name: survivor.name,
      receiver_id: target.id,
      receiver_code: target.survivor_id,
      receiver_name: target.name,
      status: "pending",
      created_at: new Date().toISOString(),
    };

    try {
      // 1. Try DB insert
      try {
        await supabase.from("friendships").upsert([newRequest]);
      } catch (e) {
        console.warn("DB friend request note:", e);
      }

      // 2. Broadcast over realtime network
      const channel = supabase.channel("afterlight_global_grid");
      channel.send({
        type: "broadcast",
        event: "FRIEND_REQUEST",
        payload: {
          id: newRequest.id,
          requester_id: survivor.id,
          requester_survivor_id: survivor.survivor_id,
          requester_name: survivor.name,
          receiver_id: target.id,
          receiver_survivor_id: target.survivor_id,
          receiver_name: target.name,
          timestamp: new Date().toISOString(),
        },
      });

      alert(`📡 CONNECTION INVITATION SENT to ${target.name} (${target.survivor_id})!`);
    } catch (err) {
      console.warn("Send friend request note:", err);
      alert(`📡 Request sent to ${target.name}.`);
    }
  };

  const handleAcceptFriendRequest = async (req: PendingFriendRequest) => {
    if (!survivor) return;

    const newFriendship: FriendshipRecord = {
      id: req.id || (crypto.randomUUID ? crypto.randomUUID() : `friendship-${Date.now()}`),
      requester_id: req.requester_id,
      requester_code: req.requester_survivor_id,
      requester_name: req.requester_name,
      receiver_id: survivor.id,
      receiver_code: survivor.survivor_id,
      receiver_name: survivor.name,
      status: "accepted",
      created_at: new Date().toISOString(),
    };

    try {
      // 1. Save friendship in DB
      try {
        await supabase.from("friendships").upsert([newFriendship]);
      } catch (dbErr) {
        console.warn("Notice: friendships DB upsert fallback", dbErr);
      }

      // 2. Broadcast acceptance with full friendship object
      const channel = supabase.channel("afterlight_global_grid");
      channel.send({
        type: "broadcast",
        event: "FRIEND_ACCEPTED",
        payload: {
          friendship: newFriendship,
          acceptor_name: survivor.name,
          acceptor_code: survivor.survivor_id,
          target_code: req.requester_survivor_id,
          target_id: req.requester_id,
        },
      });

      // 3. Update local state and localStorage
      setFriendships((prev) => {
        const exists = prev.some(
          (f) =>
            f.id === newFriendship.id ||
            (f.requester_code === newFriendship.requester_code && f.receiver_code === newFriendship.receiver_code) ||
            (f.requester_code === newFriendship.receiver_code && f.receiver_code === newFriendship.requester_code)
        );
        if (exists) return prev;
        const updated = [newFriendship, ...prev];
        try {
          localStorage.setItem("afterlight_friendships", JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });

      // 4. Clear from pending
      setIncomingRequests((prev) => prev.filter((r) => r.id !== req.id));
      setActiveToastRequest(null);

      alert(`🤝 SURVIVOR COMPANION LINKED: ${req.requester_name} is now your companion!`);
    } catch (err) {
      console.warn("Accept request error:", err);
    }
  };

  const handleDeclineFriendRequest = (req: PendingFriendRequest) => {
    setIncomingRequests((prev) => prev.filter((r) => r.id !== req.id));
    setActiveToastRequest(null);
  };

  /* =========================================================
     UNFRIEND / REMOVE COMPANION HANDLER
  ========================================================= */
  const handleUnfriend = async (friendship: FriendshipRecord) => {
    if (!survivor) return;

    const friend = resolveFriendInfo(friendship, survivor);
    if (!confirm(`Are you sure you want to remove ${friend.name} (${friend.code}) from your survivor companions?`)) {
      return;
    }

    try {
      // 1. Try DB deletion
      try {
        await supabase
          .from("friendships")
          .delete()
          .or(`id.eq.${friendship.id},and(requester_id.eq.${survivor.id},receiver_id.eq.${friend.id}),and(requester_id.eq.${friend.id},receiver_id.eq.${survivor.id})`);
      } catch (dbErr) {
        console.warn("DB unfriend note:", dbErr);
      }

      // 2. Broadcast removal to network
      const channel = supabase.channel("afterlight_global_grid");
      channel.send({
        type: "broadcast",
        event: "FRIEND_REMOVED",
        payload: {
          friendship_id: friendship.id,
          remover_id: survivor.id,
          remover_code: survivor.survivor_id,
          removed_id: friend.id,
          removed_code: friend.code,
        },
      });

      // 3. Remove from local state & cache
      setFriendships((prev) => {
        const updated = prev.filter((f) => f.id !== friendship.id);
        try {
          localStorage.setItem("afterlight_friendships", JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });

      // 4. Close comms if currently open with this companion
      if (activeCommsFriend && activeCommsFriend.survivor_id === friend.code) {
        setActiveCommsFriend(null);
      }

      alert(`SIGNAL LINK SEVERED: ${friend.name} has been removed from your companion list.`);
    } catch (err) {
      console.error("Unfriend error:", err);
    }
  };

  /* =========================================================
     DIRECT ENCRYPTED COMMS MESSAGING
  ========================================================= */
  const handleSendChatMessage = (textToSend?: string) => {
    if (!survivor || !activeCommsFriend) return;
    const messageContent = (textToSend || chatInputText).trim();
    if (!messageContent) return;

    const newMsg: ChatMessage = {
      id: crypto.randomUUID ? crypto.randomUUID() : `msg-${Date.now()}`,
      sender_id: survivor.id,
      sender_code: survivor.survivor_id,
      sender_name: survivor.name,
      receiver_id: activeCommsFriend.id,
      receiver_code: activeCommsFriend.survivor_id,
      text: messageContent,
      timestamp: new Date().toISOString(),
    };

    // Update local state
    setChatMessages((prev) => {
      const updated = [...prev, newMsg];
      try {
        localStorage.setItem("afterlight_comms_messages", JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });

    // Broadcast over realtime mesh
    const channel = supabase.channel("afterlight_global_grid");
    channel.send({
      type: "broadcast",
      event: "CHAT_MESSAGE",
      payload: newMsg,
    });

    // Check if chatting with ECHO-7 Survivor Rover Bot
    if (activeCommsFriend.survivor_id === "SV-381204" || activeCommsFriend.id === "bot-echo-7") {
      // Mark Mission 4 complete if not already
      if (!missionState.completedMissions.includes("M4C1")) {
        const updatedMissions: MissionState = {
          ...missionState,
          completedMissions: Array.from(new Set([...missionState.completedMissions, "M4C1"])),
          m4Progress: {
            contactedSurvivorId: "SV-381204",
            handshakeCompleted: true,
          },
          unlockedPerks: {
            ...missionState.unlockedPerks,
            survivorNetworkLvl1: true,
          },
        };
        setMissionState(updatedMissions);
        saveMissionState(updatedMissions);
      }

      setTimeout(() => {
        let reply = "";
        const lower = messageContent.toLowerCase();
        if (lower.includes("clue") || lower.includes("mission") || lower.includes("help") || lower.includes("next")) {
          reply = "TACTICAL CLUE: You have established stable telemetry and confirmed clean water. Deploy Rendezvous Beacons on your Map to guide human survivors to your safe zone, or switch to the Survivors Scanner to link companion IDs.";
        } else if (lower.includes("radiation") || lower.includes("geiger") || lower.includes("safe")) {
          reply = "DOSIMETER REPORT: Heavy fallout concentrates in low-lying gutters, roof runoff, and exposed soil. Maintain distance from contaminated hotspots (above 1.5 µSv/h) and stay within shielded masonry structures.";
        } else if (lower.includes("water") || lower.includes("drink") || lower.includes("source")) {
          reply = "WATER ADVISORY: Never drink surface rainwater directly after a blast. Sealed subterranean aquifers and deep wells provide the safest potable hydration. Boiling kills bacteria, but only distillation or certified carbon filtration removes dissolved radioactive iodine.";
        } else if (lower.includes("beacon") || lower.includes("map")) {
          reply = "BEACON PROTOCOL: Tap any coordinate on your Map to drop an emergency signal. Other nearby survivors will receive proximity alerts within 35 meters and can calculate Google Maps-style walking routes to your position.";
        } else {
          reply = `Link confirmed, Citizen ${survivor.name}. Signal frequency 142.85 MHz is locked. Keep your communication device powered. I will monitor sector hazards and relay incoming survivor distress broadcasts.`;
        }

        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          sender_id: "bot-echo-7",
          sender_code: "SV-381204",
          sender_name: "ECHO-7 (SURVIVOR ROVER)",
          receiver_id: survivor.id,
          receiver_code: survivor.survivor_id,
          text: reply,
          timestamp: new Date().toISOString(),
        };

        setChatMessages((prev) => {
          const updated = [...prev, botMsg];
          try {
            localStorage.setItem("afterlight_comms_messages", JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });
      }, 1000);
    }

    setChatInputText("");
  };

  /* =========================================================
     LOGOUT & ACCOUNT DELETION HANDLERS
  ========================================================= */
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn("Logout error:", err);
    } finally {
      window.location.href = "/chapter1";
    }
  };

  const handleDeleteAccount = async () => {
    if (!survivor) return;
    setDeletingAccount(true);

    try {
      // 1. Delete beacons deployed by survivor
      try {
        await supabase.from("rendezvous_beacons").delete().eq("survivor_id", survivor.id);
      } catch (e) {
        console.warn("Beacon cleanup note:", e);
      }

      // 2. Delete survivor record from database
      const { error: deleteError } = await supabase.from("survivors").delete().eq("id", survivor.id);
      if (deleteError) {
        console.warn("Survivor delete warning:", deleteError.message);
      }

      // 3. Remove survivor from local device accounts
      if (typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem("afterlight_saved_accounts");
          if (raw) {
            const existing = JSON.parse(raw);
            if (Array.isArray(existing)) {
              const filtered = existing.filter(
                (a: any) => a.survivor_id !== survivor.survivor_id
              );
              localStorage.setItem("afterlight_saved_accounts", JSON.stringify(filtered));
            }
          }
        } catch {
          // ignore
        }
      }

      // 4. Sign out of authentication
      await supabase.auth.signOut();

      alert("SURVIVOR RECORD PERMANENTLY DELETED.");
      window.location.href = "/chapter1";
    } catch (err) {
      console.error("Delete account error:", err);
      alert("An error occurred while deleting the account.");
    } finally {
      setDeletingAccount(false);
      setDeleteModalOpen(false);
    }
  };

  useEffect(() => {
    if (activeTab === "friends" && survivor) {
      loadFriendships();
    }
  }, [activeTab, survivor, loadFriendships]);

  /* =========================================================
     SCREEN: LOADING / BOOTING DEVICE
  ========================================================= */
  if (loading) {
    return (
      <main className="afterlight-gps-screen">
        <div className="afterlight-gps-panel" style={{ textAlign: "center", padding: "80px 20px" }}>
          <div className="gps-cyan-accent" />
          <p className="gps-authority">EMERGENCY SURVIVAL AUTHORITY</p>
          <h1 className="gps-main-title" style={{ fontSize: "40px" }}>
            INITIALIZING
            <br />
            GPS DEVICE
          </h1>
          <p className="gps-device-code" style={{ animation: "hintPulse 1.5s infinite" }}>
            ESTABLISHING ENCRYPTED SATELLITE LINK // STANDBY...
          </p>
          <div className="gps-radar" style={{ margin: "40px auto 0" }}>
            <div className="gps-radar-inner">
              <div className="gps-radar-dot" />
            </div>
          </div>
          <div className="gps-pink-accent" />
        </div>
      </main>
    );
  }

  /* =========================================================
     SCREEN: AUTHENTICATION / ACCESS DENIED ERROR
  ========================================================= */
  if (authError || !survivor) {
    return (
      <main className="gps-auth-screen">
        <div className="gps-auth-panel">
          <div className="gps-auth-code">SECURITY PROTOCOL // LOCKOUT</div>
          <h1 className="gps-auth-title">ACCESS DENIED</h1>
          <p className="gps-auth-text">
            {authError === "AUTHENTICATION_REQUIRED" &&
              "This field device requires an authenticated survivor profile. Complete registration or log in through Chapter 1 to establish identity."}
            {authError === "RECORD_NOT_FOUND" &&
              "Your login was verified, but no survivor identity record was found in the National Survivor Database."}
            {authError === "DATABASE_QUERY_ERROR" &&
              "Unable to communicate with the National Survivor Database. Network frequency disrupted."}
            {(!authError || authError === "UNKNOWN_ERROR") &&
              "An unexpected security error has locked this emergency survival device."}
          </p>
          <Link href="/chapter1" className="gps-auth-button">
            PROCEED TO CHAPTER 1 REGISTRATION
          </Link>
        </div>
      </main>
    );
  }

  /* =========================================================
     MAIN SCREEN: ACTIVE GPS DEVICE
  ========================================================= */
  return (
    <main className="afterlight-gps-screen">
      <div className="afterlight-gps-panel">
        {/* TOP ACCENTS */}
        <div className="gps-cyan-accent" />

        {/* DEVICE HEADER */}
        <div className="gps-device-header">
          <p className="gps-authority">EMERGENCY SURVIVAL AUTHORITY</p>
          <h1 className="gps-main-title">
            AFTERLIGHT
            <br />
            FIELD DEVICE
          </h1>
          <p className="gps-device-code">DEVICE // GPS-01</p>
        </div>

        {/* METADATA & TELEMETRY STATUS BAR */}
        <div className="gps-meta-bar">
          <div className="gps-meta-item">
            SYS-REF: <span>77-01-A</span>
          </div>
          <div className="gps-meta-item">
            CLOCK: <span>{deviceTime || "SYNCING..."}</span>
          </div>
          <div className="gps-meta-item">
            SIGNAL:
            <div className="gps-meta-signal" aria-label="Signal Strength">
              <div className="gps-signal-bar active" />
              <div className="gps-signal-bar active" />
              <div className="gps-signal-bar active" />
              <div className="gps-signal-bar" />
            </div>
          </div>
        </div>

        {/* STATUS DISPLAY & COMMANDER GUIDE BUTTON */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
          <div className="gps-online-box" style={{ marginBottom: 0 }}>
            <div className="gps-online-dot">●</div>
            <div>
              <span>DEVICE STATUS</span>
              <strong>COMMS & GPS ONLINE</strong>
            </div>
          </div>

          <button
            type="button"
            className="commander-briefing-trigger-btn"
            onClick={() => {
              setBriefingStep(0);
              setCommanderBriefingOpen(true);
            }}
            title="Replay Commander Vance's orientation tutorial on device capabilities"
          >
            🎙️ COMMANDER TUTORIAL
          </button>
        </div>

        {/* PLAYER INFORMATION BANNER */}
        <div className="gps-survivor-row">
          <div className="gps-survivor-column">
            <span>SURVIVOR</span>
            <strong>{survivor.name}</strong>
          </div>

          <div className="gps-survivor-column">
            <span>SURVIVOR ID</span>
            <strong className="gps-survivor-id">{survivor.survivor_id}</strong>
          </div>
        </div>

        {/* GPS DEVICE SUB-NAVIGATION TABS */}
        <div className="gps-nav-container">
          <nav className="gps-nav-tabs" aria-label="GPS Navigation">
            <button
              type="button"
              className={`gps-nav-tab ${activeTab === "map" ? "active" : ""}`}
              onClick={() => setActiveTab("map")}
            >
              [ MAP ]
            </button>
            <button
              type="button"
              className={`gps-nav-tab ${activeTab === "survivors" ? "active" : ""}`}
              onClick={() => setActiveTab("survivors")}
            >
              [ SURVIVORS ]
            </button>
            <button
              type="button"
              className={`gps-nav-tab ${activeTab === "friends" ? "active" : ""}`}
              onClick={() => setActiveTab("friends")}
            >
              [ FRIENDS ]
            </button>
            <button
              type="button"
              className={`gps-nav-tab ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              [ PROFILE ]
            </button>
            <button
              type="button"
              className={`gps-nav-tab ${activeTab === "missions" ? "active" : ""}`}
              onClick={() => setActiveTab("missions")}
            >
              [ MISSIONS ]
            </button>
            <button
              type="button"
              className={`gps-nav-tab ${activeTab === "manual" ? "active" : ""}`}
              onClick={() => setActiveTab("manual")}
            >
              [ MANUAL ]
            </button>
            <button
              type="button"
              className={`gps-nav-tab ${activeTab === "credits" ? "active" : ""}`}
              onClick={() => setActiveTab("credits")}
            >
              [ CREDITS ]
            </button>
          </nav>
        </div>

        {/* =========================================================
            TAB CONTENT VIEWPORT
        ========================================================= */}
        <div className="gps-tab-viewport">
          {/* TAB 1: STYLIZED CIRCULAR REAL-WORLD LEAFLET GPS MAP */}
          {activeTab === "map" && (
            <div>
              {/* LIVE REAL-TIME TRACKING STATUS BAR & BEACON DEPLOYMENT */}
              <div className="gps-tracking-mode-bar">
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div className="gps-live-pulse-dot" />
                  <span style={{ fontSize: "11px", fontWeight: 900, letterSpacing: "2px", color: "#14e648", fontFamily: "ui-monospace, monospace" }}>
                    {geo.status === "live" ? "REAL-TIME STREET GPS // LOCKED" : "CONNECTING TO SATELLITES..."}
                  </span>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => {
                      const currentLat = geo.latitude ?? DEFAULT_FALLBACK_LAT;
                      const currentLng = geo.longitude ?? DEFAULT_FALLBACK_LNG;
                      setDeployCoord({ lat: currentLat, lng: currentLng });
                      setDeployModalOpen(true);
                    }}
                    className="minimap-ctrl-btn minimap-walk-btn"
                  >
                    📡 DROP BEACON HERE
                  </button>
                  <button
                    type="button"
                    onClick={recenterMap}
                    className="minimap-ctrl-btn"
                  >
                    ⌖ RECENTER
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBriefingStep(0);
                      setCommanderBriefingOpen(true);
                    }}
                    className="minimap-ctrl-btn"
                    title="Replay Commander Orientation Briefing"
                    style={{ borderColor: "rgba(32, 238, 228, 0.4)", color: "#20eee4" }}
                  >
                    🎙️ TUTORIAL
                  </button>
                </div>
              </div>

              {/* PROXIMITY RENDEZVOUS BANNER: IN RANGE OF ANOTHER SURVIVOR */}
              {nearbyRendezvous && (
                <div className="rendezvous-proximity-banner">
                  <div>
                    <span style={{ fontSize: "11px", color: "#c2ff38", fontWeight: 900, letterSpacing: "2px" }}>
                      ● SURVIVOR RENDEZVOUS IN PROXIMITY (WITHIN 35M)
                    </span>
                    <h3 style={{ margin: "4px 0 2px", color: "#ffffff", fontSize: "18px" }}>
                      📡 {nearbyRendezvous.creator_name} ({nearbyRendezvous.creator_code})
                    </h3>
                    <p style={{ margin: 0, fontSize: "12px", color: "#8fa896" }}>
                      &quot;{nearbyRendezvous.message}&quot;
                    </p>
                  </div>

                  <button
                    type="button"
                    style={{
                      background: "#14e648",
                      border: "none",
                      color: "#051a0b",
                      padding: "10px 20px",
                      fontSize: "12px",
                      fontWeight: 900,
                      letterSpacing: "1.5px",
                      borderRadius: "6px",
                      cursor: "pointer",
                      boxShadow: "0 0 16px rgba(20, 230, 72, 0.8)",
                    }}
                    disabled={connectingFriend}
                    onClick={() => handleEstablishFriendship(nearbyRendezvous)}
                  >
                    {connectingFriend ? "LINKING..." : "🤝 ESTABLISH FRIENDSHIP LINK"}
                  </button>
                </div>
              )}

              {/* FRIENDSHIP ESTABLISHED CONFIRMATION BANNER */}
              {friendshipAlert && (
                <div
                  style={{
                    padding: "14px 18px",
                    background: "rgba(32, 238, 228, 0.15)",
                    border: "2px solid #20eee4",
                    borderRadius: "6px",
                    color: "#ffffff",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "1px",
                    marginBottom: "18px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>{friendshipAlert}</span>
                  <button
                    type="button"
                    onClick={() => setFriendshipAlert(null)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#20eee4",
                      cursor: "pointer",
                      fontSize: "14px",
                    }}
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* LIVE MOVEMENT TELEMETRY HUD RIBBON */}
              <div className="gps-movement-hud">
                <div className="gps-hud-stat">
                  <span>SPEED</span>
                  <strong>{geo.speed} KM/H</strong>
                </div>

                <div className="gps-hud-stat">
                  <span>HEADING</span>
                  <strong>
                    {String(geo.heading).padStart(3, "0")}° {getCardinalDirection(geo.heading)}
                  </strong>
                </div>

                <div className="gps-hud-stat">
                  <span>DISTANCE</span>
                  <strong>
                    {geo.distanceTraveled >= 1000
                      ? `${(geo.distanceTraveled / 1000).toFixed(2)} KM`
                      : `${geo.distanceTraveled} M`}
                  </strong>
                </div>

                <div className="gps-hud-stat">
                  <span>ACTIVE BEACONS</span>
                  <strong style={{ color: "#20eee4" }}>
                    {beacons.length} SIGNAL{beacons.length !== 1 ? "S" : ""}
                  </strong>
                </div>
              </div>

              {/* MY ACTIVE DEPLOYED BEACONS MANAGER */}
              {beacons.filter((b) => b.survivor_id === survivor.id).length > 0 && (
                <div
                  style={{
                    background: "rgba(10, 24, 18, 0.95)",
                    border: "1px solid #1c402b",
                    borderRadius: "6px",
                    padding: "10px 14px",
                    marginBottom: "14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "10px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "10px", color: "#c2ff38", fontWeight: 900, letterSpacing: "1.5px" }}>
                      ● YOUR ACTIVE SIGNALS:
                    </span>
                    <span style={{ fontSize: "11px", color: "#ffffff" }}>
                      {beacons.filter((b) => b.survivor_id === survivor.id).length} Beacon deployed
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {beacons
                      .filter((b) => b.survivor_id === survivor.id)
                      .map((myBeacon) => (
                        <button
                          key={myBeacon.id}
                          type="button"
                          onClick={() => handleDeleteBeacon(myBeacon.id)}
                          style={{
                            background: "rgba(255, 21, 149, 0.2)",
                            border: "1px solid #ff1595",
                            color: "#ff3b69",
                            padding: "4px 10px",
                            fontSize: "10px",
                            fontWeight: 900,
                            letterSpacing: "1px",
                            borderRadius: "4px",
                            cursor: "pointer",
                          }}
                          title="Deactivate and delete this beacon"
                        >
                          🗑️ DELETE MY BEACON
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {/* MINIMAP CONTROLS (ZOOM & NAVIGATION) */}
              <div className="minimap-controls-bar">
                <span style={{ fontSize: "10px", color: "#8fa896", fontWeight: 900, letterSpacing: "1.5px" }}>
                  TAP STREET TO MARK RENDEZVOUS • REACH BEACON TO BECOME FRIENDS
                </span>
                <div className="minimap-btn-group">
                  <button type="button" onClick={handleZoomIn} className="minimap-ctrl-btn" title="Zoom In">
                    + ZOOM
                  </button>
                  <button type="button" onClick={handleZoomOut} className="minimap-ctrl-btn" title="Zoom Out">
                    − ZOOM
                  </button>
                </div>
              </div>

              {/* STYLIZED CIRCULAR REAL-WORLD LEAFLET MINIMAP */}
              <div className="stylized-minimap-wrapper" style={{ position: "relative" }}>
                {/* ACTIVE MISSION HUD OVERLAY BANNER */}
                {missionState.activeMissionId && (
                  <div className="map-active-mission-hud">
                    <div className="map-mission-hud-left">
                      <span className="map-mission-hud-tag">
                        ACTIVE DIRECTIVE // {missionState.activeMissionId === "M1C1" ? "M01: CALIBRATION" : missionState.activeMissionId === "M2C1" ? "M02: SAFE GROUND" : missionState.activeMissionId === "M3C1" ? "M03: WATER PURITY" : "M04: SURVIVOR CONTACT"}
                      </span>
                      <span className="map-mission-hud-title">
                        {missionState.activeMissionId === "M1C1"
                          ? `Walk 100m to calibrate (${Math.min(100, Math.max(missionState.m1Progress.distanceWalked, Math.round(geo.distanceTraveled)))}/100M)`
                          : missionState.activeMissionId === "M2C1"
                          ? `☢ Geiger: ${missionState.m2Progress.currentRadiation.toFixed(2)} µSv/h • Evacuate to Safe Zone`
                          : missionState.activeMissionId === "M3C1"
                          ? "💧 Locate & test potable sealed aquifer"
                          : "📡 Radio link with ECHO-7 Rover (SV-381204)"}
                      </span>
                    </div>
                    <div className="map-mission-hud-right">
                      <button
                        type="button"
                        className="map-mission-hud-btn"
                        onClick={() => setActiveTab("missions")}
                      >
                        DIRECTIVES ❯
                      </button>
                    </div>
                  </div>
                )}

                {/* REAL-TIME WALKING TURN-BY-TURN HUD */}
                {navTarget && (
                  <div className="gps-nav-hud-banner">
                    <div className="gps-nav-hud-left">
                      <span className="gps-nav-hud-tag">🚶‍♂️ REAL-TIME WALKING PATH</span>
                      <strong className="gps-nav-hud-title">DESTINATION: {navTarget.title}</strong>
                      <div className="gps-nav-hud-metrics">
                        <span className="gps-nav-hud-dist">REMAINING: {navTarget.distance}</span>
                        <span className="gps-nav-hud-eta">ETA: {navTarget.eta}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="gps-nav-hud-cancel"
                      onClick={handleCancelNavigation}
                    >
                      ✕ END NAV
                    </button>
                  </div>
                )}

                {/* DEDICATED STYLIZED CIRCULAR REAL-WORLD LEAFLET MINIMAP */}
                <GpsMinimap
                  ref={minimapRef}
                  latitude={geo.latitude ?? DEFAULT_FALLBACK_LAT}
                  longitude={geo.longitude ?? DEFAULT_FALLBACK_LNG}
                  heading={geo.heading || 0}
                  survivorName={survivor?.name || "SURVIVOR"}
                  beacons={beacons}
                  friendLocations={friendLocations}
                  onDeployBeacon={(coord) => {
                    setDeployCoord(coord);
                    setDeployModalOpen(true);
                  }}
                  onSelectBeacon={(beacon) => {
                    setSelectedBeacon(beacon);
                  }}
                  navTarget={navTarget}
                />

                {/* BOTTOM HUD LEGEND BAR */}
                <div className="minimap-legend-bar">
                  <div className="minimap-legend-item">
                    <div className="minimap-legend-icon player-icon">▲</div>
                    <span>PLAYER</span>
                  </div>

                  <div className="minimap-legend-item">
                    <div className="minimap-legend-icon objective-icon">◆</div>
                    <span>OBJECTIVE</span>
                  </div>

                  <div className="minimap-legend-item">
                    <div className="minimap-legend-icon quest-icon">◎</div>
                    <span>SIDE QUEST / NPC</span>
                  </div>

                  <div className="minimap-legend-item">
                    <div className="minimap-legend-icon merchant-icon">🏪</div>
                    <span>MERCHANT</span>
                  </div>

                  <div className="minimap-legend-item">
                    <div className="minimap-legend-icon poi-icon">★</div>
                    <span>POINT OF INTEREST</span>
                  </div>

                  <div className="minimap-legend-item">
                    <div className="minimap-legend-icon treasure-icon">📦</div>
                    <span>TREASURE</span>
                  </div>

                  <div className="minimap-legend-item">
                    <div className="minimap-legend-icon dungeon-icon">🚪</div>
                    <span>DUNGEON / CAVE</span>
                  </div>
                </div>
              </div>

              {/* BEACON INSPECTION MODAL */}
              {selectedBeacon && (
                <div
                  style={{
                    padding: "18px 22px",
                    background: "#08160e",
                    border: "2px solid #20eee4",
                    borderRadius: "8px",
                    marginBottom: "20px",
                    boxShadow: "0 0 25px rgba(32, 238, 228, 0.35)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "15px",
                  }}
                >
                  <div>
                    <span style={{ fontSize: "10px", color: "#20eee4", fontWeight: 900, letterSpacing: "2px" }}>
                      ● SURVIVOR RENDEZVOUS SIGNAL
                    </span>
                    <h3 style={{ margin: "4px 0 6px", color: "#ffffff", fontSize: "18px", letterSpacing: "1px" }}>
                      📡 {selectedBeacon.creator_name} ({selectedBeacon.creator_code})
                    </h3>
                    <p style={{ margin: 0, fontSize: "12px", color: "#8fa896", lineHeight: "1.4", maxWidth: "480px" }}>
                      &quot;{selectedBeacon.message}&quot;
                    </p>
                    <div style={{ marginTop: "8px", fontSize: "11px", color: "#c2ff38", fontFamily: "ui-monospace, monospace" }}>
                      DISTANCE TO MEETUP: {calculateDistanceToBeacon(selectedBeacon)}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                    {/* GOOGLE MAPS-STYLE PATHWAY NAVIGATION BUTTON */}
                    <button
                      type="button"
                      style={{
                        background: "#c2ff38",
                        border: "none",
                        color: "#051a0b",
                        padding: "9px 18px",
                        fontSize: "11px",
                        fontWeight: 900,
                        letterSpacing: "1.5px",
                        borderRadius: "4px",
                        cursor: "pointer",
                        boxShadow: "0 0 14px rgba(194, 255, 56, 0.5)",
                      }}
                      disabled={calculatingRoute}
                      onClick={() =>
                        handleStartNavigation(
                          selectedBeacon.latitude,
                          selectedBeacon.longitude,
                          selectedBeacon.creator_name
                        )
                      }
                    >
                      {calculatingRoute ? "CALCULATING ROUTE..." : "🧭 NAVIGATE ROUTE"}
                    </button>

                    <button
                      type="button"
                      style={{
                        background: "rgba(32, 238, 228, 0.15)",
                        border: "1px solid #20eee4",
                        color: "#20eee4",
                        padding: "8px 16px",
                        fontSize: "11px",
                        fontWeight: 900,
                        letterSpacing: "1px",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        if (mapInstanceRef.current) {
                          mapInstanceRef.current.setView([selectedBeacon.latitude, selectedBeacon.longitude], 18, {
                            animate: true,
                          });
                        }
                      }}
                    >
                      FOCUS
                    </button>

                    {/* IF BEACON WAS CREATED BY YOU -> ALLOW DELETION */}
                    {selectedBeacon.survivor_id === survivor.id && (
                      <button
                        type="button"
                        style={{
                          background: "#ff1595",
                          border: "none",
                          color: "#ffffff",
                          padding: "8px 16px",
                          fontSize: "11px",
                          fontWeight: 900,
                          letterSpacing: "1px",
                          borderRadius: "4px",
                          cursor: "pointer",
                          boxShadow: "0 0 12px rgba(255, 21, 149, 0.6)",
                        }}
                        onClick={() => handleDeleteBeacon(selectedBeacon.id)}
                      >
                        🗑️ REMOVE MY BEACON
                      </button>
                    )}

                    <button
                      type="button"
                      style={{
                        background: "transparent",
                        border: "1px solid #365040",
                        color: "#8fa896",
                        padding: "8px 14px",
                        fontSize: "11px",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                      onClick={() => setSelectedBeacon(null)}
                    >
                      DISMISS
                    </button>
                  </div>
                </div>
              )}

              {/* TELEMETRY & COORDINATE DISPLAY */}
              <div className="gps-telemetry-grid">
                <div className="gps-telemetry-card">
                  <div className="gps-telemetry-header">
                    <span className="gps-telemetry-tag">REAL-TIME SATELLITE TELEMETRY</span>
                    <span
                      className={`gps-telemetry-status ${
                        geo.status === "live"
                          ? "acquired"
                          : geo.status === "unavailable"
                          ? "unavailable"
                          : "scanning"
                      }`}
                    >
                      ● {geo.status === "live" && "LIVE SATELLITE FIX"}
                      {geo.status === "unavailable" && "LOCATION UNAVAILABLE"}
                      {geo.status === "acquiring" && "CONNECTING TO SATELLITES..."}
                      {geo.status === "idle" && "STANDBY"}
                    </span>
                  </div>

                  <div className="gps-coord-display">
                    <div className="gps-coord-item">
                      <span>LATITUDE</span>
                      <strong>
                        {geo.latitude !== null
                          ? `${geo.latitude.toFixed(6)}° ${geo.latitude >= 0 ? "N" : "S"}`
                          : "37.774929° N"}
                      </strong>
                    </div>

                    <div className="gps-coord-item">
                      <span>LONGITUDE</span>
                      <strong>
                        {geo.longitude !== null
                          ? `${geo.longitude.toFixed(6)}° ${geo.longitude >= 0 ? "E" : "W"}`
                          : "122.419416° W"}
                      </strong>
                    </div>
                  </div>

                  {geo.errorMessage && (
                    <div style={{ marginTop: "12px", fontSize: "11px", color: "#ff3b69", letterSpacing: "1px" }}>
                      STATUS: {geo.errorMessage}
                    </div>
                  )}

                  {geo.status === "unavailable" && (
                    <div style={{ marginTop: "8px", fontSize: "10px", color: "#778572", letterSpacing: "1px", lineHeight: "1.4" }}>
                      💡 Tip: Allow location access in your browser or device settings to enable real-time continuous street mapping.
                    </div>
                  )}
                </div>

                <div className="gps-telemetry-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <span className="gps-telemetry-tag">GPS ACCURACY</span>
                    <div style={{ marginTop: "12px", fontSize: "20px", color: "#14e648", fontFamily: "ui-monospace, monospace" }}>
                      {geo.accuracy !== null ? `± ${Math.round(geo.accuracy)} M` : "± 3 M (ESTIMATED)"}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="gps-refresh-button"
                    onClick={startLiveTracking}
                    disabled={geo.status === "acquiring"}
                  >
                    {geo.status === "acquiring" ? "CALIBRATING..." : "RECALIBRATE GPS SATELLITES"}
                  </button>
                </div>
              </div>

              {/* MODAL: DEPLOY RENDEZVOUS BEACON */}
              {deployModalOpen && deployCoord && (
                <div className="beacon-deploy-overlay">
                  <div className="beacon-deploy-modal">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                      <span style={{ fontSize: "11px", color: "#20eee4", fontWeight: 900, letterSpacing: "2px" }}>
                        📡 DEPLOY RENDEZVOUS BEACON
                      </span>
                      <button
                        type="button"
                        onClick={() => setDeployModalOpen(false)}
                        style={{ background: "transparent", border: "none", color: "#8fa896", fontSize: "18px", cursor: "pointer" }}
                      >
                        ✕
                      </button>
                    </div>

                    <h3 style={{ margin: "0 0 10px", fontSize: "18px", color: "#ffffff" }}>
                      Mark Sector Meetup Coordinate
                    </h3>

                    <p style={{ fontSize: "12px", color: "#8fa896", lineHeight: "1.4", margin: "0 0 16px" }}>
                      Deploy a signal beacon on this location. Other players across the network will see your beacon on their map and can navigate there to connect with you!
                    </p>

                    <div style={{ marginBottom: "16px" }}>
                      <label style={{ display: "block", fontSize: "10px", color: "#c2ff38", fontWeight: 900, letterSpacing: "1px", marginBottom: "6px" }}>
                        OPTIONAL SIGNAL MESSAGE / INVITATION:
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Meet here to trade and team up!"
                        value={deployMessage}
                        onChange={(e) => setDeployMessage(e.target.value)}
                        style={{
                          width: "100%",
                          background: "#040d08",
                          border: "1px solid #20eee4",
                          borderRadius: "4px",
                          padding: "10px 12px",
                          color: "#ffffff",
                          fontSize: "13px",
                          outline: "none",
                        }}
                      />
                    </div>

                    <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                      <button
                        type="button"
                        onClick={() => setDeployModalOpen(false)}
                        style={{
                          background: "transparent",
                          border: "1px solid #365040",
                          color: "#8fa896",
                          padding: "10px 16px",
                          fontSize: "11px",
                          fontWeight: 900,
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        CANCEL
                      </button>
                      <button
                        type="button"
                        onClick={handleDeployBeacon}
                        disabled={deploying}
                        style={{
                          background: "#14e648",
                          border: "none",
                          color: "#051a0b",
                          padding: "10px 20px",
                          fontSize: "11px",
                          fontWeight: 900,
                          letterSpacing: "1.5px",
                          borderRadius: "4px",
                          cursor: "pointer",
                          boxShadow: "0 0 16px rgba(20, 230, 72, 0.7)",
                        }}
                      >
                        {deploying ? "BROADCASTING..." : "BROADCAST BEACON"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SURVIVOR SEARCH */}
          {activeTab === "survivors" && (
            <div className="gps-section-card">
              <h2 className="gps-section-title">SEARCH SURVIVOR NETWORK</h2>
              <p className="gps-section-subtitle">
                Enter the 6-digit Survivor ID code (e.g. 849201) or character name to locate registered citizens and send friend requests.
              </p>

              <form className="gps-search-bar" onSubmit={handleSearchSurvivor}>
                <div className="search-input-prefix-box">
                  <div className="search-prefix-tag">SV-</div>
                  <input
                    type="text"
                    className="search-inner-input"
                    placeholder="Enter 6 digits (e.g. 849201) or name"
                    value={searchQuery.replace(/^SV-?/i, "")}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    disabled={searching}
                    autoComplete="off"
                  />
                </div>
                <button
                  type="submit"
                  className="gps-search-button"
                  disabled={searching || !searchQuery.trim()}
                >
                  {searching ? "SCANNING..." : "SEARCH"}
                </button>
              </form>

              {searchError && (
                <div style={{ padding: "14px", background: "rgba(255,59,105,0.1)", border: "1px solid #ff3b69", color: "#ff3b69", fontSize: "13px", letterSpacing: "1px", marginBottom: "20px" }}>
                  {searchError}
                </div>
              )}

              {/* SEARCH RESULTS */}
              {searchResult && (
                <div className="gps-result-card">
                  <div className="gps-result-header">
                    <span style={{ fontSize: "11px", fontWeight: 900, letterSpacing: "3px", color: "#14e648" }}>
                      ● SURVIVOR IDENTIFIED
                    </span>
                    <span className="gps-status-pill">
                      {searchResult.status || "ACTIVE"}
                    </span>
                  </div>

                  <div className="gps-result-grid">
                    <div className="gps-result-field">
                      <span>SURVIVOR NAME</span>
                      <strong>{searchResult.name}</strong>
                    </div>

                    <div className="gps-result-field">
                      <span>SURVIVOR ID</span>
                      <strong style={{ color: "#14e648" }}>{searchResult.survivor_id}</strong>
                    </div>
                  </div>

                  <div style={{ marginTop: "20px", paddingTop: "15px", borderTop: "1px solid #1c2b16", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                    <span style={{ fontSize: "11px", color: "#748271", letterSpacing: "1px" }}>
                      STATUS: VERIFIED CITIZEN RECORD
                    </span>

                    {/* Check if already friends */}
                    {friendships.some((f) => {
                      const finfo = resolveFriendInfo(f, survivor);
                      return (
                        finfo.code.toUpperCase() === searchResult.survivor_id.toUpperCase() ||
                        f.requester_id === searchResult.id ||
                        f.receiver_id === searchResult.id
                      );
                    }) ? (
                      <button
                        type="button"
                        style={{
                          padding: "8px 18px",
                          background: "#20eee4",
                          border: "none",
                          color: "#04140c",
                          fontSize: "11px",
                          fontWeight: 900,
                          letterSpacing: "1px",
                          cursor: "pointer",
                          borderRadius: "4px",
                        }}
                        onClick={() =>
                          setActiveCommsFriend({
                            id: searchResult.id,
                            survivor_id: searchResult.survivor_id,
                            name: searchResult.name,
                          })
                        }
                      >
                        💬 OPEN ENCRYPTED COMMS
                      </button>
                    ) : (
                      <button
                        type="button"
                        style={{
                          padding: "9px 18px",
                          background: "#c2ff38",
                          border: "none",
                          color: "#051a0b",
                          fontSize: "11px",
                          fontWeight: 900,
                          letterSpacing: "1px",
                          borderRadius: "4px",
                          cursor: "pointer",
                          boxShadow: "0 0 12px rgba(194, 255, 56, 0.4)",
                        }}
                        onClick={() => handleSendFriendRequest(searchResult)}
                      >
                        🤝 SEND FRIEND REQUEST
                      </button>
                    )}
                  </div>
                </div>
              )}

              {hasSearched && !searching && !searchResult && !searchError && (
                <div className="gps-placeholder-card">
                  NO SURVIVOR RECORD FOUND FOR &quot;{searchQuery.trim().toUpperCase()}&quot;
                  <br />
                  <span style={{ fontSize: "11px", color: "#50604e", marginTop: "6px", display: "block" }}>
                    Verify the 6-digit identifier or character name and scan again.
                  </span>
                </div>
              )}

              {!hasSearched && (
                <div className="gps-placeholder-card">
                  AWAITING SCAN QUERY // ENTER 6-DIGIT IDENTIFICATION CODE ABOVE
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FRIENDS / CONNECTIONS & COMMS */}
          {activeTab === "friends" && (
            <div className="gps-section-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                <h2 className="gps-section-title" style={{ margin: 0 }}>SURVIVOR CONNECTIONS</h2>
                <button
                  type="button"
                  onClick={loadFriendships}
                  style={{
                    background: "transparent",
                    border: "1px solid #2e441b",
                    color: "#14e648",
                    padding: "6px 12px",
                    fontSize: "10px",
                    letterSpacing: "2px",
                    cursor: "pointer",
                  }}
                >
                  {loadingFriends ? "REFRESHING..." : "SYNC"}
                </button>
              </div>

              <p className="gps-section-subtitle">
                Verified companion links established across the emergency network. Tap on any companion or click Message to open secure tactical comms.
              </p>

              {/* LIVE LOCATION SHARING TOGGLE BAR */}
              <div className="location-share-toggle-bar">
                <div className="location-share-left">
                  <span className="location-share-title">📡 LIVE GPS LOCATION SHARING</span>
                  <span className="location-share-desc">
                    {shareLocationWithFriends
                      ? "Your live coordinate is visible on the map to all your verified companions."
                      : "Location sharing is paused. Companions cannot see your real-time map marker."}
                  </span>
                </div>
                <button
                  type="button"
                  className={`location-share-btn ${shareLocationWithFriends ? "active" : "inactive"}`}
                  onClick={() => toggleLocationSharing(!shareLocationWithFriends)}
                >
                  {shareLocationWithFriends ? "● LIVE: ON" : "○ SHARING: OFF"}
                </button>
              </div>

              {/* PENDING INCOMING REQUESTS */}
              {incomingRequests.length > 0 && (
                <div style={{ marginBottom: "24px", background: "rgba(194, 255, 56, 0.08)", border: "1.5px solid #c2ff38", borderRadius: "6px", padding: "14px 16px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 900, color: "#c2ff38", letterSpacing: "2px", marginBottom: "12px", fontFamily: "ui-monospace, monospace" }}>
                    🔔 INCOMING FRIEND LINK REQUESTS ({incomingRequests.length})
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {incomingRequests.map((req) => (
                      <div
                        key={req.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          background: "rgba(6, 15, 10, 0.9)",
                          border: "1px solid #2e523e",
                          padding: "10px 14px",
                          borderRadius: "4px",
                          flexWrap: "wrap",
                          gap: "10px",
                        }}
                      >
                        <div>
                          <strong style={{ color: "#ffffff", fontSize: "13px" }}>{req.requester_name}</strong>
                          <span style={{ marginLeft: "8px", fontSize: "10px", color: "#20eee4", fontFamily: "ui-monospace, monospace" }}>
                            {req.requester_survivor_id}
                          </span>
                        </div>

                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            type="button"
                            onClick={() => handleAcceptFriendRequest(req)}
                            style={{
                              background: "#c2ff38",
                              border: "none",
                              color: "#050706",
                              padding: "6px 14px",
                              fontSize: "10px",
                              fontWeight: 900,
                              borderRadius: "3px",
                              cursor: "pointer",
                            }}
                          >
                            ✓ ACCEPT
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeclineFriendRequest(req)}
                            style={{
                              background: "transparent",
                              border: "1px solid #ff3b69",
                              color: "#ff3b69",
                              padding: "6px 12px",
                              fontSize: "10px",
                              borderRadius: "3px",
                              cursor: "pointer",
                            }}
                          >
                            ✕ DECLINE
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ACCEPTED FRIENDS LIST WITH CLEAR NAMES, MESSAGE, AND UNFRIEND BUTTON */}
              {friendships.length > 0 ? (
                <div className="gps-friends-list">
                  {friendships.map((f) => {
                    const friend = resolveFriendInfo(f, survivor);
                    return (
                      <div key={f.id} className="gps-friend-item">
                        <div
                          className="gps-friend-info"
                          onClick={() =>
                            setActiveCommsFriend({
                              id: friend.id,
                              survivor_id: friend.code,
                              name: friend.name,
                            })
                          }
                          title="Click to open direct comms"
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ color: "#14e648", fontSize: "12px" }}>●</span>
                            <strong>{friend.name}</strong>
                          </div>
                          <span>{friend.code}</span>
                        </div>

                        <div className="gps-friend-actions">
                          <span className="gps-status-pill">COMPANION</span>

                          <button
                            type="button"
                            className="gps-friend-msg-btn"
                            onClick={() =>
                              setActiveCommsFriend({
                                id: friend.id,
                                survivor_id: friend.code,
                                name: friend.name,
                              })
                            }
                          >
                            💬 MESSAGE
                          </button>

                          <button
                            type="button"
                            className="gps-friend-remove-btn"
                            onClick={() => handleUnfriend(f)}
                            title="Remove companion from friend list"
                          >
                            ✕ UNFRIEND
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="gps-placeholder-card">
                  <div style={{ fontSize: "18px", color: "#22eee5", marginBottom: "10px" }}>●</div>
                  NO SURVIVOR CONNECTIONS
                  <br />
                  <span style={{ fontSize: "11px", color: "#546552", marginTop: "8px", display: "block" }}>
                    No verified links yet. Use SURVIVORS tab to search by ID or drop a Rendezvous Beacon on the map to find nearby players and become friends!
                  </span>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PROFILE / DOSSIER */}
          {activeTab === "profile" && (
            <div className="gps-dossier-card">
              <div className="gps-dossier-header">
                <div>
                  <p className="gps-authority" style={{ margin: "0 0 6px" }}>CITIZEN IDENTIFICATION DOSSIER</p>
                  <h2 style={{ margin: 0, fontSize: "28px", color: "#fff", letterSpacing: "2px" }}>
                    {survivor.name}
                  </h2>
                </div>
                <div className="gps-dossier-stamp">
                  ESA // VERIFIED
                </div>
              </div>

              <div className="gps-dossier-grid">
                <div className="gps-dossier-field">
                  <span>SURVIVOR ID</span>
                  <strong style={{ color: "#14e648" }}>{survivor.survivor_id}</strong>
                </div>

                <div className="gps-dossier-field">
                  <span>STATUS</span>
                  <strong style={{ color: "#22eee5" }}>{survivor.status || "ACTIVE"}</strong>
                </div>

                <div className="gps-dossier-field">
                  <span>GENDER</span>
                  <strong>{survivor.gender || "UNSPECIFIED"}</strong>
                </div>

                <div className="gps-dossier-field">
                  <span>SECURITY CLEARANCE</span>
                  <strong>LEVEL 1 — CITIZEN</strong>
                </div>

                <div className="gps-dossier-field">
                  <span>SURVIVAL POINTS</span>
                  <strong style={{ color: "#c2ff38" }}>
                    {missionState.survivalPoints || (missionState.completedMissions.includes("M1C1") ? 100 : 0)} PTS
                  </strong>
                </div>
              </div>

              {/* ACHIEVEMENTS & UNLOCKED SENSORS */}
              <div style={{ marginTop: "20px", background: "rgba(10, 24, 16, 0.65)", border: "1px solid rgba(20, 230, 72, 0.25)", borderRadius: "6px", padding: "16px" }}>
                <div style={{ fontSize: "11px", fontWeight: 900, color: "#14e648", letterSpacing: "2px", marginBottom: "12px", fontFamily: "ui-monospace, monospace" }}>
                  🎖️ VERIFIED ACHIEVEMENTS & DIRECTIVES
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {missionState.completedMissions.includes("M1C1") || (missionState.achievements && missionState.achievements.includes("SIGNAL STABILIZED")) ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(6, 18, 12, 0.9)", border: "1px solid #14e648", borderRadius: "4px", padding: "10px 14px" }}>
                      <span style={{ fontSize: "18px" }}>🎖️</span>
                      <div>
                        <strong style={{ color: "#c2ff38", fontSize: "12px", letterSpacing: "1px", display: "block" }}>
                          ✓ SIGNAL STABILIZED
                        </strong>
                        <span style={{ color: "#8fa896", fontSize: "11px" }}>
                          Recalibrated communication device during radiation interference.
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: "11px", color: "#506554", fontStyle: "italic" }}>
                      No campaign achievements unlocked yet. Deploy on Mission 01 to calibrate your signal and earn your first citizen achievement.
                    </div>
                  )}

                  {(missionState.completedMissions.includes("M2C1") || (missionState.achievements && missionState.achievements.includes("SAFE GROUND"))) && (
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(6, 18, 12, 0.9)", border: "1px solid #14e648", borderRadius: "4px", padding: "10px 14px" }}>
                      <span style={{ fontSize: "18px" }}>🎖️</span>
                      <div>
                        <strong style={{ color: "#c2ff38", fontSize: "12px", letterSpacing: "1px", display: "block" }}>
                          ✓ SAFE GROUND
                        </strong>
                        <span style={{ color: "#8fa896", fontSize: "11px" }}>
                          Successfully navigated away from elevated radiation using environmental readings.
                        </span>
                      </div>
                    </div>
                  )}

                  {missionState.unlockedPerks.environmentalScan && (
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(6, 18, 12, 0.9)", border: "1px solid #20eee4", borderRadius: "4px", padding: "10px 14px" }}>
                      <span style={{ fontSize: "18px" }}>☢️</span>
                      <div>
                        <strong style={{ color: "#20eee4", fontSize: "12px", letterSpacing: "1px", display: "block" }}>
                          ✓ ENVIRONMENTAL GEIGER SCAN
                        </strong>
                        <span style={{ color: "#8fa896", fontSize: "11px" }}>
                          Active radiation hazard sensor enabled on tactical HUD.
                        </span>
                      </div>
                    </div>
                  )}

                  {missionState.unlockedPerks.safeZoneMapping && (
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(6, 18, 12, 0.9)", border: "1px solid #14e648", borderRadius: "4px", padding: "10px 14px" }}>
                      <span style={{ fontSize: "18px" }}>🛡️</span>
                      <div>
                        <strong style={{ color: "#14e648", fontSize: "12px", letterSpacing: "1px", display: "block" }}>
                          ✓ SAFE ZONE MAPPING
                        </strong>
                        <span style={{ color: "#8fa896", fontSize: "11px" }}>
                          GPS device records and catalogs verified lower-risk green zones on tactical radar.
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* COMMANDER DEVICE ORIENTATION & TUTORIAL REPLAY CARD */}
              <div style={{ marginTop: "20px", background: "rgba(32, 238, 228, 0.08)", border: "1px solid #20eee4", borderRadius: "6px", padding: "16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
                <div>
                  <strong style={{ color: "#20eee4", fontSize: "12px", letterSpacing: "1px", display: "block" }}>
                    🎙️ TCND-7 DEVICE ORIENTATION & TUTORIAL
                  </strong>
                  <span style={{ color: "#8fa896", fontSize: "11px" }}>
                    Replay Commander Vance&apos;s tutorial explaining all tactical device capabilities (Radar, Beacons, Citizen Registry, Comms, Dossier & Directives).
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBriefingStep(0);
                    setCommanderBriefingOpen(true);
                  }}
                  style={{
                    background: "#20eee4",
                    border: "none",
                    color: "#05160e",
                    padding: "9px 18px",
                    fontSize: "11px",
                    fontWeight: 900,
                    letterSpacing: "1.5px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    boxShadow: "0 0 14px rgba(32, 238, 228, 0.4)",
                  }}
                >
                  ▶ REPLAY TUTORIAL
                </button>
              </div>

              {/* ACCOUNT AUTONOMY & SESSION MANAGEMENT */}
              <div style={{ marginTop: "24px", paddingTop: "20px", borderTop: "1px solid rgba(255, 255, 255, 0.12)", display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    padding: "12px 20px",
                    background: "rgba(32, 238, 228, 0.12)",
                    border: "1.5px solid #20eee4",
                    color: "#20eee4",
                    fontSize: "11px",
                    fontWeight: 900,
                    letterSpacing: "2px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  🔒 LOG OUT SURVIVOR
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(true)}
                  style={{
                    padding: "12px 20px",
                    background: "rgba(255, 21, 149, 0.15)",
                    border: "1.5px solid #ff1595",
                    color: "#ff3b69",
                    fontSize: "11px",
                    fontWeight: 900,
                    letterSpacing: "2px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  ⚠️ DELETE ACCOUNT
                </button>
              </div>

              {/* MODAL: DELETE ACCOUNT CONFIRMATION */}
              {deleteModalOpen && (
                <div className="beacon-deploy-overlay">
                  <div className="beacon-deploy-modal" style={{ borderColor: "#ff1595" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                      <span style={{ fontSize: "11px", color: "#ff1595", fontWeight: 900, letterSpacing: "2px" }}>
                        ⚠️ PERMANENT RECORD PURGE
                      </span>
                      <button
                        type="button"
                        onClick={() => setDeleteModalOpen(false)}
                        disabled={deletingAccount}
                        style={{ background: "transparent", border: "none", color: "#8fa896", fontSize: "18px", cursor: "pointer" }}
                      >
                        ✕
                      </button>
                    </div>

                    <h3 style={{ margin: "0 0 10px", fontSize: "18px", color: "#ffffff" }}>
                      Delete Survivor Dossier {survivor.survivor_id}?
                    </h3>

                    <p style={{ fontSize: "12px", color: "#ff9bb2", lineHeight: "1.5", margin: "0 0 20px" }}>
                      This action is permanent and irreversible. Your citizen record ({survivor.name}), beacons, and local saved profile on this device will be deleted.
                    </p>

                    <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                      <button
                        type="button"
                        onClick={() => setDeleteModalOpen(false)}
                        disabled={deletingAccount}
                        style={{
                          background: "transparent",
                          border: "1px solid #4a5c4e",
                          color: "#8fa896",
                          padding: "10px 16px",
                          fontSize: "11px",
                          fontWeight: 900,
                          letterSpacing: "2px",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        CANCEL
                      </button>

                      <button
                        type="button"
                        onClick={handleDeleteAccount}
                        disabled={deletingAccount}
                        style={{
                          background: "#ff1595",
                          border: "none",
                          color: "#ffffff",
                          padding: "10px 20px",
                          fontSize: "11px",
                          fontWeight: 900,
                          letterSpacing: "2px",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        {deletingAccount ? "PURGING RECORD..." : "YES, PURGE RECORD"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="gps-dossier-footer">
                AUTHORITY: EMERGENCY SURVIVAL AUTHORITY
                <br />
                RECORD CLASSIFICATION: PERMANENT CITIZEN REGISTER
                <br />
                This device and identifier are government-issued survival equipment. Keep credentials secured.
              </div>
            </div>
          )}

          {/* TAB 5: CHAPTER 1 SURVIVAL MISSIONS */}
          {activeTab === "missions" && (
            <MissionHub
              missionState={missionState}
              onUpdateState={(st) => {
                setMissionState(st);
                saveMissionState(st);
                syncGameProgressToSupabase(st);
              }}
              onNavigateToMap={() => setActiveTab("map")}
              onOpenCommanderBriefing={() => {
                setBriefingStep(0);
                setCommanderBriefingOpen(true);
              }}
              onOpenCommsWithBot={() => {
                setActiveCommsFriend({
                  id: "bot-echo-7",
                  survivor_id: "SV-381204",
                  name: "ECHO-7 (SURVIVOR ROVER)",
                });
              }}
              playerLat={geo.latitude ?? DEFAULT_FALLBACK_LAT}
              playerLng={geo.longitude ?? DEFAULT_FALLBACK_LNG}
              gpsDistanceTraveled={geo.distanceTraveled}
              calculateDistanceMeters={getHaversineDistanceMeters}
              survivorName={survivor.name}
            />
          )}

          {/* TAB 6: PRODUCTION & ATTRIBUTION CREDITS */}
          {activeTab === "credits" && (
            <div className="gps-credits-card">
              <div className="gps-credits-header">
                <div>
                  <p className="gps-authority" style={{ margin: "0 0 6px" }}>
                    AFTERLIGHT // ARCHIVE & ACKNOWLEDGEMENTS
                  </p>
                  <h2 style={{ margin: 0, fontSize: "26px", color: "#fff", letterSpacing: "2px" }}>
                    CREDITS & ATTRIBUTIONS
                  </h2>
                </div>
                <div className="gps-dossier-stamp" style={{ borderColor: "#20eee4", color: "#20eee4" }}>
                  OFFICIAL // ARCHIVE
                </div>
              </div>

              {/* SPECIAL CINEMATICS ATTRIBUTION: KURZGESAGT */}
              <div className="gps-kurzgesagt-credit-card">
                <div className="gps-kurzgesagt-badge-row">
                  <span className="gps-kurzgesagt-pill">🎬 PROLOGUE & AWAKENING CINEMATICS</span>
                  <span className="gps-kurzgesagt-yt-tag">YOUTUBE CREATOR ATTRIBUTION</span>
                </div>

                <h3 className="gps-kurzgesagt-title">
                  KURZGESAGT – IN A NUTSHELL
                </h3>

                <p className="gps-kurzgesagt-desc">
                  The two opening cinematic video clips featured in the prologue (the Nuclear Detonation & Shockwave blast) and the Commander Awakening sequence were created by the acclaimed YouTube channel <strong>Kurzgesagt – In a Nutshell</strong>.
                </p>

                <p className="gps-kurzgesagt-subdesc">
                  We express our deepest gratitude to Kurzgesagt for their extraordinary science animations. Players can visit their official YouTube channel below to watch their original videos, documentary animations, and science stories:
                </p>

                <div className="gps-kurzgesagt-actions">
                  <a
                    href="https://www.youtube.com/@kurzgesagt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gps-kurzgesagt-btn"
                  >
                    <span style={{ fontSize: "16px" }}>▶</span>
                    <span>VISIT KURZGESAGT ON YOUTUBE</span>
                    <span style={{ fontSize: "14px", opacity: 0.8 }}>↗</span>
                  </a>
                  <span className="gps-kurzgesagt-url">
                    https://www.youtube.com/@kurzgesagt
                  </span>
                </div>
              </div>

              {/* CHAPTER 1 STORY & SURVIVAL COMMENDATION */}
              <div className="gps-credits-campaign-box">
                <div className="gps-credits-subheading">
                  🎖️ CHAPTER 1: THE FIRST SIGNAL // CAMPAIGN COMMENDATION
                </div>
                <p className="gps-credits-text">
                  Thank you for playing <strong>AFTERLIGHT</strong>! Chapter 1 introduced the post-fallout world, physical satellite recalibration, radiation avoidance, potable water surveying, and encrypted survivor communication.
                </p>
              </div>

              {/* ENGINE, MAPPING & ARCHITECTURE CREDITS GRID */}
              <div className="gps-credits-grid">
                <div className="gps-credit-item">
                  <span className="gps-credit-role">GEOSPATIAL & SATELLITE ENGINE</span>
                  <strong className="gps-credit-name">Leaflet.js & OpenStreetMap</strong>
                  <span className="gps-credit-detail">Real-time GPS tracking, circular radar minimap & walking route navigation</span>
                </div>

                <div className="gps-credit-item">
                  <span className="gps-credit-role">QUANTUM RELAY & DATABASE</span>
                  <strong className="gps-credit-name">Supabase Realtime Cloud</strong>
                  <span className="gps-credit-detail">Survivor registry, 256-bit encrypted comms & rendezvous beacon sync</span>
                </div>

                <div className="gps-credit-item">
                  <span className="gps-credit-role">CORE FRAMEWORK</span>
                  <strong className="gps-credit-name">Next.js & React</strong>
                  <span className="gps-credit-detail">Progressive web architecture, high-performance UI rendering</span>
                </div>

                <div className="gps-credit-item">
                  <span className="gps-credit-role">AUDIO & SOUND DESIGN</span>
                  <strong className="gps-credit-name">Atmospheric Wasteland Audio</strong>
                  <span className="gps-credit-detail">Dynamic peaceful/nuclear audio fading & Geiger counter telemetry SFX</span>
                </div>
              </div>

              {/* FOOTER ACTIONS */}
              <div className="gps-credits-footer-actions">
                <button
                  type="button"
                  className="gps-credits-nav-btn"
                  onClick={() => setActiveTab("map")}
                >
                  🧭 RETURN TO RADAR MAP
                </button>
                <button
                  type="button"
                  className="gps-credits-nav-btn secondary"
                  onClick={() => setActiveTab("missions")}
                >
                  📋 VIEW MISSIONS HUB
                </button>
              </div>
            </div>
          )}

          {/* TAB 7: SURVIVOR FIELD MANUAL */}
          {activeTab === "manual" && (
            <FieldManual
              survivor={survivor}
              missionState={missionState}
              onNavigateTab={(tab) => setActiveTab(tab as Tab)}
            />
          )}
        </div>

        {/* BOTTOM ACCENTS */}
        <div className="gps-pink-accent" />
      </div>

      {/* LIVE INCOMING CHAT MESSAGE TOAST NOTIFICATION */}
      {activeToastMessage && (
        <div className="incoming-msg-toast">
          <div className="incoming-msg-content">
            <span className="incoming-msg-tag">
              💬 INCOMING TRANSMISSION // {activeToastMessage.sender_name.toUpperCase()} ({activeToastMessage.sender_code})
            </span>
            <div className="incoming-msg-text">
              &quot;{activeToastMessage.text}&quot;
            </div>
          </div>

          <div className="incoming-msg-actions">
            <button
              type="button"
              className="incoming-msg-open"
              onClick={() => {
                setActiveCommsFriend({
                  id: activeToastMessage.sender_id,
                  survivor_id: activeToastMessage.sender_code,
                  name: activeToastMessage.sender_name,
                });
                setActiveToastMessage(null);
              }}
            >
              💬 OPEN COMMS
            </button>
            <button
              type="button"
              className="incoming-msg-dismiss"
              onClick={() => setActiveToastMessage(null)}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* LIVE INCOMING FRIEND REQUEST TOAST NOTIFICATION */}
      {activeToastRequest && (
        <div className="incoming-friend-toast">
          <div className="incoming-friend-header">
            <span className="incoming-friend-tag">🔔 INCOMING COMPANION LINK</span>
            <span style={{ fontSize: "10px", color: "#8fa896" }}>ESA // SECURE</span>
          </div>

          <p className="incoming-friend-text">
            Survivor <strong>{activeToastRequest.requester_name}</strong> (
            <span style={{ color: "#c2ff38", fontFamily: "ui-monospace, monospace" }}>
              {activeToastRequest.requester_survivor_id}
            </span>
            ) wants to establish a friend connection with you!
          </p>

          <div className="incoming-friend-actions">
            <button
              type="button"
              className="incoming-friend-decline"
              onClick={() => handleDeclineFriendRequest(activeToastRequest)}
            >
              DECLINE
            </button>
            <button
              type="button"
              className="incoming-friend-accept"
              onClick={() => handleAcceptFriendRequest(activeToastRequest)}
            >
              ✓ ACCEPT & LINK
            </button>
          </div>
        </div>
      )}

      {/* ENCRYPTED DIRECT MESSAGING / COMMS MODAL */}
      {activeCommsFriend && (
        <div className="comms-modal-overlay" onClick={() => setActiveCommsFriend(null)}>
          <div className="comms-modal" onClick={(e) => e.stopPropagation()}>
            <div className="comms-header">
              <div className="comms-header-info">
                <h3>SECURE COMMS // {activeCommsFriend.name}</h3>
                <span>TARGET FREQUENCY: {activeCommsFriend.survivor_id} • 256-BIT QUANTUM LINK</span>
              </div>
              <button
                type="button"
                className="comms-close-btn"
                onClick={() => setActiveCommsFriend(null)}
              >
                ✕ CLOSE
              </button>
            </div>

            <div className="comms-chat-body">
              {chatMessages.filter(
                (m) =>
                  (m.sender_code === activeCommsFriend.survivor_id && m.receiver_code === survivor.survivor_id) ||
                  (m.sender_code === survivor.survivor_id && m.receiver_code === activeCommsFriend.survivor_id)
              ).length === 0 ? (
                <div className="comms-empty-state">
                  <div style={{ fontSize: "24px", color: "#20eee4", marginBottom: "8px" }}>📡</div>
                  SECURE FREQUENCY OPEN
                  <br />
                  <span style={{ fontSize: "10px", color: "#486252", marginTop: "4px", display: "block" }}>
                    Send messages or choose quick tactical phrases below to coordinate your next survival move.
                  </span>
                </div>
              ) : (
                chatMessages
                  .filter(
                    (m) =>
                      (m.sender_code === activeCommsFriend.survivor_id && m.receiver_code === survivor.survivor_id) ||
                      (m.sender_code === survivor.survivor_id && m.receiver_code === activeCommsFriend.survivor_id)
                  )
                  .map((msg) => {
                    const isSent = msg.sender_code === survivor.survivor_id;
                    return (
                      <div
                        key={msg.id}
                        className={`comms-bubble ${isSent ? "sent" : "received"}`}
                      >
                        <div className="comms-bubble-meta">
                          <span>{isSent ? "YOU" : msg.sender_name}</span>
                          <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                        <div className="comms-bubble-text">{msg.text}</div>
                      </div>
                    );
                  })
              )}
            </div>

            {/* QUICK TACTICAL & WELLNESS PRESETS */}
            <div className="comms-quick-phrases">
              <button
                type="button"
                className="comms-quick-btn"
                onClick={() => handleSendChatMessage("📍 Meet me at my beacon location.")}
              >
                📍 Meet at beacon
              </button>
              <button
                type="button"
                className="comms-quick-btn"
                onClick={() => handleSendChatMessage("💧 Hydration refuel logged. Remember to drink water!")}
              >
                💧 Hydrate
              </button>
              <button
                type="button"
                className="comms-quick-btn"
                onClick={() => handleSendChatMessage("🚶 On the move completing physical steps.")}
              >
                🚶 Walking
              </button>
              <button
                type="button"
                className="comms-quick-btn"
                onClick={() => handleSendChatMessage("🧘 Taking a 60-second mindful posture & breathing pause.")}
              >
                🧘 Mindful pause
              </button>
              <button
                type="button"
                className="comms-quick-btn"
                onClick={() => handleSendChatMessage("🤝 Checking in on you ally. You are not alone!")}
              >
                🤝 Ally check-in
              </button>
              <button
                type="button"
                className="comms-quick-btn"
                onClick={() => handleSendChatMessage("💚 Vital signs optimal, feeling great!")}
              >
                💚 Vitality OK
              </button>
              <button
                type="button"
                className="comms-quick-btn"
                onClick={() => handleSendChatMessage("⚠️ Sedentary fatigue warning. Taking a screen break.")}
              >
                ⚠️ Fatigue alert
              </button>
              <button
                type="button"
                className="comms-quick-btn"
                onClick={() => handleSendChatMessage("🎯 Daily physical wellness objective completed!")}
              >
                🎯 Goal met
              </button>
            </div>

            {/* MESSAGE INPUT BAR */}
            <div style={{ position: "relative" }}>
              {showChatEmojiPicker && (
                <EmojiPicker
                  onSelectEmoji={(emoji) => {
                    setChatInputText((prev) => prev + emoji);
                  }}
                  onClose={() => setShowChatEmojiPicker(false)}
                />
              )}
              <form
                className="comms-input-bar"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChatMessage();
                  setShowChatEmojiPicker(false);
                }}
              >
                <button
                  type="button"
                  className={`comms-emoji-btn ${showChatEmojiPicker ? "active" : ""}`}
                  onClick={() => setShowChatEmojiPicker((prev) => !prev)}
                  title="Open Emoji Panel"
                >
                  😀
                </button>
                <input
                  type="text"
                  className="comms-input"
                  placeholder="Type encrypted message..."
                  value={chatInputText}
                  onChange={(e) => setChatInputText(e.target.value)}
                  autoFocus
                />
                <button
                  type="submit"
                  className="comms-send-btn"
                  disabled={!chatInputText.trim()}
                >
                  TRANSMIT
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* COMMANDER ORIENTATION BRIEFING / TUTORIAL MODAL */}
      {commanderBriefingOpen && (
        <div className="commander-briefing-overlay" onClick={() => setCommanderBriefingOpen(false)}>
          <div className="commander-briefing-modal" onClick={(e) => e.stopPropagation()}>
            <div className="commander-header-row">
              <div className="commander-identity">
                <div className="commander-avatar">🎙️</div>
                <div className="commander-title-box">
                  <span className="commander-rank">CMDR. VANCE // SECTOR OVERWATCH</span>
                  <span className="commander-subtitle">ENCRYPTED TACTICAL BRIEFING • TCND-7</span>
                </div>
              </div>
              <button
                type="button"
                className="commander-close-btn"
                onClick={() => {
                  setCommanderBriefingOpen(false);
                  try {
                    localStorage.setItem("afterlight_comms_briefing_seen", "true");
                  } catch {
                    // ignore
                  }
                }}
              >
                ✕
              </button>
            </div>

            <span className="commander-badge-pill">
              {BRIEFING_STEPS[briefingStep].badge}
            </span>

            <h3 className="commander-step-title">
              {BRIEFING_STEPS[briefingStep].title}
            </h3>

            <p className="commander-dialogue-body">
              {BRIEFING_STEPS[briefingStep].text}
            </p>

            <div className="commander-footer-row">
              <div className="commander-step-indicators">
                {BRIEFING_STEPS.map((_, idx) => (
                  <div
                    key={idx}
                    className={`commander-dot ${idx === briefingStep ? "active" : ""}`}
                  />
                ))}
                <span className="commander-step-counter">
                  STEP {briefingStep + 1} / {BRIEFING_STEPS.length}
                </span>
              </div>

              <div className="commander-actions">
                {briefingStep > 0 && (
                  <button
                    type="button"
                    className="commander-btn-prev"
                    onClick={() => {
                      const prev = briefingStep - 1;
                      setBriefingStep(prev);
                      setActiveTab(BRIEFING_STEPS[prev].targetTab);
                    }}
                  >
                    ❮ PREV
                  </button>
                )}

                <button
                  type="button"
                  className="commander-btn-next"
                  onClick={() => {
                    if (briefingStep < BRIEFING_STEPS.length - 1) {
                      const next = briefingStep + 1;
                      setBriefingStep(next);
                      setActiveTab(BRIEFING_STEPS[next].targetTab);
                    } else {
                      setCommanderBriefingOpen(false);
                      try {
                        localStorage.setItem("afterlight_comms_briefing_seen", "true");
                      } catch {
                        // ignore
                      }
                    }
                  }}
                >
                  {BRIEFING_STEPS[briefingStep].actionLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
