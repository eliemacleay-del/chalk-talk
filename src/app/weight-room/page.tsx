import type { Metadata, Viewport } from "next";
import WeightRoom from "./WeightRoom";
import "./weight-room.css";

export const metadata: Metadata = {
  title: "Weight Room — RepIQ",
  description: "Lift tracker for football players: phases, sessions, set logging, maxes, progress and fuel.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0A0A0A",
};

export default function WeightRoomPage() {
  return <WeightRoom />;
}
