export type MissionId = "M1C1" | "M2C1" | "M3C1" | "M4C1";

export type MissionStatus = "locked" | "available" | "active" | "completed";

export type WaterSourceWaypoint = {
  id: string;
  name: string;
  status: "unknown" | "contaminated" | "clean";
  lat: number;
  lng: number;
  description: string;
  radiationLevel: number; // in µSv/h
};

export type MissionState = {
  activeMissionId: MissionId | null;
  completedMissions: MissionId[];
  survivalPoints: number;
  achievements: string[];
  m1Progress: {
    distanceWalked: number;
    targetDistance: number;
    isStabilized: boolean;
  };
  m2Progress: {
    currentRadiation: number;
    safeZoneCoord: { lat: number; lng: number } | null;
    safeZoneReached: boolean;
  };
  m3Progress: {
    selectedSourceId: string | null;
    waterSources: WaterSourceWaypoint[];
    isSecured: boolean;
  };
  m4Progress: {
    contactedSurvivorId: string | null;
    handshakeCompleted: boolean;
  };
  unlockedPerks: {
    signalStabilized: boolean;
    environmentalScan: boolean;
    safeZoneMapping: boolean;
    waterMapCatalog: boolean;
    survivorNetworkLvl1: boolean;
  };
};

export const INITIAL_MISSION_STATE: MissionState = {
  activeMissionId: "M1C1",
  completedMissions: [],
  survivalPoints: 0,
  achievements: [],
  m1Progress: {
    distanceWalked: 0,
    targetDistance: 100,
    isStabilized: false,
  },
  m2Progress: {
    currentRadiation: 2.85, // Elevated µSv/h
    safeZoneCoord: null,
    safeZoneReached: false,
  },
  m3Progress: {
    selectedSourceId: null,
    waterSources: [],
    isSecured: false,
  },
  m4Progress: {
    contactedSurvivorId: null,
    handshakeCompleted: false,
  },
  unlockedPerks: {
    signalStabilized: false,
    environmentalScan: false,
    safeZoneMapping: false,
    waterMapCatalog: false,
    survivorNetworkLvl1: false,
  },
};

export const MISSIONS_STORAGE_KEY = "afterlight_chapter1_missions_v1";

export function loadMissionState(): MissionState {
  if (typeof window === "undefined") return INITIAL_MISSION_STATE;
  try {
    const raw = localStorage.getItem(MISSIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...INITIAL_MISSION_STATE,
        ...parsed,
        survivalPoints: parsed.survivalPoints ?? (parsed.completedMissions?.includes("M1C1") ? (parsed.completedMissions?.includes("M2C1") ? 250 : 100) : 0),
        achievements: parsed.achievements ?? [
          ...(parsed.completedMissions?.includes("M1C1") ? ["SIGNAL STABILIZED"] : []),
          ...(parsed.completedMissions?.includes("M2C1") ? ["SAFE GROUND"] : []),
        ],
        m1Progress: { ...INITIAL_MISSION_STATE.m1Progress, ...parsed.m1Progress },
        m2Progress: { ...INITIAL_MISSION_STATE.m2Progress, ...parsed.m2Progress },
        m3Progress: { ...INITIAL_MISSION_STATE.m3Progress, ...parsed.m3Progress },
        m4Progress: { ...INITIAL_MISSION_STATE.m4Progress, ...parsed.m4Progress },
        unlockedPerks: { ...INITIAL_MISSION_STATE.unlockedPerks, ...parsed.unlockedPerks },
      };
    }
  } catch (err) {
    console.warn("Failed to load mission state from storage:", err);
  }
  return INITIAL_MISSION_STATE;
}

export function saveMissionState(state: MissionState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(MISSIONS_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Failed to save mission state to storage:", err);
  }
}

/**
 * Resets a single mission's progress and removes it from completedMissions
 * so the player can experience and replay it again from scratch.
 */
export function resetMission(missionId: MissionId, state: MissionState): MissionState {
  const updatedCompleted = state.completedMissions.filter((id) => id !== missionId);
  const updatedPerks = { ...state.unlockedPerks };
  let updatedAchievements = [...(state.achievements || [])];
  let updatedPoints = state.survivalPoints || 0;

  if (missionId === "M1C1") {
    updatedPerks.signalStabilized = false;
    updatedAchievements = updatedAchievements.filter((a) => a !== "SIGNAL STABILIZED");
    updatedPoints = Math.max(0, updatedPoints - 100);
    return {
      ...state,
      activeMissionId: "M1C1",
      completedMissions: updatedCompleted,
      survivalPoints: updatedPoints,
      achievements: updatedAchievements,
      m1Progress: {
        distanceWalked: 0,
        targetDistance: 100,
        isStabilized: false,
      },
      unlockedPerks: updatedPerks,
    };
  }

  if (missionId === "M2C1") {
    updatedPerks.safeZoneMapping = false;
    updatedAchievements = updatedAchievements.filter((a) => a !== "SAFE GROUND");
    updatedPoints = Math.max(0, updatedPoints - 150);
    return {
      ...state,
      activeMissionId: "M2C1",
      completedMissions: updatedCompleted,
      survivalPoints: updatedPoints,
      achievements: updatedAchievements,
      m2Progress: {
        currentRadiation: 2.85,
        safeZoneCoord: null,
        safeZoneReached: false,
      },
      unlockedPerks: updatedPerks,
    };
  }

  if (missionId === "M3C1") {
    updatedPerks.waterMapCatalog = false;
    return {
      ...state,
      activeMissionId: "M3C1",
      completedMissions: updatedCompleted,
      m3Progress: {
        selectedSourceId: null,
        waterSources: [],
        isSecured: false,
      },
      unlockedPerks: updatedPerks,
    };
  }

  if (missionId === "M4C1") {
    updatedPerks.survivorNetworkLvl1 = false;
    return {
      ...state,
      activeMissionId: "M4C1",
      completedMissions: updatedCompleted,
      m4Progress: {
        contactedSurvivorId: null,
        handshakeCompleted: false,
      },
      unlockedPerks: updatedPerks,
    };
  }

  return state;
}

/**
 * Completely resets all Chapter 1 missions to initial fresh state.
 */
export function resetAllMissions(): MissionState {
  return { ...INITIAL_MISSION_STATE };
}
