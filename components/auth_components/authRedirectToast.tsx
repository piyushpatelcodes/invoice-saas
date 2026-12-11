"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "@yusufceng1z/ding-react";

export default function AuthRedirectToast() {
  const searchParams = useSearchParams();
  const router = useRouter();
    const toastShown = useRef(false);


  useEffect(() => {
    if (
      searchParams.get("login") === "already-authenticated" &&
      !toastShown.current
    ) {
      toastShown.current = true;
      toast.info(`You are already logged in as ${searchParams?.get("role")?.toUpperCase()} ${searchParams.get("name")}`);

      router.replace("/dashboard");
    }
  }, [searchParams, router]);


  return null;
}