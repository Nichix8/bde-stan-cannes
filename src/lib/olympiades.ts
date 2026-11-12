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
  colorName: string;
  badgeClass: string;
  dotColor: string;
}

export interface SportRulesMeta {
  code: OlympiadesSportCode | "relais" | "kop";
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
  restingTeam?: Filiere2ACode;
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
  volleyball: string;
  football: string;
  basketball: string;
  corde: string;
  relais: string;
  trackAndRope?: string; // backwards compatibility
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
  hoursLabel: "13h00 – 19h00 (Début tournoi 13h30)",
  venueLabel: "Complexe Sportif Stanislas (Terrain Volley, Terrains Foot & Basket, Pelouse Corde, Piste 3 Couloirs)",
  arrivalRule: "Accueil & émargement dès 13h00 avec pancartes / affiches par classe",
  genderRule: "Minimum 2 filles par équipe sur le terrain sur chaque épreuve",
  pointsRule: "Victoire : 3 pts · Égalité : 1 pt · Défaite : 0 pt",
  closingNote: "Pause et grande finale pour chaque sport, Grand Relais à 18h40 et remise des prix à 19h00",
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
    colorName: "Ardoise & Argent",
    badgeClass: "border-slate-500/40 bg-slate-500/15 text-slate-700 dark:text-slate-300",
    dotColor: "#475569",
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
    colorName: "Or & Ambre",
    badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300",
    dotColor: "#D97706",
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
    colorName: "Vert Émeraude",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    dotColor: "#059669",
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
    colorName: "Bleu Royal",
    badgeClass: "border-blue-500/40 bg-blue-500/15 text-blue-700 dark:text-blue-300",
    dotColor: "#2563EB",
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
    colorName: "Bordeaux",
    badgeClass: "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300",
    dotColor: "#E11D48",
  },
];

export const SPORTS_META: SportRulesMeta[] = [
  {
    code: "volleyball",
    label: "Volleyball (4v4)",
    shortLabel: "Volleyball",
    arena: "Terrain Volley",
    format: "5 équipes de 4 (4v4) · 10 matchs + Finale (1er vs 2e)",
    duration: "13h30 – 15h40 (21 pts sec · 10 min/match)",
    pointsScale: [12, 9, 6, 3, 0],
    ruleSummary: "10 matchs en rotation express de 10 min (set sec 21 pts) de 13h30 à 15h15. Pause et Finale 1er vs 2e de 15h15 à 15h40. Min. 2 filles/équipe.",
  },
  {
    code: "football",
    label: "Football (5v5)",
    shortLabel: "Football",
    arena: "Terrain Foot",
    format: "5 équipes de 5 (5v5) · 10 matchs + Finale (20 min)",
    duration: "15h45 – 17h45 (10 min / match)",
    pointsScale: [12, 9, 6, 3, 0],
    ruleSummary: "Simultané avec le Basket de 15h45 à 17h15 (10 matchs de 10 min selon la grille de rotation). Pause et Finale 1er vs 2e (20 min) de 17h15 à 17h45. Min. 2 filles.",
  },
  {
    code: "basketball",
    label: "Basketball (4v4)",
    shortLabel: "Basketball",
    arena: "Terrain Basket",
    format: "5 équipes de 4 (4v4) · 10 matchs + Finale (1er vs 2e)",
    duration: "15h45 – 17h45 (10 min / match)",
    pointsScale: [12, 9, 6, 3, 0],
    ruleSummary: "Simultané avec le Foot de 15h45 à 17h15 (10 matchs de 10 min). Pause et Finale 1er vs 2e de 17h15 à 17h45. Min. 2 filles.",
  },
  {
    code: "corde",
    label: "Tir à la corde",
    shortLabel: "Tir à la corde",
    arena: "Pelouse Centrale",
    format: "5 équipes · 10 duels 1v1 + Grande Finale",
    duration: "18h00 – 18h40",
    pointsScale: [12, 9, 6, 3, 0],
    ruleSummary: "ÉPREUVE SÉPARÉE DU RELAIS. Affrontement de chaque équipe en duel 1v1 direct. Les 2 équipes avec le plus de points s'affrontent en Grande Finale. Min. 2 filles.",
  },
  {
    code: "relais",
    label: "Grand Relais (3 couloirs)",
    shortLabel: "Grand Relais",
    arena: "Piste de course (3 couloirs)",
    format: "5 équipes de 4 relayeurs · 2 séries (3 puis 2 équipes)",
    duration: "18h40 – 19h00",
    pointsScale: [12, 9, 6, 3, 0],
    ruleSummary: "ÉPREUVE SÉPARÉE DU TIR À LA CORDE. 3 équipes en même temps (Série 1) puis les 2 autres équipes (Série 2) sur nos 3 couloirs. Classement final au chronomètre. Min. 2 filles.",
  },
];

export const OLYMPIADES_SCHEDULE: ScheduleRow[] = [
  {
    time: "13h00 – 13h30",
    duration: "30'",
    phase: "Accueil, Émargement & Briefing",
    volleyball: "Échauffement & vérification min. 2 filles",
    football: "Pointage des 5 équipes (BTS, ECG, PCSI, MPSI, BL)",
    basketball: "Rappel du règlement & présentation pancartes",
    corde: "Préparation pelouse centrale & ligne de traction",
    relais: "Installation des 3 couloirs de piste & témoins",
    trackAndRope: "Préparation pelouse & 3 couloirs piste",
  },
  {
    time: "13h30 – 15h15",
    duration: "1h45",
    phase: "🏐 Tournoi VOLLEYBALL (Rotation express)",
    volleyball: "10 matchs en rotation express (10 min/match · 21 pts sec)",
    football: "Repos & soutien des équipes Volley",
    basketball: "Repos & soutien des équipes Volley",
    corde: "Pelouse libre",
    relais: "Piste libre échauffement",
    trackAndRope: "Piste libre échauffement",
  },
  {
    time: "15h15 – 15h40",
    duration: "25'",
    phase: "⏸️ Pause et FINALE VOLLEY (1er vs 2e)",
    volleyball: "Grande Finale Volley : 1er du classement vs 2e",
    football: "Échauffement terrain Foot",
    basketball: "Échauffement terrain Basket",
    corde: "Pause",
    relais: "Pause",
    trackAndRope: "Pause générale",
  },
  {
    time: "15h45 – 17h15",
    duration: "1h30",
    phase: "⚽ FOOT & 🏀 BASKET (Simultané - 10 min/match)",
    volleyball: "Ravitaillement intermédiaire & repos",
    football: "10 matchs de Foot (5v5) selon grille de rotation",
    basketball: "10 matchs de Basket (4v4) selon grille de rotation",
    corde: "Repos des équipes",
    relais: "Repos des relayeurs",
    trackAndRope: "Repos des tireurs & relayeurs",
  },
  {
    time: "17h15 – 17h45",
    duration: "30'",
    phase: "⏸️ Pause et FINALES Foot & Basket (1er vs 2e)",
    volleyball: "Calculs classements provisoires",
    football: "Grande Finale Foot (1er vs 2e du classement - 20 min)",
    basketball: "Grande Finale Basket (1er vs 2e du classement)",
    corde: "Mise en place de la corde & traçage ligne centrale",
    relais: "Briefing témoins & assignation des couloirs (3 tracks)",
    trackAndRope: "Mise en place corde & piste 3 couloirs",
  },
  {
    time: "18h00 – 18h40",
    duration: "40'",
    phase: "🪢 TIR À LA CORDE (Épreuve séparée)",
    volleyball: "Toute la promo réunie sur la pelouse centrale",
    football: "Toute la promo réunie sur la pelouse centrale",
    basketball: "Toute la promo réunie sur la pelouse centrale",
    corde: "10 duels 1v1 (toutes équipes) + Grande Finale (1er vs 2e)",
    relais: "Échauffement spécifique des relayeurs",
    trackAndRope: "Duels 1v1 corde + Finale",
  },
  {
    time: "18h40 – 19h00",
    duration: "20'",
    phase: "🏃 GRAND RELAIS (Épreuve séparée · 3 couloirs)",
    volleyball: "Haie d'honneur autour de la piste",
    football: "Haie d'honneur autour de la piste",
    basketball: "Haie d'honneur autour de la piste",
    corde: "Rangement de la corde de traction",
    relais: "Série 1 (3 équipes en même temps) puis Série 2 (2 équipes)",
    trackAndRope: "Grand Relais (3 couloirs)",
  },
  {
    time: "19h00 – 19h30",
    duration: "30'",
    phase: "🏆 Remise des prix & Goûter de clôture",
    volleyball: "Zone centrale : proclamation du classement général",
    football: "Remise du trophée des Olympiades à la classe gagnante",
    basketball: "Goûter & ravitaillement collectif offert par le BDE",
    corde: "Photo officielle de la promotion 2A",
    relais: "Rangement collectif du stade",
    trackAndRope: "Podium & Ravitaillement",
  },
];

/**
 * Grille officielle des 10 affrontements (Document Football / Multi-Sports)
 * Équipes : BTS (1), ECG (2), PCSI (3), MPSI (4), BL (5)
 *
 * M1: BTS vs ECG (Repos: BL)
 * M2: PCSI vs MPSI (Repos: BL)
 * M3: BL vs BTS (Repos: MPSI)
 * M4: ECG vs PCSI (Repos: MPSI)
 * M5: MPSI vs BL (Repos: ECG)
 * M6: BTS vs PCSI (Repos: ECG)
 * [Pause collective 15 min]
 * M7: ECG vs MPSI (Repos: BTS)
 * M8: PCSI vs BL (Repos: BTS)
 * M9: MPSI vs BTS (Repos: PCSI)
 * M10: BL vs ECG (Repos: PCSI)
 */
export const OFFICIAL_PAIRINGS: {
  matchNum: number;
  teamA: Filiere2ACode;
  teamB: Filiere2ACode;
  restingTeam: Filiere2ACode;
}[] = [
  { matchNum: 1, teamA: "STS2", teamB: "ECG2", restingTeam: "BL2" },
  { matchNum: 2, teamA: "PSI", teamB: "MP", restingTeam: "BL2" },
  { matchNum: 3, teamA: "BL2", teamB: "STS2", restingTeam: "MP" },
  { matchNum: 4, teamA: "ECG2", teamB: "PSI", restingTeam: "MP" },
  { matchNum: 5, teamA: "MP", teamB: "BL2", restingTeam: "ECG2" },
  { matchNum: 6, teamA: "STS2", teamB: "PSI", restingTeam: "ECG2" },
  { matchNum: 7, teamA: "ECG2", teamB: "MP", restingTeam: "STS2" },
  { matchNum: 8, teamA: "PSI", teamB: "BL2", restingTeam: "STS2" },
  { matchNum: 9, teamA: "MP", teamB: "STS2", restingTeam: "PSI" },
  { matchNum: 10, teamA: "BL2", teamB: "ECG2", restingTeam: "PSI" },
];

const VOLLEY_SLOTS = [
  "13h35",
  "13h45",
  "13h55",
  "14h05",
  "14h15",
  "14h25",
  "14h45",
  "14h55",
  "15h05",
  "15h15",
];

const FOOT_BASKET_SLOTS = [
  "15h45",
  "15h54",
  "16h03",
  "16h12",
  "16h21",
  "16h30",
  "16h49",
  "16h58",
  "17h07",
  "17h15",
];

const CORDE_SLOTS = [
  "18h00",
  "18h03",
  "18h06",
  "18h09",
  "18h12",
  "18h15",
  "18h18",
  "18h21",
  "18h24",
  "18h27",
];

function buildSportMatches(
  prefix: string,
  sport: OlympiadesSportCode,
  court: string,
  slots: string[],
  finaleSlot: string,
): OlympiadesMatch[] {
  const poolMatches: OlympiadesMatch[] = OFFICIAL_PAIRINGS.map((p, idx) => ({
    id: `${prefix}-${String(idx + 1).padStart(2, "0")}`,
    sport,
    round: `Match ${idx + 1}`,
    slot: slots[idx] ?? "14h00",
    court,
    teamA: p.teamA,
    teamB: p.teamB,
    restingTeam: p.restingTeam,
    scoreA: 0,
    scoreB: 0,
    mixiteA: true,
    mixiteB: true,
    status: "upcoming",
    phase: "pool",
  }));

  const finalMatch: OlympiadesMatch = {
    id: `${prefix}-FINAL`,
    sport,
    round: "Grande Finale (1er vs 2e)",
    slot: finaleSlot,
    court,
    teamA: OFFICIAL_PAIRINGS[0]!.teamA,
    teamB: OFFICIAL_PAIRINGS[0]!.teamB,
    scoreA: 0,
    scoreB: 0,
    mixiteA: true,
    mixiteB: true,
    status: "upcoming",
    phase: "final",
  };

  return [...poolMatches, finalMatch];
}

export const INITIAL_MATCHES: OlympiadesMatch[] = [
  ...buildSportMatches("VB", "volleyball", "Terrain Volley (21 pts sec)", VOLLEY_SLOTS, "15h25"),
  ...buildSportMatches("FT", "football", "Terrain Foot (5v5)", FOOT_BASKET_SLOTS, "17h25"),
  ...buildSportMatches("BK", "basketball", "Terrain Basket (4v4)", FOOT_BASKET_SLOTS, "17h25"),
  ...buildSportMatches("TC", "corde", "Pelouse Centrale (Duels 1v1)", CORDE_SLOTS, "18h35"),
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
    announcement:
      "Accueil dès 13h00 avec vos pancartes de classe. Début du Volley à 13h30. Minimum 2 filles par équipe sur chaque terrain. Barème officiel : Victoire = 3 pts / Nul = 1 pt / Défaite = 0 pt.",
    autoComputeFromPools: true,
    matches: INITIAL_MATCHES.map((m) => ({ ...m })),
    manualSportPoints,
    trackAndBonusPoints,
  };
}

/**
 * Calcule le classement de poule d'un sport selon le barème officiel du document :
 * Victoire = 3 pts | Égalité = 1 pt | Défaite = 0 pt.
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
    // Official scale from document: Victoire = 3 pts, Nul = 1 pt, Défaite = 0 pt
    const poolPoints = r.won * 3 + r.drawn * 1;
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
    STS2: 0,
    ECG2: 0,
    PSI: 0,
    MP: 0,
    BL2: 0,
  };

  const playedMatches = matches.filter(
    (m) => m.sport === sport && m.status !== "upcoming",
  );
  if (playedMatches.length === 0) {
    return result;
  }

  const standings = computePoolStandings(matches, sport);
  for (const row of standings) {
    result[row.team] = row.poolPoints;
  }

  // Bonus for final match winner if completed
  const finalMatch = matches.find(
    (m) => m.sport === sport && m.phase === "final" && m.status === "completed",
  );
  if (finalMatch) {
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

    // Relais and Tir à la corde are TWO SEPARATE THINGS:
    const relaisPts = Number(track.relais) || 0;
    const cordePts =
      Number(track.corde) > 0 ? Number(track.corde) : autoCorde[code];
    const kopPts = Number(track.kop) || 0;
    const pingpongPts = Number(manual.pingpong) || 0;

    const totalPts =
      footballPts +
      volleyballPts +
      basketballPts +
      relaisPts +
      cordePts +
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

const LOCAL_STORAGE_STATE_KEY = "bde_olympiades_2a_state_v3";
const LOCAL_STORAGE_VOLUNTEERS_KEY = "bde_olympiades_2a_volunteers_v2";
const LOCAL_STORAGE_CAPTAINS_KEY = "bde_olympiades_2a_captains_v2";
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
