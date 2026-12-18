import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Repwise — train smarter, log every rep",
    short_name: "Repwise",
    description: "Track workouts, exercises, and progress.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0d0d12",
    theme_color: "#0d0d12",
    icons: [
      { src: "/pwa-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
