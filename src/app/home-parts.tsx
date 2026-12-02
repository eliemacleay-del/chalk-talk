"use client";

import { useEffect, useRef, useState } from "react";

/**
 * True while the element is on screen. Plays again every time you scroll back to it:
 * it switches on when enough of it shows, and resets only once it has fully left the screen
 * (so it never flickers at the edge).
 */
function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) { setInView(true); return; }
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        if (e.isIntersecting && e.intersectionRatio >= threshold) setInView(true);
        else if (!e.isIntersecting) setInView(false);
      }
    }, { threshold: [0, threshold] });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

/**
 * Scroll-in transitions (all GPU-friendly: transform, opacity, clip-path).
 *  - "wipe":  card opens upward from the bottom edge (rooms)
 *  - "focus": tile sharpens from small + soft blur (features)
 *  - "lift":  text rises out of a mask (headings)
 * Children with the class "stagger" get delayed one after another.
 */
export function Reveal({ children, variant = "lift", className = "", as: Tag = "div" }: {
  children: React.ReactNode; variant?: "wipe" | "focus" | "lift"; className?: string; as?: "div" | "ul" | "section";
}) {
  const [ref, inView] = useInView<HTMLDivElement>(0.18);
  // once the entrance is finished, drop the stagger delays so hover feels instant
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!inView) { setSettled(false); return; }
    const t = setTimeout(() => setSettled(true), 1700);
    return () => clearTimeout(t);
  }, [inView]);
  return (
    <Tag ref={ref as never} className={`rv rv-${variant}${inView ? " in" : ""}${settled ? " settled" : ""}${className ? " " + className : ""}`}>
      {children}
    </Tag>
  );
}

/** Statement that lights up word by word as you scroll through it. One CSS variable per frame = smooth. */
export function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.style.setProperty("--p", "1"); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // starts lighting when the top reaches 85% of the screen, done when the bottom reaches 45%
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.4)));
      el.style.setProperty("--p", p.toFixed(3));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <p ref={ref} className={"scroll-words " + className} style={{ ["--n" as string]: words.length }} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" style={{ ["--i" as string]: i }}>{w} </span>
      ))}
    </p>
  );
}

/** Steps with a line that draws across as they come into view. */
export function Stepper({ steps }: { steps: { label: string; body: string }[] }) {
  const [ref, inView] = useInView<HTMLOListElement>(0.3);
  return (
    <ol ref={ref} className={"stepper" + (inView ? " in" : "")}>
      <span className="stepper-line" aria-hidden="true"><i /></span>
      {steps.map((s, i) => (
        <li key={i} className="step" style={{ ["--d" as string]: `${250 + i * 380}ms` }}>
          <span className="step-dot">{i + 1}</span>
          <div className="step-label">{s.label}</div>
          <p className="step-body">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** FAQ: one column, hover nudges the question, click opens the answer smoothly. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="faq">
      {items.map((it, i) => {
        const on = open === i;
        return (
          <div key={i} className={"faq-item" + (on ? " open" : "")}>
            <button type="button" className="faq-q" aria-expanded={on} aria-controls={`faq-a-${i}`} onClick={() => setOpen(on ? null : i)}>
              <span className="faq-t">{it.q}</span>
              <svg className="faq-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            <div id={`faq-a-${i}`} className="faq-a" role="region" aria-hidden={!on}>
              <div><p>{it.a}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

type InstallEvent = Event & { prompt: () => Promise<void> };

/** "Install RepIQ": installs right away where the browser allows it, otherwise shows the steps. */
export function Install({ label, className, t }: {
  label: string;
  className: string;
  t: { title: string; iphone: string; iphoneSteps: string[]; android: string; androidSteps: string[]; now: string; note: string; close: string };
}) {
  const [open, setOpen] = useState(false);
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setEvt(e as InstallEvent); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{label}</button>
      {open && (
        <div className="modal-bg" onClick={() => setOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={t.title} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="display text-3xl text-ink">{t.title}</h3>
              <button type="button" className="modal-x" aria-label={t.close} onClick={() => setOpen(false)}>×</button>
            </div>
            <p className="text-muted mt-2">{t.note}</p>
            {evt && (
              <button type="button" className="btn btn-dark w-full mt-5" onClick={async () => { await evt.prompt(); setEvt(null); setOpen(false); }}>{t.now}</button>
            )}
            <div className="grid sm:grid-cols-2 gap-3 mt-5">
              {([[t.iphone, t.iphoneSteps], [t.android, t.androidSteps]] as [string, string[]][]).map(([name, steps]) => (
                <div key={name} className="rounded-2xl border border-border p-5">
                  <div className="text-sm font-semibold text-ink mb-3">{name}</div>
                  <ol className="flex flex-col gap-2.5">
                    {steps.map((s, i) => (
                      <li key={i} className="flex gap-3 items-start text-ink text-[15px]">
                        <span className="w-6 h-6 rounded-full bg-surface-2 grid place-items-center text-[12px] font-semibold text-muted shrink-0">{i + 1}</span>{s}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Background video of stadiums behind the hero. Plays muted clips one after another with a
 * crossfade and shows the stadium name. Pauses when you scroll away, and stays off for
 * "reduce motion" and data-saver users (they see the first poster image instead).
 */
export function HeroVideo({ clips }: { clips: { src: string; poster?: string; name?: string; home?: string }[] }) {
  const [i, setI] = useState(0);
  const [front, setFront] = useState(0); // which of the two <video> tags is visible
  const [ok, setOk] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const vids = [useRef<HTMLVideoElement>(null), useRef<HTMLVideoElement>(null)];

  // tell the top bar it's sitting over a dark video
  useEffect(() => {
    if (!clips.length) return;
    document.documentElement.dataset.heroVideo = "1";
    return () => { delete document.documentElement.dataset.heroVideo; };
  }, [clips.length]);

  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setOk(!reduce && !nav.connection?.saveData);
  }, []);

  // pause when the hero is off screen
  useEffect(() => {
    const el = wrap.current;
    if (!el || !ok) return;
    const io = new IntersectionObserver(([e]) => {
      const v = vids[front].current;
      if (!v) return;
      if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
    });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok, front]);

  // when a clip ends, load the next one into the hidden player and crossfade
  const next = () => {
    if (clips.length < 2) { vids[front].current?.play().catch(() => {}); return; }
    const n = (i + 1) % clips.length, back = 1 - front, v = vids[back].current;
    if (!v) return;
    v.src = clips[n].src;
    v.currentTime = 0;
    v.play().then(() => { setFront(back); setI(n); }).catch(() => { setFront(back); setI(n); });
  };

  if (!clips.length) return null;
  const c = clips[i];
  return (
    <div ref={wrap} className="hero-video" aria-hidden="true">
      {ok ? (
        [0, 1].map((k) => (
          <video
            key={k}
            ref={vids[k]}
            className={front === k ? "on" : ""}
            src={k === 0 ? clips[0].src : undefined}
            poster={k === 0 ? clips[0].poster : undefined}
            muted
            playsInline
            autoPlay={k === 0}
            preload={k === 0 ? "auto" : "none"}
            onEnded={front === k ? next : undefined}
          />
        ))
      ) : clips[0].poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={clips[0].poster} alt="" className="on" />
      ) : null}
      <div className="hero-video-veil" />
      {c.name && <div className="hero-video-label"><b>{c.name}</b><span>{c.home}</span></div>}
    </div>
  );
}

/* ---------- Living playbook: plays draw themselves behind the hero ---------- */
type Play = { name: string; o: [number, number][]; x: [number, number][]; routes: string[] };
const LINE: [number, number][] = [[640, 560], [680, 560], [720, 560], [760, 560], [800, 560]];
const PLAYS: Play[] = [
  {
    name: "Trips Right 92",
    o: [...LINE, [720, 610], [720, 662], [260, 560], [1000, 560], [1090, 560], [1180, 560]],
    x: [[260, 420], [1180, 420], [560, 240], [900, 240], [620, 470], [720, 470], [820, 470], [1060, 430]],
    routes: ["M260 560 V330 H560", "M1000 560 V150", "M1090 560 V420 H1310", "M1180 560 V110", "M720 662 C600 662 520 640 450 560"],
  },
  {
    name: "Mesh",
    o: [...LINE, [720, 610], [720, 662], [260, 560], [850, 560], [1000, 560], [1180, 560]],
    x: [[260, 420], [1180, 420], [480, 250], [960, 250], [640, 470], [800, 470], [1000, 430]],
    routes: ["M260 560 V505 C500 480 900 480 1150 470", "M1180 560 V520 C950 505 520 505 300 512", "M1000 560 V330 L1210 200", "M850 560 V395", "M720 662 C560 662 420 560 420 290"],
  },
  {
    name: "Outside Zone",
    o: [...LINE, [720, 610], [720, 662], [260, 560], [850, 560], [1180, 560]],
    x: [[260, 430], [1180, 430], [600, 260], [880, 260], [640, 470], [760, 470], [860, 470], [940, 520]],
    routes: ["M720 662 C820 652 900 600 960 450 L990 230", "M640 560 l46 -46", "M680 560 l46 -46", "M720 560 l46 -46", "M760 560 l46 -46", "M800 560 l46 -46", "M850 560 l60 -60", "M260 560 V470", "M1180 560 V470", "M720 610 C640 622 560 640 490 600"],
  },
];

export function HeroPlays() {
  return (
    <div className="plays" aria-hidden="true">
      <svg viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
        <path className="los" d="M0 585 H1440" />
        {PLAYS.map((p, pi) => (
          <g key={p.name} className="play" style={{ ["--g" as string]: `${pi * 9}s` }}>
            {p.o.map(([x, y], i) => <circle key={"o" + i} className="o" cx={x} cy={y} r={12} />)}
            {p.x.map(([x, y], i) => <path key={"x" + i} className="x" d={`M${x - 10} ${y - 10} L${x + 10} ${y + 10} M${x + 10} ${y - 10} L${x - 10} ${y + 10}`} />)}
            {p.routes.map((d, i) => <path key={"r" + i} className="route" d={d} pathLength={1} style={{ ["--d" as string]: `${0.5 + i * 0.25}s` }} />)}
            <text className="play-name" x="1400" y="790" textAnchor="end">{p.name}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
