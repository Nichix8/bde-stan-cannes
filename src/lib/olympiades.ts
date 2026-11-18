import { supabase } from "@/lib/supabase";

export type Filiere2ACode = "STS2" | "ECG2" | "PSI" | "MP" | "BL2";

export type OlympiadesSportCode =
  | "volleyball"
  | "football"
  | "basketball"
  | "corde"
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
}

export interface SportRulesMeta {
  code: OlympiadesSportCode | "relais";
  label: string;
  shortLabel: string;
  arena: string;
  format: string;
  duration: string;
  pointsScale: number[];
  ruleSummary: string;
  provisional?: boolean;
  provisionalNote?: string;
}

export interface OlympiadesMatch {
  id: string;
  sport: OlympiadesSportCode;
  round: string;
  slot: string;
  court: string;
  teamA: Filiere2ACode;
  teamB: Filiere2ACode;
  restingTeam?: Filiere2ACode;
  scoreA: number;
  scoreB: number;
  mixiteA: boolean;
  mixiteB: boolean;
  status: MatchStatus;
  phase: "pool" | "final";
  finalistsConfirmed?: boolean;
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
  finalesPts: number;
  kopPts: number;
  totalPts: number;
  rank: number;
}

export const STATE_SCHEMA_VERSION = 2;

export interface OlympiadesLiveState {
  schemaVersion?: number;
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
  event: string;
  format: string;
  provisional?: boolean;
}

export interface BaremeRow {
  event: string;
  points: string;
  maxPoints: number;
  provisional?: boolean;
}

export interface VolunteerRoleRow {
  role: string;
  count: number;
  when: string;
  provisional?: boolean;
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
  title: "Olympiades 2e Année",
  dateLabel: "Samedi 21 novembre 2026",
  hoursLabel: "13h30 – 19h00 (Fin impérative à 19h00)",
  venueLabel: "Complexe Sportif Stanislas (Piste, 2 terrains Volley, 2 terrains Basket, 2 terrains Foot éclairés, Tir à la corde)",
  arrivalRule: "13h30 – 13h50 : Accueil, brief, échauffement, pointage des équipes et rappel des règles · Relais à 13h50",
  genderRule:
    "Sports co : si une équipe fait jouer une fille, l'équipe adverse doit aussi en faire jouer une · Relais : 2F + 2G (fille, garçon, fille, garçon) · Tir à la corde : 4F + 4G (filles puis garçons)",
  pointsRule:
    "Poules (Volley, Basket, Foot) : 3 / 1 / 0 pts · Finales : +3 pts bonus · Relais : 6 / 4 / 3 / 2 / 1 · Tir à la corde : 1 pt / duel gagné",
  closingNote: "18h20 – 18h35 : Comptage des points (Table de marque) · 18h35 – 19h00 : Remise des prix (fin impérative à 19h00)",
} as const;

export const FILIERES_2A: Filiere2ATeam[] = [
  {
    code: "STS2",
    label: "BTS",
    fullName: "BTS / STS2 (Sections Tech. Supérieures)",
    studentsCount: 27,
    femaleCount: 10,
    maleCount: 17,
    femalePct: 37.0,
    bdeMembers: 0,
  },
  {
    code: "BL2",
    label: "BL",
    fullName: "BL / BL2 (Lettres & Sciences Sociales)",
    studentsCount: 29,
    femaleCount: 20,
    maleCount: 9,
    femalePct: 69.0,
    bdeMembers: 14,
  },
  {
    code: "MP",
    label: "MPSI",
    fullName: "MPSI / MP (Mathématiques & Physique)",
    studentsCount: 31,
    femaleCount: 8,
    maleCount: 23,
    femalePct: 25.8,
    bdeMembers: 12,
  },
  {
    code: "PSI",
    label: "PCSI",
    fullName: "PCSI / PSI (Sciences de l'Ingénieur)",
    studentsCount: 31,
    femaleCount: 12,
    maleCount: 19,
    femalePct: 38.7,
    bdeMembers: 19,
  },
  {
    code: "ECG2",
    label: "ECG",
    fullName: "ECG / ECG2 (Économie & Gestion)",
    studentsCount: 42,
    femaleCount: 15,
    maleCount: 27,
    femalePct: 35.7,
    bdeMembers: 13,
  },
];

export const SPORTS_META: SportRulesMeta[] = [
  {
    code: "relais",
    label: "Relais (2F + 2G)",
    shortLabel: "Relais",
    arena: "Piste (1 course à 5 équipes)",
    format: "1 course à 5 équipes · 2 filles et 2 garçons (ordre : fille, garçon, fille, garçon)",
    duration: "13h50 – 14h00",
    pointsScale: [6, 4, 3, 2, 1],
    ruleSummary:
      "Ouvre la journée à 13h50. L'ordre d'arrivée donne les points (6, 4, 3, 2, 1) et sert aussi à départager les égalités au classement final.",
  },
  {
    code: "volleyball",
    label: "Volley (2 terrains)",
    shortLabel: "Volley",
    arena: "2 terrains en parallèle",
    format: "10 matchs de poule (2×4 min, 1 min pause, 3 min chgt) + Finale (15h00, 2×5 min)",
    duration: "14h00 – 15h15",
    pointsScale: [3, 1, 0],
    ruleSummary:
      "Chaque filière affronte les 4 autres sur 2 terrains en parallèle. Le nul est possible en poule. Finale 1er vs 2e à 15h00 (+3 pts bonus, en cas d'égalité : premier qui marque gagne).",
  },
  {
    code: "basketball",
    label: "Basket (2 terrains · provisoire)",
    shortLabel: "Basket",
    arena: "2 terrains : 5v5 & 4v4 (à confirmer)",
    format: "10 matchs de poule sur 2 terrains (5v5 & 4v4 · provisoire) + Finale à 16h15 (5v5, 2×5 min)",
    duration: "15h15 – 16h30",
    pointsScale: [3, 1, 0],
    ruleSummary:
      "Format provisoire en cours de validation (2 terrains : 5 contre 5 et 4 contre 4, 2 matchs par terrain). Poule en 2×4 min (1 min pause, 3 min chgt) ; finale 1er vs 2e à 16h15 (+3 pts bonus).",
    provisional: true,
    provisionalNote:
      "Basket non définitif : l'organisation exacte sur les deux terrains (5 contre 5 et 4 contre 4) reste à confirmer.",
  },
  {
    code: "football",
    label: "Foot (5v5 · 2 terrains)",
    shortLabel: "Foot",
    arena: "2 terrains éclairés (5v5)",
    format: "10 matchs de poule en 5 contre 5 (2×4 min, 1 min pause, 3 min chgt) + Finale à 17h30 (2×5 min)",
    duration: "16h30 – 17h45",
    pointsScale: [3, 1, 0],
    ruleSummary:
      "Chaque filière affronte les 4 autres en 5v5 sur 2 terrains éclairés. Nul possible en poule. Finale 1er vs 2e à 17h30 en 2×5 min (+3 pts bonus, pas de nul : premier qui marque gagne).",
  },
  {
    code: "corde",
    label: "Tir à la corde (20 duels)",
    shortLabel: "Tir à la corde",
    arena: "Corde centrale",
    format: "4 filles et 4 garçons/filière · 20 duels (~1 min 45/duel : 10 affiches, filles puis garçons)",
    duration: "17h45 – 18h20",
    pointsScale: [1],
    ruleSummary:
      "Clôture les épreuves : chaque filière affronte les 4 autres, filles contre filles puis garçons contre garçons. Pas de finale. 1 point par duel gagné (max 8 pts/filière).",
  },
];

export const OLYMPIADES_SCHEDULE: ScheduleRow[] = [
  {
    time: "13h30 – 13h50",
    event: "Accueil, brief, échauffement",
    format: "Pointage des équipes et rappel des règles",
  },
  {
    time: "13h50 – 14h00",
    event: "Relais",
    format: "1 course à 5 équipes (2 filles, 2 garçons : fille, garçon, fille, garçon)",
  },
  {
    time: "14h00 – 15h15",
    event: "Volley",
    format: "10 matchs de poule sur 2 terrains (2×4 min + 1 min pause + 3 min chgt), finale à 15h00 (2×5 min)",
  },
  {
    time: "15h15 – 16h30",
    event: "Basket",
    format: "10 matchs de poule sur 2 terrains (5v5 & 4v4 · provisoire), finale à 16h15 (2×5 min)",
    provisional: true,
  },
  {
    time: "16h30 – 17h45",
    event: "Foot",
    format: "10 matchs de poule sur 2 terrains éclairés (5v5, 2×4 min), finale à 17h30 (2×5 min)",
  },
  {
    time: "17h45 – 18h20",
    event: "Tir à la corde",
    format: "20 duels (4 filles et 4 garçons/filière, 10 affiches filles puis garçons)",
  },
  {
    time: "18h20 – 18h35",
    event: "Comptage des points",
    format: "Table de marque",
  },
  {
    time: "18h35 – 19h00",
    event: "Remise des prix",
    format: "Fin impérative à 19h00",
  },
];

export const OLYMPIADES_BAREME: BaremeRow[] = [
  { event: "Foot", points: "Victoire 3, nul 1, défaite 0", maxPoints: 12 },
  { event: "Basket", points: "Victoire 3, nul 1, défaite 0", maxPoints: 12, provisional: true },
  { event: "Volley", points: "Victoire 3, nul 1, défaite 0", maxPoints: 12 },
  { event: "Relais", points: "6, 4, 3, 2, 1 du 1er au 5e", maxPoints: 6 },
  { event: "Tir à la corde", points: "1 point par duel gagné", maxPoints: 8 },
  { event: "Finales de foot, basket et volley", points: "3 points bonus pour le vainqueur de chaque finale", maxPoints: 9 },
];

export const OLYMPIADES_COMMON_RULES = [
  {
    title: "Mixité au foot, au basket et au volley",
    body: "Si une équipe fait jouer une fille, l'équipe adverse doit aussi en faire jouer une. Les capitaines annoncent leur composition à l'arbitre (désigné au préalable) avant le coup d'envoi.",
  },
  {
    title: "Relais & Tir à la corde",
    body: "Relais (13h50) : 2 filles et 2 garçons par équipe dans l'ordre fille, garçon, fille, garçon ; le classement du relais départage les égalités finales. Tir à la corde (17h45) : 4 filles et 4 garçons par filière (duels filles puis garçons, 1 pt par duel gagné).",
  },
  {
    title: "Tenue de l'horaire (aucune marge)",
    body: "1) Le chrono tourne sans arrêt, sauf blessure. 2) Les équipes du match suivant attendent au bord du terrain avant le coup de sifflet final. 3) Aucun échauffement sur le terrain entre deux matchs.",
  },
  {
    title: "Départages & Finales (Volley, Basket, Foot)",
    body: "Les deux premières filières de la poule jouent la finale. En cas d'égalité en poule : différence de buts/points marqués, puis résultat du match entre les deux équipes. En finale, pas de match nul : en cas d'égalité, le premier qui marque gagne (+3 points bonus au général).",
  },
] as const;

export const OLYMPIADES_VOLUNTEER_ROLES: VolunteerRoleRow[] = [
  { role: "Arbitres de volley", count: 2, when: "14h00 – 15h15" },
  { role: "Arbitres de basket", count: 2, when: "15h15 – 16h30", provisional: true },
  { role: "Arbitres de foot", count: 2, when: "16h30 – 17h45" },
  { role: "Juge du tir à la corde", count: 1, when: "17h45 – 18h20" },
  { role: "Maître du temps", count: 1, when: "Toute la journée, lance et arrête les matchs au sifflet (Sacha s'en occupe)" },
  { role: "Table de marque", count: 1, when: "Toute la journée, saisit les scores au fur et à mesure" },
];

type MatchSpec = {
  id: string;
  slot: string;
  court: string;
  round: string;
  teamA: Filiere2ACode;
  teamB: Filiere2ACode;
  restingTeam?: Filiere2ACode;
};

const VOLLEY_SPECS: MatchSpec[] = [
  { id: "VB-01", slot: "14h00", court: "Terrain 1", round: "Poule · Tour 1", teamA: "STS2", teamB: "PSI", restingTeam: "ECG2" },
  { id: "VB-02", slot: "14h00", court: "Terrain 2", round: "Poule · Tour 1", teamA: "BL2", teamB: "MP", restingTeam: "ECG2" },
  { id: "VB-03", slot: "14h12", court: "Terrain 1", round: "Poule · Tour 2", teamA: "STS2", teamB: "BL2", restingTeam: "PSI" },
  { id: "VB-04", slot: "14h12", court: "Terrain 2", round: "Poule · Tour 2", teamA: "MP", teamB: "ECG2", restingTeam: "PSI" },
  { id: "VB-05", slot: "14h24", court: "Terrain 1", round: "Poule · Tour 3", teamA: "STS2", teamB: "ECG2", restingTeam: "MP" },
  { id: "VB-06", slot: "14h24", court: "Terrain 2", round: "Poule · Tour 3", teamA: "BL2", teamB: "PSI", restingTeam: "MP" },
  { id: "VB-07", slot: "14h36", court: "Terrain 1", round: "Poule · Tour 4", teamA: "STS2", teamB: "MP", restingTeam: "BL2" },
  { id: "VB-08", slot: "14h36", court: "Terrain 2", round: "Poule · Tour 4", teamA: "PSI", teamB: "ECG2", restingTeam: "BL2" },
  { id: "VB-09", slot: "14h48", court: "Terrain 1", round: "Poule · Tour 5", teamA: "BL2", teamB: "ECG2", restingTeam: "STS2" },
  { id: "VB-10", slot: "14h48", court: "Terrain 2", round: "Poule · Tour 5", teamA: "MP", teamB: "PSI", restingTeam: "STS2" },
];

const BASKET_SPECS: MatchSpec[] = [
  { id: "BK-01", slot: "15h15", court: "Terrain 5v5", round: "Poule · Tour 1", teamA: "ECG2", teamB: "STS2", restingTeam: "MP" },
  { id: "BK-02", slot: "15h15", court: "Terrain 4v4", round: "Poule · Tour 1", teamA: "BL2", teamB: "PSI", restingTeam: "MP" },
  { id: "BK-03", slot: "15h27", court: "Terrain 5v5", round: "Poule · Tour 2", teamA: "STS2", teamB: "BL2", restingTeam: "PSI" },
  { id: "BK-04", slot: "15h27", court: "Terrain 4v4", round: "Poule · Tour 2", teamA: "MP", teamB: "ECG2", restingTeam: "PSI" },
  { id: "BK-05", slot: "15h39", court: "Terrain 5v5", round: "Poule · Tour 3", teamA: "BL2", teamB: "MP", restingTeam: "ECG2" },
  { id: "BK-06", slot: "15h39", court: "Terrain 4v4", round: "Poule · Tour 3", teamA: "STS2", teamB: "PSI", restingTeam: "ECG2" },
  { id: "BK-07", slot: "15h51", court: "Terrain 5v5", round: "Poule · Tour 4", teamA: "MP", teamB: "PSI", restingTeam: "STS2" },
  { id: "BK-08", slot: "15h51", court: "Terrain 4v4", round: "Poule · Tour 4", teamA: "BL2", teamB: "ECG2", restingTeam: "STS2" },
  { id: "BK-09", slot: "16h03", court: "Terrain 5v5", round: "Poule · Tour 5", teamA: "PSI", teamB: "ECG2", restingTeam: "BL2" },
  { id: "BK-10", slot: "16h03", court: "Terrain 4v4", round: "Poule · Tour 5", teamA: "STS2", teamB: "MP", restingTeam: "BL2" },
];

const FOOT_SPECS: MatchSpec[] = [
  { id: "FT-01", slot: "16h30", court: "Terrain 1", round: "Poule · Tour 1", teamA: "BL2", teamB: "ECG2", restingTeam: "STS2" },
  { id: "FT-02", slot: "16h30", court: "Terrain 2", round: "Poule · Tour 1", teamA: "MP", teamB: "PSI", restingTeam: "STS2" },
  { id: "FT-03", slot: "16h42", court: "Terrain 1", round: "Poule · Tour 2", teamA: "STS2", teamB: "MP", restingTeam: "BL2" },
  { id: "FT-04", slot: "16h42", court: "Terrain 2", round: "Poule · Tour 2", teamA: "PSI", teamB: "ECG2", restingTeam: "BL2" },
  { id: "FT-05", slot: "16h54", court: "Terrain 1", round: "Poule · Tour 3", teamA: "STS2", teamB: "ECG2", restingTeam: "MP" },
  { id: "FT-06", slot: "16h54", court: "Terrain 2", round: "Poule · Tour 3", teamA: "BL2", teamB: "PSI", restingTeam: "MP" },
  { id: "FT-07", slot: "17h06", court: "Terrain 1", round: "Poule · Tour 4", teamA: "STS2", teamB: "BL2", restingTeam: "PSI" },
  { id: "FT-08", slot: "17h06", court: "Terrain 2", round: "Poule · Tour 4", teamA: "MP", teamB: "ECG2", restingTeam: "PSI" },
  { id: "FT-09", slot: "17h18", court: "Terrain 1", round: "Poule · Tour 5", teamA: "STS2", teamB: "PSI", restingTeam: "ECG2" },
  { id: "FT-10", slot: "17h18", court: "Terrain 2", round: "Poule · Tour 5", teamA: "BL2", teamB: "MP", restingTeam: "ECG2" },
];

const CORDE_AFFICHES: { teamA: Filiere2ACode; teamB: Filiere2ACode }[] = [
  { teamA: "STS2", teamB: "BL2" },
  { teamA: "MP", teamB: "PSI" },
  { teamA: "ECG2", teamB: "STS2" },
  { teamA: "BL2", teamB: "MP" },
  { teamA: "PSI", teamB: "ECG2" },
  { teamA: "STS2", teamB: "MP" },
  { teamA: "BL2", teamB: "PSI" },
  { teamA: "MP", teamB: "ECG2" },
  { teamA: "STS2", teamB: "PSI" },
  { teamA: "ECG2", teamB: "BL2" },
];

const CORDE_SPECS: MatchSpec[] = CORDE_AFFICHES.flatMap((pair, idx) => [
  {
    id: `TC-${String(idx * 2 + 1).padStart(2, "0")}`,
    slot: `#${idx + 1} F`,
    court: "Filles",
    round: `Affiche ${idx + 1} · Filles`,
    teamA: pair.teamA,
    teamB: pair.teamB,
  },
  {
    id: `TC-${String(idx * 2 + 2).padStart(2, "0")}`,
    slot: `#${idx + 1} G`,
    court: "Garçons",
    round: `Affiche ${idx + 1} · Garçons`,
    teamA: pair.teamA,
    teamB: pair.teamB,
  },
]);

function buildSportMatches(
  sport: OlympiadesSportCode,
  specs: MatchSpec[],
  finalSpec?: { id: string; slot: string; court: string },
): OlympiadesMatch[] {
  const poolMatches: OlympiadesMatch[] = specs.map((s) => ({
    id: s.id,
    sport,
    round: s.round,
    slot: s.slot,
    court: s.court,
    teamA: s.teamA,
    teamB: s.teamB,
    ...(s.restingTeam ? { restingTeam: s.restingTeam } : {}),
    scoreA: 0,
    scoreB: 0,
    mixiteA: true,
    mixiteB: true,
    status: "upcoming",
    phase: "pool",
  }));

  if (!finalSpec) return poolMatches;

  const firstTeam = specs[0]?.teamA ?? "STS2";
  const secondTeam = specs[0]?.teamB ?? "BL2";

  const finalMatch: OlympiadesMatch = {
    id: finalSpec.id,
    sport,
    round: "Finale (1er vs 2e · +3 pts)",
    slot: finalSpec.slot,
    court: finalSpec.court,
    teamA: firstTeam,
    teamB: secondTeam,
    scoreA: 0,
    scoreB: 0,
    mixiteA: true,
    mixiteB: true,
    status: "upcoming",
    phase: "final",
    finalistsConfirmed: false,
  };

  return [...poolMatches, finalMatch];
}

export const INITIAL_MATCHES: OlympiadesMatch[] = [
  ...buildSportMatches("volleyball", VOLLEY_SPECS, {
    id: "VB-FINAL",
    slot: "15h00",
    court: "Terrain 1",
  }),
  ...buildSportMatches("basketball", BASKET_SPECS, {
    id: "BK-FINAL",
    slot: "16h15",
    court: "Terrain 5v5",
  }),
  ...buildSportMatches("football", FOOT_SPECS, {
    id: "FT-FINAL",
    slot: "17h30",
    court: "Terrain 1",
  }),
  ...buildSportMatches("corde", CORDE_SPECS),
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
    schemaVersion: STATE_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    announcement:
      "Samedi 21 novembre (13h30 – 19h00, fin impérative à 19h00) · Accueil 13h30, Relais à 13h50 (F-G-F-G), Volley 14h00, Basket 15h15 (2 terrains provisoire), Foot 16h30, Tir à la corde 17h45 (20 duels). En cas d'égalité au classement final, le relais départage.",
    autoComputeFromPools: true,
    matches: INITIAL_MATCHES.map((m) => ({ ...m })),
    manualSportPoints,
    trackAndBonusPoints,
  };
}

function headToHeadComparison(
  sportMatches: OlympiadesMatch[],
  teamA: Filiere2ACode,
  teamB: Filiere2ACode,
): number {
  let diff = 0;
  for (const m of sportMatches) {
    if (m.teamA === teamA && m.teamB === teamB) {
      if (m.scoreA > m.scoreB) diff -= 1;
      else if (m.scoreB > m.scoreA) diff += 1;
    } else if (m.teamA === teamB && m.teamB === teamA) {
      if (m.scoreB > m.scoreA) diff -= 1;
      else if (m.scoreA > m.scoreB) diff += 1;
    }
  }
  return diff;
}

/**
 * Calcule le classement de poule d'un sport :
 * - Volley / Basket / Foot : Victoire = 3 pts | Nul = 1 pt | Défaite = 0 pt.
 *   Départage : points, différence de buts/points, résultat entre les deux équipes.
 * - Tir à la corde : 1 pt par duel gagné (pas de finale).
 */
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
    const poolPoints =
      sport === "corde" ? r.won * 1 : r.won * 3 + r.drawn * 1;
    return {
      ...r,
      diff,
      poolPoints,
    };
  });

  rows.sort((a, b) => {
    if (b.poolPoints !== a.poolPoints) return b.poolPoints - a.poolPoints;
    if (b.diff !== a.diff) return b.diff - a.diff;
    const h2h = headToHeadComparison(sportMatches, a.team, b.team);
    if (h2h !== 0) return h2h;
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
    STS2: 0,
    ECG2: 0,
    PSI: 0,
    MP: 0,
    BL2: 0,
  };

  const playedPool = matches.filter(
    (m) => m.sport === sport && m.phase === "pool" && m.status !== "upcoming",
  );
  if (playedPool.length === 0) {
    return result;
  }

  const standings = computePoolStandings(matches, sport);
  for (const row of standings) {
    result[row.team] = row.poolPoints;
  }

  return result;
}

export function deriveFinalesBonusPoints(
  matches: OlympiadesMatch[],
): Record<Filiere2ACode, number> {
  const result: Record<Filiere2ACode, number> = {
    STS2: 0,
    ECG2: 0,
    PSI: 0,
    MP: 0,
    BL2: 0,
  };

  for (const sport of ["volleyball", "basketball", "football"] as const) {
    const finalMatch = matches.find(
      (m) => m.sport === sport && m.phase === "final" && m.status === "completed",
    );
    if (!finalMatch) continue;
    if (finalMatch.scoreA > finalMatch.scoreB) {
      result[finalMatch.teamA] = (result[finalMatch.teamA] ?? 0) + 3;
    } else if (finalMatch.scoreB > finalMatch.scoreA) {
      result[finalMatch.teamB] = (result[finalMatch.teamB] ?? 0) + 3;
    }
  }

  return result;
}

export function computeGeneralStandings(
  state: OlympiadesLiveState,
): GeneralStandingRow[] {
  const autoFoot = deriveSportPlacementPoints(state.matches, "football");
  const autoVolley = deriveSportPlacementPoints(state.matches, "volleyball");
  const autoBasket = deriveSportPlacementPoints(state.matches, "basketball");
  const autoCorde = deriveSportPlacementPoints(state.matches, "corde");
  const autoFinales = deriveFinalesBonusPoints(state.matches);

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
    const volleyballPts = state.autoComputeFromPools
      ? manual.volleyball > 0
        ? manual.volleyball
        : autoVolley[code]
      : manual.volleyball;
    const basketballPts = state.autoComputeFromPools
      ? manual.basketball > 0
        ? manual.basketball
        : autoBasket[code]
      : manual.basketball;

    const relaisPts = Number(track.relais) || 0;
    const cordePts =
      Number(track.corde) > 0 ? Number(track.corde) : autoCorde[code];
    const finalesPts = state.autoComputeFromPools ? autoFinales[code] : 0;
    const kopPts = Number(track.kop) || 0;
    const pingpongPts = Number(manual.pingpong) || 0;

    const totalPts =
      footballPts +
      volleyballPts +
      basketballPts +
      relaisPts +
      cordePts +
      finalesPts +
      kopPts +
      pingpongPts;

    return {
      team: code,
      meta,
      footballPts,
      basketballPts,
      volleyballPts,
      pingpongPts,
      relaisPts,
      cordePts,
      finalesPts,
      kopPts,
      totalPts,
      rank: 1,
    };
  });

  // Tie-breaker: En cas d'égalité au classement final, la filière la mieux classée au relais passe devant.
  rows.sort((a, b) => {
    if (b.totalPts !== a.totalPts) return b.totalPts - a.totalPts;
    if (b.relaisPts !== a.relaisPts) return b.relaisPts - a.relaisPts;
    return a.team.localeCompare(b.team);
  });

  let currentRank = 1;
  return rows.map((row, idx) => {
    if (idx > 0) {
      const prev = rows[idx - 1]!;
      if (row.totalPts < prev.totalPts || row.relaisPts < prev.relaisPts) {
        currentRank = idx + 1;
      }
    }
    return {
      ...row,
      rank: currentRank,
    };
  });
}

const LOCAL_STORAGE_STATE_KEY = "bde_olympiades_2a_state_v4";
const LOCAL_STORAGE_VOLUNTEERS_KEY = "bde_olympiades_2a_volunteers_v2";
const LOCAL_STORAGE_CAPTAINS_KEY = "bde_olympiades_2a_captains_v2";
export const INTERNAL_RESOURCE_STATE_SUBJECT = "__OLYMPIADES_2A_STATE__";

export function readLocalOlympiadesState(): OlympiadesLiveState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OlympiadesLiveState;
    if (
      !parsed ||
      !Array.isArray(parsed.matches) ||
      parsed.schemaVersion !== STATE_SCHEMA_VERSION
    ) {
      return null;
    }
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
      if (
        remoteState &&
        Array.isArray(remoteState.matches) &&
        remoteState.schemaVersion === STATE_SCHEMA_VERSION
      ) {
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
    schemaVersion: STATE_SCHEMA_VERSION,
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

/**
 * Enregistre une réponse de formulaire SANS connexion requise (user_id nullable).
 */
export async function submitOlympiadesForm(
  formId: "olympiades-2a-benevoles" | "olympiades-2a-capitaines" | string,
  payload: VolunteerSubmission | CaptainSubmission | Record<string, unknown>,
  userId?: string | null,
): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      const storageKey =
        formId === "olympiades-2a-benevoles"
          ? LOCAL_STORAGE_VOLUNTEERS_KEY
          : formId === "olympiades-2a-capitaines"
            ? LOCAL_STORAGE_CAPTAINS_KEY
            : `bde_form_${formId}`;
      const existingRaw = window.localStorage.getItem(storageKey);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.unshift({
        ...payload,
        id: (payload as { id?: string }).id ?? `local-${Date.now()}`,
      });
      window.localStorage.setItem(storageKey, JSON.stringify(existing));
    } catch {
      // Ignore storage errors
    }
  }

  // Send to form_submissions (public insert policy). Errors are surfaced so the
  // user never sees a fake success.
  const { error } = await (supabase as any).from("form_submissions").insert({
    form_id: formId,
    user_id: userId ?? null,
    answers: payload,
  });
  if (error) {
    console.error("form_submissions insert failed:", error.message);
    throw new Error("L'envoi a échoué. Vérifie ta connexion et réessaie.");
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

      const seenV = new Set<string>();
      const mergedV = [...remoteVolunteers, ...localVolunteers].filter((v) => {
        const key = `${v.firstName}-${v.lastName}-${v.phone}`.toLowerCase();
        if (seenV.has(key)) return false;
        seenV.add(key);
        return true;
      });

      const seenC = new Set<string>();
      const mergedC = [...remoteCaptains, ...localCaptains].filter((c) => {
        const key = `${c.filiere}-${c.captainName}`.toLowerCase();
        if (seenC.has(key)) return false;
        seenC.add(key);
        return true;
      });

      return {
        volunteers: mergedV,
        captains: mergedC,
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
