"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type Item = { num?: string; label: string; href?: string; soon?: boolean; sub?: { label: string; href: string }[] };

// Everything in RepIQ, in one place. Add new rooms here.
const ITEMS: Item[] = [
  { label: "Home", href: "/" },
  { num: "01", label: "Quiz Mode", href: "/upload" },
  { num: "02", label: "Film Room", soon: true },
  { num: "03", label: "Playbook", soon: true },
  {
    num: "04",
    label: "Weight Room",
    href: "/weight-room",
    sub: [
      { label: "Lifts", href: "/weight-room#train" },
      { label: "Field", href: "/weight-room#field" },
      { label: "Plan + AI coach", href: "/weight-room#rules" },
      { label: "Maxes & PRs", href: "/weight-room#maxes" },
      { label: "Progress", href: "/weight-room#progress" },
      { label: "Fuel + meal plans", href: "/weight-room#fuel" },
    ],
  },
];

/** The ☰ button + the black slide-in menu on the left. */
export function Sidebar() {
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");
  const path = usePathname();
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = () => setHash(window.location.hash);
    h();
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);

  // close on route change
  useEffect(() => { setOpen(false); }, [path]);

  // Esc to close, lock page scroll, move focus into the menu
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", key);
    panel.current?.querySelector<HTMLElement>("a,button")?.focus();
    const b = btn.current;
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", key);
      b?.focus();
    };
  }, [open]);

  const isActive = (href?: string) => {
    if (!href) return false;
    const [p, h] = href.split("#");
    if (h) return path === p && (hash === "#" + h || (!hash && h === "train"));
    return path === p;
  };

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="sb-burger"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="repiq-sidebar"
        onClick={() => setOpen(true)}
      >
        <span /><span /><span />
      </button>

      <div className={"sb-overlay" + (open ? " on" : "")} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside
        id="repiq-sidebar"
        ref={panel}
        className={"sb-panel" + (open ? " on" : "")}
        aria-label="RepIQ menu"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="sb-head">
          <a href="/" className="display text-2xl text-ink">RepIQ.</a>
          <button type="button" className="sb-close" aria-label="Close menu" onClick={() => setOpen(false)}>×</button>
        </div>

        <div className="stat-label" style={{ padding: "18px 20px 8px" }}>The Facility</div>
        <nav className="sb-nav">
          {ITEMS.map((it) => (
            <div key={it.label} className="sb-group">
              {it.soon ? (
                <div className="sb-link soon" aria-disabled="true">
                  {it.num && <span className="sb-num">{it.num}</span>}
                  <span className="sb-label">{it.label}</span>
                  <span className="sb-tag">Soon</span>
                </div>
              ) : (
                <Link
                  href={it.href!}
                  prefetch
                  className={"sb-link" + (isActive(it.href) && !it.sub ? " on" : "") + (it.sub && path === it.href ? " here" : "")}
                  aria-current={isActive(it.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {it.num && <span className="sb-num">{it.num}</span>}
                  <span className="sb-label">{it.label}</span>
                  {it.num && <span className="sb-tag live">Live</span>}
                </Link>
              )}
              {it.sub && (
                <div className="sb-sub">
                  {it.sub.map((s) => (
                    <a key={s.href} href={s.href} className={"sb-sublink" + (isActive(s.href) ? " on" : "")} aria-current={isActive(s.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                      {s.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="sb-foot">
          <a href="/upload" className="sb-cta" onClick={() => setOpen(false)}>New quiz session</a>
          <p className="stat-label" style={{ marginTop: 14 }}>Tip: add RepIQ to your home screen to use it like an app.</p>
          <p className="stat-label" style={{ marginTop: 6 }}>Built by a player</p>
        </div>
      </aside>
    </>
  );
}
