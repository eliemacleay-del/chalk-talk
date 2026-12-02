// All home page text, in English and French. Edit wording here.

export type Lang = "en" | "fr";

export const INSTAGRAM = "https://www.instagram.com/_repiq/";
export const INSTAGRAM_HANDLE = "@_repiq";

export const NAV: Record<Lang, { id: string; label: string }[]> = {
  en: [
    { id: "how", label: "How It Works" },
    { id: "features", label: "Features" },
    { id: "about", label: "About Us" },
    { id: "security", label: "Security" },
    { id: "faq", label: "FAQ" },
    { id: "pricing", label: "Pricing" },
    { id: "rooms", label: "Rooms" },
  ],
  fr: [
    { id: "how", label: "Comment ça marche" },
    { id: "features", label: "Fonctions" },
    { id: "about", label: "À propos" },
    { id: "security", label: "Sécurité" },
    { id: "faq", label: "FAQ" },
    { id: "pricing", label: "Prix" },
    { id: "rooms", label: "Salles" },
  ],
};

export const UI: Record<Lang, { openApp: string; menu: string; close: string }> = {
  en: { openApp: "Open App", menu: "Open menu", close: "Close menu" },
  fr: { openApp: "Ouvrir l'app", menu: "Ouvrir le menu", close: "Fermer le menu" },
};

type Copy = {
  eyebrow: string;
  h1a: string;
  h1b: string;
  hook: string;
  getApp: string;
  openWeb: string;
  tickerLabel: string;
  positions: string[];
  roomsEyebrow: string;
  roomsTitle: string;
  roomsSub: string;
  rooms: { num: string; title: string; body: string; status: "Live" | "Soon"; statusLabel: string; href?: string }[];
  featuresTitle: string;
  features: { name: string; tag: string }[];
  aboutSmall: string;
  aboutBig: string;
  howEyebrow: string;
  steps: { label: string; body: string }[];
  secEyebrow: string;
  secTitle: string;
  secSub: string;
  sec: { tag: string; title: string; body: string }[];
  faqEyebrow: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  priceEyebrow: string;
  priceTitle: string;
  priceBody: string;
  priceFollow: string;
  ctaEyebrow: string;
  ctaTitle: string;
  talk: string;
  bookCall: string;
  footSocial: string;
  footContact: string;
  footContactBody: string;
  footDm: string;
  rights: string;
  getAppTitle: string;
  getAppIphone: string;
  getAppIphoneSteps: string[];
  getAppAndroid: string;
  getAppAndroidSteps: string[];
  getAppInstall: string;
  getAppNote: string;
};

export const COPY: Record<Lang, Copy> = {
  en: {
    eyebrow: "Built by players",
    h1a: "Get your",
    h1b: "reps in.",
    hook: "Know the call. Build the frame. Own the game.",
    getApp: "Get the App",
    openWeb: "Open Web App",
    tickerLabel: "Built for every position",
    positions: ["Quarterback", "Running back", "Wide receiver", "Tight end", "Offensive line", "Defensive line", "Linebacker", "Defensive back", "Kicker / punter"],
    roomsEyebrow: "The Facility",
    roomsTitle: "Four rooms. One playbook.",
    roomsSub: "Learn the install, lift, run field days and fuel up. All in one place.",
    rooms: [
      { num: "01", title: "Quiz Mode", body: "Drop your install sheet. Get 5 questions tuned to your level.", status: "Live", statusLabel: "Live", href: "/upload" },
      { num: "02", title: "Film Room", body: "Break down routes and coverages with AI.", status: "Soon", statusLabel: "Soon" },
      { num: "03", title: "Playbook", body: "Build your own install sheet. Tag plays and reads.", status: "Soon", statusLabel: "Soon" },
      { num: "04", title: "Weight Room", body: "Your lift plan, field days and fuel. Phase by phase.", status: "Live", statusLabel: "Live", href: "/weight-room" },
    ],
    featuresTitle: "What RepIQ does",
    features: [
      { name: "Playbook Quizzes", tag: "For everyone" },
      { name: "Lift Tracker", tag: "For everyone" },
      { name: "Field Days", tag: "For everyone" },
      { name: "AI Coach", tag: "For everyone" },
      { name: "Recovery Help", tag: "For everyone" },
      { name: "Meal Plans", tag: "For everyone" },
    ],
    aboutSmall: "Built by players who live the process: early lifts, late film, the install crammed the night before. We built RepIQ for everyone still putting in the work —",
    aboutBig: "because the reps nobody sees win the games everybody does.",
    howEyebrow: "How Quiz Mode works",
    steps: [
      { label: "Drop the playbook", body: "Paste notes or upload your coach's PDF." },
      { label: "AI builds the reps", body: "5 questions, from recall to reads, at your level." },
      { label: "Lock it in", body: "Review, retry, walk into the meeting sharp." },
    ],
    secEyebrow: "Privacy & security",
    secTitle: "Your data stays yours.",
    secSub: "No account needed to train. Your work lives on your phone.",
    sec: [
      { tag: "Storage", title: "Saved on your phone", body: "Your lifts, logs and plans are stored on your device." },
      { tag: "AI", title: "AI only when you ask", body: "A question goes to our AI provider only when you use an AI feature." },
      { tag: "Safety", title: "Safety first", body: "The trainer never diagnoses. Warning signs always send you to a real trainer or doctor." },
    ],
    faqEyebrow: "FAQ",
    faqTitle: "Questions? Answered.",
    faq: [
      { q: "What does RepIQ cost?", a: "Right now RepIQ is free while we build it. Paid plans will come later, and we'll tell you before anything changes." },
      { q: "Is RepIQ an app or a website?", a: "Both. It runs in your browser, and you can add it to your home screen so it opens full screen like an app, even with bad signal in the gym." },
      { q: "How do I get the app?", a: "iPhone: open RepIQ in Safari, tap Share, then Add to Home Screen. Android: open it in Chrome, tap the ⋮ menu, then Install app." },
      { q: "Do I need an account?", a: "No. Your logs, plans and settings are saved on your phone. Accounts are coming so you can use RepIQ on more than one device." },
      { q: "What positions and levels is it for?", a: "Every position, from high school to university. Field drills and the AI plan builder adjust to your position." },
      { q: "Is the AI trainer a doctor or physio?", a: "No. It gives general advice and safer exercise swaps. Sharp pain, swelling, numbness or a head knock: stop and see your athletic trainer or a doctor." },
      { q: "Is RepIQ available in French?", a: "The website is in English and French. The app itself is in English for now. French is on the way." },
      { q: "Who's behind RepIQ?", a: "Football players who built the tool they wanted. Got an idea? DM us on Instagram @_repiq." },
    ],
    priceEyebrow: "Pricing",
    priceTitle: "Free while we build.",
    priceBody: "Player and team plans are on the way.",
    priceFollow: "Follow @_repiq to hear first",
    ctaEyebrow: "Now live",
    ctaTitle: "Time to run it.",
    talk: "Prefer to talk first?",
    bookCall: "Book a call",
    footSocial: "Social media",
    footContact: "Contact us",
    footContactBody: "Questions, ideas or want your team on RepIQ?",
    footDm: "Message us on Instagram",
    rights: "All rights reserved.",
    getAppTitle: "Get the app",
    getAppIphone: "iPhone",
    getAppIphoneSteps: ["Open RepIQ in Safari", "Tap the Share button", "Tap “Add to Home Screen”"],
    getAppAndroid: "Android",
    getAppAndroidSteps: ["Open RepIQ in Chrome", "Tap the ⋮ menu", "Tap “Install app”"],
    getAppInstall: "Install now",
    getAppNote: "It opens full screen like a real app and works with bad gym signal.",
  },
  fr: {
    eyebrow: "Créé par des joueurs",
    h1a: "Fais tes",
    h1b: "répétitions.",
    hook: "Connais le jeu. Bâtis ta force. Domine le match.",
    getApp: "Obtenir l'app",
    openWeb: "Ouvrir l'app web",
    tickerLabel: "Pour chaque position",
    positions: ["Quart-arrière", "Porteur de ballon", "Receveur", "Ailier rapproché", "Ligne offensive", "Ligne défensive", "Secondeur", "Demi défensif", "Botteur / dégageur"],
    roomsEyebrow: "Le complexe",
    roomsTitle: "Quatre salles. Un cahier de jeux.",
    roomsSub: "Apprends ton cahier, entraîne-toi, prépare tes journées terrain et ta nutrition. Au même endroit.",
    rooms: [
      { num: "01", title: "Mode quiz", body: "Dépose ton cahier de jeux. Reçois 5 questions à ton niveau.", status: "Live", statusLabel: "En ligne", href: "/upload" },
      { num: "02", title: "Salle vidéo", body: "Analyse les tracés et les couvertures avec l'IA.", status: "Soon", statusLabel: "Bientôt" },
      { num: "03", title: "Cahier de jeux", body: "Crée ton propre cahier. Identifie les jeux et les lectures.", status: "Soon", statusLabel: "Bientôt" },
      { num: "04", title: "Salle de muscu", body: "Ton plan d'entraînement, tes journées terrain et ta nutrition. Phase par phase.", status: "Live", statusLabel: "En ligne", href: "/weight-room" },
    ],
    featuresTitle: "Ce que fait RepIQ",
    features: [
      { name: "Quiz sur ton cahier", tag: "Pour tous" },
      { name: "Suivi d'entraînement", tag: "Pour tous" },
      { name: "Journées terrain", tag: "Pour tous" },
      { name: "Coach IA", tag: "Pour tous" },
      { name: "Aide à la récupération", tag: "Pour tous" },
      { name: "Plans de repas", tag: "Pour tous" },
    ],
    aboutSmall: "Créé par des joueurs qui vivent le processus : les entraînements à l'aube, la vidéo tard le soir, le cahier de jeux appris la veille. On a bâti RepIQ pour tous ceux qui travaillent encore —",
    aboutBig: "parce que les répétitions que personne ne voit gagnent les matchs que tout le monde regarde.",
    howEyebrow: "Comment fonctionne le mode quiz",
    steps: [
      { label: "Dépose ton cahier", body: "Colle tes notes ou téléverse le PDF de ton coach." },
      { label: "L'IA crée les questions", body: "5 questions, de la mémoire aux lectures, à ton niveau." },
      { label: "Maîtrise-le", body: "Révise, recommence, arrive à la réunion prêt." },
    ],
    secEyebrow: "Confidentialité et sécurité",
    secTitle: "Tes données restent à toi.",
    secSub: "Aucun compte requis pour t'entraîner. Ton travail reste sur ton téléphone.",
    sec: [
      { tag: "Stockage", title: "Sauvegardé sur ton téléphone", body: "Tes entraînements, tes suivis et tes plans sont gardés sur ton appareil." },
      { tag: "IA", title: "L'IA seulement quand tu le demandes", body: "Une question est envoyée à notre fournisseur d'IA seulement quand tu utilises une fonction IA." },
      { tag: "Sécurité", title: "La sécurité d'abord", body: "Le thérapeute ne pose jamais de diagnostic. Les signes d'alerte te dirigent toujours vers un vrai thérapeute ou un médecin." },
    ],
    faqEyebrow: "FAQ",
    faqTitle: "Des questions? On répond.",
    faq: [
      { q: "Combien coûte RepIQ?", a: "Pour l'instant, RepIQ est gratuit pendant qu'on le développe. Des forfaits payants viendront plus tard, et on t'avertira avant tout changement." },
      { q: "RepIQ, c'est une app ou un site web?", a: "Les deux. Ça fonctionne dans ton navigateur, et tu peux l'ajouter à ton écran d'accueil pour l'ouvrir en plein écran comme une app, même avec un mauvais signal au gym." },
      { q: "Comment obtenir l'app?", a: "iPhone : ouvre RepIQ dans Safari, touche Partager, puis Sur l'écran d'accueil. Android : ouvre-le dans Chrome, touche le menu ⋮, puis Installer l'application." },
      { q: "Ai-je besoin d'un compte?", a: "Non. Tes suivis, tes plans et tes réglages sont sauvegardés sur ton téléphone. Les comptes arrivent bientôt pour utiliser RepIQ sur plusieurs appareils." },
      { q: "Pour quelles positions et quels niveaux?", a: "Toutes les positions, du secondaire à l'université. Les exercices terrain et le plan IA s'adaptent à ta position." },
      { q: "Le thérapeute IA est-il un médecin ou un physio?", a: "Non. Il donne des conseils généraux et des exercices de remplacement plus sûrs. Douleur vive, enflure, engourdissement ou coup à la tête : arrête et consulte ton thérapeute du sport ou un médecin." },
      { q: "RepIQ est-il offert en français?", a: "Le site web est en anglais et en français. L'app est en anglais pour l'instant. Le français s'en vient." },
      { q: "Qui est derrière RepIQ?", a: "Des joueurs de football qui ont créé l'outil qu'ils voulaient. Une idée? Écris-nous sur Instagram @_repiq." },
    ],
    priceEyebrow: "Prix",
    priceTitle: "Gratuit pendant le développement.",
    priceBody: "Des forfaits pour joueurs et équipes s'en viennent.",
    priceFollow: "Suis @_repiq pour être le premier informé",
    ctaEyebrow: "Maintenant en ligne",
    ctaTitle: "C'est le temps de jouer.",
    talk: "Tu préfères en parler d'abord?",
    bookCall: "Réserver un appel",
    footSocial: "Réseaux sociaux",
    footContact: "Nous joindre",
    footContactBody: "Des questions, des idées ou tu veux ton équipe sur RepIQ?",
    footDm: "Écris-nous sur Instagram",
    rights: "Tous droits réservés.",
    getAppTitle: "Obtenir l'app",
    getAppIphone: "iPhone",
    getAppIphoneSteps: ["Ouvre RepIQ dans Safari", "Touche le bouton Partager", "Touche « Sur l'écran d'accueil »"],
    getAppAndroid: "Android",
    getAppAndroidSteps: ["Ouvre RepIQ dans Chrome", "Touche le menu ⋮", "Touche « Installer l'application »"],
    getAppInstall: "Installer maintenant",
    getAppNote: "Elle s'ouvre en plein écran comme une vraie app et fonctionne même avec un mauvais signal au gym.",
  },
};
