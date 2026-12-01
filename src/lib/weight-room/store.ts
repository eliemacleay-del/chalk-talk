// Weight Room data: lives in the browser (localStorage), one namespace per user.
import { type DayType, type Exercise, baseOf, nSets, r5 } from "./program";

export type Num = number | "";
export type SetRow = [w: Num, r: Num, done: 0 | 1];
export type Day = {
  sets: Record<string, SetRow[]>;
  chk: { [k: string]: boolean | number | string | undefined; rpe?: number; note?: string; done?: boolean };
};
export type State = {
  days: Record<string, Day>;
  weights: Record<string, number>;
  over: Record<string, DayType>;
  maxes: Record<string, number>;
  goals: Record<string, Record<string, number>>;
};

export const emptyState = (): State => ({ days: {}, weights: {}, over: {}, maxes: {}, goals: {} });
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
      if (!v) continue;
      if (id === "goals") S.goals = v;
      else if (id === "maxes") S.maxes = v;
      else if (id === "weights") S.weights = v;
      else if (id === "over") S.over = v;
      else if (id.startsWith("d-")) S.days[id.slice(2)] = { sets: v.sets || {}, chk: v.chk || {} };
    }
  } catch {
    /* storage blocked (private mode) — start empty */
  }
  return S;
}

/** Save one piece of state. id = "goals" | "maxes" | "weights" | "over" | "d-YYYY-MM-DD". Returns false if it failed. */
export function saveKey(ns: string, S: State, id: string): boolean {
  let body: unknown;
  if (id === "goals") body = S.goals;
  else if (id === "maxes") body = S.maxes;
  else if (id === "weights") body = S.weights;
  else if (id === "over") body = S.over;
  else body = S.days[id.slice(2)] || emptyDay();
  try {
    localStorage.setItem(PREFIX + ns + ":" + id, JSON.stringify(body));
    return true;
  } catch {
    return false;
  }
}

// ---- Logic shared by the views ----

export const rowDone = (r?: SetRow) => !!(r && (r[2] || (r[0] !== "" && r[0] != null && r[1] !== "" && r[1] != null)));

export function exDone(S: State, k: string, e: Exercise) {
  const rows = S.days[k]?.sets[e.id] || [];
  let c = 0;
  const n = nSets(k, e);
  for (let i = 0; i < n; i++) if (rowDone(rows[i])) c++;
  return c >= n;
}

/** Most recent earlier session where this exercise was logged. */
export function lastFor(S: State, id: string, k: string) {
  const ks = Object.keys(S.days).filter((x) => x < k).sort().reverse();
  for (const x of ks) {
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
