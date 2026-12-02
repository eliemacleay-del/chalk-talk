"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { type Lang, NAV, UI } from "@/lib/home-copy";

/** RepIQ mark: the "Blade R" (our own logo). Uses the current text color. */
export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="-14 -6 124 112" preserveAspectRatio="none" aria-hidden="true">
      <g transform="skewX(-14) translate(14 0)" fill="currentColor">
        <polygon points="-10,0 65.5,0 65.5,17 12,17" />
        <path d="M64 0a25.5 25.5 0 0 1 0 51H40V34h24a8.5 8.5 0 0 0 0-17z" />
        <rect x="14" y="34" width="17" height="66" />
        <polygon points="44,59 64,59 90,100 70,100" />
      </g>
    </svg>
  );
}

/** Full logo: mark + "Rep" + "IQ" (IQ in the accent color). */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className="logo" style={{ fontSize: size * 0.78 }}>
      <Mark className="logo-mark" />
      <span className="logo-word">Rep<b>IQ</b></span>
    </span>
  );
}

/* Floating glass top bar: logo · section links · EN/FR · Start training. Phones get a menu. */
export function Nav() {
  const path = usePathname();
  const lang: Lang = path === "/fr" || path.startsWith("/fr/") ? "fr" : "en";
  const home = lang === "fr" ? "/fr" : "/";
  const isHome = path === "/" || path === "/fr";
  const inApp = path.startsWith("/weight-room");
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [menu, setMenu] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const links = NAV[lang];
  const t = UI[lang];

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [path]);

  // highlight the section you're reading (home page)
  useEffect(() => {
    if (!isHome) { setActive(""); return; }
    const els = links.map((l) => document.getElementById(l.id)).filter((x): x is HTMLElement => !!x);
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting);
      if (vis[0]) setActive(vis[0].target.id);
    }, { rootMargin: "-40% 0px -55% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [isHome, links]);

  useEffect(() => { setMenu(false); }, [path]);
  useEffect(() => {
    if (!menu) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    window.addEventListener("keydown", k);
    const b = menuBtn.current;
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", k); b?.focus(); };
  }, [menu]);

  const href = (id: string) => `${isHome ? "" : home}#${id}`;

  return (
    <>
      <header className={"topbar" + (scrolled || menu ? " scrolled" : "") + (inApp ? " in-app" : "") + (isHome ? " on-dark" : "")}>
        <div className="topbar-in">
          <Link href={home} className="brand" aria-label="RepIQ home">
            <Logo />
          </Link>

          <nav className="tb-links" aria-label="Sections">
            {links.map((l) => (
              <a key={l.id} href={href(l.id)} className={active === l.id ? "on" : ""}>{l.label}</a>
            ))}
          </nav>

          <div className="tb-right">
            <div className="tb-lang" role="group" aria-label="Language">
              <Link href={path === "/fr" ? "/" : path} className={lang === "en" ? "on" : ""} aria-current={lang === "en" ? "true" : undefined}>EN</Link>
              <Link href="/fr" className={lang === "fr" ? "on" : ""} aria-current={lang === "fr" ? "true" : undefined}>FR</Link>
            </div>
            <Link href="/weight-room" className="btn btn-dark btn-sm">{t.start}</Link>
            <button ref={menuBtn} type="button" className="tb-burger" aria-label={menu ? t.close : t.menu} aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <span /><span />
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <div className="tb-menu">
          {links.map((l, i) => (
            <a key={l.id} href={href(l.id)} style={{ animationDelay: `${i * 30}ms` }} onClick={() => setMenu(false)}>{l.label}</a>
          ))}
          <div className="tb-menu-row">
            <Link href="/upload" onClick={() => setMenu(false)}>Quiz Mode</Link>
            <Link href="/weight-room" onClick={() => setMenu(false)}>Weight Room</Link>
          </div>
          <div className="tb-lang big" role="group" aria-label="Language">
            <Link href={path === "/fr" ? "/" : path} className={lang === "en" ? "on" : ""}>English</Link>
            <Link href="/fr" className={lang === "fr" ? "on" : ""}>Français</Link>
          </div>
        </div>
      )}
    </>
  );
}
