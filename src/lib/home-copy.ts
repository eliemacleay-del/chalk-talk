// All home page text, in English and French. Edit wording here.

export type Lang = "en" | "fr";

export const INSTAGRAM = "https://www.instagram.com/_repiq/";
export const INSTAGRAM_HANDLE = "@_repiq";

export const NAV: Record<Lang, { id: string; label: string }[]> = {
  en: [
    { id: "rooms", label: "Rooms" },
    { id: "features", label: "Features" },
    { id: "how", label: "How it works" },
    { id: "about", label: "About" },
    { id: "privacy", label: "Privacy" },
    { id: "faq", label: "FAQ" },
    { id: "pricing", label: "Pricing" },
  ],
  fr: [
    { id: "rooms", label: "Salles" },
    { id: "features", label: "Fonctions" },
    { id: "how", label: "Fonctionnement" },
    { id: "about", label: "À propos" },
    { id: "privacy", label: "Confidentialité" },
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
    badge: "Built by players in Quebec",
    h1a: "Get your reps in.",
    h1b: "On and off the field.",
    hook: "Know the call. Build the frame. Own the game.",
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
    installTitle: "Install RepIQ",
    iphone: "iPhone",
    iphoneSteps: ["Open RepIQ in Safari", "Tap the Share button", "Tap “Add to Home Screen”"],
    android: "Android",
    androidSteps: ["Open RepIQ in Chrome", "Tap the ⋮ menu", "Tap “Install app”"],
    installNow: "Install now",
    installNote: "It opens full screen like a real app and works with bad gym signal.",
  },
  fr: {
    badge: "Créé par des joueurs du Québec",
    h1a: "Fais tes répétitions.",
    h1b: "Sur le terrain et en dehors.",
    hook: "Connais le jeu. Bâtis ta force. Domine le match.",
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
    installTitle: "Installer RepIQ",
    iphone: "iPhone",
    iphoneSteps: ["Ouvre RepIQ dans Safari", "Touche le bouton Partager", "Touche « Sur l'écran d'accueil »"],
    android: "Android",
    androidSteps: ["Ouvre RepIQ dans Chrome", "Touche le menu ⋮", "Touche « Installer l'application »"],
    installNow: "Installer maintenant",
    installNote: "Elle s'ouvre en plein écran comme une vraie app et fonctionne même avec un mauvais signal au gym.",
  },
};
