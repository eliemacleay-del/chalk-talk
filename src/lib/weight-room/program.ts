// Weight Room training program.
// Ported 1:1 from Jayden's standalone lift-plan app (weight-room-app.html).
// To change exercises, sets, reps or phases, edit the data in this file.

/** Session key: UA/LA/UB/LB in your plan, S1–S6 in an AI plan, R rest, W walk. */
export type DayType = string;
/** Block letter. Lifts: P power, A main, B–D accessory, E shoulder, F core. Field: W warm-up, S speed, Q agility, X position, K conditioning, Z cool-down. */
export type Group = "P" | "A" | "B" | "C" | "D" | "E" | "F" | "N" | "W" | "S" | "Q" | "X" | "K" | "Z";

export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  rest: number; // seconds; 0 = go straight to the next exercise
  tip: string;
  g: Group; // block letter (shown as the coloured badge)
  pct?: [lift: string, lo: number, hi: number]; // % of max for heavy days
  field?: boolean; // field drill: log reps/time only, no weight
};

type Row = [string, string, number, string, number, string, Group, ([string, number, number] | undefined)?];

export const T: Record<string, { n: string; c: string }> = {
  UA: { n: "Upper A", c: "up" },
  LA: { n: "Lower A", c: "lo" },
  UB: { n: "Upper B", c: "up" },
  LB: { n: "Lower B", c: "lo" },
  R: { n: "Rest", c: "rest" },
  W: { n: "Walk", c: "walk" },
};

const PW = "Max effort, every rep fast. Stop if reps slow down";
const SL = "3-sec lowering, drive up fast";
const HV = "Heavy: 1–2 reps left in the tank";
const CT = ". Then go straight into the next exercise";
const WU = "Warm-up sets: slow, controlled lowering";
const SP = "Light weight or bands. Move the bar as fast as possible";

export const PRE: Record<"up" | "lo", [string, string][]> = {
  up: [
    ["Band lat stretch, contract/relax", "1 × 30 s each"],
    ["Shoulder circles", "1 × 6 each"],
    ["Quadruped thoracic opening", "1 × 6 each"],
    ["Half-kneeling thoracic wall rotation", "1 × 6 each"],
    ["Push-up protraction", "1 × 8"],
    ["Banded pull-apart", "1 × 12"],
    ["Banded internal rotation iso", "1 × 20 s each"],
    ["Banded external rotation iso", "1 × 20 s each"],
  ],
  lo: [
    ["90/90 hip switches", "1 × 6 each"],
    ["Couch stretch", "1 × 30 s each"],
    ["Ankle rocks", "1 × 8 each"],
    ["Glute bridge", "1 × 10"],
    ["Banded lateral walk", "1 × 10 each"],
    ["Dead bug", "1 × 6 each"],
  ],
};

const SHOULDER: Row[] = [
  ["shrug", "DB shrugs", 3, "8", 0, "Circuit: do the E exercises back to back", "E"],
  ["yraise", "Chest-supported 'Y' raise", 3, "10", 0, "", "E"],
  ["bandir", "Banded internal rotation at 90°", 3, "12 each", 0, "", "E"],
  ["bander", "Banded external rotation at 90°", 3, "12 each", 60, "", "E"],
];
const CORE: Row[] = [
  ["platehold", "Plate hold", 3, "20 s each", 0, "Circuit: do the F exercises back to back", "F"],
  ["abwheel", "Ab wheel rollout", 3, "8–10", 0, "", "F"],
  ["legraise", "Lying leg raises", 3, "10–15", 0, "Lower back pressed into the floor", "F"],
  ["crunch", "Weighted crunch with plate", 3, "10", 60, "", "F"],
];
const COACH_UB: Row[] = [
  ["speedbench", "Speed bench press with bands", 8, "2", 45, SP, "A"],
  ["dbshoulder", "Standing DB shoulder press", 3, "6", 0, "Superset with the cable row", "B"],
  ["cablerow", "Seated cable row", 3, "8", 90, "", "B"],
  ["chinup", "Chin-up, neutral grip", 2, "AMAP", 90, "As many as possible", "C"],
  ["pushup", "Push-ups", 2, "AMAP", 90, "As many as possible", "D"],
  ...SHOULDER,
  ...CORE,
];

export type Phase = {
  id: string;
  from: string;
  to: string;
  name: string;
  when: string;
  goal: string;
  kcal: string;
  kn: string;
  cardio: string;
  tgt: string;
  rate: [number, number];
  lo: string;
  hi: string;
  protein?: string;
  ex: Record<"UA" | "LA" | "UB" | "LB", Exercise[]>;
};

/** What the Plan and Fuel tabs need to know about a phase. */
export type PhaseInfo = Omit<Phase, "ex">;

type RawPhase = Omit<Phase, "ex"> & { ex: Record<"UA" | "LA" | "UB" | "LB", Row[]> };

const RAW: RawPhase[] = [
  {
    id: "cut", from: "2026-12-02", to: "2026-12-31", name: "Lean out", when: "Dec",
    goal: "Drop 4–6 lb before you start building", kcal: "2,300–2,500", kn: "About 400 under maintenance.",
    cardio: "8–10k steps + 2–3 incline walks a week", tgt: "lose 0.5–1 lb/week", rate: [-1.5, -0.5],
    lo: "Losing fast. Eat a bit more so you keep your muscle.",
    hi: "Not dropping. If it stays flat for 2 weeks, cut 150–200 calories or add 2k steps. Just started creatine? That's probably water.",
    ex: {
      UA: [["mbpass", "Med ball chest pass", 3, "5", 75, PW, "P"], ["bench", "Bench press", 3, "6–10", 150, WU, "A"], ["bbrow", "Barbell row", 3, "8–10", 0, "Superset with the overhead press", "B"], ["ohp", "Overhead press", 3, "8–10", 120, "", "B"], ["pulldown", "Lat pulldown", 3, "10–12", 90, "", "C"], ["curl", "Curls", 3, "10–15", 0, "Superset with pushdowns", "D"], ["pushdown", "Tricep pushdowns", 3, "10–15", 75, "", "D"]],
      LA: [["boxjump", "Box jumps", 3, "3–5", 75, PW, "P"], ["squat", "Squat", 3, "6–10", 180, WU, "A"], ["rdl", "Romanian deadlift", 3, "8–10", 0, "Superset with leg curls", "B"], ["legcurl", "Leg curl", 3, "10–15", 120, "", "B"], ["legpress", "Leg press", 3, "10–12", 120, "", "C"], ["calf", "Calf raises", 3, "12–15", 60, "", "D"], ...CORE],
      UB: [["rotthrow", "Rotational med ball throws (each side)", 3, "5", 75, PW, "P"], ["incdb", "Incline DB press", 3, "8–12", 150, WU, "A"], ["pullup", "Pull-ups / assisted", 3, "6–10", 0, "Superset with lateral raises", "B"], ["latraise", "Lateral raises", 3, "12–15", 90, "", "B"], ["cablerow", "Seated cable row", 3, "10–12", 90, "", "C"], ["incurl", "Incline DB curls", 3, "10–12", 0, "Superset with tricep extensions", "D"], ["ohext", "Overhead tricep ext.", 3, "10–12", 75, "", "D"], ...SHOULDER],
      LB: [["broadjump", "Broad jumps", 3, "3", 75, PW, "P"], ["hipthrust", "Hip thrust", 3, "8–10", 150, WU, "A"], ["bss", "Bulgarian split squat (each leg)", 3, "8–10", 0, "Superset with seated leg curls", "B"], ["seatcurl", "Seated leg curl", 3, "10–12", 120, "", "B"], ["legext", "Leg extension", 3, "12–15", 75, "", "C"], ...CORE],
    },
  },
  {
    id: "size", from: "2027-01-01", to: "2027-02-28", name: "Build size", when: "Jan–Feb",
    goal: "Add muscle mass", kcal: "3,000–3,100", kn: "Small surplus, ~200–300 over maintenance.",
    cardio: "8k steps a day. No extra cardio needed", tgt: "gain 0.25–0.5 lb/week", rate: [0.25, 0.5],
    lo: "Not gaining. Add 150–200 calories (an extra shake or a bigger rice serving).",
    hi: "Gaining fast, which is probably fat. Cut back 150–200 calories.",
    ex: {
      UA: [["mbpass", "Med ball chest pass", 2, "5", 75, PW, "P"], ["bench", "Bench press", 3, "8–12", 150, WU + ". " + SL, "A"], ["bbrow", "Barbell row", 3, "8–12", 0, "Superset with incline DB press", "B"], ["incdb", "Incline DB press", 3, "8–12", 120, "", "B"], ["pulldown", "Lat pulldown", 3, "10–12", 90, "", "C"], ["curl", "Curls", 3, "10–15", 0, "Superset with pushdowns", "D"], ["pushdown", "Tricep pushdowns", 3, "10–15", 75, "", "D"]],
      LA: [["boxjump", "Box jumps", 2, "3", 75, PW, "P"], ["squat", "Squat", 3, "8–10", 180, WU + ". " + SL, "A"], ["rdl", "Romanian deadlift", 3, "8–12", 0, "Superset with leg curls", "B"], ["legcurl", "Leg curl", 3, "10–15", 120, "", "B"], ["legpress", "Leg press", 3, "10–15", 120, "", "C"], ["calf", "Calf raises", 3, "12–15", 60, "", "D"], ...CORE],
      UB: COACH_UB,
      LB: [["broadjump", "Broad jumps", 2, "3", 75, PW, "P"], ["hipthrust", "Hip thrust", 3, "8–12", 150, WU, "A"], ["bss", "Bulgarian split squat (each leg)", 3, "8–12", 0, "Superset with seated leg curls", "B"], ["seatcurl", "Seated leg curl", 3, "10–12", 120, "", "B"], ["legext", "Leg extension", 3, "12–15", 75, "", "C"], ["calf", "Calf raises", 3, "12–15", 60, "", "D"], ...CORE],
    },
  },
  {
    id: "max", from: "2027-03-01", to: "2027-03-31", name: "Max strength", when: "Mar",
    goal: "Get strong while still adding muscle", kcal: "~2,800", kn: "Maintenance.",
    cardio: "8k steps a day", tgt: "hold steady", rate: [-0.25, 0.25],
    lo: "Dropping. Add 150–200 calories, you need fuel to lift heavy.", hi: "Creeping up. Cut 100–150 calories.",
    ex: {
      UA: [["mbpass", "Med ball chest pass", 3, "3", 90, PW, "P"], ["bench", "Bench press", 3, "3–5", 210, HV, "A"], ["bbrow", "Barbell row", 3, "5–6", 0, "Superset with the overhead press", "B"], ["ohp", "Overhead press", 3, "4–6", 150, "", "B"], ["pullup", "Weighted pull-ups", 3, "4–6", 120, "", "C"], ["curl", "Curls", 3, "8–10", 75, "", "D"]],
      LA: [["boxjump", "Box jumps", 3, "3", 90, PW, "P"], ["squat", "Squat", 3, "3–5", 240, HV, "A"], ["rdl", "Romanian deadlift", 3, "5–6", 0, "Superset with leg curls", "B"], ["legcurl", "Leg curl", 3, "6–8", 150, "", "B"], ["bss", "Bulgarian split squat (each leg)", 3, "6–8", 120, "", "C"], ...CORE],
      UB: [["speedbench", "Speed bench press with bands", 8, "2", 45, SP, "A"], ["dbshoulder", "Standing DB shoulder press", 3, "5–6", 0, "Superset with the cable row", "B"], ["cablerow", "Seated cable row", 3, "6–8", 120, "", "B"], ["chinup", "Weighted chin-up, neutral grip", 3, "4–6", 120, "", "C"], ["pushup", "Push-ups", 2, "AMAP", 90, "As many as possible", "D"], ...SHOULDER],
      LB: [["broadjump", "Broad jumps", 3, "3", 90, PW, "P"], ["deadlift", "Deadlift (or trap bar)", 3, "3–5", 240, HV, "A"], ["hipthrust", "Hip thrust", 3, "5–6", 0, "Superset with seated leg curls", "B"], ["seatcurl", "Seated leg curl", 3, "6–8", 150, "", "B"], ["stepup", "Step-ups (each leg)", 3, "6–8", 120, "", "C"], ...CORE],
    },
  },
  {
    id: "power", from: "2027-04-01", to: "2027-05-31", name: "Strength → power", when: "Apr–May",
    goal: "Turn strength into explosiveness and start leaning out", kcal: "2,600–2,800", kn: "Maintenance to slightly under.",
    cardio: "8–10k steps a day", tgt: "lose 0.25–0.75 lb/week", rate: [-0.75, -0.25],
    lo: "Losing fast. Eat a bit more, power work needs fuel.", hi: "Not dropping. Cut 150 calories or add 2k steps.",
    ex: {
      UA: [["bench", "Bench press", 3, "3", 0, HV + CT, "A"], ["mbpass", "Med ball chest pass", 3, "5", 180, PW, "A"], ["pushpress", "Push press", 3, "3–5", 0, "Drive the bar up with your legs. Superset with rows", "B"], ["bbrow", "Barbell row", 3, "5", 120, "", "B"], ["pullup", "Pull-ups", 3, "5–8", 90, "", "C"], ["pushup", "Push-ups", 2, "AMAP", 90, "As many as possible", "D"]],
      LA: [["hangclean", "Hang clean (or trap bar jump)", 3, "3", 150, PW, "P"], ["squat", "Squat", 3, "3", 0, HV + CT, "A"], ["boxjump", "Box jumps", 3, "3", 180, PW, "A"], ["rdl", "Romanian deadlift", 3, "5", 0, "Superset with split squats", "B"], ["bss", "Bulgarian split squat (each leg)", 3, "6", 120, "", "B"], ...CORE],
      UB: [["speedbench", "Speed bench press with bands", 8, "2", 45, SP, "A"], ["dbshoulder", "Standing DB shoulder press", 3, "5", 0, "Superset with the cable row", "B"], ["cablerow", "Seated cable row", 3, "6", 90, "", "B"], ["mbslam", "Med ball slams", 3, "5", 75, PW, "C"], ["chinup", "Chin-up, neutral grip", 2, "AMAP", 90, "As many as possible", "D"], ...SHOULDER],
      LB: [["trapjump", "Trap bar jumps (light)", 3, "3", 120, PW, "P"], ["deadlift", "Deadlift (or trap bar)", 3, "3", 0, HV + CT, "A"], ["broadjump", "Broad jumps", 3, "3", 180, PW, "A"], ["hipthrust", "Hip thrust", 3, "5", 0, "Superset with seated leg curls", "B"], ["seatcurl", "Seated leg curl", 3, "6–8", 120, "", "B"], ...CORE],
    },
  },
  {
    id: "speed", from: "2027-06-01", to: "2027-07-31", name: "Power → speed", when: "Jun–Jul",
    goal: "Peak: fastest, leanest and biggest by end of July", kcal: "2,300–2,500", kn: "300–500 under maintenance.",
    cardio: "Sprints are in the program, plus 8–10k steps", tgt: "lose 0.5–1 lb/week", rate: [-1.5, -0.5],
    lo: "Losing fast. Eat a bit more so you keep your muscle.", hi: "Not dropping. Cut 150–200 calories or add 2k steps.",
    ex: {
      UA: [["mbpass", "Med ball chest pass", 3, "5", 90, PW, "P"], ["speedbench", "Speed bench press with bands", 8, "2", 45, SP, "A"], ["pushpress", "Push press", 3, "3", 0, "Drive the bar up with your legs. Superset with pull-ups", "B"], ["pullup", "Pull-ups", 3, "5", 120, "", "B"], ["bench", "Bench press", 2, "3", 210, HV, "C"]],
      LA: [["sprint20", "Sprints 10–20 m", 3, "3", 120, "Full speed, full rest. Log reps only", "P"], ["boxjump", "Box jumps", 3, "3", 90, PW, "A"], ["hangclean", "Hang clean (or trap bar jump)", 3, "2", 150, PW, "B"], ["squat", "Squat", 2, "3", 240, HV, "C"], ["rdl", "Romanian deadlift", 2, "5", 150, "", "D"], ...CORE],
      UB: [["rotthrow", "Rotational med ball throws (each side)", 3, "5", 90, PW, "P"], ["mbslam", "Med ball slams", 3, "5", 75, PW, "A"], ["dbshoulder", "Standing DB shoulder press", 2, "5", 0, "Superset with the cable row", "B"], ["cablerow", "Seated cable row", 2, "8", 90, "", "B"], ["chinup", "Chin-up, neutral grip", 2, "AMAP", 90, "As many as possible", "C"], ...SHOULDER],
      LB: [["sprint40", "Sprints 30–40 m", 3, "2", 150, "Full speed, full rest. Log reps only", "P"], ["broadjump", "Broad jumps", 3, "3", 0, PW, "A"], ["pogo", "Pogo hops", 3, "10", 120, "Quick and bouncy, stiff ankles", "A"], ["deadlift", "Deadlift (or trap bar)", 2, "3", 0, HV + ". Superset with hip thrusts", "B"], ["hipthrust", "Hip thrust", 2, "5", 180, "", "B"], ...CORE],
    },
  },
];

// ---- Program tweaks (same as the original app) ----
// Swaps: OHP → DB shoulder press, deadlift / main hip thrust → front squat, other hip thrusts → back extensions.
// Adds % loads on heavy days, and a heavy top set before the main lift in Lean out + Build size.
const PCT: Record<string, Record<string, [number, number]>> = {
  max: { bench: [80, 88], squat: [80, 88], frontsquat: [80, 88] },
  power: { bench: [85, 90], squat: [85, 90], frontsquat: [85, 90] },
  speed: { bench: [85, 90], squat: [85, 90], frontsquat: [85, 90] },
};

function swap(r: Row): Row {
  const e = r.slice() as Row;
  const fx = (s: string) => (s || "").replace("the overhead press", "the DB shoulder press").replace("hip thrusts", "back extensions");
  e[5] = fx(e[5]);
  if (e[0] === "ohp") { e[0] = "dbshoulder"; e[1] = "Standing DB shoulder press"; }
  else if (e[0] === "deadlift" || (e[0] === "hipthrust" && e[6] === "A")) { e[0] = "frontsquat"; e[1] = "Front squat"; }
  else if (e[0] === "hipthrust") { e[0] = "backext"; e[1] = "Weighted back extension"; }
  return e;
}

const toEx = (r: Row): Exercise => ({ id: r[0], name: r[1], sets: r[2], reps: r[3], rest: r[4], tip: r[5], g: r[6], pct: r[7] });

export const PH: Phase[] = RAW.map((P) => {
  const ex = {} as Phase["ex"];
  for (const t of ["UA", "LA", "UB", "LB"] as const) {
    let list: Row[] = P.ex[t].map(swap).map((r) => {
      const e = r.slice() as Row;
      const q = (PCT[P.id] || {})[e[0]];
      if (q) e[7] = [e[0], q[0], q[1]];
      if (e[0] === "speedbench") e[7] = ["bench", 50, 60];
      return e;
    });
    if (P.id === "cut" || P.id === "size") {
      const i = list.findIndex((e) => ["bench", "squat", "frontsquat"].includes(e[0]) && e[6] === "A");
      if (i >= 0) {
        const m = list[i];
        list = [...list.slice(0, i), [m[0] + "top", m[1] + ": heavy top set", 1, "3–5", 180, "Work up to one heavy set with 1–2 reps left, then drop the weight for your regular sets", "A", [m[0], 85, 90]], ...list.slice(i)];
      }
    }
    ex[t] = list.map(toEx);
  }
  return { ...P, protein: "~190 g", ex };
});

// ---- Dates & schedule ----
export const pad = (n: number) => String(n).padStart(2, "0");
export const key = (d: Date) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const parse = (k: string) => { const [a, b, c] = k.split("-").map(Number); return new Date(a, b - 1, c); };
export const DW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const fmtD = (k: string) => { const d = parse(k); return MO[d.getMonth()] + " " + d.getDate(); };

const DATES: string[] = [];
for (let d = new Date(2026, 11, 2); d <= new Date(2027, 6, 31); d.setDate(d.getDate() + 1)) DATES.push(key(d));

const phase = (k: string) => (k < PH[0].from ? PH[0] : PH.find((p) => k >= p.from && k <= p.to) || PH[PH.length - 1]);

// Before Dec 14 the heavy top sets are left out (ramp-in).
const RAMP = "2026-12-14";
function exFor(k: string, t: DayType): Exercise[] | undefined {
  if (!["UA", "LA", "UB", "LB"].includes(t)) return undefined;
  const list = phase(k).ex[t as "UA" | "LA" | "UB" | "LB"];
  return k >= RAMP ? list : list.filter((e) => !e.id.endsWith("top"));
}

// Fixed dates around finals week; after that the weekly pattern takes over.
const FIXED: Record<string, DayType> = {
  "2026-12-02": "UA", "2026-12-03": "R", "2026-12-04": "LA", "2026-12-05": "R", "2026-12-06": "UB",
  "2026-12-07": "LB", "2026-12-09": "UA", "2026-12-11": "LA", "2026-12-12": "UB", "2026-12-13": "R",
  "2026-12-14": "W", "2026-12-15": "R", "2026-12-16": "LB", "2026-12-18": "UA", "2026-12-19": "R", "2026-12-20": "LA",
};
// Weekly split: Mon Upper A, Wed Lower A, Fri Upper B, Sun Lower B.
const PAT: Record<number, DayType> = { 0: "LB", 1: "UA", 2: "R", 3: "LA", 4: "R", 5: "UB", 6: "R" };

function plan(k: string, over: Record<string, DayType>): { t: DayType; moved?: boolean } {
  if (over[k]) return { t: over[k], moved: true };
  if (FIXED[k]) return { t: FIXED[k] };
  return { t: PAT[parse(k).getDay()] };
}

const finals = (k: string) => k >= "2026-12-11" && k <= "2026-12-19";
const DELOAD: [string, string, string][] = [
  ["2026-12-25", "2026-12-31", "Lean out"],
  ["2027-02-22", "2027-02-28", "Build size"],
  ["2027-03-25", "2027-03-31", "Max strength"],
  ["2027-05-25", "2027-05-31", "Strength → power"],
];
const PEAK: [string, string] = ["2027-07-25", "2027-07-31"];
const deload = (k: string) => DELOAD.some(([a, b]) => k >= a && k <= b);
export const nSets = (P: Program, k: string, e: Exercise) => Math.max(1, e.sets - (P.finals(k) || P.deload(k) ? 1 : 0));

export const monday = (k: string) => { const d = parse(k); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return key(d); };
export const weekOf = (k: string) => {
  const d = parse(monday(k));
  return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return key(x); });
};

export const CHECKS: [string, string, string][] = [
  ["protein", "Hit ~190 g protein", ""],
  ["steps", "8–10k steps", ""],
  ["incline", "Incline walk 20–25 min", "2–3× a week, after lifting"],
  ["creatine", "Creatine 3–5 g", ""],
  ["omega", "Omega-3", "With a meal"],
  ["d3k2", "D3 + K2", "With your biggest meal"],
  ["zinc", "Zinc", "With food"],
  ["mag", "Magnesium", "Before bed"],
];

export const BLK: Record<Group, string> = {
  P: "Power", A: "Main lift", B: "Accessory lift", C: "Accessory lift", D: "Accessory lift", E: "Shoulder health", F: "Core", N: "Neck",
  W: "Warm-up", S: "Speed", Q: "Agility", X: "Position drills", K: "Conditioning", Z: "Cool-down",
};


export const baseOf = (id: string) => (id.endsWith("top") ? id.slice(0, -3) : id);
export const r5 = (x: number) => Math.round(x / 5) * 5;

export const ytSearch = (q: string) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);

// Every exercise id → display name (for the PR table).
export const NAMES: Record<string, string> = {};
for (const P of PH) for (const t of ["UA", "LA", "UB", "LB"] as const) for (const e of P.ex[t]) {
  const b = baseOf(e.id);
  NAMES[b] = NAMES[b] || e.name.replace(/:.*$/, "");
}

/* ------------------------------------------------------------------ */
/* Program: everything the Weight Room screens need from a plan.       */
/* Your hand-made Dec–Jul plan is ORIGINAL; an AI plan is built in      */
/* generated.ts.                                                        */

export type Program = {
  id: string;
  name: string;
  kicker: string;
  dates: string[];
  first: string;
  last: string;
  T: Record<string, { n: string; c: string }>;
  phases: PhaseInfo[];
  phase(k: string): PhaseInfo;
  plan(k: string, over: Record<string, DayType>): { t: DayType; moved?: boolean };
  exFor(k: string, t: DayType): Exercise[] | undefined;
  deload(k: string): boolean;
  finals(k: string): boolean;
  deloads: [string, string, string][];
  peak: [string, string];
  keyLifts: [string, string][];
  minutes(k: string, t: DayType): string;
};

export const ORIGINAL: Program = {
  id: "original",
  name: "Your Dec → July plan",
  kicker: "Upper/Lower · 4 days a week · Dec → July",
  dates: DATES,
  first: DATES[0],
  last: DATES[DATES.length - 1],
  T,
  phases: PH,
  phase,
  plan,
  exFor,
  deload,
  finals,
  deloads: DELOAD,
  peak: PEAK,
  keyLifts: [["bench", "Bench press"], ["squat", "Squat"], ["frontsquat", "Front squat"]],
  minutes: (k) => (finals(k) ? "45–60 min" : "60–75 min"),
};
