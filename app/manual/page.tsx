"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import FieldManual from "@/mission/manual/FieldManual";
import { loadMissionState, type MissionState } from "@/mission/missionTypes";

export default function ManualStandalonePage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [survivor, setSurvivor] = useState<{
    name: string;
    survivor_id: string;
  } | null>(null);
  const [missionState, setMissionState] = useState<MissionState>(loadMissionState);

  useEffect(() => {
    const fetchSurvivor = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const { data: sData } = await supabase
            .from("survivors")
            .select("id, survivor_id, name")
            .eq("user_id", user.id)
            .maybeSingle();

          if (sData) {
            setSurvivor({
              name: sData.name || "CITIZEN SURVIVOR",
              survivor_id: sData.survivor_id || "SV-ACTIVE",
            });

            // Attempt to load game progress
            try {
              const { data: gpData } = await supabase
                .from("game_progress")
                .select("completed_missions")
                .eq("survivor_id", sData.id)
                .maybeSingle();

              if (gpData && Array.isArray(gpData.completed_missions)) {
                setMissionState((prev) => ({
                  ...prev,
                  completedMissions: Array.from(
                    new Set([...prev.completedMissions, ...gpData.completed_missions])
                  ),
                }));
              }
            } catch {
              // ignore
            }
          }
        }
      } catch (err) {
        console.warn("Manual standalone survivor fetch:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSurvivor();
  }, [supabase]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#030805",
          color: "#20eee4",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "ui-monospace, monospace",
          letterSpacing: "2px",
          gap: "12px",
        }}
      >
        <div style={{ fontSize: "24px" }}>📖</div>
        <div>FIELD MANUAL // ACCESSING EMERGENCY SURVIVAL ARCHIVE...</div>
      </div>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#030805",
        color: "#ffffff",
        padding: "16px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        {/* TOP SYSTEM BAR */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
            padding: "8px 12px",
            background: "rgba(4, 18, 12, 0.8)",
            border: "1px solid rgba(32, 238, 228, 0.3)",
            borderRadius: "6px",
          }}
        >
          <span
            style={{
              fontSize: "10px",
              color: "#20eee4",
              fontWeight: 900,
              letterSpacing: "1.5px",
              fontFamily: "ui-monospace, monospace",
            }}
          >
            TCND-7 // STANDALONE SURVIVOR FIELD MANUAL
          </span>

          <button
            type="button"
            onClick={() => router.push("/gps")}
            style={{
              background: "rgba(20, 230, 72, 0.15)",
              border: "1px solid #14e648",
              color: "#14e648",
              fontSize: "10px",
              fontWeight: 900,
              letterSpacing: "1px",
              padding: "6px 12px",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            🧭 RETURN TO GPS DEVICE
          </button>
        </div>

        <FieldManual
          survivor={survivor}
          missionState={missionState}
          onNavigateTab={() => router.push("/gps")}
        />
      </div>
    </main>
  );
}
