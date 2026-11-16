import { BdeLogoVariant } from "@/components/bde/BdeLogo";

export type StudyTrack =
  | "MPSI"
  | "PCSI"
  | "MP"
  | "PSI"
  | "ECG 1"
  | "ECG 2"
  | "BL 1"
  | "BL 2"
  | "BTS 1"
  | "BTS 2";

export interface FeaturedEvent {
  badge: string;
  title: string;
  dateLabel: string;
  hoursLabel: string;
  venueName: string;
  venueAddress: string;
  pricing: {
    label: string;
    price: string;
    details: string;
  }[];
  includes: string[];
  notes: string[];
  ctaLabel: string;
  ctaHref: string;
}

export interface ServiceEntry {
  id: string;
  title: string;
  category: "Vie étudiante" | "Académique" | "Événements" | "Quotidien";
  status: "En ligne" | "En préparation" | "Permanent";
  summary: string;
  ctaLabel: string;
  href: string;
}

export interface QuickResource {
  id: string;
  title: string;
  track: StudyTrack | "Inter-filières";
  type: "Colle" | "Annales" | "Fiche méthode" | "Orientation" | "Vie de campus";
  subject: string;
  updatedAt: string;
  href: string;
}

export interface FeedbackItem {
  id: string;
  topic: "Cantine" | "Salles d'étude" | "Événements" | "Bien-être";
  title: string;
  status: "En cours d'examen" | "Transmis à la direction" | "Planifié";
  summary: string;
  updatedAt: string;
}

export interface MandateAction {
  id: string;
  pole: string;
  title: string;
  cadence: string;
  description: string;
}

export interface MandateCalendarEntry {
  id: string;
  date: string;
  title: string;
  category: "Sport" | "Soirée" | "Campus" | "Gala";
  status: "Terminé" | "En cours" | "À venir";
  detail: string;
}

export const allTracks: StudyTrack[] = [
  "MPSI",
  "PCSI",
  "MP",
  "PSI",
  "ECG 1",
  "ECG 2",
  "BL 1",
  "BL 2",
  "BTS 1",
  "BTS 2",
];

export const bdeHeaderMeta = {
  school: "Institution Stanislas Cannes — Enseignement supérieur",
  mandate: "Bureau des Étudiants 2026–2027",
  tagline: "Olympiades 2A, votes, ressources et vie de campus.",
  logoVariant: "color-light-bg" as BdeLogoVariant,
};

export const featuredEvent: FeaturedEvent = {
  badge: "Événement majeur • Samedi 21 novembre",
  title: "Olympiades 2e Année — Inter-Filières",
  dateLabel: "Samedi 21 novembre 2026",
  hoursLabel: "13h00 – 19h00 (Début tournoi 13h30)",
  venueName: "Complexe Sportif Stanislas Cannes",
  venueAddress: "Piste de 400m & terrains Football, Volleyball et Basketball",
  pricing: [
    {
      label: "Arrivée & Pancartes",
      price: "13h00",
      details: "Chaque classe (MP, PSI, ECG2, BL2, STS2) arrive dès 13h00 avec ses pancartes (début des matchs 13h15–13h30).",
    },
    {
      label: "Remise des prix & ravitaillement",
      price: "19h00",
      details: "Goûter et boissons de fin de journée prévus par le BDE après le Grand Relais.",
    },
  ],
  includes: [
    "5 classes 2A (MP, PSI, ECG2, BL2, STS2 — 160 étudiants)",
    "5 sports : Foot 5v5 (10 min), Volley 4v4 (21 pts sec), Basket 4v4 (10 min), Relais 4x100m, Tir à la corde",
    "Règles : Sports co min. 1 fille/équipe · Relais & Corde 2/2 · Victoire = 3 pts, Égalité = 1 pt, Défaite = 0 pt",
  ],
  notes: [
    "Bénévoles 1A sur /formulaires/benevoles (sans connexion). Pas d'inscription préalable obligatoire pour les équipes 2A : appel au micro sur place (/formulaires/capitaines facultatif).",
    "Précédent événement clôturé : After-Class #1 au Naya Club (15 oct.).",
  ],
  ctaLabel: "Scores live & Formulaires Olympiades",
  ctaHref: "/evenements",
};

export const mandateCalendar: MandateCalendarEntry[] = [
  {
    id: "cal-afterclass-1",
    date: "15 oct. 2026",
    title: "After-Class #1 — Naya Club",
    category: "Soirée",
    status: "Terminé",
    detail: "Thème Halloween & Jazz · Entrées 19h20–20h00 • Naya Club, 15 Rue des Frères Pradignac, Cannes",
  },
  {
    id: "cal-elegance",
    date: "5 nov. 2026",
    title: "Journée de l'Élégance",
    category: "Campus",
    status: "Terminé",
    detail: "Tenue élégante sur le campus & photobooth en salle L001 (sans classement)",
  },
  {
    id: "cal-passation",
    date: "9 nov. 2026",
    title: "Passation BDE",
    category: "Campus",
    status: "Terminé",
    detail: "Passation officielle du mandat 2026–2027 en salle Chaminade",
  },
  {
    id: "cal-olympiades-2a",
    date: "21 nov. 2026",
    title: "Olympiades 2e Année",
    category: "Sport",
    status: "À venir",
    detail: "BTS, ECG, PCSI, MPSI, BL • 5 épreuves (Volley, Foot, Basket, Corde, Relais) · 13h00 – 19h00",
  },
  {
    id: "cal-pulls",
    date: "Nov. – Déc. 2026",
    title: "Pulls de Promo Stanislas",
    category: "Campus",
    status: "En cours",
    detail: "Précommandes ouvertes sur l'onglet Boutique",
  },
  {
    id: "cal-sapin",
    date: "2 déc. 2026",
    title: "Goûter & Sapin de Noël",
    category: "Campus",
    status: "À venir",
    detail: "Après-midi détente inter-filières",
  },
  {
    id: "cal-afterclass-2",
    date: "17 déc. 2026",
    title: "After-Class #2 — Fin de Semestre",
    category: "Soirée",
    status: "À venir",
    detail: "Veille des vacances de Noël",
  },
  {
    id: "cal-j100",
    date: "3 janv. 2027",
    title: "Goûter J-100 Concours",
    category: "Campus",
    status: "À venir",
    detail: "Soutien aux 2e années avant les écrits",
  },
  {
    id: "cal-sde",
    date: "13, 20, 27 janv. 2027",
    title: "Soirée Des Étoiles (SDE)",
    category: "Gala",
    status: "À venir",
    detail: "Cycles de conférences et gala caritatif",
  },
  {
    id: "cal-olympiades-1a",
    date: "20 mars 2027",
    title: "Olympiades 1re Année",
    category: "Sport",
    status: "À venir",
    detail: "MPSI, PCSI, ECG1, BL1, STS1",
  },
  {
    id: "cal-bal",
    date: "3 juin 2027",
    title: "Bal de Promo & Certificats",
    category: "Gala",
    status: "À venir",
    detail: "Clôture annuelle Prepa & BTS",
  },
];

export const serviceDirectory: ServiceEntry[] = [
  {
    id: "srv-foro-agora",
    title: "Foro Agora — Maths Sup / Spé",
    category: "Académique",
    status: "Permanent",
    summary:
      "Cours, exercices corrigés, DM et programmes de colles pour MPSI, PCSI, MP et PSI.",
    ctaLabel: "Ouvrir Foro Agora",
    href: "https://foro-agora.pages.dev",
  },
  {
    id: "srv-olympiades",
    title: "Olympiades 2A & Formulaires",
    category: "Événements",
    status: "En ligne",
    summary:
      "Classement en direct, calendrier des matchs (Volley 13h30, Foot & Basket 15h45, Corde 18h00, Relais 18h40) et formulaires.",
    ctaLabel: "Accéder aux Olympiades",
    href: "/evenements",
  },
  {
    id: "srv-sweat",
    title: "Boutique — Pulls de Promo",
    category: "Vie étudiante",
    status: "En ligne",
    summary:
      "Précommande du sweat officiel Stanislas 2026–2027 par taille et coloris.",
    ctaLabel: "Commander un sweat",
    href: "/boutique",
  },
  {
    id: "srv-sondages",
    title: "Votes & Consultations",
    category: "Quotidien",
    status: "En ligne",
    summary:
      "Sondages officiels réservés aux étudiants vérifiés.",
    ctaLabel: "Voter",
    href: "/votes",
  },
];

export const quickResources: QuickResource[] = [
  {
    id: "res-1",
    title: "Intégration généralisée — Exercices corrigés",
    track: "MP",
    type: "Colle",
    subject: "Mathématiques",
    updatedAt: "Nov. 2026",
    href: "https://foro-agora.pages.dev",
  },
  {
    id: "res-2",
    title: "Algèbre linéaire & Polynômes — Banque d'exercices",
    track: "MPSI",
    type: "Colle",
    subject: "Mathématiques",
    updatedAt: "Nov. 2026",
    href: "https://foro-agora.pages.dev",
  },
  {
    id: "res-3",
    title: "Thermodynamique — Bilan enthalpique & machines thermiques",
    track: "PCSI",
    type: "Fiche méthode",
    subject: "Physique-Chimie",
    updatedAt: "Nov. 2026",
    href: "/ressources",
  },
  {
    id: "res-4",
    title: "Convertisseurs statiques & Asservissements — Synthèse",
    track: "PSI",
    type: "Fiche méthode",
    subject: "SII / Physique",
    updatedAt: "Nov. 2026",
    href: "/ressources",
  },
  {
    id: "res-5",
    title: "Macroéconomie — Modèle IS-LM & politiques conjoncturelles",
    track: "ECG 2",
    type: "Annales",
    subject: "ESH / Géopolitique",
    updatedAt: "Nov. 2026",
    href: "/ressources",
  },
  {
    id: "res-6",
    title: "Méthodologie de la dissertation HGG / ESH",
    track: "ECG 1",
    type: "Fiche méthode",
    subject: "Histoire-Géographie",
    updatedAt: "Nov. 2026",
    href: "/ressources",
  },
  {
    id: "res-7",
    title: "Sociologie & Économie — Corpus de textes Khâgne B/L",
    track: "BL 2",
    type: "Colle",
    subject: "Sciences sociales",
    updatedAt: "Nov. 2026",
    href: "/ressources",
  },
  {
    id: "res-8",
    title: "Organisation du travail en Hypokhâgne B/L",
    track: "BL 1",
    type: "Orientation",
    subject: "Méthodologie",
    updatedAt: "Nov. 2026",
    href: "/ressources",
  },
  {
    id: "res-9",
    title: "Droit civil — Fiches de révision contrats & responsabilité",
    track: "BTS 1",
    type: "Fiche méthode",
    subject: "Culture juridique",
    updatedAt: "Nov. 2026",
    href: "/ressources",
  },
  {
    id: "res-10",
    title: "Dossier professionnel & préparation aux oraux BTS",
    track: "BTS 2",
    type: "Orientation",
    subject: "Épreuves professionnelles",
    updatedAt: "Nov. 2026",
    href: "/ressources",
  },
  {
    id: "res-11",
    title: "Dossier complet Olympiades 2A — Règlement & Planning",
    track: "Inter-filières",
    type: "Vie de campus",
    subject: "BDE Stanislas",
    updatedAt: "Nov. 2026",
    href: "/evenements",
  },
];

export const openFeedback: FeedbackItem[] = [
  {
    id: "fb-1",
    topic: "Événements",
    title: "Organisation des Olympiades 2A (21 novembre)",
    status: "Planifié",
    summary:
      "5 épreuves validées (Volley 4v4, Foot 5v5, Basket 4v4, Tir à la corde, Grand Relais). Sports co min. 1 fille/équipe, Relais & Corde 2/2. Recrutement bénévoles 1A actif.",
    updatedAt: "Nov. 2026",
  },
  {
    id: "fb-2",
    topic: "Salles d'étude",
    title: "Créneaux d'accès aux salles de travail en soirée",
    status: "En cours d'examen",
    summary:
      "Recensement des besoins par classe pour les révisions de concours et DS.",
    updatedAt: "Nov. 2026",
  },
  {
    id: "fb-3",
    topic: "Cantine",
    title: "Restauration du midi : temps d'attente, cuisson, portions et prix",
    status: "Transmis à la direction",
    summary:
      "Demande de réunion transmise par les délégués à la direction et aux responsables de la restauration.",
    updatedAt: "Nov. 2026",
  },
];

export const mandateActions: MandateAction[] = [
  {
    id: "act-sport",
    pole: "Sport & Olympiades",
    title: "Tournois inter-filières 2A (21 nov.) et 1A (20 mars)",
    cadence: "Semestriel",
    description:
      "Compétitions multi-sports sur le complexe sportif avec arbitrage neutre et classement en direct.",
  },
  {
    id: "act-soirees",
    pole: "Événements",
    title: "After-Class & Soirée Des Étoiles",
    cadence: "Bimestriel",
    description:
      "4 After-Class sur l'année, Soirée Des Étoiles en janvier et Bal de Promo le 3 juin.",
  },
  {
    id: "act-entraide",
    pole: "Académique",
    title: "Continuité avec Foro Agora & Annales",
    cadence: "Continu",
    description:
      "Centralisation des annales, colloscopes et fiches de révision pour les 10 classes.",
  },
  {
    id: "act-ecoute",
    pole: "Vie de campus",
    title: "Formulaires, boutique & baromètre bien-être",
    cadence: "Hebdomadaire",
    description:
      "Consultations rapides, suivi de la charge de travail et précommandes de promo.",
  },
];
