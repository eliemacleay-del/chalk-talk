"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { type Lang, NAV, UI } from "@/lib/home-copy";

/** Small brand mark (placeholder until the real logo is designed). */
export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1.5" y="1.5" width="29" height="29" rx="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M10 23V9h7a4.5 4.5 0 0 1 0 9h-7M16 18l6 5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Top bar like a sports site: logo, section links, EN/FR, Open App.
   On the home page it's see-through over the dark hero and turns white when you scroll. */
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
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [path]);

  // underline the section you're looking at (home page)
  useEffect(() => {
    if (!isHome) { setActive(""); return; }
    const els = links.map((l) => document.getElementById(l.id)).filter((x): x is HTMLElement => !!x);
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setActive(vis[0].target.id);
    }, { rootMargin: "-45% 0px -50% 0px" });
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

  const dark = isHome && !scrolled && !menu; // white text over the dark hero

  return (
    <>
    <header className={"site-nav" + (dark ? " dark" : " light") + (inApp ? " static" : "")}>
      <div className="site-nav-in">
        <Link href={home} className="brand" aria-label="RepIQ home">
          <Mark className="w-7 h-7" />
          <span className="display text-[28px] leading-none tracking-[0.04em]">RepIQ</span>
        </Link>

        <nav className="nav-links" aria-label="Sections">
          {links.map((l) => (
            <a key={l.id} href={`${isHome ? "" : home}#${l.id}`} className={active === l.id ? "on" : ""}>{l.label}</a>
          ))}
        </nav>

        <div className="nav-right">
          <div className="lang" role="group" aria-label="Language">
            <Link href={path === "/fr" ? "/" : path} className={lang === "en" ? "on" : ""} aria-current={lang === "en" ? "true" : undefined}>EN</Link>
            <Link href="/fr" className={lang === "fr" ? "on" : ""} aria-current={lang === "fr" ? "true" : undefined}>FR</Link>
          </div>
          <Link href="/weight-room" className="open-app pill">{t.openApp}</Link>
          <button ref={menuBtn} type="button" className="burger" aria-label={menu ? t.close : t.menu} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <span /><span /><span />
          </button>
        </div>
      </div>

    </header>
    {menu && (
      <div className="mmenu">
        {links.map((l) => (
          <a key={l.id} href={`${isHome ? "" : home}#${l.id}`} onClick={() => setMenu(false)}>{l.label}</a>
        ))}
        <div className="mmenu-row">
          <Link href="/upload" onClick={() => setMenu(false)}>Quiz Mode</Link>
          <Link href="/weight-room" onClick={() => setMenu(false)}>Weight Room</Link>
        </div>
      </div>
    )}
    </>
  );
}
