// Stadium clips that play behind the home page headline.
// To add one: put a short muted clip in public/video/ (MP4, ~6–10 s, 1280×720, under ~3 MB)
// and set `src` below, e.g. src: "/video/molson.mp4". Optional `poster`: a still image (JPG).
// Only stadiums with a `src` play. Only use clips you filmed yourself or have permission to use.

export type Stadium = { name: string; home: string; level: "University" | "CEGEP" | "High school"; src?: string; poster?: string };

export const STADIUMS: Stadium[] = [
  { name: "Percival Molson Memorial Stadium", home: "McGill Redbirds", level: "University" },
  { name: "Stade TELUS-Université Laval", home: "Laval Rouge et Or", level: "University" },
  { name: "Stade CEPSUM", home: "Montréal Carabins", level: "University" },
  { name: "Concordia Stadium", home: "Concordia Stingers", level: "University" },
  { name: "Stade de l'Université de Sherbrooke", home: "Sherbrooke Vert & Or", level: "University" },
  { name: "Coulter Field", home: "Bishop's Gaiters", level: "University" },
  // CEGEP and high school home fields: add them here as you get clips, e.g.
  // { name: "John Abbott College field", home: "John Abbott Islanders", level: "CEGEP", src: "/video/jac.mp4" },
  // { name: "Loyola High School field", home: "Loyola Warriors", level: "High school", src: "/video/loyola.mp4" },
];

// Clips that play behind the home page headline right now, in order.
// Free stock footage from Mixkit (Mixkit "Stock Video Free License": free for commercial use, no
// attribution needed). Trimmed to 6 s, 720p, no audio. Swap in your own stadium clips anytime,
// and give them a name/home to show the label in the corner.
export type HeroClip = { src: string; poster?: string; name?: string; home?: string };

export const HERO_CLIPS: HeroClip[] = [
  { src: "/video/hero-2270.mp4", poster: "/video/hero-2270.jpg" }, // turf at the 20-yard line
  { src: "/video/hero-42545.mp4" }, // player under the lights
  { src: "/video/hero-42552.mp4" }, // quarterback throwing at night
  { src: "/video/hero-4262.mp4" }, // stadium aerial
  { src: "/video/hero-42561.mp4" }, // line play at night
];
