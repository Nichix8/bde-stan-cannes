import { supabase } from "@/lib/supabase";

export type Filiere2ACode = "MP" | "PSI" | "ECG2" | "BL2" | "STS2";

export type OlympiadesSportCode =
  | "football"
  | "basketball"
  | "volleyball"
  | "pingpong";

export type MatchStatus = "upcoming" | "live" | "completed";

export interface Filiere2ATeam {
  code: Filiere2ACode;
  label: string;
  fullName: string;
  studentsCount: number;
  femaleCount: number;
  maleCount: number;
  femalePct: number;
  bdeMembers: number;
  colorName: string;
  badgeClass: string;
  dotColor: string;
}

export interface SportRulesMeta {
  code: OlympiadesSportCode | "relais" | "corde" | "kop";
  label: string;
  shortLabel: string;
  arena: string;
  format: string;
  duration: string;
  pointsScale: [number, number, number, number, number];
  ruleSummary: string;
}

export interface OlympiadesMatch {
  id: string;
  sport: OlympiadesSportCode;
  round: string;
  slot: string;
  court: string;
  teamA: Filiere2ACode;
  teamB: Filiere2ACode;
  scoreA: number;
  scoreB: number;
  mixiteA: boolean;
  mixiteB: boolean;
  status: MatchStatus;
  phase: "pool" | "final";
}

export interface PoolStandingRow {
  team: Filiere2ACode;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  pointsFor: number;
  pointsAgainst: number;
  diff: number;
  mixiteBonus: number;
  poolPoints: number;
  rank: number;
}

export interface GeneralStandingRow {
  team: Filiere2ACode;
  meta: Filiere2ATeam;
  footballPts: number;
  basketballPts: number;
  volleyballPts: number;
  pingpongPts: number;
  relaisPts: number;
  cordePts: number;
  kopPts: number;
  totalPts: number;
  rank: number;
}

export interface OlympiadesLiveState {
  updatedAt: string;
  updatedBy?: string;
  announcement: string;
  autoComputeFromPools: boolean;
  matches: OlympiadesMatch[];
  manualSportPoints: Record<
    Filiere2ACode,
    {
      football: number;
      basketball: number;
      volleyball: number;
      pingpong: number;
    }
  >;
  trackAndBonusPoints: Record<
    Filiere2ACode,
    {
      relais: number;
      corde: number;
      kop: number;
    }
  >;
}

export interface ScheduleRow {
  time: string;
  duration: string;
  phase: string;
  football: string;
  basketball: string;
  volleyball: string;
  pingAndTrack: string;
  speakers: string;
}

export interface SevenDivision {
  id: string;
  code: string;
  name: string;
  role: string;
  zone: string;
  headcount: number;
}

export interface TalonItem {
  code: string;
  name: string;
  target: string;
  price: string;
  details: string;
}

export interface VolunteerSubmission {
  id?: string;
  createdAt: string;
  firstName: string;
  lastName: string;
  classTrack: string;
  phone: string;
  choice1: string;
  choice2: string;
  shift: string;
  notes: string;
}

export interface CaptainSubmission {
  id?: string;
  createdAt: string;
  filiere: Filiere2ACode;
  captainName: string;
  captainPhone: string;
  footRef: string;
  basketRef: string;
  volleyRef: string;
  pingRef: string;
  relaisRunners: string;
  cordeSquad: string;
}

export const OLYMPIADES_EVENT_META = {
  title: "Olympiades 2e Annee",
  dateLabel: "Samedi 21 novembre 2026",
  hoursLabel: "13h00 - 18h30",
  venueLabel: "Complexe Sportif Stanislas (Piste, Terrains Foot/Basket/Volley, Tables Ping-Pong)",
  closingTrack: "Queen - We Are The Champions (Remise du Trophee 17h40)",
  maxPoints: 500,
} as const;

export const FILIERES_2A: Filiere2ATeam[] = [
  {
    code: "MP",
    label: "MP",
    fullName: "Mathematiques - Physique",
    studentsCount: 31,
    femaleCount: 8,
    maleCount: 23,
    femalePct: 25.8,
    bdeMembers: 12,
    colorName: "Bleu Royal",
    badgeClass: "border-blue-500/40 bg-blue-500/15 text-blue-700 dark:text-blue-300",
    dotColor: "#2563EB",
  },
  {
    code: "PSI",
    label: "PSI",
    fullName: "Physique & Sciences de l'Ingenieur",
    studentsCount: 31,
    femaleCount: 12,
    maleCount: 19,
    femalePct: 38.7,
    bdeMembers: 19,
    colorName: "Vert Emeraude",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    dotColor: "#059669",
  },
  {
    code: "ECG2",
    label: "ECG2",
    fullName: "Economie & Gestion 2A",
    studentsCount: 42,
    femaleCount: 15,
    maleCount: 27,
    femalePct: 35.7,
    bdeMembers: 13,
    colorName: "Or & Jaune",
    badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300",
    dotColor: "#D97706",
  },
  {
    code: "BL2",
    label: "BL2",
    fullName: "Lettres & Sciences Sociales 2A",
    studentsCount: 29,
    femaleCount: 20,
    maleCount: 9,
    femalePct: 69.0,
    bdeMembers: 14,
    colorName: "Bordeaux",
    badgeClass: "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300",
    dotColor: "#E11D48",
  },
  {
    code: "STS2",
    label: "STS2",
    fullName: "BTS / Sections Tech. Superieur 2A",
    studentsCount: 27,
    femaleCount: 10,
    maleCount: 17,
    femalePct: 37.0,
    bdeMembers: 0,
    colorName: "Noir & Argent",
    badgeClass: "border-slate-500/40 bg-slate-500/15 text-slate-700 dark:text-slate-300",
    dotColor: "#475569",
  },
];

export const SPORTS_META: SportRulesMeta[] = [
  {
    code: "football",
    label: "Football 5v5",
    shortLabel: "Football",
    arena: "Terrain Foot Interieur",
    format: "5v5 • Poule unique (10 matchs) + Finale",
    duration: "12 min seches",
    pointsScale: [100, 75, 55, 40, 25],
    ruleSummary: "But feminin = x2 pts. Bonus +1 pt de poule si mixite active (>=2 F et >=2 M).",
  },
  {
    code: "basketball",
    label: "Basketball 4v4",
    shortLabel: "Basketball",
    arena: "Terrain Basket Interieur",
    format: "4v4 • Poule unique (10 matchs) + Finale",
    duration: "10 min ou 15 pts",
    pointsScale: [100, 75, 55, 40, 25],
    ruleSummary: "Derniere minute annoncee au micro : panier a 3 pts = +1 pt bonus. Mixite +1 pt.",
  },
  {
    code: "volleyball",
    label: "Volleyball 6v6",
    shortLabel: "Volleyball",
    arena: "Terrain Volley Central",
    format: "6v6 • Poule unique (10 matchs) + Finale",
    duration: "1 set de 15 pts",
    pointsScale: [100, 75, 55, 40, 25],
    ruleSummary: "2 pts d'ecart a 14-14, plafonne a 17 pts. Bonus +1 pt de poule si mixite active.",
  },
  {
    code: "pingpong",
    label: "Ping-Pong Coupe Davis",
    shortLabel: "Ping-Pong",
    arena: "Pole Tables (Tables 1-3)",
    format: "2 Simples + 1 Double Mixte",
    duration: "Sets de 11 pts",
    pointsScale: [60, 45, 32, 22, 12],
    ruleSummary: "Joue pendant les rotations d'exempts des grands terrains. Zéro temps mort.",
  },
  {
    code: "relais",
    label: "Relais 4x100m Mixte",
    shortLabel: "Relais 4x100m",
    arena: "Piste d'Athletisme (Couloirs 1-5)",
    format: "4 Sprinteurs (2 F + 2 M)",
    duration: "Finale directe 16h40",
    pointsScale: [70, 52, 38, 26, 15],
    ruleSummary: "Finale sur piste devant toute la promo. 2 filles et 2 garcons obligatoires.",
  },
  {
    code: "corde",
    label: "Tir a la Corde",
    shortLabel: "Tir a la Corde",
    arena: "Pelouse Centrale",
    format: "8 Tirants (min 3 F + 3 M)",
    duration: "Bracket 17h05",
    pointsScale: [50, 38, 28, 18, 10],
    ruleSummary: "Question flash culture ge / maths aux capitaines pour le choix du cote.",
  },
  {
    code: "kop",
    label: "Bonus Kop & Fair-Play",
    shortLabel: "Kop & Fair-Play",
    arena: "Complexe Sportif",
    format: "Encouragements & Respect Arbitres",
    duration: "Fil rouge",
    pointsScale: [20, 15, 10, 5, 0],
    ruleSummary: "Attribue par les Speakers et les arbitres 1A.",
  },
];

export const SEVEN_DIVISIONS: SevenDivision[] = [
  {
    id: "rectora",
    code: "DIR",
    name: "1. Division Rectora (Direction & Table de Marque)",
    role: "Coordination generale, saisie live des scores web/Excel et chronometre central.",
    zone: "Table Centrale [Point 3]",
    headcount: 2,
  },
  {
    id: "sonido",
    code: "SON",
    name: "2. Stand de Sonido & Speakers",
    role: "Speaker 1 (Table), Speaker 2 (Terrain HF) et Regie Son.",
    zone: "Stand Son [Point M]",
    headcount: 3,
  },
  {
    id: "jueces",
    code: "ARB",
    name: "3. Comunicacion Deportiva (Arbitres 1A)",
    role: "Arbitrage neutre Foot (2), Basket (2), Volley (2), Ping-Pong & Piste (2).",
    zone: "Arenes 1, 2, 3 & Tables",
    headcount: 8,
  },
  {
    id: "finanzas",
    code: "FIN",
    name: "4. Division Finanzas (Point de Vente)",
    role: "Encaissement unique (CB/SumUp/Especes) et remise des Talons Bronce, Plata, Oro.",
    zone: "Point de Vente Principal",
    headcount: 2,
  },
  {
    id: "cantina",
    code: "CAN",
    name: "5. Cantina / Buvette",
    role: "Preparation crepes, snacks chauds et boissons contre Talons uniquement (zero monnaie).",
    zone: "Zone Cantina",
    headcount: 3,
  },
  {
    id: "redes",
    code: "MED",
    name: "6. Medias & Premiers Soins",
    role: "Photos par filiere et poste de secours (glace, bombe de froid, trousse).",
    zone: "Mobile & Poste Secours",
    headcount: 3,
  },
];

export const TALONS_BUVETTE: TalonItem[] = [
  {
    code: "PACK-ADH",
    name: "Pack Athlete Adherent BDE",
    target: "Adherents 2A (58 inscrits)",
    price: "3,00 €",
    details: "Bracelet filiere + 1 Talon de Plata (1 Snack sale/Crepe + 1 Boisson + 1 Cafe)",
  },
  {
    code: "PACK-EXT",
    name: "Pack Athlete Non-Adherent",
    target: "Non-Adherents 2A",
    price: "5,00 €",
    details: "Bracelet filiere + 1 Talon de Plata (1 Snack sale/Crepe + 1 Boisson)",
  },
  {
    code: "TAL-BRZ",
    name: "Talon de Bronce",
    target: "Joueurs & Public",
    price: "1,50 €",
    details: "1 Boisson fraiche (33cl) OU 1 Crepe sucree / Barre",
  },
  {
    code: "TAL-PLT",
    name: "Talon de Plata",
    target: "Joueurs & Public",
    price: "3,50 €",
    details: "1 Hot-Dog / Croque + 1 Crepe sucree + 1 Boisson fraiche",
  },
  {
    code: "TAL-ORO",
    name: "Talon de Oro",
    target: "Groupes / Filieres",
    price: "6,00 €",
    details: "2 Snacks sales + 2 Crepes + 2 Boissons fraiches",
  },
];

export const OLYMPIADES_SCHEDULE: ScheduleRow[] = [
  {
    time: "12h00 - 13h00",
    duration: "60'",
    phase: "Montage & Briefing 1A",
    football: "Installation cages, chasubles",
    basketball: "Test panneaux, table de marque",
    volleyball: "Tension filet central",
    pingAndTrack: "3 tables Ping + couloirs 4x100m",
    speakers: "Test micros HF et regie",
  },
  {
    time: "13h00 - 13h25",
    duration: "25'",
    phase: "Check-in & Ouverture",
    football: "Pointage MP (31) & PSI (31)",
    basketball: "Pointage ECG2 (42) & BL2 (29)",
    volleyball: "Pointage STS2 (27) + Bracelets",
    pingAndTrack: "Validation des paires Coupe Davis",
    speakers: "Presentation des 5 filieres",
  },
  {
    time: "13h30 - 13h55",
    duration: "25'",
    phase: "Bloc Poules #1",
    football: "Serie A : MP-PSI | ECG2-BL2",
    basketball: "Serie B : MP-ECG2 | PSI-STS2",
    volleyball: "Serie C : MP-BL2 | ECG2-STS2",
    pingAndTrack: "Ronde 1 : STS2-BL2 & MP-PSI",
    speakers: "Gong lancement + Direct terrains",
  },
  {
    time: "13h55 - 14h20",
    duration: "25'",
    phase: "Bloc Poules #2",
    football: "Serie B : MP-ECG2 | PSI-STS2",
    basketball: "Serie C : MP-BL2 | ECG2-STS2",
    volleyball: "Serie D : MP-STS2 | PSI-BL2",
    pingAndTrack: "Ronde 2 : ECG2-BL2 & MP-ECG2",
    speakers: "1er point classement + Buvette",
  },
  {
    time: "14h20 - 14h45",
    duration: "25'",
    phase: "Bloc Poules #3",
    football: "Serie C : MP-BL2 | ECG2-STS2",
    basketball: "Serie D : MP-STS2 | PSI-BL2",
    volleyball: "Serie E : PSI-ECG2 | BL2-STS2",
    pingAndTrack: "Ronde 3 : PSI-STS2 & MP-BL2",
    speakers: "Suivi scores mi-parcours",
  },
  {
    time: "14h45 - 15h05",
    duration: "20'",
    phase: "Pause & Mi-Parcours",
    football: "Repos & Buvette Talons",
    basketball: "Concours 3-Points (1 tireur/classe)",
    volleyball: "Echauffement Series A & B",
    pingAndTrack: "Ronde 4 : ECG2-STS2 & MP-STS2",
    speakers: "Annonce classement sur 500 pts",
  },
  {
    time: "15h05 - 15h30",
    duration: "25'",
    phase: "Bloc Poules #4",
    football: "Serie D : MP-STS2 | PSI-BL2",
    basketball: "Serie E : PSI-ECG2 | BL2-STS2",
    volleyball: "Serie A : MP-PSI | ECG2-BL2",
    pingAndTrack: "Ronde 5 : PSI-BL2 & PSI-ECG2",
    speakers: "Annonce course aux finales",
  },
  {
    time: "15h30 - 15h55",
    duration: "25'",
    phase: "Bloc Poules #5",
    football: "Serie E : PSI-ECG2 | BL2-STS2",
    basketball: "Serie A : MP-PSI | ECG2-BL2",
    volleyball: "Serie B : MP-ECG2 | PSI-STS2",
    pingAndTrack: "Finales Ping-Pong Coupe Davis",
    speakers: "Qualification Grandes Finales",
  },
  {
    time: "16h00 - 16h35",
    duration: "35'",
    phase: "Multiplex Finales",
    football: "Finale (1er-2e) + 3e place",
    basketball: "Finale (1er-2e) + 3e place",
    volleyball: "Finale (1er-2e) + 3e place",
    pingAndTrack: "Preparation couloirs 1-5 piste",
    speakers: "Multiplex direct des 3 finales",
  },
  {
    time: "16h40 - 17h05",
    duration: "25'",
    phase: "Relais 4x100m Mixte",
    football: "Public autour de la piste",
    basketball: "Public autour de la piste",
    volleyball: "Public autour de la piste",
    pingAndTrack: "Finale Relais 4x100m (70 pts)",
    speakers: "Presentation couloirs 1-5 + Starter",
  },
  {
    time: "17h05 - 17h35",
    duration: "30'",
    phase: "Tir a la Corde",
    football: "Cercle central pelouse",
    basketball: "Cercle central pelouse",
    volleyball: "Cercle central pelouse",
    pingAndTrack: "Tir a la Corde (50 pts)",
    speakers: "Questions flash + Decompte",
  },
  {
    time: "17h35 - 18h05",
    duration: "30'",
    phase: "Podium & Trophee",
    football: "Rassemblement des 5 filieres",
    basketball: "Podium Central BDE",
    volleyball: "Photo officielle Promo 2A",
    pingAndTrack: "Remise Coupe Inter-Filieres",
    speakers: "Remise du Trophee (We Are The Champions)",
  },
];

export const INITIAL_MATCHES: OlympiadesMatch[] = [
  // FOOTBALL (10 pool matches)
  { id: "FT-01", sport: "football", round: "Serie A", slot: "13h30", court: "Terrain Foot", teamA: "MP", teamB: "PSI", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "FT-02", sport: "football", round: "Serie A", slot: "13h42", court: "Terrain Foot", teamA: "ECG2", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "FT-03", sport: "football", round: "Serie B", slot: "13h55", court: "Terrain Foot", teamA: "MP", teamB: "ECG2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "FT-04", sport: "football", round: "Serie B", slot: "14h07", court: "Terrain Foot", teamA: "PSI", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "FT-05", sport: "football", round: "Serie C", slot: "14h20", court: "Terrain Foot", teamA: "MP", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "FT-06", sport: "football", round: "Serie C", slot: "14h32", court: "Terrain Foot", teamA: "ECG2", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "FT-07", sport: "football", round: "Serie D", slot: "15h05", court: "Terrain Foot", teamA: "MP", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "FT-08", sport: "football", round: "Serie D", slot: "15h17", court: "Terrain Foot", teamA: "PSI", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "FT-09", sport: "football", round: "Serie E", slot: "15h30", court: "Terrain Foot", teamA: "PSI", teamB: "ECG2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "FT-10", sport: "football", round: "Serie E", slot: "15h42", court: "Terrain Foot", teamA: "BL2", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },

  // BASKETBALL (10 pool matches)
  { id: "BK-01", sport: "basketball", round: "Serie B", slot: "13h30", court: "Terrain Basket", teamA: "MP", teamB: "ECG2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "BK-02", sport: "basketball", round: "Serie B", slot: "13h42", court: "Terrain Basket", teamA: "PSI", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "BK-03", sport: "basketball", round: "Serie C", slot: "13h55", court: "Terrain Basket", teamA: "MP", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "BK-04", sport: "basketball", round: "Serie C", slot: "14h07", court: "Terrain Basket", teamA: "ECG2", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "BK-05", sport: "basketball", round: "Serie D", slot: "14h20", court: "Terrain Basket", teamA: "MP", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "BK-06", sport: "basketball", round: "Serie D", slot: "14h32", court: "Terrain Basket", teamA: "PSI", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "BK-07", sport: "basketball", round: "Serie E", slot: "15h05", court: "Terrain Basket", teamA: "PSI", teamB: "ECG2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "BK-08", sport: "basketball", round: "Serie E", slot: "15h17", court: "Terrain Basket", teamA: "BL2", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "BK-09", sport: "basketball", round: "Serie A", slot: "15h30", court: "Terrain Basket", teamA: "MP", teamB: "PSI", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "BK-10", sport: "basketball", round: "Serie A", slot: "15h42", court: "Terrain Basket", teamA: "ECG2", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },

  // VOLLEYBALL (10 pool matches)
  { id: "VB-01", sport: "volleyball", round: "Serie C", slot: "13h30", court: "Terrain Volley", teamA: "MP", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "VB-02", sport: "volleyball", round: "Serie C", slot: "13h42", court: "Terrain Volley", teamA: "ECG2", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "VB-03", sport: "volleyball", round: "Serie D", slot: "13h55", court: "Terrain Volley", teamA: "MP", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "VB-04", sport: "volleyball", round: "Serie D", slot: "14h07", court: "Terrain Volley", teamA: "PSI", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "VB-05", sport: "volleyball", round: "Serie E", slot: "14h20", court: "Terrain Volley", teamA: "PSI", teamB: "ECG2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "VB-06", sport: "volleyball", round: "Serie E", slot: "14h32", court: "Terrain Volley", teamA: "BL2", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "VB-07", sport: "volleyball", round: "Serie A", slot: "15h05", court: "Terrain Volley", teamA: "MP", teamB: "PSI", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "VB-08", sport: "volleyball", round: "Serie A", slot: "15h17", court: "Terrain Volley", teamA: "ECG2", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "VB-09", sport: "volleyball", round: "Serie B", slot: "15h30", court: "Terrain Volley", teamA: "MP", teamB: "ECG2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "VB-10", sport: "volleyball", round: "Serie B", slot: "15h42", court: "Terrain Volley", teamA: "PSI", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },

  // PING-PONG (10 pool matches)
  { id: "PP-01", sport: "pingpong", round: "Ronde 1", slot: "13h35", court: "Table 1", teamA: "BL2", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "PP-02", sport: "pingpong", round: "Ronde 1", slot: "13h45", court: "Table 2", teamA: "MP", teamB: "PSI", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "PP-03", sport: "pingpong", round: "Ronde 2", slot: "14h00", court: "Table 1", teamA: "ECG2", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "PP-04", sport: "pingpong", round: "Ronde 2", slot: "14h10", court: "Table 2", teamA: "MP", teamB: "ECG2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "PP-05", sport: "pingpong", round: "Ronde 3", slot: "14h25", court: "Table 1", teamA: "PSI", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "PP-06", sport: "pingpong", round: "Ronde 3", slot: "14h35", court: "Table 2", teamA: "MP", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "PP-07", sport: "pingpong", round: "Ronde 4", slot: "14h50", court: "Table 1", teamA: "ECG2", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "PP-08", sport: "pingpong", round: "Ronde 4", slot: "15h00", court: "Table 2", teamA: "MP", teamB: "STS2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "PP-09", sport: "pingpong", round: "Ronde 5", slot: "15h15", court: "Table 1", teamA: "PSI", teamB: "BL2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
  { id: "PP-10", sport: "pingpong", round: "Ronde 5", slot: "15h25", court: "Table 2", teamA: "PSI", teamB: "ECG2", scoreA: 0, scoreB: 0, mixiteA: true, mixiteB: true, status: "upcoming", phase: "pool" },
];

export function createInitialOlympiadesState(): OlympiadesLiveState {
  const manualSportPoints = {} as OlympiadesLiveState["manualSportPoints"];
  const trackAndBonusPoints = {} as OlympiadesLiveState["trackAndBonusPoints"];

  for (const t of FILIERES_2A) {
    manualSportPoints[t.code] = {
      football: 0,
      basketball: 0,
      volleyball: 0,
      pingpong: 0,
    };
    trackAndBonusPoints[t.code] = {
      relais: 0,
      corde: 0,
      kop: 0,
    };
  }

  return {
    updatedAt: new Date().toISOString(),
    announcement: "Inscriptions benevoles 1A et capitaines 2A ouvertes. Coup d'envoi samedi 21 novembre a 13h00.",
    autoComputeFromPools: true,
    matches: INITIAL_MATCHES.map((m) => ({ ...m })),
    manualSportPoints,
    trackAndBonusPoints,
  };
}

export function computePoolStandings(
  matches: OlympiadesMatch[],
  sport: OlympiadesSportCode,
): PoolStandingRow[] {
  const rowsMap = new Map<Filiere2ACode, PoolStandingRow>();

  for (const f of FILIERES_2A) {
    rowsMap.set(f.code, {
      team: f.code,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      diff: 0,
      mixiteBonus: 0,
      poolPoints: 0,
      rank: 1,
    });
  }

  const sportMatches = matches.filter(
    (m) => m.sport === sport && m.phase === "pool" && m.status !== "upcoming",
  );

  for (const m of sportMatches) {
    const rowA = rowsMap.get(m.teamA);
    const rowB = rowsMap.get(m.teamB);
    if (!rowA || !rowB) continue;

    rowA.played += 1;
    rowB.played += 1;
    rowA.pointsFor += m.scoreA;
    rowA.pointsAgainst += m.scoreB;
    rowB.pointsFor += m.scoreB;
    rowB.pointsAgainst += m.scoreA;

    if (m.mixiteA) rowA.mixiteBonus += 1;
    if (m.mixiteB) rowB.mixiteBonus += 1;

    if (m.scoreA > m.scoreB) {
      rowA.won += 1;
      rowB.lost += 1;
    } else if (m.scoreB > m.scoreA) {
      rowB.won += 1;
      rowA.lost += 1;
    } else {
      rowA.drawn += 1;
      rowB.drawn += 1;
    }
  }

  const rows = Array.from(rowsMap.values()).map((r) => {
    const diff = r.pointsFor - r.pointsAgainst;
    const poolPoints = r.won * 3 + r.drawn * 1 + r.mixiteBonus;
    return {
      ...r,
      diff,
      poolPoints,
    };
  });

  rows.sort((a, b) => {
    if (b.poolPoints !== a.poolPoints) return b.poolPoints - a.poolPoints;
    if (b.diff !== a.diff) return b.diff - a.diff;
    if (b.pointsFor !== a.pointsFor) return b.pointsFor - a.pointsFor;
    return a.team.localeCompare(b.team);
  });

  return rows.map((r, index) => ({
    ...r,
    rank: index + 1,
  }));
}

export function deriveSportPlacementPoints(
  matches: OlympiadesMatch[],
  sport: OlympiadesSportCode,
): Record<Filiere2ACode, number> {
  const result: Record<Filiere2ACode, number> = {
    MP: 0,
    PSI: 0,
    ECG2: 0,
    BL2: 0,
    STS2: 0,
  };

  const playedMatches = matches.filter(
    (m) => m.sport === sport && m.status !== "upcoming",
  );
  if (playedMatches.length === 0) {
    return result;
  }

  const meta = SPORTS_META.find((s) => s.code === sport);
  const scale = meta ? meta.pointsScale : [100, 75, 55, 40, 25];
  const standings = computePoolStandings(matches, sport);

  standings.forEach((row, idx) => {
    result[row.team] = scale[idx] ?? 0;
  });

  return result;
}

export function computeGeneralStandings(
  state: OlympiadesLiveState,
): GeneralStandingRow[] {
  const autoFoot = deriveSportPlacementPoints(state.matches, "football");
  const autoBasket = deriveSportPlacementPoints(state.matches, "basketball");
  const autoVolley = deriveSportPlacementPoints(state.matches, "volleyball");
  const autoPing = deriveSportPlacementPoints(state.matches, "pingpong");

  const rows: GeneralStandingRow[] = FILIERES_2A.map((meta) => {
    const code = meta.code;
    const manual = state.manualSportPoints[code] ?? {
      football: 0,
      basketball: 0,
      volleyball: 0,
      pingpong: 0,
    };
    const track = state.trackAndBonusPoints[code] ?? {
      relais: 0,
      corde: 0,
      kop: 0,
    };

    const footballPts = state.autoComputeFromPools
      ? manual.football > 0
        ? manual.football
        : autoFoot[code]
      : manual.football;
    const basketballPts = state.autoComputeFromPools
      ? manual.basketball > 0
        ? manual.basketball
        : autoBasket[code]
      : manual.basketball;
    const volleyballPts = state.autoComputeFromPools
      ? manual.volleyball > 0
        ? manual.volleyball
        : autoVolley[code]
      : manual.volleyball;
    const pingpongPts = state.autoComputeFromPools
      ? manual.pingpong > 0
        ? manual.pingpong
        : autoPing[code]
      : manual.pingpong;

    const relaisPts = Number(track.relais) || 0;
    const cordePts = Number(track.corde) || 0;
    const kopPts = Number(track.kop) || 0;

    const totalPts =
      footballPts +
      basketballPts +
      volleyballPts +
      pingpongPts +
      relaisPts +
      cordePts +
      kopPts;

    return {
      team: code,
      meta,
      footballPts,
      basketballPts,
      volleyballPts,
      pingpongPts,
      relaisPts,
      cordePts,
      kopPts,
      totalPts,
      rank: 1,
    };
  });

  rows.sort((a, b) => {
    if (b.totalPts !== a.totalPts) return b.totalPts - a.totalPts;
    return a.team.localeCompare(b.team);
  });

  let currentRank = 1;
  return rows.map((row, idx) => {
    if (idx > 0 && row.totalPts < rows[idx - 1]!.totalPts) {
      currentRank = idx + 1;
    }
    return {
      ...row,
      rank: currentRank,
    };
  });
}

const LOCAL_STORAGE_STATE_KEY = "bde_olympiades_2a_state_v1";
const LOCAL_STORAGE_VOLUNTEERS_KEY = "bde_olympiades_2a_volunteers_v1";
const LOCAL_STORAGE_CAPTAINS_KEY = "bde_olympiades_2a_captains_v1";
export const INTERNAL_RESOURCE_STATE_SUBJECT = "__OLYMPIADES_2A_STATE__";

export function readLocalOlympiadesState(): OlympiadesLiveState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OlympiadesLiveState;
    if (!parsed || !Array.isArray(parsed.matches)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeLocalOlympiadesState(state: OlympiadesLiveState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchOlympiadesState(): Promise<OlympiadesLiveState> {
  const localState = readLocalOlympiadesState();

  try {
    const { data, error } = await (supabase as any)
      .from("resources")
      .select("url, created_at")
      .eq("subject", INTERNAL_RESOURCE_STATE_SUBJECT)
      .order("created_at", { ascending: false })
      .limit(1);

    if (!error && Array.isArray(data) && data.length > 0 && data[0]?.url) {
      const rawUrl: string = data[0].url;
      const prefix = "data:application/json;charset=utf-8,";
      const jsonStr = rawUrl.startsWith(prefix)
        ? decodeURIComponent(rawUrl.slice(prefix.length))
        : rawUrl;
      const remoteState = JSON.parse(jsonStr) as OlympiadesLiveState;
      if (remoteState && Array.isArray(remoteState.matches)) {
        if (
          !localState ||
          new Date(remoteState.updatedAt).getTime() >=
            new Date(localState.updatedAt).getTime()
        ) {
          writeLocalOlympiadesState(remoteState);
          return remoteState;
        }
      }
    }
  } catch {
    // Fallback to local or initial state
  }

  return localState ?? createInitialOlympiadesState();
}

export async function saveOlympiadesState(
  state: OlympiadesLiveState,
  updatedBy = "Admin BDE",
): Promise<OlympiadesLiveState> {
  const nextState: OlympiadesLiveState = {
    ...state,
    updatedAt: new Date().toISOString(),
    updatedBy,
  };

  writeLocalOlympiadesState(nextState);

  try {
    const encoded =
      "data:application/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(nextState));

    await (supabase as any).from("resources").insert({
      name: "Olympiades 2A Live State",
      uploaded_by: updatedBy,
      track: "Inter-filieres",
      subject: INTERNAL_RESOURCE_STATE_SUBJECT,
      url: encoded,
    });
  } catch {
    // Local state is already persisted
  }

  return nextState;
}

export async function submitOlympiadesForm(
  formId: "olympiades-2a-benevoles" | "olympiades-2a-capitaines",
  payload: VolunteerSubmission | CaptainSubmission,
  userId?: string | null,
): Promise<void> {
  // Always persist locally for immediate feedback & offline fallback
  if (typeof window !== "undefined") {
    try {
      const storageKey =
        formId === "olympiades-2a-benevoles"
          ? LOCAL_STORAGE_VOLUNTEERS_KEY
          : LOCAL_STORAGE_CAPTAINS_KEY;
      const existingRaw = window.localStorage.getItem(storageKey);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.unshift({
        ...payload,
        id: payload.id ?? `local-${Date.now()}`,
      });
      window.localStorage.setItem(storageKey, JSON.stringify(existing));
    } catch {
      // Ignore storage errors
    }
  }

  // Also persist to Supabase form_submissions when user is authenticated
  if (userId) {
    const { error } = await (supabase as any).from("form_submissions").insert({
      form_id: formId,
      user_id: userId,
      answers: payload,
    });
    if (error) {
      // Do not fail if RLS blocks unapproved/guest user; local submission is kept
      console.warn("Supabase form_submissions insert warning:", error.message);
    }
  }
}

export async function fetchOlympiadesSubmissions(): Promise<{
  volunteers: VolunteerSubmission[];
  captains: CaptainSubmission[];
}> {
  let localVolunteers: VolunteerSubmission[] = [];
  let localCaptains: CaptainSubmission[] = [];

  if (typeof window !== "undefined") {
    try {
      const vRaw = window.localStorage.getItem(LOCAL_STORAGE_VOLUNTEERS_KEY);
      if (vRaw) localVolunteers = JSON.parse(vRaw);
      const cRaw = window.localStorage.getItem(LOCAL_STORAGE_CAPTAINS_KEY);
      if (cRaw) localCaptains = JSON.parse(cRaw);
    } catch {
      // Ignore
    }
  }

  try {
    const { data, error } = await (supabase as any)
      .from("form_submissions")
      .select("id, form_id, answers, created_at")
      .in("form_id", ["olympiades-2a-benevoles", "olympiades-2a-capitaines"])
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      const remoteVolunteers: VolunteerSubmission[] = [];
      const remoteCaptains: CaptainSubmission[] = [];

      for (const row of data) {
        if (row.form_id === "olympiades-2a-benevoles" && row.answers) {
          remoteVolunteers.push({
            ...row.answers,
            id: row.id,
            createdAt: row.answers.createdAt ?? row.created_at,
          });
        } else if (row.form_id === "olympiades-2a-capitaines" && row.answers) {
          remoteCaptains.push({
            ...row.answers,
            id: row.id,
            createdAt: row.answers.createdAt ?? row.created_at,
          });
        }
      }

      return {
        volunteers: [...remoteVolunteers, ...localVolunteers],
        captains: [...remoteCaptains, ...localCaptains],
      };
    }
  } catch {
    // Fallback to local
  }

  return {
    volunteers: localVolunteers,
    captains: localCaptains,
  };
}
