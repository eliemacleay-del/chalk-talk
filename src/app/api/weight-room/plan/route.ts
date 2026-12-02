// "Build my plan": the AI coach writes a lifting plan from the player's profile.
// It may only use exercises from the library; everything it sends back is checked here.
import { NextRequest, NextResponse } from "next/server";
import { arr, askJSON, fail, int, readBody, str, tooMany } from "@/lib/ai/groq";
import { LIB, LIB_BY_ID } from "@/lib/weight-room/library";
import type { Exercise, Group } from "@/lib/weight-room/program";
import type { GenPhase, GenPlan } from "@/lib/weight-room/generated";

export const maxDuration = 60;

const LETTERS = ["P", "A", "B", "C", "D", "E", "F", "N"];
const catLetter: Record<string, Group> = { power: "P", sprint: "P", main: "A", upper: "B", lower: "B", shoulder: "E", core: "F", neck: "N" };
const TYPES = ["cut", "build", "maintain", "peak"] as const;

const SYSTEM = `You are an experienced high school and college football strength & conditioning coach.
You write safe, realistic off-season lifting plans that make players bigger, stronger and more explosive.

RULES
- Use ONLY exercise ids from the LIBRARY. Never invent exercises.
- Every session: start with 1–2 explosive exercises (block "P": jumps, throws, cleans, sprints), then ONE main lift (block "A"),
  then 2–3 accessory supersets (blocks "B","C","D", two exercises per letter = superset), then shoulder health ("E") on upper days
  and core ("F") on lower days. 6–10 exercises per session.
- Fit the position: linemen more strength/mass and short power; skill players more speed, plyos and single-leg work;
  QBs and kickers protect the throwing shoulder / kicking hip; everyone gets neck and shoulder health.
- Respect injuries: avoid exercises that load the injured area and pick safer options.
- Phases go in order (e.g. build size → max strength → power → speed/peak). 2–5 phases, 3–8 weeks each, total about the requested weeks.
- Main barbell lifts may have pct = [low, high] percent of 1-rep max (60–90). Under age 16: no pct, focus on technique.
- rest is seconds: 0 means "go straight to the next exercise" (first exercise of a superset). 60–240 otherwise.
- reps is a short string like "5", "8–10", "3 each", "20 s each".
- Short tips (under 12 words), plain language.

Reply with JSON only:
{"name": "short plan name", "summary": "2 sentences", "days": <lift days per week>,
 "sessions": {"S1": "Upper strength", "S2": "Lower power", ...},
 "phases": [{"name": "Build size", "weeks": 6, "goal": "one line", "type": "build|cut|maintain|peak",
   "sessions": {"S1": [["exercise_id", sets, "reps", rest, "block letter", "tip", pctLow, pctHigh], ...], "S2": [...]}}],
 "notes": ["2–4 short coaching notes"]}
pctLow and pctHigh are optional (only for main lifts).`;

const libText = LIB.map((x) => `${x.id} | ${x.name} | ${x.cat}${x.main ? " | %ok" : ""}${x.stress.length ? " | loads: " + x.stress.join(",") : ""}`).join("\n");

function cleanExercise(row: unknown, age: number): Exercise | null {
  const r = arr(row);
  const id = str(r[0], 40);
  const lib = LIB_BY_ID[id];
  if (!lib) return null;
  const g = (LETTERS.includes(str(r[4], 1).toUpperCase()) ? str(r[4], 1).toUpperCase() : catLetter[lib.cat]) as Group;
  const e: Exercise = {
    id,
    name: lib.name,
    sets: int(r[1], 1, 10, 3),
    reps: str(r[2], 20) || "8",
    rest: int(r[3], 0, 300, 90),
    tip: str(r[5], 140),
    g,
  };
  const lo = Number(r[6]), hi = Number(r[7]);
  if (lib.main && age >= 16 && lo >= 40 && hi <= 95 && lo <= hi) e.pct = [id, Math.round(lo), Math.round(hi)];
  return e;
}

export async function POST(req: NextRequest) {
  if (tooMany(req, "plan", 10)) return fail("Too many plans built in a short time. Try again in a few minutes.", 429);
  const body = await readBody(req);
  if (!body) return fail("Bad request");
  const p = (body.profile || {}) as Record<string, unknown>;
  const age = int(p.age, 10, 40, 18);
  const days = int(p.days, 2, 6, 4);
  const weeks = int(p.weeks, 4, 40, 16);

  const profile = [
    `Position: ${str(p.position, 40) || "not given"}`,
    `Level: ${str(p.level, 40) || "not given"}`,
    `Age: ${age}`,
    `Height: ${str(p.height, 20) || "not given"}`,
    `Weight: ${int(p.weight, 80, 400, 0) || "not given"} lb`,
    `Training age: ${str(p.trainingAge, 40) || "not given"}`,
    `Goals: ${arr(p.goals).map((g) => str(g, 40)).filter(Boolean).join(", ") || "get bigger, stronger and faster"}`,
    `Lift days per week: ${days}`,
    `Equipment: ${str(p.equipment, 200) || "full gym"}`,
    `Injuries / limits: ${str(p.injuries, 300) || "none"}`,
    `Plan length: about ${weeks} weeks`,
  ].join("\n");

  let user = `LIBRARY (id | name | type | notes):\n${libText}\n\nPLAYER:\n${profile}`;
  const current = body.current as GenPlan | undefined;
  const request = str(body.request, 600);
  if (current && request) {
    const compact = {
      name: current.name, days: current.days, sessions: current.titles,
      phases: (current.phases || []).map((P) => ({
        name: P.name, weeks: P.weeks, goal: P.goal, type: P.type,
        sessions: Object.fromEntries(Object.entries(P.sessions || {}).map(([k, list]) => [k, list.map((e) => [e.id, e.sets, e.reps, e.rest, e.g, e.tip, ...(e.pct ? [e.pct[1], e.pct[2]] : [])])])),
      })),
    };
    user += `\n\nCURRENT PLAN:\n${JSON.stringify(compact).slice(0, 20000)}\n\nCHANGE REQUEST FROM THE PLAYER: ${request}\nReturn the whole updated plan in the same JSON format. Keep everything that wasn't asked to change.`;
  }

  let raw: Record<string, unknown>;
  try {
    raw = await askJSON(SYSTEM, user, 8000);
  } catch (e) {
    return fail(e instanceof Error && e.message.includes("GROQ_API_KEY") ? e.message : "The coach couldn't build a plan right now. Try again.", 502);
  }

  const titlesRaw = (raw.sessions || {}) as Record<string, unknown>;
  const titles: Record<string, string> = {};
  for (let i = 1; i <= days; i++) titles["S" + i] = str(titlesRaw["S" + i], 30) || `Session ${i}`;

  const phases: GenPhase[] = [];
  let total = 0;
  for (const [pi, ph] of arr(raw.phases).slice(0, 5).entries()) {
    const P = (ph || {}) as Record<string, unknown>;
    let w = int(P.weeks, 1, 16, 4);
    if (total + w > 40) w = 40 - total;
    if (w <= 0) break;
    total += w;
    const sRaw = (P.sessions || {}) as Record<string, unknown>;
    const sessions: Record<string, Exercise[]> = {};
    for (const k of Object.keys(titles)) {
      const seen = new Set<string>();
      const list = arr(sRaw[k]).map((r) => cleanExercise(r, age)).filter((e): e is Exercise => !!e && !seen.has(e.id) && !!seen.add(e.id)).slice(0, 12);
      sessions[k] = list.length >= 3 ? list : phases[phases.length - 1]?.sessions[k] || [];
    }
    if (Object.values(sessions).some((s) => s.length < 3)) continue;
    const type = (TYPES as readonly string[]).includes(str(P.type, 10)) ? (str(P.type, 10) as GenPhase["type"]) : "maintain";
    phases.push({ id: "g" + (pi + 1), name: str(P.name, 40) || `Phase ${pi + 1}`, weeks: w, goal: str(P.goal, 140), type, sessions });
  }
  if (!phases.length) return fail("The coach's plan didn't come out right. Try again.", 502);

  const plan: Omit<GenPlan, "start" | "created"> = {
    name: str(raw.name, 50) || "My AI plan",
    summary: str(raw.summary, 400),
    days,
    titles,
    phases,
    bw: int(p.weight, 80, 400, 0) || undefined,
    notes: arr(raw.notes).map((n) => str(n, 200)).filter(Boolean).slice(0, 5),
  };
  return NextResponse.json({ plan });
}
