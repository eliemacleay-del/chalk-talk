// Turns a plan written by the AI coach into a Program the Weight Room screens can run.
import { type Exercise, type PhaseInfo, type Program, key, parse, fmtD } from "./program";
import { LIB_BY_ID } from "./library";

export type GenPhase = {
  id: string;
  name: string;
  weeks: number;
  goal: string;
  type: "cut" | "build" | "maintain" | "peak";
  sessions: Record<string, Exercise[]>; // "S1".."S6" → exercises
};

export type GenPlan = {
  name: string;
  summary: string;
  created: string;
  start: string; // a Monday, YYYY-MM-DD
  days: number; // lift days per week
  titles: Record<string, string>; // "S1" → "Upper strength"
  phases: GenPhase[];
  bw?: number;
  notes?: string[];
};

/** Which weekday each session lands on (0 = Sun). Leaves gaps for recovery. */
export const SCHEDULES: Record<number, number[]> = {
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 3, 5, 0],
  5: [1, 2, 3, 5, 6],
  6: [1, 2, 3, 4, 5, 6],
};

const addDays = (k: string, n: number) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
const r50 = (x: number) => Math.round(x / 50) * 50;
const num = (x: number) => x.toLocaleString("en-US");

function fuel(type: GenPhase["type"], bw?: number) {
  const base = bw && bw > 80 ? bw * 16 : 0; // rough maintenance for a training athlete
  const delta = type === "cut" ? -400 : type === "build" ? 250 : 0;
  const mid = base ? r50(base + delta) : 0;
  const kcal = mid ? `${num(mid - 100)}–${num(mid + 100)}` : "Log a weigh-in";
  const protein = bw && bw > 80 ? `~${Math.round(bw * 0.9 / 5) * 5} g` : "~0.9 g per lb";
  const T = {
    cut: { kn: "About 400 under maintenance.", tgt: "lose 0.5–1 lb/week", rate: [-1.5, -0.5] as [number, number], lo: "Losing fast. Eat a bit more so you keep your muscle.", hi: "Not dropping. If it stays flat for 2 weeks, cut 150–200 calories or add 2k steps." },
    build: { kn: "Small surplus, ~250 over maintenance.", tgt: "gain 0.25–0.5 lb/week", rate: [0.25, 0.5] as [number, number], lo: "Not gaining. Add 150–200 calories.", hi: "Gaining fast, which is probably fat. Cut back 150–200 calories." },
    maintain: { kn: "Maintenance.", tgt: "hold steady", rate: [-0.25, 0.25] as [number, number], lo: "Dropping. Add 150–200 calories.", hi: "Creeping up. Cut 100–150 calories." },
    peak: { kn: "Maintenance. Fuel well for speed and testing.", tgt: "hold steady", rate: [-0.5, 0.25] as [number, number], lo: "Dropping. Add 150–200 calories.", hi: "Creeping up. Cut 100–150 calories." },
  }[type];
  return { kcal, protein, ...T };
}

export function toProgram(g: GenPlan): Program {
  const start = g.start;
  const ranges: { P: GenPhase; from: string; to: string }[] = [];
  let cur = start;
  for (const P of g.phases) {
    const to = addDays(cur, P.weeks * 7 - 1);
    ranges.push({ P, from: cur, to });
    cur = addDays(to, 1);
  }
  const last = ranges.length ? ranges[ranges.length - 1].to : addDays(start, 6);
  const dates: string[] = [];
  for (let k = start; k <= last; k = addDays(k, 1)) dates.push(k);

  const months = (a: string, b: string) => {
    const A = fmtD(a).split(" ")[0], B = fmtD(b).split(" ")[0];
    return A === B ? A : `${A}–${B}`;
  };

  const phases: PhaseInfo[] = ranges.map(({ P, from, to }) => {
    const f = fuel(P.type, g.bw);
    return {
      id: P.id, from, to, name: P.name, when: months(from, to), goal: P.goal,
      kcal: f.kcal, kn: f.kn, cardio: P.type === "cut" ? "8–10k steps + 2–3 incline walks a week" : "8–10k steps a day",
      tgt: f.tgt, rate: f.rate, lo: f.lo, hi: f.hi, protein: f.protein,
    };
  });

  const phaseRange = (k: string) => ranges.find((r) => k >= r.from && k <= r.to) || (k < start ? ranges[0] : ranges[ranges.length - 1]);
  const deloads: [string, string, string][] = ranges
    .slice(0, -1)
    .filter((r) => r.P.weeks >= 3)
    .map((r) => [addDays(r.to, -6), r.to, r.P.name]);
  const peak: [string, string] = [addDays(last, -6), last];

  const sched = SCHEDULES[g.days] || SCHEDULES[4];
  const keys = Object.keys(g.titles).sort();
  const byWeekday: Record<number, string> = {};
  sched.forEach((wd, i) => { if (keys[i]) byWeekday[wd] = keys[i]; });

  const T: Program["T"] = { R: { n: "Rest", c: "rest" }, W: { n: "Walk", c: "walk" } };
  for (const k of keys) T[k] = { n: g.titles[k], c: "lift" };

  const lifts = new Set<string>();
  for (const P of g.phases) for (const s of Object.values(P.sessions)) for (const e of s) if (e.pct) lifts.add(e.pct[0]);
  const keyLifts: [string, string][] = [...lifts].filter((id) => LIB_BY_ID[id]).map((id) => [id, LIB_BY_ID[id].name]);

  return {
    id: "ai",
    name: g.name || "AI plan",
    kicker: `${g.days} days a week · ${fmtD(start)} → ${fmtD(last)}`,
    dates,
    first: start,
    last,
    T,
    phases,
    phase: (k) => phases[ranges.indexOf(phaseRange(k))] || phases[0],
    plan: (k, over) => {
      if (over[k]) return { t: over[k], moved: true };
      return { t: byWeekday[parse(k).getDay()] || "R" };
    },
    exFor: (k, t) => {
      const r = phaseRange(k);
      return r?.P.sessions[t];
    },
    deload: (k) => deloads.some(([a, b]) => k >= a && k <= b),
    finals: () => false,
    deloads,
    peak,
    keyLifts: keyLifts.length ? keyLifts : [["bench", "Bench press"], ["squat", "Squat"]],
    minutes: () => "60–75 min",
  };
}
