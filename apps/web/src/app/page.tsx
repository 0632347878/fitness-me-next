"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken } from "@/lib/auth-storage";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      if (navigator.onLine) router.replace("/dashboard");
      else window.location.replace("/dashboard");
      return;
    }

    const visited = localStorage.getItem("fm-visited");
    if (!visited) localStorage.setItem("fm-visited", "1");
    const destination = visited ? "/login" : "/register";
    if (navigator.onLine) router.replace(destination);
    else window.location.replace(destination);
  }, [router]);

  return null;
}
