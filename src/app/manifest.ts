import type { MetadataRoute } from "next";

// Makes RepIQ installable ("Add to Home Screen") so it opens like a real app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RepIQ",
    short_name: "RepIQ",
    description: "Get your reps in. Playbook study and lift tracking, built by a player.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0A0A0A",
    theme_color: "#0A0A0A",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Weight Room", short_name: "Lift", url: "/weight-room", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Quiz Mode", short_name: "Quiz", url: "/upload", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
