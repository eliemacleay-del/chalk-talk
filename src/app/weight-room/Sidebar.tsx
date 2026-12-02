"use client";

import Link from "next/link";
import { Mark } from "../nav";

type View = "train" | "field" | "progress" | "fuel" | "rules" | "maxes";

export type TodayInfo = { title: string; phase: string; done: number; total: number };

const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24", "aria-hidden": true };
const I = {
  lifts: <svg {...ic}><path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11" /></svg>,
  field: <svg {...ic}><path d="M12 3 5 21h14z" /><path d="M8 14h8" /></svg>,
  plan: <svg {...ic}><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" /></svg>,
  maxes: <svg {...ic}><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" /></svg>,
  progress: <svg {...ic}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>,
  fuel: <svg {...ic}><path d="M7 3v8a3 3 0 0 0 6 0V3M10 3v18M17 3c-2 2-2 7 0 9v9" /></svg>,
  quiz: <svg {...ic}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6M12 17h.01" /></svg>,
  film: <svg {...ic}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m10 9 5 3-5 3z" /></svg>,
  book: <svg {...ic}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5" /><path d="M9 8l3 3M12 8l-3 3M15 13v.01" /></svg>,
  team: <svg {...ic}><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0M16 4.5a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6" /></svg>,
  spark: <svg {...ic}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></svg>,
  chat: <svg {...ic}><path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.5A8 8 0 1 1 21 12z" /></svg>,
  home: <svg {...ic}><path d="m3 11 9-7 9 7M5 9.5V20h14V9.5" /></svg>,
};

const ROOM: { v: View; label: string; icon: React.ReactNode }[] = [
  { v: "train", label: "Lifts", icon: I.lifts },
  { v: "field", label: "Field", icon: I.field },
  { v: "rules", label: "Plan", icon: I.plan },
  { v: "maxes", label: "Maxes & PRs", icon: I.maxes },
  { v: "progress", label: "Progress", icon: I.progress },
  { v: "fuel", label: "Fuel", icon: I.fuel },
];

/** Dark app sidebar (laptops and tablets). Phones keep the bottom tab bar. */
export default function Sidebar({ view, today, onBuild, onTrainer }: {
  view: View;
  today: TodayInfo | null;
  onBuild: () => void;
  onTrainer: () => void;
}) {
  const pct = today && today.total ? Math.round((today.done / today.total) * 100) : 0;
  return (
    <aside className="wr-side" aria-label="RepIQ">
      <Link href="/" className="ws-brand" aria-label="RepIQ home">
        <Mark className="ws-mark" />
        <span className="ws-word">Rep<b>IQ</b></span>
      </Link>

      <div className="ws-team" title="Team accounts are coming soon">
        <span className="ws-team-dot" aria-hidden="true">+</span>
        <span><b>Join your team</b><small>Team codes coming soon</small></span>
      </div>

      {today && (
        <a href="#train" className="ws-today">
          <span className="ws-k">Today · {today.phase}</span>
          <b>{today.title}</b>
          {today.total > 0 ? (
            <>
              <span className="ws-bar"><i style={{ width: `${pct}%` }} /></span>
              <span className="ws-sub">{today.done} of {today.total} done{pct === 100 ? " · nice work" : ""}</span>
            </>
          ) : (
            <span className="ws-sub">Recovery day. Mobility, sleep, eat.</span>
          )}
          <span className="ws-go">{today.done ? "Continue" : "Start"} →</span>
        </a>
      )}

      <nav className="ws-nav">
        <div className="ws-h">Rooms</div>
        <Link href="/upload" className="ws-a">{I.quiz}<span>Quiz Mode</span></Link>
        <div className="ws-group">
          <a href="#train" className="ws-a ws-parent on" aria-current="true">{I.lifts}<span>Weight Room</span></a>
          <div className="ws-sub-nav">
            {ROOM.map((r) => {
              const on = view === r.v;
              return (
                <a key={r.v} href={"#" + r.v} className={"ws-a ws-child" + (on ? " active" : "")} aria-current={on ? "page" : undefined}>
                  {r.icon}<span>{r.label}</span>
                </a>
              );
            })}
          </div>
        </div>
        <span className="ws-a off" aria-disabled="true">{I.film}<span>Film Room</span><em>Soon</em></span>
        <span className="ws-a off" aria-disabled="true">{I.book}<span>Playbook</span><em>Soon</em></span>

        <div className="ws-h">AI coach</div>
        <button type="button" className="ws-a" onClick={onBuild}>{I.spark}<span>Build my plan</span></button>
        <button type="button" className="ws-a" onClick={onTrainer}>{I.chat}<span>Ask the trainer</span></button>

        <div className="ws-h">Team</div>
        <span className="ws-a off" aria-disabled="true">{I.team}<span>Roster</span><em>Soon</em></span>
      </nav>

      <div className="ws-foot">
        <Link href="/" className="ws-a">{I.home}<span>RepIQ home</span></Link>
        <div className="ws-me">
          <span className="ws-av" aria-hidden="true">G</span>
          <span><b>Guest</b><small>Saved on this device</small></span>
        </div>
      </div>
    </aside>
  );
}
