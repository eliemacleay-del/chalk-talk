// Weight Room data: lives in the browser (localStorage), one namespace per user.
import { type DayType, type Exercise, type Program, baseOf, nSets, r5 } from "./program";
import type { FieldWorkout } from "./field";
import type { GenPlan } from "./generated";

export type Num = number | "";
export type SetRow = [w: Num, r: Num, done: 0 | 1];
export type Day = {
  sets: Record<string, SetRow[]>;
  chk: { [k: string]: boolean | number | string | undefined; rpe?: number; note?: string; done?: boolean };
  /** physio swaps for this day: exercise id → replacement library id */
  sw?: Record<string, string>;
  /** field workout done this day (a copy, so later edits don't change history) */
  fw?: FieldWorkout;
};

export type Profile = {
  position?: string;
  level?: string;
  age?: number;
  height?: string;
  weight?: number;
  trainingAge?: string;
  goals?: string[];
  days?: number;
  equipment?: string;
  injuries?: string;
  start?: string;
  weeks?: number;
};

export type MealPrefs = {
  likes?: string;
  avoid?: string;
  budget?: string;
  kitchen?: string;
  meals?: number;
  days?: number;
};

export type Meal = { name: string; when?: string; items: string[]; kcal?: number; protein?: number; prep?: string };
export type MealPlan = {
  created: string;
  phase: string;
  kcal: number;
  protein: number;
  days: { label: string; meals: Meal[] }[];
  groceries: { section: string; items: { name: string; qty?: string }[] }[];
  tips: string[];
  got?: Record<string, boolean>;
};

export type ChatMsg = { role: "user" | "coach"; text: string; flag?: boolean; swaps?: { from: string; to: string; why: string }[]; extra?: { id: string; dose: string }[] };

export type State = {
  days: Record<string, Day>;
  weights: Record<string, number>;
  over: Record<string, DayType>;
  maxes: Record<string, number>;
  goals: Record<string, Record<string, number>>;
  settings: { active?: "original" | "ai"; position?: string };
  profile: Profile;
  aiPlan: GenPlan | null;
  meals: MealPlan | null;
  mealPrefs: MealPrefs;
  field: FieldWorkout[];
  chat: ChatMsg[];
};

const KEYS = ["weights", "over", "maxes", "goals", "settings", "profile", "aiPlan", "meals", "mealPrefs", "field", "chat"] as const;
type Key = (typeof KEYS)[number];

export const emptyState = (): State => ({
  days: {}, weights: {}, over: {}, maxes: {}, goals: {}, settings: {}, profile: {},
  aiPlan: null, meals: null, mealPrefs: {}, field: [], chat: [],
});
export const emptyDay = (): Day => ({ sets: {}, chk: {} });

const PREFIX = "repiq:wr:v1:";

export function loadState(ns: string): State {
  const S = emptyState();
  try {
    const p = PREFIX + ns + ":";
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(p)) continue;
      const id = k.slice(p.length);
      const v = JSON.parse(localStorage.getItem(k) || "null");
      if (v == null) continue;
      if (id.startsWith("d-")) S.days[id.slice(2)] = { sets: v.sets || {}, chk: v.chk || {}, sw: v.sw, fw: v.fw };
      else if ((KEYS as readonly string[]).includes(id)) (S as Record<Key, unknown>)[id as Key] = v;
    }
  } catch {
    /* storage blocked (private mode) — start empty */
  }
  return S;
}

/** Save one piece of state ("weights", "profile", … or "d-YYYY-MM-DD"). Returns false if it failed. */
export function saveKey(ns: string, S: State, id: string): boolean {
  const body = id.startsWith("d-") ? S.days[id.slice(2)] || emptyDay() : (S as Record<string, unknown>)[id];
  try {
    localStorage.setItem(PREFIX + ns + ":" + id, JSON.stringify(body ?? null));
    return true;
  } catch {
    return false;
  }
}

// ---- Logic shared by the views ----

export const rowDone = (r?: SetRow) => !!(r && (r[2] || (r[0] !== "" && r[0] != null && r[1] !== "" && r[1] != null)));

export function exDone(S: State, P: Program, k: string, e: Exercise) {
  const rows = S.days[k]?.sets[e.id] || [];
  let c = 0;
  const n = nSets(P, k, e);
  for (let i = 0; i < n; i++) if (rowDone(rows[i])) c++;
  return c >= n;
}

/** Most recent earlier session where this exercise was logged. */
const sortedCache = new WeakMap<object, string[]>();
const daysDesc = (days: State["days"]) => {
  let v = sortedCache.get(days);
  if (!v) { v = Object.keys(days).sort().reverse(); sortedCache.set(days, v); }
  return v;
};

export function lastFor(S: State, id: string, k: string) {
  for (const x of daysDesc(S.days)) {
    if (x >= k) continue;
    const s = S.days[x].sets?.[id];
    if (s && s.some((r) => r && (r[0] || r[1]))) return { k: x, raw: s, s: s.filter((r) => r && (r[0] || r[1])) };
  }
  return null;
}

export type Best = { e: number; w: number; r: number; k: string };

/** Best estimated 1RM (Epley) from logged sets of 10 reps or fewer, optionally only before a date. */
export function est(S: State, base: string, before?: string): Best | null {
  let b: Best | null = null;
  for (const k in S.days) {
    if (before && k >= before) continue;
    const s = S.days[k].sets || {};
    for (const id in s) {
      if (id === "speedbench" || baseOf(id) !== base) continue;
      for (const r of s[id]) {
        if (!r) continue;
        const w = +r[0], n = +r[1];
        if (w > 0 && n > 0 && n <= 10) {
          const e = w * (1 + n / 30);
          if (!b || e > b.e) b = { e, w, r: n, k };
        }
      }
    }
  }
  return b;
}

/** Manual max if set, otherwise the estimate from logs. */
export function effMax(S: State, base: string) {
  const m = +S.maxes[base];
  if (m > 0) return m;
  const e = est(S, base);
  return e ? r5(e.e) : 0;
}

export function latestBW(S: State) {
  const ks = Object.keys(S.weights).filter((k) => +S.weights[k] > 0).sort().slice(-7);
  if (!ks.length) return 0;
  const toT = (k: string) => { const [a, b, c] = k.split("-").map(Number); return new Date(a, b - 1, c).getTime(); };
  const last = toT(ks[ks.length - 1]);
  const v = ks.filter((k) => toT(k) > last - 7 * 864e5).map((k) => +S.weights[k]);
  return Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10;
}

export const uid = () => Math.random().toString(36).slice(2, 10);
