import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Bebas_Neue, Inter } from "next/font/google";
import "./globals.css";
import { Nav } from "./nav";
import { Rail } from "./rail";
import { RegisterSW } from "./register-sw";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-barlow",
  display: "swap",
});

const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-bebas",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RepIQ — Get Your Reps In",
  description: "AI-built quizzes from your playbook. Built by a player, for players.",
  applicationName: "RepIQ",
  appleWebApp: { capable: true, title: "RepIQ", statusBarStyle: "black" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${barlow.variable} ${bebas.variable} ${inter.variable}`}>
      <body className="bg-bg text-ink min-h-screen antialiased">
        <Rail />
        <div className="app-main">
          <Nav />
          {children}
        </div>
        <RegisterSW />
      </body>
    </html>
  );
}
