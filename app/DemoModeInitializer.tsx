"use client";

import { DEMO_MODE_KEY } from "@/constants";
import { useEffect } from "react";

export default function DemoModeInitializer() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("demo") === "true") {
      document.cookie =
        `${DEMO_MODE_KEY}=true; Path=/; Max-Age=86400; SameSite=Lax`;
    }
  }, []);

  return null;
}