"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { loadMissionState } from "@/mission/missionTypes";

export default function MissionIndexPage() {
  const router = useRouter();

  useEffect(() => {
    const state = loadMissionState();
    if (state.activeMissionId) {
      const routeMap: Record<string, string> = {
        M1C1: "/mission/1",
        M2C1: "/mission/2",
        M3C1: "/mission/3",
        M4C1: "/mission/4",
      };
      router.replace(routeMap[state.activeMissionId] || "/gps");
    } else {
      router.replace("/gps");
    }
  }, [router]);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#030805",
      color: "#14e648",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "ui-monospace, monospace",
      letterSpacing: "2px",
      fontSize: "12px",
    }}>
      ● ROUTING TO ACTIVE MISSION FREQUENCY...
    </div>
  );
}
