"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SupabaseTest() {
  const [status, setStatus] =
    useState("Testing connection...");

  useEffect(() => {
    const testConnection = async () => {
      const supabase = createClient();

      const { error } = await supabase
        .from("survivors")
        .select("id")
        .limit(1);

      if (error) {
        console.error(error);

        setStatus(
          `Connection failed: ${error.message}`
        );

        return;
      }

      setStatus(
        "CONNECTED TO AFTERLIGHT DATABASE ✓"
      );
    };

    testConnection();
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#050505",
        color: "white",
        fontFamily: "monospace",
        fontSize: "20px",
      }}
    >
      {status}
    </main>
  );
}