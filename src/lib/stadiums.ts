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
