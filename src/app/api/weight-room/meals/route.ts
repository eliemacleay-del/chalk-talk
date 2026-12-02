// Meal plan + grocery list from the player's phase targets (calories and protein from the Fuel tab).
import { NextRequest, NextResponse } from "next/server";
import { arr, askJSON, fail, int, readBody, str, tooMany } from "@/lib/ai/groq";

export const maxDuration = 60;

const SYSTEM = `You are a sports dietitian-minded coach writing simple, affordable meal plans for a football player.
- Hit the daily calorie and protein targets closely (within ~150 kcal and ~15 g). Real foods, common grocery-store items.
- Never suggest crash diets, skipping meals, fasting, diet pills, or extreme cuts. Performance first.
- Respect allergies and foods to avoid completely. Match the budget and kitchen.
- Carbs around training; a protein source at every meal.
- Meals: short name, when to eat it, 2–6 items with amounts (e.g. "6 oz chicken breast"), kcal and protein (g), prep under 12 words.
- Grocery list: everything needed for all days, merged, grouped by store section (Produce, Meat & fish, Dairy & eggs, Grains & bread, Pantry, Frozen, Snacks & drinks), with total quantities.
Reply with JSON only:
{"days": [{"label": "Day 1", "meals": [{"name": "...", "when": "Breakfast", "items": ["..."], "kcal": 700, "protein": 45, "prep": "..."}]}],
 "groceries": [{"section": "Produce", "items": [{"name": "Bananas", "qty": "7"}]}],
 "tips": ["2–3 short tips"]}`;

export async function POST(req: NextRequest) {
  if (tooMany(req, "meals", 10)) return fail("Too many meal plans in a short time. Try again in a few minutes.", 429);
  const body = await readBody(req);
  if (!body) return fail("Bad request");
  const kcal = int(body.kcal, 1800, 5000, 2800);
  const protein = int(body.protein, 80, 300, 180);
  const pr = (body.prefs || {}) as Record<string, unknown>;
  const days = int(pr.days, 1, 7, 3);
  const meals = int(pr.meals, 3, 6, 4);
  const age = int(body.age, 10, 40, 0);

  const user = `TARGETS PER DAY: ${kcal} kcal, ${protein} g protein. Training phase: ${str(body.phase, 40) || "off-season"}.
DAYS: ${days}. MEALS + SNACKS PER DAY: ${meals}.
LIKES: ${str(pr.likes, 300) || "anything"}
AVOID / ALLERGIES (never include): ${str(pr.avoid, 300) || "none"}
BUDGET: ${str(pr.budget, 30) || "medium"}. KITCHEN: ${str(pr.kitchen, 60) || "full kitchen"}.`;

  let raw: Record<string, unknown>;
  try {
    raw = await askJSON(SYSTEM, user, days > 4 ? 8000 : 5000);
  } catch (e) {
    return fail(e instanceof Error && e.message.includes("GROQ_API_KEY") ? e.message : "Couldn't make a meal plan right now. Try again.", 502);
  }

  const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
  const outDays = arr(raw.days).slice(0, days).map((d, i) => ({
    label: str(obj(d).label, 30) || `Day ${i + 1}`,
    meals: arr(obj(d).meals).slice(0, 7).map((m) => ({
      name: str(obj(m).name, 80) || "Meal",
      when: str(obj(m).when, 30),
      items: arr(obj(m).items).map((x) => str(x, 80)).filter(Boolean).slice(0, 8),
      kcal: int(obj(m).kcal, 0, 2500, 0) || undefined,
      protein: int(obj(m).protein, 0, 200, 0) || undefined,
      prep: str(obj(m).prep, 120),
    })),
  })).filter((d) => d.meals.length);
  if (!outDays.length) return fail("The meal plan didn't come out right. Try again.", 502);

  const groceries = arr(raw.groceries).slice(0, 10).map((g) => ({
    section: str(obj(g).section, 30) || "Other",
    items: arr(obj(g).items).slice(0, 40).map((x) => ({ name: str(obj(x).name, 60), qty: str(obj(x).qty, 30) })).filter((x) => x.name),
  })).filter((g) => g.items.length);

  const tips = arr(raw.tips).map((t) => str(t, 200)).filter(Boolean).slice(0, 4);
  if (age && age < 18) tips.push("You're still growing: never cut hard. If you want to lose weight, talk to a coach, parent or dietitian first.");

  return NextResponse.json({ days: outDays, groceries, tips, kcal, protein });
}
