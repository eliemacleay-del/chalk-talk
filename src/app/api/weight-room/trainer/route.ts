// "Ask the trainer": general injury-aware advice and exercise swaps. Not medical advice.
// Warning signs never go to the AI: they get a fixed "stop and see someone" answer.
import { NextRequest, NextResponse } from "next/server";
import { arr, askJSON, fail, int, readBody, str, tooMany } from "@/lib/ai/groq";
import { LIB, LIB_BY_ID } from "@/lib/weight-room/library";
import { RED_FLAGS, STOP } from "@/lib/ai/safety";

export const maxDuration = 30;



const SYSTEM = `You are a careful sports-medicine-aware strength coach helping a football player with aches, tightness and soreness from training.
You are NOT a doctor or physio and never diagnose. You give general, conservative advice for TODAY's session.

- If anything sounds serious (sharp pain, swelling, numbness, a pop, head knocks, pain that lasts more than a few days or gets worse), set red_flag true and tell them to see an athletic trainer, physio or doctor.
- Never tell them to push through pain. Pain-free movement only.
- Suggest swaps ONLY for exercises in TODAY'S SESSION, replacing them with ids from the LIBRARY that load the sore area less.
- Optional extra: up to 3 gentle prehab/mobility exercises from the LIBRARY with a dose like "2 × 12".
- Keep the reply short (under 120 words), friendly and plain.
Reply with JSON only: {"reply": "...", "red_flag": false, "swaps": [{"from": "id", "to": "id", "why": "short"}], "extra": [{"id": "id", "dose": "2 × 12"}]}`;

const libText = LIB.map((x) => `${x.id} | ${x.name} | loads: ${x.stress.join(",") || "little"}`).join("\n");

export async function POST(req: NextRequest) {
  if (tooMany(req, "trainer", 30)) return fail("Too many questions in a short time. Try again in a few minutes.", 429);
  const body = await readBody(req);
  if (!body) return fail("Bad request");
  const message = str(body.message, 800);
  const notes = str(body.notes, 800);
  if (!message) return fail("Type what's bothering you.");

  if (RED_FLAGS.some((r) => r.test(message) || r.test(notes))) {
    return NextResponse.json({ reply: STOP, red_flag: true, swaps: [], extra: [] });
  }

  const session = arr(body.session)
    .map((x) => (x && typeof x === "object" ? (x as Record<string, unknown>) : {}))
    .map((x) => ({ id: str(x.id, 40), name: str(x.name, 80) }))
    .filter((x) => x.id)
    .slice(0, 20);
  const ids = new Set(session.map((x) => x.id));
  const p = (body.profile || {}) as Record<string, unknown>;
  const age = int(p.age, 10, 40, 0);
  const history = arr(body.history)
    .slice(-6)
    .map((m) => (m && typeof m === "object" ? (m as Record<string, unknown>) : {}))
    .map((m) => `${m.role === "user" ? "Player" : "Coach"}: ${str(m.text, 400)}`)
    .join("\n");

  const user = `LIBRARY:\n${libText}\n\nPLAYER: position ${str(p.position, 30) || "?"}, age ${age || "?"}, injuries noted: ${str(p.injuries, 200) || "none"}
TODAY'S SESSION: ${session.map((x) => `${x.id} (${x.name})`).join(", ") || "rest day"}
SESSION NOTES: ${notes || "none"}
${history ? "EARLIER IN THIS CHAT:\n" + history + "\n" : ""}QUESTION: ${message}`;

  let raw: Record<string, unknown>;
  try {
    raw = await askJSON(SYSTEM, user, 900);
  } catch (e) {
    return fail(e instanceof Error && e.message.includes("GROQ_API_KEY") ? e.message : "The trainer couldn't answer right now. Try again.", 502);
  }

  const swaps = arr(raw.swaps)
    .map((s) => (s && typeof s === "object" ? (s as Record<string, unknown>) : {}))
    .map((s) => ({ from: str(s.from, 40), to: str(s.to, 40), why: str(s.why, 160) }))
    .filter((s) => ids.has(s.from) && LIB_BY_ID[s.to] && !ids.has(s.to))
    .slice(0, 4);
  const extra = arr(raw.extra)
    .map((s) => (s && typeof s === "object" ? (s as Record<string, unknown>) : {}))
    .map((s) => ({ id: str(s.id, 40), dose: str(s.dose, 40) }))
    .filter((s) => LIB_BY_ID[s.id])
    .slice(0, 3);
  const flag = raw.red_flag === true;
  let reply = str(raw.reply, 1200) || "Take it easy today and keep everything pain-free.";
  if (flag) reply += "\n\n" + STOP;
  if (age && age < 18) reply += "\n\nYou're under 18: check anything that hurts with your school's athletic trainer.";

  return NextResponse.json({ reply, red_flag: flag, swaps, extra });
}
