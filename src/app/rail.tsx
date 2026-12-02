"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/* Slim icon bar on the left (like a Windows 11 taskbar turned on its side).
   Hover an icon: it pops and a card slides out with what it is. Click to go there.
   Shown on tablets and computers; phones use the ☰ menu instead (no hover on touch screens, and every pixel of width counts). */

const ic = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const Icons = {
  home: <svg {...ic}><path d="M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10" /></svg>,
  quiz: <svg {...ic}><path d="M9 4h6M8 4H6v17h12V4h-2M9 11l2 2 4-4M9 17h6" /></svg>,
  film: <svg {...ic}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18M3 15h18M8 5v4M16 5v4M8 15v4M16 15v4" /></svg>,
  playbook: <svg {...ic}><path d="M4 4h16v16H4zM7 8l3 3M10 8l-3 3M15 15a2 2 0 1 0 0-.01M9 15h2M14 9l3-2" /></svg>,
  weight: <svg {...ic}><path d="M6.5 8v8M3.5 10v4M17.5 8v8M20.5 10v4M6.5 12h11" /></svg>,
  plus: <svg {...ic}><path d="M12 5v14M5 12h14" /></svg>,
};

type Item = {
  id: string;
  label: string;
  href?: string;
  icon: React.ReactNode;
  status?: "Live" | "Soon";
  desc: string;
  sub?: { label: string; hash: string }[];
};

const ITEMS: Item[] = [
  { id: "home", label: "Home", href: "/", icon: Icons.home, desc: "The RepIQ home page and all four rooms." },
  { id: "quiz", label: "Quiz Mode", href: "/upload", icon: Icons.quiz, status: "Live", desc: "Drop your install sheet and get 5 AI questions tuned to your level." },
  { id: "film", label: "Film Room", icon: Icons.film, status: "Soon", desc: "Break down route concepts and coverages with AI. Coming soon." },
  { id: "playbook", label: "Playbook", icon: Icons.playbook, status: "Soon", desc: "Build your own install sheet. Tag plays, reads and tendencies. Coming soon." },
  {
    id: "weight", label: "Weight Room", href: "/weight-room", icon: Icons.weight, status: "Live",
    desc: "Your lift plan, field days, AI coach and meal plans.",
    sub: [
      { label: "Lifts", hash: "train" }, { label: "Field", hash: "field" }, { label: "Plan + AI coach", hash: "rules" },
      { label: "Maxes & PRs", hash: "maxes" }, { label: "Progress", hash: "progress" }, { label: "Fuel + meals", hash: "fuel" },
    ],
  },
];

export function Rail() {
  const path = usePathname();
  const [hash, setHash] = useState("");
  useEffect(() => {
    const h = () => setHash(window.location.hash.slice(1));
    h();
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, [path]);

  const active = (it: Item) => (it.href === "/" ? path === "/" : !!it.href && path.startsWith(it.href));

  return (
    <nav className="rail" aria-label="RepIQ rooms">
      <Link href="/" className="rail-logo" aria-label="RepIQ home" prefetch>
        <span className="display">R</span><span className="display">.</span>
      </Link>

      <div className="rail-items">
        {ITEMS.map((it) => {
          const on = active(it);
          const inner = (
            <>
              <span className="rail-ic">{it.icon}</span>
              {it.status === "Soon" && <span className="rail-dot" aria-hidden="true" />}
            </>
          );
          return (
            <div key={it.id} className={"rail-item" + (on ? " on" : "") + (it.status === "Soon" ? " soon" : "")}>
              {it.href ? (
                <Link href={it.href} className="rail-btn" aria-label={it.label} aria-current={on ? "page" : undefined} prefetch>{inner}</Link>
              ) : (
                <span className="rail-btn" role="link" aria-disabled="true" aria-label={`${it.label} (coming soon)`} tabIndex={0}>{inner}</span>
              )}
              <div className="rail-fly" role="tooltip">
                <div className="rail-card">
                  <div className="rail-card-h">
                    <span className="rail-card-t">{it.label}</span>
                    {it.status && <span className={"rail-tag" + (it.status === "Live" ? " live" : "")}>{it.status}</span>}
                  </div>
                  <p>{it.desc}</p>
                  {it.sub && (
                    <div className="rail-sub">
                      {it.sub.map((s) => {
                        const sOn = on && (hash === s.hash || (!hash && s.hash === "train"));
                        // same page: plain hash link (instant); other page: full link
                        return (
                          <a key={s.hash} href={`${it.href}#${s.hash}`} className={sOn ? "on" : ""}>{s.label}</a>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rail-items rail-bottom">
        <div className="rail-item">
          <Link href="/upload" className="rail-btn rail-new" aria-label="New quiz session" prefetch><span className="rail-ic">{Icons.plus}</span></Link>
          <div className="rail-fly" role="tooltip">
            <div className="rail-card">
              <div className="rail-card-h"><span className="rail-card-t">New session</span></div>
              <p>Start a new Quiz Mode session from your playbook.</p>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
