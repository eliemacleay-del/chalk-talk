"use client";

import { useEffect, useState } from "react";
import type { Num, State } from "@/lib/weight-room/store";

/** Change state, then save the listed pieces ("d-YYYY-MM-DD", "profile", …). */
export type Commit = (fn: (s: State) => void, ids: string[]) => void;

export const Dumbbell = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><path d="M6.5 8v8M3.5 10v4M17.5 8v8M20.5 10v4M6.5 12h11" /></svg>
);
export const Cone = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M10 3h4l5 16H5zM4 19h16M8 12h8" /></svg>
);
export const Play = () => (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>);

/** Full-screen panel that slides over the Weight Room (forms, chat). */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", esc); };
  }, [onClose]);
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
      <div className="sheeth">
        <h2>{title}</h2>
        <button type="button" className="nav" aria-label="Close" onClick={onClose}>×</button>
      </div>
      <div className="sheetb">{children}</div>
    </div>
  );
}

/** Collapsible dark block — starts closed. */
export function Block({ id, title, count, open, toggle, children }: { id: string; title: string; count?: [number, number]; open: boolean; toggle: (id: string) => void; children: React.ReactNode }) {
  return (
    <div className={"blk" + (open ? " open" : "")} data-b={id}>
      <button type="button" className="blkh" aria-expanded={open} onClick={() => toggle(id)}>
        <span className="ttl">{title}</span>
        {count && <span className={"cnt" + (count[0] >= count[1] ? " all" : "")}>{count[0]}/{count[1]}</span>}
        <span className="chev" />
      </button>
      {open && children}
    </div>
  );
}

/** Number input that keeps what you type (e.g. "22.") until it's a number. */
export function NumInput({ value, onValue, ...rest }: { value: Num; onValue: (v: Num) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const [txt, setTxt] = useState(value === "" || value == null ? "" : String(value));
  useEffect(() => {
    const cur: Num = txt === "" ? "" : +txt;
    if (cur !== value) setTxt(value === "" || value == null ? "" : String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <input
      type="number"
      {...rest}
      value={txt}
      onChange={(e) => { setTxt(e.target.value); onValue(e.target.value === "" ? "" : +e.target.value); }}
    />
  );
}

/** POST JSON to one of our API routes; throws with a friendly message on failure. */
export async function api<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new Error("No connection. The AI coach needs internet.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || "Something went wrong. Try again.");
  return data as T;
}
