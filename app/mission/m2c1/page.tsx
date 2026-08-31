"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Mission2RedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/mission/2");
  }, [router]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#030805",
        color: "#20eee4",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "ui-monospace, monospace",
        letterSpacing: "2px",
        fontSize: "12px",
      }}
    >
      ● ROUTING TO MISSION 02 FREQUENCY...
    </div>
  );
}
