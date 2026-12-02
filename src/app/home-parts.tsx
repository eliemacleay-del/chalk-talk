"use client";

import { useEffect, useRef, useState } from "react";

/** Fades + slides its content in when it scrolls into view. */
export function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) { setShown(true); return; }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { setShown(true); io.disconnect(); }
    }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={"reveal" + (shown ? " in" : "") + (className ? " " + className : "")} style={{ transitionDelay: shown ? `${delay}ms` : undefined }}>
      {children}
    </div>
  );
}

/** Numbered FAQ: hover pops the question, click the row or the + to show the answer. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const half = Math.ceil(items.length / 2);
  const col = (from: number, to: number) => (
    <div className="faq-col">
      {items.slice(from, to).map((it, j) => {
        const i = from + j;
        const on = open === i;
        return (
          <div key={i} className={"faq-item" + (on ? " open" : "")}>
            <button type="button" className="faq-q" aria-expanded={on} aria-controls={`faq-a-${i}`} onClick={() => setOpen(on ? null : i)}>
              <span className="faq-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="faq-t">{it.q}</span>
              <span className="faq-plus" aria-hidden="true" />
            </button>
            <div id={`faq-a-${i}`} className="faq-a" role="region" hidden={!on}>
              <p>{it.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
  return <div className="faq-grid">{col(0, half)}{col(half, items.length)}</div>;
}

type InstallEvent = Event & { prompt: () => Promise<void> };

/** "Get the App": installs right away where the browser allows it, otherwise shows the steps. */
export function GetApp({ label, className, t }: {
  label: string;
  className: string;
  t: { title: string; iphone: string; iphoneSteps: string[]; android: string; androidSteps: string[]; install: string; note: string; close: string };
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
      <button type="button" className={className} onClick={() => setOpen(true)}>
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
        {label}
      </button>
      {open && (
        <div className="modal-bg" onClick={() => setOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={t.title} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="display text-4xl text-ink">{t.title}</h3>
              <button type="button" className="modal-x" aria-label={t.close} onClick={() => setOpen(false)}>×</button>
            </div>
            <p className="text-muted mt-2">{t.note}</p>
            {evt && (
              <button type="button" className="pill w-full mt-5 py-3.5 bg-ink text-bg font-bold" onClick={async () => { await evt.prompt(); setEvt(null); setOpen(false); }}>{t.install}</button>
            )}
            <div className="grid sm:grid-cols-2 gap-4 mt-5">
              {[[t.iphone, t.iphoneSteps], [t.android, t.androidSteps]].map(([name, steps]) => (
                <div key={name as string} className="rounded-2xl bg-surface p-5">
                  <div className="eyebrow text-muted mb-3">{name as string}</div>
                  <ol className="flex flex-col gap-2.5">
                    {(steps as string[]).map((s, i) => (
                      <li key={i} className="flex gap-3 items-start text-ink text-[15px]">
                        <span className="w-6 h-6 rounded-full border border-border-3 grid place-items-center text-[11px] font-bold text-muted shrink-0">{i + 1}</span>{s}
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
