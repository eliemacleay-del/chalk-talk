"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { type Lang, NAV, UI } from "@/lib/home-copy";

/** RepIQ mark: a football in a rounded square (accent color). */
export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--color-accent)" />
      <g transform="rotate(-40 16 16)">
        <path d="M16 5.2c-5.6 2.6-8.4 6.6-8.4 10.8s2.8 8.2 8.4 10.8c5.6-2.6 8.4-6.6 8.4-10.8S21.6 7.8 16 5.2z" fill="#fff" />
        <path d="M16 11.4v9.2M14.1 13h3.8M14.1 15.3h3.8M14.1 17.6h3.8M14.1 19.9h3.8" stroke="var(--color-accent)" strokeWidth="1.25" strokeLinecap="round" />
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
      <header className={"topbar" + (scrolled || menu ? " scrolled" : "") + (inApp ? " in-app" : "")}>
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
