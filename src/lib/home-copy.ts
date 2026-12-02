// All home page text, in English and French. Edit wording here.

export type Lang = "en" | "fr";

export const INSTAGRAM = "https://www.instagram.com/_repiq/";
export const INSTAGRAM_HANDLE = "@_repiq";

export const NAV: Record<Lang, { id: string; label: string }[]> = {
  en: [
    { id: "product", label: "Product" },
    { id: "plan", label: "Training plan" },
    { id: "rooms", label: "Rooms" },
    { id: "coaches", label: "For coaches" },
    { id: "about", label: "About" },
    { id: "faq", label: "FAQ" },
    { id: "pricing", label: "Pricing" },
  ],
  fr: [
    { id: "product", label: "Produit" },
    { id: "plan", label: "Plan" },
    { id: "rooms", label: "Salles" },
    { id: "coaches", label: "Coachs" },
    { id: "about", label: "À propos" },
    { id: "faq", label: "FAQ" },
    { id: "pricing", label: "Prix" },
  ],
};

export const UI: Record<Lang, { start: string; menu: string; close: string }> = {
  en: { start: "Start training", menu: "Open menu", close: "Close" },
  fr: { start: "Commencer", menu: "Ouvrir le menu", close: "Fermer" },
};

type Copy = {
  badge: string;
  h1a: string;
  h1b: string;
  hook: string;
  start: string;
  install: string;
  trust: string[];
  mock: { quizTag: string; quizQ: string; opts: string[]; correct: number; liftTag: string; lift: string; streak: string; score: string };
  roomsEyebrow: string;
  roomsTitle: string;
  roomsSub: string;
  rooms: { key: "quiz" | "film" | "play" | "weight"; title: string; body: string; live: boolean; badge: string; href?: string; cta?: string }[];
  featEyebrow: string;
  featTitle: string;
  features: string[];
  aboutEyebrow: string;
  about: string;
  howEyebrow: string;
  howTitle: string;
  steps: { label: string; body: string }[];
  privEyebrow: string;
  privTitle: string;
  priv: { title: string; body: string }[];
  faqEyebrow: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  priceEyebrow: string;
  priceTitle: string;
  priceBody: string;
  pricePlayer: string;
  pricePlayerBody: string;
  priceTeam: string;
  priceTeamBody: string;
  priceTeamCta: string;
  ctaTitle: string;
  ctaSub: string;
  talk: string;
  bookCall: string;
  footTag: string;
  footApp: string;
  footContact: string;
  footDm: string;
  rights: string;
  levelsLabel: string;
  levels: string[];
  stats: [string, string][];
  prodEyebrow: string;
  prodTitle: string;
  pillars: { tag: string; title: string; body: string; points: string[]; img: string; alt: string }[];
  planEyebrow: string;
  planTitle: string;
  planBody: string;
  phases: { name: string; when: string; goal: string; span: number }[];
  deload: string;
  peak: string;
  coachEyebrow: string;
  coachTitle: string;
  coachBody: string;
  coachPoints: string[];
  coachCta: string;
  coachSoon: string;
  installTitle: string;
  iphone: string;
  iphoneSteps: string[];
  android: string;
  androidSteps: string[];
  installNow: string;
  installNote: string;
};

export const COPY: Record<Lang, Copy> = {
  en: {
    badge: "Built by players, for the next level",
    h1a: "Get your reps in.",
    h1b: "Play at the next level.",
    hook: "The playbook, training and nutrition app for players chasing college football, from high school and CEGEP to U SPORTS and the NCAA.",
    start: "Start training",
    install: "Install RepIQ",
    trust: ["Free during beta", "No account needed", "English & French"],
    mock: {
      quizTag: "Quiz · Week 3 install",
      quizQ: "Trips Right 92: what's the X receiver running?",
      opts: ["Curl", "Dig", "Post", "Comeback"],
      correct: 1,
      liftTag: "Today · Upper A",
      lift: "Bench press",
      streak: "5-day streak",
      score: "4 / 5",
    },
    roomsEyebrow: "Four rooms",
    roomsTitle: "One app for the whole grind.",
    roomsSub: "Study the install, train with a plan, and fuel up, all in one place.",
    rooms: [
      { key: "quiz", title: "Quiz Mode", body: "Turn your install sheet into 5 smart questions at your level.", live: true, badge: "Live", href: "/upload", cta: "Try it" },
      { key: "weight", title: "Weight Room", body: "Your lift plan, field days and fuel, phase by phase.", live: true, badge: "Live", href: "/weight-room", cta: "Open" },
      { key: "film", title: "Film Room", body: "Break down routes and coverages with AI.", live: false, badge: "Coming soon" },
      { key: "play", title: "Playbook", body: "Build and tag your own install.", live: false, badge: "Coming soon" },
    ],
    featEyebrow: "Features",
    featTitle: "Everything a player needs. Nothing they don't.",
    features: ["Playbook quizzes", "Lift tracker", "Field day builder", "AI coach", "Recovery help", "Meal plans"],
    aboutEyebrow: "Why we built it",
    about: "Built in Quebec, by players who came up through high school, CEGEP and university football. Every great season is built in the off-season: the 6 a.m. lifts, the film nobody makes you watch, the install you study twice. We lived that grind at every level, so we built RepIQ for it.",
    howEyebrow: "How Quiz Mode works",
    howTitle: "From playbook to locked in, in three steps.",
    steps: [
      { label: "Drop the playbook", body: "Paste notes or upload your coach's PDF." },
      { label: "Get your reps", body: "5 questions, from recall to reads, at your level." },
      { label: "Lock it in", body: "Review, retry and walk into the meeting sharp." },
    ],
    privEyebrow: "Privacy",
    privTitle: "Your data, your device.",
    priv: [
      { title: "Saved on your phone", body: "Your lifts, logs and plans stay on your device. No account needed." },
      { title: "AI only when you ask", body: "A question goes to our AI provider only when you use an AI feature." },
      { title: "Safety first", body: "The trainer never diagnoses. Warning signs always point you to a real trainer or doctor." },
    ],
    faqEyebrow: "FAQ",
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "What does RepIQ cost?", a: "RepIQ is free while we're in beta. Paid plans will come later, and we'll let you know before anything changes." },
      { q: "Do I download it from the App Store?", a: "No download needed. RepIQ runs in your browser, and you can install it to your home screen so it opens full screen like an app, even with bad gym signal." },
      { q: "How do I install it?", a: "iPhone: open RepIQ in Safari, tap Share, then Add to Home Screen. Android: open it in Chrome, tap the ⋮ menu, then Install app." },
      { q: "Do I need an account?", a: "Not right now. Your logs, plans and settings are saved on your phone. Accounts are coming so you can use RepIQ on more than one device and join your team." },
      { q: "Can my whole team use it?", a: "That's where we're headed. Team plans will let coaches share the playbook and see who's putting in the work. Message us to be one of the first programs." },
      { q: "Is the AI trainer a doctor or physio?", a: "No. It gives general advice and safer exercise swaps. Sharp pain, swelling, numbness or a head knock: stop and see your athletic trainer or a doctor." },
      { q: "Is RepIQ available in French?", a: "The website is in English and French. The app itself is in English for now, and French is on the way." },
      { q: "Who's behind RepIQ?", a: "Football players from Quebec who built the tool they wanted. Got an idea? DM us on Instagram @_repiq." },
    ],
    priceEyebrow: "Pricing",
    priceTitle: "Free while we build.",
    priceBody: "Everything is free during beta. Here's what's coming.",
    pricePlayer: "Players",
    pricePlayerBody: "The core app stays free. Pro adds the AI coach, unlimited quizzes and meal plans.",
    priceTeam: "Teams & programs",
    priceTeamBody: "One playbook for the whole roster, and a coach view of who's putting in the work.",
    priceTeamCta: "Talk to us",
    ctaTitle: "Time to run it.",
    ctaSub: "Free during beta. Works on any phone.",
    talk: "Prefer to talk first?",
    bookCall: "Book a call",
    footTag: "The football app built by players.",
    footApp: "App",
    footContact: "Contact",
    footDm: "Message us on Instagram",
    rights: "All rights reserved.",
    levelsLabel: "Built for every level of the game",
    levels: ["High school", "Prep", "CEGEP", "JUCO", "NAIA", "NCAA D-III", "NCAA D-II", "NCAA D-I", "U SPORTS"],
    stats: [["90", "exercises in the library"], ["87", "field drills with how-tos"], ["9", "positions covered"], ["5", "training phases a season"]],
    prodEyebrow: "The product",
    prodTitle: "Everything a college-bound player needs. In your pocket.",
    pillars: [
      { tag: "Learn", title: "Know the install before the meeting.", body: "Drop your coach's playbook and Quiz Mode turns it into questions at your level, from terminology to reads.", points: ["Upload notes or a PDF", "5 questions, recall to reads", "Retry until it's locked in"], img: "quiz", alt: "RepIQ quiz question" },
      { tag: "Train", title: "Lift like you're already on a college roster.", body: "A periodized plan with your sets, reps and loads for the day. Log every set in seconds, rest timer included.", points: ["Percent-based loads from your maxes", "Auto rest timer and next exercise", "Estimated 1RM and PRs from your logs"], img: "/marketing/train.webp", alt: "RepIQ lift logging screen" },
      { tag: "Field", title: "Design field days for your position.", body: "Build speed, agility and position work from a library of drills, each with a description, an example and a video.", points: ["87 drills for 9 positions", "Example days you can copy and edit", "Log reps like a lift"], img: "/marketing/field.webp", alt: "RepIQ field day builder" },
      { tag: "Fuel & recover", title: "Eat and recover like it matters. Because it does.", body: "Calorie and protein targets for every phase, AI meal plans with a grocery list, and a trainer that swaps exercises when something's sore.", points: ["Targets that change with your phase", "Meal plans + grocery list", "Pain-aware exercise swaps"], img: "/marketing/fuel.webp", alt: "RepIQ fuel screen" },
    ],
    planEyebrow: "The training plan",
    planTitle: "Periodized the way college programs build athletes.",
    planBody: "Five phases from December to July, each with its own goal, loads and nutrition, and a deload week to recover before the next one.",
    phases: [
      { name: "Lean out", when: "Dec", goal: "Drop fat, keep strength", span: 1 },
      { name: "Build size", when: "Jan–Feb", goal: "Add muscle mass", span: 2 },
      { name: "Max strength", when: "Mar", goal: "Heavy triples at 80–88%", span: 1 },
      { name: "Strength → power", when: "Apr–May", goal: "Turn strength into speed", span: 2 },
      { name: "Power → speed", when: "Jun–Jul", goal: "Peak for camp", span: 2 },
    ],
    deload: "Deload week",
    peak: "Peak week",
    coachEyebrow: "For coaches & programs",
    coachTitle: "One playbook. Your whole roster.",
    coachBody: "Upload the install once and every player gets quizzes on it. See who's putting in the work, before Friday.",
    coachPoints: ["Team codes to join your roster", "Quiz results and lifts logged, by player", "Send the team a lift program or field day"],
    coachCta: "Bring RepIQ to your program",
    coachSoon: "Team plans are in development. Pilot programs welcome.",
    installTitle: "Install RepIQ",
    iphone: "iPhone",
    iphoneSteps: ["Open RepIQ in Safari", "Tap the Share button", "Tap “Add to Home Screen”"],
    android: "Android",
    androidSteps: ["Open RepIQ in Chrome", "Tap the ⋮ menu", "Tap “Install app”"],
    installNow: "Install now",
    installNote: "It opens full screen like a real app and works with bad gym signal.",
  },
  fr: {
    badge: "Créé par des joueurs, pour le niveau suivant",
    h1a: "Fais tes répétitions.",
    h1b: "Joue au niveau suivant.",
    hook: "L'app de cahier de jeux, d'entraînement et de nutrition pour les joueurs qui visent le football collégial, du secondaire et du cégep jusqu'à U SPORTS et la NCAA.",
    start: "Commencer",
    install: "Installer RepIQ",
    trust: ["Gratuit en version bêta", "Aucun compte requis", "Français et anglais"],
    mock: {
      quizTag: "Quiz · Semaine 3",
      quizQ: "Trips droite 92 : quel tracé pour le receveur X?",
      opts: ["Curl", "Dig", "Post", "Comeback"],
      correct: 1,
      liftTag: "Aujourd'hui · Haut A",
      lift: "Développé couché",
      streak: "5 jours de suite",
      score: "4 / 5",
    },
    roomsEyebrow: "Quatre salles",
    roomsTitle: "Une app pour tout le travail.",
    roomsSub: "Étudie ton cahier, entraîne-toi avec un plan et nourris-toi bien, au même endroit.",
    rooms: [
      { key: "quiz", title: "Mode quiz", body: "Transforme ton cahier de jeux en 5 questions à ton niveau.", live: true, badge: "En ligne", href: "/upload", cta: "Essayer" },
      { key: "weight", title: "Salle de muscu", body: "Ton plan d'entraînement, tes journées terrain et ta nutrition, phase par phase.", live: true, badge: "En ligne", href: "/weight-room", cta: "Ouvrir" },
      { key: "film", title: "Salle vidéo", body: "Analyse les tracés et les couvertures avec l'IA.", live: false, badge: "Bientôt" },
      { key: "play", title: "Cahier de jeux", body: "Crée et organise ton propre cahier.", live: false, badge: "Bientôt" },
    ],
    featEyebrow: "Fonctions",
    featTitle: "Tout ce qu'il faut à un joueur. Rien de plus.",
    features: ["Quiz sur ton cahier", "Suivi d'entraînement", "Journées terrain", "Coach IA", "Aide à la récupération", "Plans de repas"],
    aboutEyebrow: "Pourquoi RepIQ",
    about: "Créé au Québec, par des joueurs passés par le football du secondaire, du cégep et de l'université. Chaque grande saison se bâtit hors saison : les entraînements à 6 h, la vidéo que personne ne t'oblige à regarder, le cahier de jeux étudié deux fois. On a vécu ce travail à chaque niveau, alors on a créé RepIQ pour ça.",
    howEyebrow: "Comment fonctionne le mode quiz",
    howTitle: "Du cahier de jeux à la maîtrise, en trois étapes.",
    steps: [
      { label: "Dépose ton cahier", body: "Colle tes notes ou téléverse le PDF de ton coach." },
      { label: "Fais tes répétitions", body: "5 questions, de la mémoire aux lectures, à ton niveau." },
      { label: "Maîtrise-le", body: "Révise, recommence et arrive à la réunion prêt." },
    ],
    privEyebrow: "Confidentialité",
    privTitle: "Tes données, ton appareil.",
    priv: [
      { title: "Sauvegardé sur ton téléphone", body: "Tes entraînements, tes suivis et tes plans restent sur ton appareil. Aucun compte requis." },
      { title: "L'IA seulement quand tu le demandes", body: "Une question est envoyée à notre fournisseur d'IA seulement quand tu utilises une fonction IA." },
      { title: "La sécurité d'abord", body: "Le thérapeute ne pose jamais de diagnostic. Les signes d'alerte te dirigent toujours vers un vrai thérapeute ou un médecin." },
    ],
    faqEyebrow: "FAQ",
    faqTitle: "Questions fréquentes",
    faq: [
      { q: "Combien coûte RepIQ?", a: "RepIQ est gratuit pendant la version bêta. Des forfaits payants viendront plus tard, et on t'avertira avant tout changement." },
      { q: "Est-ce que je le télécharge dans l'App Store?", a: "Aucun téléchargement. RepIQ fonctionne dans ton navigateur, et tu peux l'installer sur ton écran d'accueil pour l'ouvrir en plein écran comme une app, même avec un mauvais signal au gym." },
      { q: "Comment l'installer?", a: "iPhone : ouvre RepIQ dans Safari, touche Partager, puis Sur l'écran d'accueil. Android : ouvre-le dans Chrome, touche le menu ⋮, puis Installer l'application." },
      { q: "Ai-je besoin d'un compte?", a: "Pas pour l'instant. Tes suivis, tes plans et tes réglages sont sauvegardés sur ton téléphone. Les comptes arrivent pour utiliser RepIQ sur plusieurs appareils et rejoindre ton équipe." },
      { q: "Toute mon équipe peut-elle l'utiliser?", a: "C'est là qu'on s'en va. Les forfaits d'équipe permettront aux coachs de partager le cahier de jeux et de voir qui fait le travail. Écris-nous pour être parmi les premiers programmes." },
      { q: "Le thérapeute IA est-il un médecin ou un physio?", a: "Non. Il donne des conseils généraux et des exercices de remplacement plus sûrs. Douleur vive, enflure, engourdissement ou coup à la tête : arrête et consulte ton thérapeute du sport ou un médecin." },
      { q: "RepIQ est-il offert en français?", a: "Le site web est en français et en anglais. L'app est en anglais pour l'instant, et le français s'en vient." },
      { q: "Qui est derrière RepIQ?", a: "Des joueurs de football du Québec qui ont créé l'outil qu'ils voulaient. Une idée? Écris-nous sur Instagram @_repiq." },
    ],
    priceEyebrow: "Prix",
    priceTitle: "Gratuit pendant le développement.",
    priceBody: "Tout est gratuit pendant la version bêta. Voici ce qui s'en vient.",
    pricePlayer: "Joueurs",
    pricePlayerBody: "L'app de base reste gratuite. Pro ajoute le coach IA, les quiz illimités et les plans de repas.",
    priceTeam: "Équipes et programmes",
    priceTeamBody: "Un seul cahier de jeux pour toute l'équipe, et une vue coach de qui fait le travail.",
    priceTeamCta: "Nous écrire",
    ctaTitle: "C'est le temps de jouer.",
    ctaSub: "Gratuit pendant la bêta. Fonctionne sur tous les téléphones.",
    talk: "Tu préfères en parler d'abord?",
    bookCall: "Réserver un appel",
    footTag: "L'app de football créée par des joueurs.",
    footApp: "App",
    footContact: "Nous joindre",
    footDm: "Écris-nous sur Instagram",
    rights: "Tous droits réservés.",
    levelsLabel: "Pour tous les niveaux de jeu",
    levels: ["Secondaire", "Prep", "Cégep", "JUCO", "NAIA", "NCAA D-III", "NCAA D-II", "NCAA D-I", "U SPORTS"],
    stats: [["90", "exercices dans la bibliothèque"], ["87", "exercices terrain expliqués"], ["9", "positions couvertes"], ["5", "phases d'entraînement par saison"]],
    prodEyebrow: "Le produit",
    prodTitle: "Tout ce qu'il faut pour jouer au niveau collégial. Dans ta poche.",
    pillars: [
      { tag: "Apprendre", title: "Connais le cahier avant la réunion.", body: "Dépose le cahier de jeux de ton coach et le mode quiz le transforme en questions à ton niveau, de la terminologie aux lectures.", points: ["Notes ou PDF", "5 questions, de la mémoire aux lectures", "Recommence jusqu'à la maîtrise"], img: "quiz", alt: "Question de quiz RepIQ" },
      { tag: "S'entraîner", title: "Entraîne-toi comme si tu étais déjà dans une équipe universitaire.", body: "Un plan périodisé avec tes séries, répétitions et charges du jour. Note chaque série en quelques secondes, minuterie de repos incluse.", points: ["Charges en % de tes maximums", "Minuterie et exercice suivant automatiques", "1RM estimé et records à partir de tes séries"], img: "/marketing/train.webp", alt: "Écran de suivi d'entraînement RepIQ" },
      { tag: "Terrain", title: "Crée tes journées terrain selon ta position.", body: "Vitesse, agilité et travail de position à partir d'une bibliothèque d'exercices, chacun avec une description, un exemple et une vidéo.", points: ["87 exercices pour 9 positions", "Journées types à copier et modifier", "Note tes répétitions comme en muscu"], img: "/marketing/field.webp", alt: "Créateur de journées terrain RepIQ" },
      { tag: "Nutrition et récupération", title: "Mange et récupère comme si ça comptait. Parce que ça compte.", body: "Cibles de calories et de protéines pour chaque phase, plans de repas IA avec liste d'épicerie, et un thérapeute qui remplace les exercices quand quelque chose fait mal.", points: ["Cibles qui suivent ta phase", "Plans de repas + liste d'épicerie", "Remplacements selon la douleur"], img: "/marketing/fuel.webp", alt: "Écran nutrition RepIQ" },
    ],
    planEyebrow: "Le plan d'entraînement",
    planTitle: "Périodisé comme les programmes universitaires bâtissent leurs athlètes.",
    planBody: "Cinq phases de décembre à juillet, chacune avec son objectif, ses charges et sa nutrition, et une semaine de décharge pour récupérer avant la suivante.",
    phases: [
      { name: "Sèche", when: "Déc", goal: "Perdre du gras, garder la force", span: 1 },
      { name: "Prise de masse", when: "Jan–fév", goal: "Ajouter du muscle", span: 2 },
      { name: "Force max", when: "Mars", goal: "Triples lourds à 80–88 %", span: 1 },
      { name: "Force → puissance", when: "Avr–mai", goal: "Transformer la force en vitesse", span: 2 },
      { name: "Puissance → vitesse", when: "Juin–juil", goal: "Être au sommet pour le camp", span: 2 },
    ],
    deload: "Semaine de décharge",
    peak: "Semaine de pointe",
    coachEyebrow: "Pour les coachs et programmes",
    coachTitle: "Un cahier de jeux. Toute ton équipe.",
    coachBody: "Téléverse le cahier une seule fois et chaque joueur reçoit des quiz. Vois qui fait le travail, avant vendredi.",
    coachPoints: ["Codes d'équipe pour rejoindre ton alignement", "Résultats de quiz et entraînements, par joueur", "Envoie un programme ou une journée terrain à l'équipe"],
    coachCta: "Amène RepIQ dans ton programme",
    coachSoon: "Les forfaits d'équipe sont en développement. Programmes pilotes bienvenus.",
    installTitle: "Installer RepIQ",
    iphone: "iPhone",
    iphoneSteps: ["Ouvre RepIQ dans Safari", "Touche le bouton Partager", "Touche « Sur l'écran d'accueil »"],
    android: "Android",
    androidSteps: ["Ouvre RepIQ dans Chrome", "Touche le menu ⋮", "Touche « Installer l'application »"],
    installNow: "Installer maintenant",
    installNote: "Elle s'ouvre en plein écran comme une vraie app et fonctionne même avec un mauvais signal au gym.",
  },
};
