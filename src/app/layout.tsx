import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Nav } from "./nav";
import { RegisterSW } from "./register-sw";

// Geist: crisp, modern sans for the whole app (headlines + text).
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

// Logo wordmark only: sporty slanted font that matches the Blade R.
const logoFont = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: ["800"],
  style: ["italic"],
  variable: "--font-logo",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RepIQ — Get Your Reps In",
  description: "Learn the playbook, train smarter and fuel right. The football app built by players.",
  applicationName: "RepIQ",
  appleWebApp: { capable: true, title: "RepIQ", statusBarStyle: "black" },
  icons: {
    icon: [{ url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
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
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${logoFont.variable}`}>
      <body className="bg-bg text-ink min-h-screen antialiased">
        <Nav />
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
