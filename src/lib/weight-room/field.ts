// Field day drills and example workouts.
// Every drill has a description (what it is / how to do it) and an example (what a rep looks like).
// To add or change drills, edit DRILLS below.

import type { Exercise, Group } from "./program";

export type FieldCat = "warmup" | "speed" | "agility" | "plyo" | "position" | "conditioning" | "cooldown";

export const FIELD_CATS: { id: FieldCat; name: string; g: Group }[] = [
  { id: "warmup", name: "Warm-up", g: "W" },
  { id: "speed", name: "Speed", g: "S" },
  { id: "agility", name: "Agility", g: "Q" },
  { id: "plyo", name: "Plyos", g: "P" },
  { id: "position", name: "Position drills", g: "X" },
  { id: "conditioning", name: "Conditioning", g: "K" },
  { id: "cooldown", name: "Cool-down", g: "Z" },
];
export const CAT_BY_ID = Object.fromEntries(FIELD_CATS.map((c) => [c.id, c])) as Record<FieldCat, (typeof FIELD_CATS)[number]>;

export const POSITIONS: [id: string, name: string][] = [
  ["QB", "Quarterback"], ["RB", "Running back"], ["WR", "Wide receiver"], ["TE", "Tight end"],
  ["OL", "Offensive line"], ["DL", "Defensive line"], ["LB", "Linebacker"], ["DB", "Defensive back"], ["KP", "Kicker / punter"],
];

export type Drill = {
  id: string;
  name: string;
  cat: FieldCat;
  pos?: string[]; // position drills: which positions it's for
  desc: string; // what it is and how to do it
  example: string; // what a set looks like
  sets: number;
  reps: string;
  rest: number; // seconds
};

const D = (id: string, name: string, cat: FieldCat, sets: number, reps: string, rest: number, desc: string, example: string, pos?: string[]): Drill =>
  ({ id, name, cat, sets, reps, rest, desc, example, pos });

export const DRILLS: Drill[] = [
  // ---- warm-up ----
  D("fw_jog", "Easy jog + backpedal", "warmup", 1, "2 laps", 0, "Raise your body temperature before anything fast. Jog forward, then backpedal and shuffle on the way back.", "Jog the width of the field, backpedal back, shuffle across and back."),
  D("fw_askip", "A-skips", "warmup", 2, "20 yd", 0, "Skip with a high knee and a quick, flat foot strike under your hips. Teaches the sprint position.", "Skip 20 yd, walk back, repeat. Tall posture, opposite arm and knee up together."),
  D("fw_highknee", "High knees", "warmup", 2, "15 yd", 0, "Fast knees up to hip height with short ground contacts. Wakes up the hip flexors and feet.", "15 yd of quick high knees, walk back. Stay on the balls of your feet."),
  D("fw_butt", "Butt kicks", "warmup", 2, "15 yd", 0, "Heels pull up toward your glutes while you move forward. Loosens the quads and teaches heel recovery.", "15 yd, walk back. Quick, light steps."),
  D("fw_carioca", "Carioca", "warmup", 2, "20 yd each way", 0, "Side-step while crossing the trail leg in front, then behind. Opens up the hips for lateral movement.", "20 yd facing one way, come back facing the other way."),
  D("fw_legswing", "Leg swings", "warmup", 1, "10 each way", 0, "Hold a fence or partner and swing each leg front-to-back, then side-to-side. Loosens hamstrings and groin.", "10 front-back + 10 side-side on each leg, controlled."),
  D("fw_lunge", "Walking lunge with reach", "warmup", 1, "10 each leg", 0, "Lunge forward and reach both arms overhead and toward the front leg's side. Opens hips and upper back.", "10 lunges each leg across 20 yd."),
  D("fw_buildup", "Build-up runs", "warmup", 3, "40 yd", 30, "Run 40 yd starting easy and finishing near full speed. The last step of the warm-up before sprints.", "Rep 1 at 70%, rep 2 at 80%, rep 3 at 90%. Walk back between."),
  // ---- speed ----
  D("fs_walldrive", "Wall drives", "speed", 3, "5 each leg", 30, "Lean into a wall at about 45° and drive one knee up fast, like the first step of a sprint. Teaches acceleration posture.", "Hands on the wall, body straight; 5 fast knee drives each leg."),
  D("fs_falling", "Falling starts", "speed", 4, "10 yd", 60, "Stand tall, fall forward until you have to step, then sprint. Teaches the lean of a fast start.", "Fall, catch yourself with a fast first step, sprint 10 yd. Walk back."),
  D("fs_stance", "Starts from your stance", "speed", 6, "10 yd", 60, "Sprint 10 yd from the stance you play in (2-point, 3-point or receiver stance). Your first 3 steps decide the play.", "Get in stance, go on your own count, sprint 10 yd, walk back."),
  D("fs_sled", "Resisted sled sprints", "speed", 4, "15 yd", 90, "Sprint pulling a light sled (about 10–20% of body weight). Builds acceleration power. Too heavy slows you down.", "Light sled, 15 yd at full effort, full rest."),
  D("fs_flying", "Flying 10s", "speed", 4, "20 yd build + 10 yd fly", 120, "Build up for 20 yd, then run the next 10 yd at absolute top speed. Trains max velocity.", "Cones at 0, 20 and 30 yd. Gradual build to the 20 cone, full speed 20→30."),
  D("fs_40", "40-yard sprints", "speed", 3, "40 yd", 150, "Full-speed 40s with full rest. The classic test and a great speed builder.", "Start from a 3-point or 2-point stance, sprint 40 yd, rest 2–3 min."),
  // ---- agility ----
  D("fa_proshuttle", "Pro shuttle (5-10-5)", "agility", 4, "1 each way", 60, "Sprint 5 yd, touch the line, sprint 10 yd the other way, touch, sprint 5 yd through the start. Tests change of direction.", "Start straddling the middle line. 2 reps starting left, 2 starting right."),
  D("fa_3cone", "3-cone drill (L-drill)", "agility", 4, "1", 60, "Three cones in an L, 5 yd apart. Sprint, touch, come back, then weave around the cones. Trains tight turns.", "Cone 1 → 2 and back, → 2 around → 3 around → 2 → back to 1."),
  D("fa_shuffle", "Lateral shuffle to sprint", "agility", 4, "5 yd + 10 yd", 45, "Shuffle sideways 5 yd, then open your hips and sprint 10 yd forward. The way most football plays start.", "Shuffle left 5 yd, sprint 10 yd. Next rep shuffle right."),
  D("fa_ladder", "Agility ladder (2-in, lateral, icky shuffle)", "agility", 3, "1 of each pattern", 30, "Quick-feet patterns through a speed ladder. Light and fast, eyes up.", "Two feet in each box; lateral in-in-out-out; icky shuffle. Walk back between."),
  D("fa_mirror", "Mirror drill", "agility", 4, "6 s", 45, "Face a partner. They move side to side and forward-back; you copy them as fast as you can. Reactive agility.", "6 seconds of reacting, then switch who leads."),
  D("fa_wave", "Wave drill", "agility", 3, "10 s", 45, "React to a coach's or partner's hand: shuffle, backpedal, sprint or drop on command.", "10 seconds of quick reactions, rest, repeat."),
  // ---- plyos ----
  D("fp_broad", "Broad jumps", "plyo", 3, "3", 60, "Jump forward as far as you can with both feet and stick the landing. Builds horizontal power.", "3 jumps, reset between each, stick every landing."),
  D("fp_bound", "Bounds", "plyo", 3, "20 yd", 60, "Exaggerated running strides, pushing hard off each leg to go long and high.", "Bound 20 yd, walk back."),
  D("fp_lateral", "Lateral bounds", "plyo", 3, "4 each side", 45, "Jump sideways off one leg and land on the other, stick it for a second. Power for cutting.", "Bound left-to-right 4 times each side, stick each landing."),
  D("fp_pogo", "Pogo hops", "plyo", 3, "10", 45, "Small, fast bounces off the balls of your feet with stiff ankles. Ankle stiffness for speed.", "10 quick hops in place, as little ground time as possible."),
  // ---- conditioning ----
  D("fc_tempo", "Tempo runs", "conditioning", 8, "100 yd", 45, "Run 100 yd at about 70% speed, walk the rest period. Builds conditioning without beating up your legs.", "8 × 100 yd at 70%, walk 45 s between."),
  D("fc_gassers", "Gassers", "conditioning", 4, "1", 90, "Sideline to sideline and back twice (about 210 yd). The classic football conditioner.", "Aim to finish each gasser in under 40 s, rest 90 s."),
  D("fc_300", "300-yard shuttle", "conditioning", 2, "1", 240, "Six times 50 yd there and back (25 yd each way), as fast as you can.", "Two shuttles, 4 minutes rest between."),
  D("fc_110s", "110s", "conditioning", 6, "110 yd", 60, "Sprint 110 yd at 80–85%, rest a minute. Common summer test.", "6 × 110 yd, under 15–17 s each (lineman a bit more)."),
  D("fc_short", "Lineman shuttles (10-10-10)", "conditioning", 6, "1", 45, "Short, hard shuttles: 10 yd there, 10 back, 10 there. Matches the work of a lineman on a drive.", "6 reps, 45 s rest. Get back in stance before each one."),
  // ---- cool-down ----
  D("fz_walk", "Easy walk + breathing", "cooldown", 1, "3–5 min", 0, "Walk easy and breathe slowly through your nose to bring your heart rate down.", "Walk a lap, 4-second inhale, 6-second exhale."),
  D("fz_couch", "Couch stretch", "cooldown", 1, "30 s each", 0, "Back knee against a wall or bench, front foot forward, squeeze the glute. Stretches the hip flexors and quads after sprinting.", "30 s each side, stay tall."),
  D("fz_hamstring", "Hamstring floss", "cooldown", 1, "10 each", 0, "Lie on your back, hold behind one knee, straighten and bend it slowly. Gentle on hamstrings after sprints.", "10 slow straighten-and-bends each leg."),
  D("fz_9090", "90/90 hip stretch", "cooldown", 1, "30 s each", 0, "Sit with both knees bent at 90°, one in front, one to the side. Lean over the front leg.", "30 s each side, slow breathing."),

  // ---- position drills ----
  D("qbdrops", "5- and 7-step drops", "position", 3, "6", 45, "Practice your drops from under center or shotgun and finish with a hitch and set to throw.", "6 drops: 3 five-step, 3 seven-step. Ball high, eyes downfield.", ["QB"]),
  D("qbrollout", "Throws on the run (rollout)", "position", 3, "6 each side", 45, "Roll out to each side and throw to a target on the move, squaring your shoulders to it.", "Roll right, 6 throws; roll left, 6 throws.", ["QB"]),
  D("qbpocket", "Pocket movement: climb and slide", "position", 3, "6", 45, "React to pressure by stepping up or sliding while staying ready to throw.", "Partner points a direction; climb or slide 2–3 steps and reset to throw.", ["QB"]),
  D("qbquick", "Quick-game footwork + throws", "position", 3, "8", 45, "3-step drops with the ball out on the last step. Rhythm and timing throws.", "8 throws to a receiver on slants, hitches and outs.", ["QB"]),
  D("qbplatform", "Off-platform throws", "position", 3, "5", 45, "Throws when your feet aren't set: falling away, off one foot, sidearm. Start light.", "5 throws from awkward positions at a short target.", ["QB"]),
  D("qbladder", "Ladder footwork into throw", "position", 3, "4", 45, "Quick feet through a ladder, then set your feet and throw.", "1 ladder pattern → set → throw. 4 reps.", ["QB"]),
  D("rbstart", "Stance and start: first 3 steps", "position", 6, "10 yd", 45, "Explode out of your stance on the first step with low pad level.", "Start from stance, 3 hard steps, run through 10 yd.", ["RB"]),
  D("rbgauntlet", "Ball-security gauntlet", "position", 3, "4", 45, "Run between partners who try to knock the ball out. Keep it high and tight.", "4 runs through the gauntlet, switch arms each time.", ["RB"]),
  D("rbjumpcut", "Jump cut / one-cut drill", "position", 4, "each way", 45, "Press a cone, plant and cut hard in one move. No extra steps.", "Run at a cone, cut left; next rep cut right.", ["RB"]),
  D("rbweave", "Cone weave with the ball", "position", 4, "1", 45, "Weave through cones, switching the ball to the outside arm each time.", "6 cones, 3 yd apart. One run per set.", ["RB"]),
  D("rbpasspro", "Pass pro: set and punch", "position", 3, "5", 45, "Step up to a blitzer, wide base, strike with both hands.", "Partner or bag; 5 reps.", ["RB"]),
  D("rbroutes", "Routes out of the backfield", "position", 3, "4", 45, "Angle, swing and wheel routes with a catch.", "4 routes per set, catch every ball.", ["RB"]),
  D("wrrelease", "Release vs press", "position", 3, "5 each side", 45, "Beat a jam at the line using your hands and hips together.", "Partner or bag in press; 5 releases each side.", ["WR"]),
  D("wrstems", "Route stems: speed cut and hard cut", "position", 3, "4 each", 45, "Sell vertical, then break. Speed cuts round off; hard cuts sink the hips.", "4 speed-cut routes, 4 hard-cut routes.", ["WR"]),
  D("wrcatch", "Catching: high, low, outside", "position", 3, "10", 30, "Thumbs together on high balls, pinkies together on low balls, catch with your hands.", "Partner throws 10 balls in different spots.", ["WR"]),
  D("wrtree", "Full route tree at game speed", "position", 1, "9 routes", 60, "Run every route in the tree at full speed.", "1 rep of each route 1–9, walk back.", ["WR"]),
  D("wrtrack", "Ball tracking over the shoulder", "position", 3, "5", 45, "Run a go route and track a deep ball by turning your head, not your shoulders.", "5 deep balls, alternate shoulders.", ["WR"]),
  D("wrstalk", "Stalk block footwork", "position", 3, "5", 30, "Break down in front of a defender, stay square, hands inside.", "Partner moves side to side; mirror and punch.", ["WR"]),
  D("teblock", "Inline stance and drive block", "position", 4, "5", 45, "From a 3-point stance, fire out low and drive a bag or sled.", "5 drives on the bag/sled per set.", ["TE"]),
  D("teseam", "Release + seam route", "position", 3, "4", 45, "Win the release off the line and attack the seam.", "4 releases into seam routes with a catch.", ["TE"]),
  D("tecatch", "Catching through contact", "position", 3, "8", 30, "Partner taps your arms as the ball arrives. Finish the catch anyway.", "8 balls per set.", ["TE"]),
  D("tereach", "Reach and down block footwork", "position", 3, "5 each", 30, "First step gains ground to cut off the defender.", "5 reach steps, 5 down-block steps.", ["TE", "OL"]),
  D("teoption", "Option route: sit vs zone, break vs man", "position", 3, "4", 45, "Read the coverage: sit in the window vs zone, break away vs man.", "Partner shows zone or man; 4 reps.", ["TE"]),
  D("techip", "Chip and release", "position", 3, "4", 45, "Hit a pass rusher, then release into your route.", "4 chips on a bag, then a short route.", ["TE", "RB"]),
  D("olstance", "Stance and first step", "position", 4, "6", 30, "Short first step (about 6 inches), flat back, hands ready.", "6 first steps per set: run, pass and pull.", ["OL"]),
  D("olkick", "Pass set kick-slide", "position", 4, "5 each side", 45, "Kick-slide back without crossing your feet, staying balanced.", "5 sets to each side.", ["OL"]),
  D("olpunch", "Hand punch on the bag", "position", 3, "8", 30, "Thumbs up, strike inside on the chest plate, reset.", "8 punches per set.", ["OL", "DL"]),
  D("olmirror", "Mirror pass pro", "position", 4, "10 s", 45, "A partner moves like a rusher; you mirror with your feet first, hands second.", "10 s per rep.", ["OL"]),
  D("olcombo", "Combo block footwork", "position", 3, "5 each", 30, "Hip to hip with a teammate, eyes on the linebacker, climb to the second level.", "5 combos each side.", ["OL"]),
  D("olpull", "Pull and lead footwork", "position", 3, "4 each way", 45, "Open, gain depth, turn up the hole.", "4 pulls each direction.", ["OL"]),
  D("dlgetoff", "Get-off: stance to first two steps", "position", 6, "5 yd", 45, "React to the ball moving and explode out for two fast steps.", "Partner moves a ball; go on movement, 5 yd.", ["DL"]),
  D("dlhands", "Hand fighting: club, rip, swim", "position", 3, "5 each", 45, "Work each pass-rush hand move on a bag. Violent hands, feet keep moving.", "5 clubs, 5 rips, 5 swims.", ["DL"]),
  D("dlsled", "Sled drive", "position", 4, "10 yd", 60, "Low, powerful steps driving a sled.", "10 yd per rep, full reset.", ["DL", "OL"]),
  D("dlbend", "Hoop or bag bend run", "position", 4, "each way", 45, "Run a tight circle around a hoop or bag, leaning in. Teaches bending the edge.", "2 laps each direction per set.", ["DL", "LB"]),
  D("dlmoves", "Pass rush moves vs bag", "position", 3, "4 each", 45, "Set up the move and finish toward the QB spot.", "4 reps of 2 moves.", ["DL"]),
  D("dlshed", "Shed and pursue", "position", 3, "4", 45, "Separate from a blocker, find the ball, run to it.", "Bag/partner, 4 reps.", ["DL", "LB"]),
  D("lbfill", "Shuffle, shuffle, sprint (fill)", "position", 4, "each side", 45, "Shuffle with your shoulders square, then sprint downhill into the gap.", "2 shuffles + sprint 5 yd. Both sides.", ["LB"]),
  D("lbdrop", "Zone drop + break on the ball", "position", 3, "4", 45, "Drop to your zone with eyes on the QB, then plant and drive on the throw.", "4 drops, partner points where to break.", ["LB"]),
  D("lbshed", "Stack and shed on the bag", "position", 3, "5", 45, "Strike, lock out your arms, get off the block.", "5 reps.", ["LB"]),
  D("lbread", "Read steps + downhill fill", "position", 4, "4", 45, "Read your key, take your first step, attack the gap.", "Partner shows run left or right; react.", ["LB"]),
  D("lbtackle", "Tackling form: fit and drive", "position", 3, "4", 45, "Head across, wrap up, run your feet through. Use a bag or tackle wheel.", "4 form tackles, walk-through speed first.", ["LB", "DB"]),
  D("lbhip", "Cover drop + hip turn", "position", 3, "4 each", 45, "Open your hips and run with a receiver.", "4 turns each way.", ["LB"]),
  D("dbpedal", "Backpedal + break (45° and 90°)", "position", 4, "each way", 45, "Stay low in your backpedal, then plant and break on the ball.", "5 yd pedal, break at 45° or 90° on a point.", ["DB"]),
  D("dbpress", "Press footwork / kick step", "position", 3, "5", 30, "Patient feet at the line, inside hand ready.", "5 reps vs a partner.", ["DB"]),
  D("dbhighpoint", "High-point the ball", "position", 3, "5", 45, "Jump and catch the ball at its highest point.", "Partner throws high; 5 catches.", ["DB", "WR"]),
  D("dbwdrill", "W-drill: hip turns", "position", 4, "1", 45, "Backpedal and break in a W pattern, snapping the hips at each turn.", "Through 5 cones in a W.", ["DB"]),
  D("dbmirror", "Mirror man coverage", "position", 4, "6 s", 45, "Stay in phase with a receiver's movements.", "6 s per rep, switch.", ["DB"]),
  D("dbtackle", "Tackling angles", "position", 3, "4", 45, "Take away the cutback, leverage the ball carrier to the sideline.", "4 reps at walk-through speed, then half speed.", ["DB"]),
  D("kpapproach", "Approach and plant footwork", "position", 3, "8", 30, "Your approach steps with no ball, the same every time.", "8 approaches.", ["KP"]),
  D("kphip", "Leg swings + hip flexor activation", "position", 2, "10 each", 30, "Smooth, full-range swings to prepare the kicking leg.", "10 swings each direction.", ["KP"]),
  D("kpreps", "Kicks / punts: technique reps", "position", 3, "5", 60, "Quality reps, focus on contact and follow-through.", "5 reps per set.", ["KP"]),
  D("kpbalance", "Single-leg balance + hop and stick", "position", 3, "5 each", 30, "Hop and stick on your plant leg. Builds stability.", "5 hops each leg.", ["KP"]),
  D("kpdirection", "Directional kicks / punts", "position", 3, "5", 60, "Pick a target each rep and aim for it.", "5 reps, different targets.", ["KP"]),
  D("kpcoverage", "Coverage sprint 40 yd", "position", 4, "1", 60, "Sprint down like on kick coverage, then break down.", "40 yd sprint, break down at the end.", ["KP"]),
];

export const DRILL_BY_ID: Record<string, Drill> = Object.fromEntries(DRILLS.map((d) => [d.id, d]));

/* ------------------------------------------------------------------ */
/* Saved field workouts                                                 */

export type FieldItem = {
  id: string; // drill id, or "c_…" for a custom drill
  name: string;
  cat: FieldCat;
  sets: number;
  reps: string;
  rest: number;
  note?: string;
  desc?: string; // custom drills keep their own description
  example?: string;
};

export type FieldWorkout = {
  id: string;
  name: string;
  pos?: string;
  note?: string;
  items: FieldItem[];
};

export const itemFrom = (d: Drill): FieldItem => ({ id: d.id, name: d.name, cat: d.cat, sets: d.sets, reps: d.reps, rest: d.rest });

/** Turn a field workout into session exercises (same shape as lifts, so the Train screen can run it). */
export function toExercises(w: FieldWorkout): Exercise[] {
  const order = FIELD_CATS.map((c) => c.id);
  return w.items
    .map((it, i) => ({ it, i }))
    .sort((a, b) => order.indexOf(a.it.cat) - order.indexOf(b.it.cat) || a.i - b.i)
    .map(({ it, i }) => ({
      id: it.id.startsWith("c_") ? it.id : it.id + (w.items.findIndex((x) => x.id === it.id) === i ? "" : "_" + i),
      name: it.name,
      sets: it.sets,
      reps: it.reps,
      rest: it.rest,
      tip: it.note || "",
      g: CAT_BY_ID[it.cat].g,
      field: true,
    }));
}

/* Example workouts: one A (acceleration) and one B (agility + conditioning) day per position. */
const WARM = ["fw_jog", "fw_askip", "fw_highknee", "fw_carioca", "fw_legswing", "fw_buildup"];
const COOL = ["fz_walk", "fz_couch", "fz_hamstring"];
const isLine = (p: string) => p === "OL" || p === "DL";

export function exampleWorkouts(): FieldWorkout[] {
  const out: FieldWorkout[] = [];
  for (const [p, pn] of POSITIONS) {
    const mine = DRILLS.filter((d) => d.cat === "position" && d.pos?.[0] === p);
    const half = Math.ceil(mine.length / 2);
    const mk = (suffix: string, title: string, ids: string[], note: string): FieldWorkout => ({
      id: `ex_${p}_${suffix}`,
      name: `${pn}: ${title}`,
      pos: p,
      note,
      items: ids.map((id) => itemFrom(DRILL_BY_ID[id])),
    });
    out.push(
      mk("A", "Acceleration day", [...WARM, "fs_walldrive", "fs_stance", ...mine.slice(0, half).map((d) => d.id), isLine(p) ? "fc_short" : "fc_tempo", ...COOL],
        "Short sprints and starts, then position work while you're fresh. 60–75 min."),
      mk("B", "Agility + conditioning day", [...WARM, p === "KP" ? "fp_lateral" : "fa_proshuttle", isLine(p) ? "fa_mirror" : "fa_3cone", ...mine.slice(half).map((d) => d.id), isLine(p) ? "fc_short" : "fc_gassers", ...COOL],
        "Change of direction, position drills, then conditioning to finish. 60–75 min."),
    );
  }
  return out;
}
