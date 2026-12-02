"use client";

import { useState } from "react";
import { POSITIONS } from "@/lib/weight-room/field";
import type { GenPlan } from "@/lib/weight-room/generated";
import { key, monday, parse } from "@/lib/weight-room/program";
import type { Profile, State } from "@/lib/weight-room/store";
import { type Commit, Sheet, api } from "./ui";

const GOALS = ["Get bigger", "Get stronger", "Get faster", "More explosive", "Lose fat", "Stay healthy"];

const nextMonday = () => {
  const t = key(new Date());
  const m = monday(t);
  if (m === t) return t;
  const d = parse(m);
  d.setDate(d.getDate() + 7);
  return key(d);
};

export default function BuildPlan({ S, commit, onClose, mode }: { S: State; commit: Commit; onClose: () => void; mode: "new" | "adjust" }) {
  const [p, setP] = useState<Profile>(() => ({ days: 4, weeks: 16, goals: ["Get bigger", "Get stronger", "Get faster"], start: nextMonday(), ...S.profile }));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [draft, setDraft] = useState<GenPlan | null>(null);
  const [req, setReq] = useState("");
  const [form, setForm] = useState(mode === "new");
  const up = (x: Partial<Profile>) => setP({ ...p, ...x });

  const build = async (current?: GenPlan, request?: string) => {
    setBusy(true);
    setErr("");
    commit((s) => { s.profile = p; }, ["profile"]);
    try {
      const { plan } = await api<{ plan: Omit<GenPlan, "start" | "created"> }>("/api/weight-room/plan", { profile: p, current, request });
      const start = current?.start || monday(p.start || nextMonday());
      setDraft({ ...plan, start, created: key(new Date()) });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const use = (g: GenPlan) => {
    commit((s) => { s.aiPlan = g; s.settings.active = "ai"; }, ["aiPlan", "settings"]);
    onClose();
  };

  const showing = draft || (!form ? S.aiPlan : null);

  return (
    <Sheet title={showing ? "Your AI plan" : "Build my plan"} onClose={onClose}>
      {busy && (
        <div className="note" role="status" aria-live="polite">
          <h3>The coach is writing your plan…</h3>
          <p className="small">This takes 10–30 seconds.</p>
          <div className="pb"><i className="indet" /></div>
        </div>
      )}
      {err && <div className="note warn" role="alert">{err}</div>}

      {!busy && showing ? (
        <>
          <PlanPreview g={showing} />
          <div className="note">
            <h3>Want something changed?</h3>
            <p className="small" style={{ margin: "4px 0 8px" }}>e.g. “my shoulder hurts, no barbell bench”, “only 3 days during exams”, “more sprint work”.</p>
            <textarea rows={2} value={req} aria-label="What should change" onChange={(e) => setReq(e.target.value.slice(0, 500))} />
            <button type="button" style={{ width: "100%" }} disabled={!req.trim()} onClick={() => { build(showing, req.trim()); setReq(""); }}>Ask the coach to change it</button>
          </div>
          {draft && <button type="button" className="pri" style={{ width: "100%", minHeight: 48 }} onClick={() => use(draft)}>Use this plan</button>}
          <button type="button" style={{ width: "100%", marginTop: 8 }} onClick={() => { setDraft(null); setForm(true); }}>{draft ? "Back to my answers" : "Start a new plan"}</button>
        </>
      ) : !busy && (
        <form onSubmit={(e) => { e.preventDefault(); build(); }}>
          <p className="small" style={{ marginTop: 0 }}>Answer a few questions and the AI coach writes a full plan, phase by phase, using real exercises. Your own Dec → July plan stays safe; you can switch between them on the Plan tab.</p>
          <label className="lbl">Position
            <select value={p.position || ""} onChange={(e) => up({ position: e.target.value })} required>
              <option value="" disabled>Pick your position</option>
              {POSITIONS.map(([id, n]) => <option key={id} value={n}>{n}</option>)}
            </select>
          </label>
          <div className="egrid">
            <label className="lbl">Level
              <select value={p.level || ""} onChange={(e) => up({ level: e.target.value })}>
                <option value="">—</option><option>High school</option><option>College</option><option>Semi-pro / adult</option>
              </select>
            </label>
            <label className="lbl">Age<input type="number" inputMode="numeric" min={12} max={40} value={p.age ?? ""} onChange={(e) => up({ age: e.target.value ? +e.target.value : undefined })} required /></label>
            <label className="lbl">Lifting for
              <select value={p.trainingAge || ""} onChange={(e) => up({ trainingAge: e.target.value })}>
                <option value="">—</option><option>Under 1 year</option><option>1–2 years</option><option>3+ years</option>
              </select>
            </label>
          </div>
          <div className="egrid">
            <label className="lbl">Height<input placeholder={`6'1"`} value={p.height || ""} onChange={(e) => up({ height: e.target.value.slice(0, 12) })} /></label>
            <label className="lbl">Weight (lb)<input type="number" inputMode="decimal" value={p.weight ?? ""} onChange={(e) => up({ weight: e.target.value ? +e.target.value : undefined })} /></label>
            <label className="lbl">Days / week
              <select value={p.days} onChange={(e) => up({ days: +e.target.value })}>
                {[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          </div>
          <div className="lbl">Goals</div>
          <div className="chips">
            {GOALS.map((g) => {
              const on = p.goals?.includes(g);
              return <button key={g} type="button" aria-pressed={on} className={on ? "on" : ""} onClick={() => up({ goals: on ? p.goals?.filter((x) => x !== g) : [...(p.goals || []), g] })}>{g}</button>;
            })}
          </div>
          <label className="lbl">Equipment
            <select value={p.equipment || ""} onChange={(e) => up({ equipment: e.target.value })}>
              <option value="">Full gym</option><option>School weight room (racks, bars, DBs, no machines)</option><option>Home: dumbbells, bands, pull-up bar</option><option>Bodyweight and bands only</option>
            </select>
          </label>
          <label className="lbl">Injuries or anything that hurts<input placeholder="e.g. left shoulder, old ankle sprain" value={p.injuries || ""} onChange={(e) => up({ injuries: e.target.value.slice(0, 200) })} /></label>
          <div className="egrid">
            <label className="lbl">Start date<input type="date" value={p.start || ""} onChange={(e) => up({ start: e.target.value })} /></label>
            <label className="lbl">Weeks<input type="number" inputMode="numeric" min={4} max={40} value={p.weeks ?? 16} onChange={(e) => up({ weeks: e.target.value ? +e.target.value : undefined })} /></label>
          </div>
          <p className="small">Not medical advice. Under 18 or coming back from an injury? Check the plan with your coach or athletic trainer.</p>
          <button type="submit" className="pri" style={{ width: "100%", minHeight: 48 }}>Build my plan</button>
        </form>
      )}
    </Sheet>
  );
}

export function PlanPreview({ g }: { g: GenPlan }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div>
      <div className="note">
        <div className="kicker">{g.days} days a week · {g.phases.reduce((a, P) => a + P.weeks, 0)} weeks</div>
        <h2>{g.name}</h2>
        {g.summary && <p className="small" style={{ fontSize: 14, margin: "8px 0 0" }}>{g.summary}</p>}
        {!!g.notes?.length && <ul className="rules small">{g.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
      </div>
      {g.phases.map((P) => (
        <div key={P.id} className={"blk" + (open === P.id ? " open" : "")}>
          <button type="button" className="blkh" aria-expanded={open === P.id} onClick={() => setOpen(open === P.id ? null : P.id)}>
            <span className="ttl">{P.name}</span><span className="cnt">{P.weeks} wk</span><span className="chev" />
          </button>
          {open === P.id && (
            <div className="pad">
              <p className="small" style={{ marginTop: 6 }}>{P.goal}</p>
              {Object.entries(P.sessions).map(([k, list]) => (
                <div key={k} style={{ marginBottom: 10 }}>
                  <div className="kicker" style={{ marginTop: 8 }}>{g.titles[k] || k}</div>
                  {list.map((e) => (
                    <div className="pre" key={e.id}>
                      <span><span className="ltag" style={{ background: `var(--${e.g})` }}>{e.g}</span>{e.name}</span>
                      <span>{e.sets} × {e.reps}{e.pct ? ` @ ${e.pct[1]}–${e.pct[2]}%` : ""}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
