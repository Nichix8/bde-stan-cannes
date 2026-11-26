// Final results of Olympiades 2A (21 Nov 2026), copied from the BDE's score sheet.
export type FinalResultRow = {
  rank: number; team: string; relais: number; basket: number; foot: number;
  volley: number; corde: number; finales: number; bonus: number; total: number;
};

export const OLYMPIADES_2A_FINAL = {
  date: "Samedi 21 novembre 2026",
  relaisWinner: "PSI",
  rows: [
    { rank: 1, team: "ECG", relais: 3, basket: 9, foot: 9, volley: 3, corde: 4, finales: 9, bonus: 1, total: 38 },
    { rank: 2, team: "MP", relais: 2, basket: 3, foot: 3, volley: 9, corde: 4, finales: 0, bonus: 0, total: 21 },
    { rank: 3, team: "PSI", relais: 6, basket: 3, foot: 6, volley: 3, corde: 1, finales: 0, bonus: 0, total: 19 },
    { rank: 4, team: "BL", relais: 4, basket: 3, foot: 0, volley: 3, corde: 3, finales: 0, bonus: 0, total: 13 },
  ] satisfies FinalResultRow[],
} as const;
