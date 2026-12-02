// Library of real exercises and football field drills.
// The AI coach can ONLY pick exercises from this list (it can't invent new ones),
// so every exercise has a real name and a working "Watch how to do it" link.

export type Area = "shoulder" | "elbow" | "wrist" | "back" | "hip" | "knee" | "ankle" | "hamstring" | "groin" | "neck";
export type Cat = "power" | "main" | "upper" | "lower" | "shoulder" | "core" | "sprint" | "neck";

export type LibItem = {
  id: string;
  name: string;
  cat: Cat;
  /** body areas this exercise loads — used to find safer swaps when something hurts */
  stress: Area[];
  /** barbell lifts that can use % of max */
  main?: boolean;
  /** no weight to log (jumps, sprints, bodyweight) */
  bw?: boolean;
};

const L = (id: string, name: string, cat: Cat, stress: Area[], o: { main?: boolean; bw?: boolean } = {}): LibItem => ({ id, name, cat, stress, ...o });

export const LIB: LibItem[] = [
  // power / explosive
  L("mbpass", "Med ball chest pass", "power", ["shoulder", "elbow"], { bw: true }),
  L("rotthrow", "Rotational med ball throws (each side)", "power", ["back"], { bw: true }),
  L("mbslam", "Med ball slams", "power", ["shoulder", "back"], { bw: true }),
  L("mbscoop", "Med ball scoop toss", "power", ["back", "hip"], { bw: true }),
  L("boxjump", "Box jumps", "power", ["knee", "ankle"], { bw: true }),
  L("broadjump", "Broad jumps", "power", ["knee", "ankle", "hip"], { bw: true }),
  L("seatedboxjump", "Seated box jumps", "power", ["knee"], { bw: true }),
  L("lateralbound", "Lateral bounds (stick the landing)", "power", ["knee", "ankle", "groin"], { bw: true }),
  L("pogo", "Pogo hops", "power", ["ankle"], { bw: true }),
  L("depthjump", "Depth jumps", "power", ["knee", "ankle"], { bw: true }),
  L("hangclean", "Hang clean (or trap bar jump)", "power", ["wrist", "back", "knee"]),
  L("powerclean", "Power clean", "power", ["wrist", "back", "knee"]),
  L("trapjump", "Trap bar jumps (light)", "power", ["knee", "back"]),
  L("kbswing", "Kettlebell swings", "power", ["back", "hip"]),
  L("pushpress", "Push press", "power", ["shoulder", "back"]),
  L("plyopushup", "Plyo push-ups", "power", ["shoulder", "wrist"], { bw: true }),
  L("sledpush", "Sled push", "power", ["knee", "ankle"]),
  L("sprint20", "Sprints 10–20 m", "sprint", ["hamstring", "ankle"], { bw: true }),
  L("sprint40", "Sprints 30–40 m", "sprint", ["hamstring", "ankle"], { bw: true }),
  // main barbell lifts
  L("bench", "Bench press", "main", ["shoulder", "elbow", "wrist"], { main: true }),
  L("speedbench", "Speed bench press with bands", "main", ["shoulder", "elbow"]),
  L("squat", "Squat", "main", ["knee", "back", "hip"], { main: true }),
  L("frontsquat", "Front squat", "main", ["knee", "wrist", "back"], { main: true }),
  L("boxsquat", "Box squat", "main", ["back", "hip"], { main: true }),
  L("deadlift", "Deadlift", "main", ["back", "hamstring"], { main: true }),
  L("trapdl", "Trap bar deadlift", "main", ["back", "knee"], { main: true }),
  L("ohp", "Overhead press", "main", ["shoulder", "back"], { main: true }),
  L("inclinebench", "Incline bench press", "main", ["shoulder", "elbow"], { main: true }),
  L("floorpress", "Floor press", "main", ["elbow", "wrist"], { main: true }),
  // upper accessories
  L("incdb", "Incline DB press", "upper", ["shoulder"]),
  L("dbbench", "DB bench press (neutral grip)", "upper", ["elbow"]),
  L("landmine", "Landmine press", "upper", ["shoulder"]),
  L("dbshoulder", "Standing DB shoulder press", "upper", ["shoulder"]),
  L("bbrow", "Barbell row", "upper", ["back", "elbow"]),
  L("dbrow", "One-arm DB row", "upper", ["elbow"]),
  L("chestrow", "Chest-supported row", "upper", ["elbow"]),
  L("cablerow", "Seated cable row", "upper", ["elbow"]),
  L("pulldown", "Lat pulldown", "upper", ["shoulder", "elbow"]),
  L("pullup", "Pull-ups", "upper", ["shoulder", "elbow"], { bw: true }),
  L("chinup", "Chin-up, neutral grip", "upper", ["elbow"], { bw: true }),
  L("invrow", "Inverted row", "upper", ["elbow"], { bw: true }),
  L("pushup", "Push-ups", "upper", ["shoulder", "wrist"], { bw: true }),
  L("dips", "Dips", "upper", ["shoulder", "elbow"], { bw: true }),
  L("latraise", "Lateral raises", "upper", ["shoulder"]),
  L("curl", "Curls", "upper", ["elbow"]),
  L("incurl", "Incline DB curls", "upper", ["elbow"]),
  L("hammer", "Hammer curls", "upper", ["elbow", "wrist"]),
  L("pushdown", "Tricep pushdowns", "upper", ["elbow"]),
  L("ohext", "Overhead tricep ext.", "upper", ["elbow", "shoulder"]),
  L("farmer", "Farmer carry", "upper", ["wrist", "back"]),
  // lower accessories
  L("rdl", "Romanian deadlift", "lower", ["hamstring", "back"]),
  L("slrdl", "Single-leg RDL", "lower", ["hamstring", "ankle"]),
  L("hipthrust", "Hip thrust", "lower", ["hip"]),
  L("backext", "Weighted back extension", "lower", ["back", "hamstring"]),
  L("bss", "Bulgarian split squat (each leg)", "lower", ["knee", "hip"]),
  L("revlunge", "Reverse lunge", "lower", ["knee", "hip"]),
  L("stepup", "Step-ups (each leg)", "lower", ["knee"]),
  L("goblet", "Goblet squat", "lower", ["knee", "hip"]),
  L("legpress", "Leg press", "lower", ["knee", "hip"]),
  L("legcurl", "Leg curl", "lower", ["hamstring", "knee"]),
  L("seatcurl", "Seated leg curl", "lower", ["hamstring", "knee"]),
  L("nordic", "Nordic hamstring curl", "lower", ["hamstring", "knee"], { bw: true }),
  L("ghr", "Glute-ham raise", "lower", ["hamstring", "knee"], { bw: true }),
  L("legext", "Leg extension", "lower", ["knee"]),
  L("calf", "Calf raises", "lower", ["ankle"]),
  L("tibraise", "Tibialis raises", "lower", ["ankle"], { bw: true }),
  L("copenhagen", "Copenhagen plank", "lower", ["groin"], { bw: true }),
  L("adductor", "Adductor machine / side-lying adduction", "lower", ["groin"]),
  L("sledpull", "Backward sled drag", "lower", ["knee"]),
  // shoulder health
  L("shrug", "DB shrugs", "shoulder", ["neck"]),
  L("yraise", "Chest-supported 'Y' raise", "shoulder", ["shoulder"]),
  L("facepull", "Face pulls", "shoulder", ["shoulder"]),
  L("bandpullapart", "Banded pull-apart", "shoulder", [], { bw: true }),
  L("bandir", "Banded internal rotation at 90°", "shoulder", ["shoulder"], { bw: true }),
  L("bander", "Banded external rotation at 90°", "shoulder", ["shoulder"], { bw: true }),
  L("sidelyer", "Side-lying external rotation", "shoulder", [], {}),
  L("scappushup", "Scap push-ups", "shoulder", ["wrist"], { bw: true }),
  L("wallslide", "Wall slides", "shoulder", [], { bw: true }),
  // core
  L("platehold", "Plate hold", "core", ["shoulder"]),
  L("abwheel", "Ab wheel rollout", "core", ["back", "shoulder"], { bw: true }),
  L("legraise", "Lying leg raises", "core", ["back"], { bw: true }),
  L("crunch", "Weighted crunch with plate", "core", [], {}),
  L("deadbug", "Dead bug", "core", [], { bw: true }),
  L("pallof", "Pallof press", "core", [], {}),
  L("sideplank", "Side plank", "core", ["shoulder"], { bw: true }),
  L("plank", "Plank", "core", ["shoulder"], { bw: true }),
  L("birddog", "Bird dog", "core", [], { bw: true }),
  L("suitcase", "Suitcase carry", "core", ["wrist"]),
  // neck
  L("neckiso", "Neck isometrics (4 ways)", "neck", ["neck"], { bw: true }),
  L("neckharness", "Neck harness extensions", "neck", ["neck"]),
];

export const LIB_BY_ID: Record<string, LibItem> = Object.fromEntries(LIB.map((x) => [x.id, x]));

