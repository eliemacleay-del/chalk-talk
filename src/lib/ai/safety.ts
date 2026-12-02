// Warning signs that need a real person, not an app. Used by the app screen and the trainer API.
// Signs that need a real person (athletic trainer, physio or doctor), not an app.
export const RED_FLAGS = [
  /\b(sharp|stabbing|shooting) pain/i, /\bpop(ped)?\b/i, /\bnumb(ness)?\b/i, /\btingl/i, /\bswell|swollen/i,
  /\bconcuss|\bhit (my|his|her) head|\bheadache after|\bdizz|\bblack(ed)? out|\bpassed out|\bfaint/i,
  /\bchest pain|\bshort(ness)? of breath|\bcan'?t breathe|\bheart (racing|pounding)/i,
  /\bcan'?t (put weight|walk|bear weight|lift my arm|move)/i, /\bwakes? me up/i, /\bdeformed|\bout of place|\bdislocat/i,
  /\bbroke|\bfracture|\btorn|\btear\b|\bbruised? (bad|badly)/i, /\bblood\b|\burine\b|\bpee\b.*(dark|brown|cola)/i,
];

export const STOP =
  "That sounds like something an app shouldn't handle. Stop training that area today and get it checked by your athletic trainer, a physio or a doctor. " +
  "If you hit your head, have chest pain, trouble breathing, numbness, or dark/cola-coloured urine after training, get medical help right away.";

/** Words in session notes that suggest something hurt. */
export const PAIN_WORDS = /\b(hurt|hurts|pain|painful|sore|tight|pinch|ache|aching|tweak|strain|sprain)/i;
