import type { Metadata } from "next";
import Home from "../home";

export const metadata: Metadata = {
  title: "RepIQ — Fais tes répétitions",
  description: "Quiz sur ton cahier de jeux, plan d'entraînement, journées terrain et nutrition. Créé par des joueurs.",
};

export default function Page() {
  return <Home lang="fr" />;
}
