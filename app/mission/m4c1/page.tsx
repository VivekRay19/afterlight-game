"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Mission4RedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/mission/4");
  }, [router]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#030805",
        color: "#14e648",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "ui-monospace, monospace",
        letterSpacing: "2px",
        fontSize: "12px",
      }}
    >
      ● ROUTING TO MISSION 04: THE LOST SIGNAL...
    </div>
  );
}
