import { supabase } from "@/lib/supabase";

export type Filiere2ACode = "MP" | "PSI" | "ECG2" | "BL2" | "STS2";

export type OlympiadesSportCode =
  | "football"
  | "volleyball"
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
  volleyball: string;
  basketball: string;
  trackAndRope: string;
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
  hoursLabel: "13h30 – 17h30",
  venueLabel: "Complexe Sportif Stanislas (Piste 400m, Terrains Foot, Volley & Basket)",
  arrivalRule: "Arrivée à 13h30 avec pancartes / affiches par classe",
  genderRule: "Minimum 2 filles par équipe sur le terrain",
  pointsRule: "Victoire : 2 pts · Égalité : 1 pt · Défaite : 0 pt",
  closingNote: "Remise du trophée & goûter / ravitaillement de fin de journée à 17h00",
} as const;

export const FILIERES_2A: Filiere2ATeam[] = [
  {
    code: "MP",
    label: "MP",
    fullName: "Mathématiques – Physique",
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
    fullName: "Physique & Sciences de l'Ingénieur",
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
    code: "ECG2",
    label: "ECG2",
    fullName: "Économie & Gestion 2A",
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
    fullName: "BTS / Sections Tech. Supérieur 2A",
    studentsCount: 27,
    femaleCount: 10,
    maleCount: 17,
    femalePct: 37.0,
    bdeMembers: 0,
    colorName: "Ardoise & Argent",
    badgeClass: "border-slate-500/40 bg-slate-500/15 text-slate-700 dark:text-slate-300",
    dotColor: "#475569",
  },
];

export const SPORTS_META: SportRulesMeta[] = [
  {
    code: "football",
    label: "Football (5v5)",
    shortLabel: "Football",
    arena: "Terrain Foot",
    format: "5 équipes de 5 (5v5) · 10 matchs",
    duration: "10 min / match",
    pointsScale: [8, 6, 4, 2, 0],
    ruleSummary: "Min. 2 filles par équipe sur le terrain. Barème : 2 pts gagné, 1 pt égalité, 0 pt perdu.",
  },
  {
    code: "volleyball",
    label: "Volleyball (4v4)",
    shortLabel: "Volleyball",
    arena: "Terrain Volley",
    format: "5 équipes de 4 (4v4) · 10 matchs",
    duration: "21 points en sec",
    pointsScale: [8, 6, 4, 2, 0],
    ruleSummary: "Min. 2 filles par équipe. Set sec en 21 points. Barème : 2 pts gagné, 1 pt égalité, 0 pt perdu.",
  },
  {
    code: "basketball",
    label: "Basketball (4v4)",
    shortLabel: "Basketball",
    arena: "Terrain Basket",
    format: "5 équipes de 4 (4v4) · 10 matchs",
    duration: "10 min / match",
    pointsScale: [8, 6, 4, 2, 0],
    ruleSummary: "Min. 2 filles par équipe sur le terrain. Barème : 2 pts gagné, 1 pt égalité, 0 pt perdu.",
  },
  {
    code: "relais",
    label: "Relais 4x100m",
    shortLabel: "Relais 4x100m",
    arena: "Piste de 400m (Couloirs 1–5)",
    format: "5 équipes de 4 relayeurs",
    duration: "16h15 (Tour complet 400m)",
    pointsScale: [8, 6, 4, 2, 0],
    ruleSummary: "4 coureurs de 100m par classe sur la piste de 400m. Min. 2 filles par équipe.",
  },
  {
    code: "corde",
    label: "Tir à la corde",
    shortLabel: "Tir à la corde",
    arena: "Pelouse Centrale",
    format: "5 équipes · 10 duels rapides",
    duration: "16h35",
    pointsScale: [8, 6, 4, 2, 0],
    ruleSummary: "Min. 2 filles par équipe. Barème duel : 2 pts gagné, 1 pt égalité, 0 pt perdu.",
  },
];

export const OLYMPIADES_SCHEDULE: ScheduleRow[] = [
  {
    time: "13h30 – 14h00",
    duration: "30'",
    phase: "Arrivée, Check-in & Pancartes",
    football: "Pointage MP, PSI, ECG2, BL2, STS2",
    volleyball: "Présentation des pancartes de classe",
    basketball: "Échauffement & vérification min. 2 filles",
    trackAndRope: "Préparation piste 400m & corde",
  },
  {
    time: "14h00 – 14h26",
    duration: "26'",
    phase: "Créneaux #1 & #2 (10 min/match)",
    football: "FT-01 MP-PSI · FT-02 ECG2-BL2",
    volleyball: "VB-01 PSI-STS2 · VB-02 BL2-STS2",
    basketball: "BK-01 ECG2-STS2 · BK-02 PSI-BL2",
    trackAndRope: "Piste libre échauffement",
  },
  {
    time: "14h26 – 14h52",
    duration: "26'",
    phase: "Créneaux #3 & #4 (10 min/match)",
    football: "FT-03 MP-ECG2 · FT-04 PSI-STS2",
    volleyball: "VB-03 MP-BL2 · VB-04 ECG2-STS2",
    basketball: "BK-03 MP-STS2 · BK-04 PSI-ECG2",
    trackAndRope: "Point intermédiaire scores",
  },
  {
    time: "14h52 – 15h18",
    duration: "26'",
    phase: "Créneaux #5 & #6 (10 min/match)",
    football: "FT-05 BL2-STS2 · FT-06 MP-BL2",
    volleyball: "VB-05 PSI-BL2 · VB-06 MP-STS2",
    basketball: "BK-05 MP-PSI · BK-06 ECG2-BL2",
    trackAndRope: "Rotation & hydratation",
  },
  {
    time: "15h18 – 15h44",
    duration: "26'",
    phase: "Créneaux #7 & #8 (10 min/match)",
    football: "FT-07 ECG2-STS2 · FT-08 PSI-BL2",
    volleyball: "VB-07 PSI-ECG2 · VB-08 MP-PSI",
    basketball: "BK-07 MP-ECG2 · BK-08 PSI-STS2",
    trackAndRope: "Annonce classement provisoire",
  },
  {
    time: "15h44 – 16h10",
    duration: "26'",
    phase: "Créneaux #9 & #10 (Derniers matchs)",
    football: "FT-09 MP-STS2 · FT-10 PSI-ECG2",
    volleyball: "VB-09 ECG2-BL2 · VB-10 MP-ECG2",
    basketball: "BK-09 BL2-STS2 · BK-10 MP-BL2",
    trackAndRope: "Validation des poules Foot/Volley/Basket",
  },
  {
    time: "16h15 – 16h35",
    duration: "20'",
    phase: "Relais 4x100m (Piste 400m)",
    football: "Toute la promo autour de la piste",
    volleyball: "Toute la promo autour de la piste",
    basketball: "Toute la promo autour de la piste",
    trackAndRope: "5 équipes de 4 (Couloirs 1 à 5)",
  },
  {
    time: "16h35 – 17h00",
    duration: "25'",
    phase: "Tir à la corde (5 équipes)",
    football: "Pelouse centrale",
    volleyball: "Pelouse centrale",
    basketball: "Pelouse centrale",
    trackAndRope: "Duels inter-classes (MP, PSI, ECG2, BL2, STS2)",
  },
  {
    time: "17h00 – 17h30",
    duration: "30'",
    phase: "Podium & Ravitaillement de fin",
    football: "Annonce des résultats & Trophée 2A",
    volleyball: "Goûter / Nourriture de fin de journée",
    basketball: "Photo promo 2A",
    trackAndRope: "Rangement collectif",
  },
];

const BASE_PAIRINGS: [Filiere2ACode, Filiere2ACode][] = [
  ["MP", "PSI"],
  ["ECG2", "BL2"],
  ["MP", "ECG2"],
  ["PSI", "STS2"],
  ["BL2", "STS2"],
  ["MP", "BL2"],
  ["ECG2", "STS2"],
  ["PSI", "BL2"],
  ["MP", "STS2"],
  ["PSI", "ECG2"],
];

const SLOTS_10 = [
  "14h00",
  "14h13",
  "14h26",
  "14h39",
  "14h52",
  "15h05",
  "15h18",
  "15h31",
  "15h44",
  "15h57",
];

const CORDE_SLOTS_10 = [
  "16h35",
  "16h37",
  "16h39",
  "16h41",
  "16h43",
  "16h45",
  "16h47",
  "16h49",
  "16h51",
  "16h53",
];

function buildRoundRobinMatches(
  prefix: string,
  sport: OlympiadesSportCode,
  court: string,
  shift: number,
  slots: string[],
): OlympiadesMatch[] {
  return Array.from({ length: 10 }, (_, idx) => {
    const pair = BASE_PAIRINGS[(idx + shift) % 10]!;
    return {
      id: `${prefix}-${String(idx + 1).padStart(2, "0")}`,
      sport,
      round: `Match ${idx + 1}`,
      slot: slots[idx] ?? "14h00",
      court,
      teamA: pair[0],
      teamB: pair[1],
      scoreA: 0,
      scoreB: 0,
      mixiteA: true,
      mixiteB: true,
      status: "upcoming",
      phase: "pool",
    };
  });
}

export const INITIAL_MATCHES: OlympiadesMatch[] = [
  ...buildRoundRobinMatches("FT", "football", "Terrain Foot (5v5)", 0, SLOTS_10),
  ...buildRoundRobinMatches("VB", "volleyball", "Terrain Volley (4v4)", 3, SLOTS_10),
  ...buildRoundRobinMatches("BK", "basketball", "Terrain Basket (4v4)", 6, SLOTS_10),
  ...buildRoundRobinMatches("TC", "corde", "Pelouse Tir à la corde", 1, CORDE_SLOTS_10),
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
      "Arrivée à 13h30 avec vos pancartes de classe. Minimum 2 filles par équipe sur tous les sports.",
    autoComputeFromPools: true,
    matches: INITIAL_MATCHES.map((m) => ({ ...m })),
    manualSportPoints,
    trackAndBonusPoints,
  };
}

/**
 * Calcule le classement de poule d'un sport selon le barème officiel :
 * Gagné = 2 pts | Égalité = 1 pt | Perdu = 0 pt.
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
    // Official match point scale: Win = 2 pts, Draw = 1 pt, Loss = 0 pt
    const poolPoints = r.won * 2 + r.drawn * 1;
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

  const standings = computePoolStandings(matches, sport);
  for (const row of standings) {
    result[row.team] = row.poolPoints;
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

const LOCAL_STORAGE_STATE_KEY = "bde_olympiades_2a_state_v2";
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

  // Always send to Supabase form_submissions (works without login via public insert policy)
  try {
    const { error } = await (supabase as any).from("form_submissions").insert({
      form_id: formId,
      user_id: userId ?? null,
      answers: payload,
    });
    if (error) {
      console.warn("Supabase form_submissions insert warning:", error.message);
    }
  } catch {
    // Offline fallback already saved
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
