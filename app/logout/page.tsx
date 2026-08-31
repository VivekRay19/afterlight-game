"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LogoutPage() {
  const [message, setMessage] =
    useState("Signing out...");

  useEffect(() => {
    const logout = async () => {
      const supabase = createClient();

      await supabase.auth.signOut();

      setMessage(
        "Signed out successfully."
      );
    };

    logout();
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
      }}
    >
      <div>
        <p>{message}</p>

        <a
          href="/signup"
          style={{
            color: "#c9ff3f",
          }}
        >
          CREATE / LOGIN
        </a>
      </div>
    </main>
  );
}