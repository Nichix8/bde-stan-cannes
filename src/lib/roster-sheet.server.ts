import { EXTERNES_RANGE, parseExternesTab, parseRosterTab, ROSTER_CLASS_TABS, ROSTER_SHEET_ID, type RosterSheetRow } from "./roster-sheet";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_sheets/v4";

export async function readRosterSheet(): Promise<{ rows: RosterSheetRow[] } | { error: string }> {
  const lk = process.env["LOVABLE_API_KEY"];
  const sk = process.env["GOOGLE_SHEETS_API_KEY"];
  if (!lk || !sk) return { error: "Google Sheet non connecté" };
  const qs = ROSTER_CLASS_TABS.map((t) => `ranges=${t}!B2:G300`).join("&") + `&ranges=${EXTERNES_RANGE}!B2:F300`;
  const res = await fetch(`${GATEWAY_URL}/spreadsheets/${ROSTER_SHEET_ID}/values:batchGet?${qs}`, {
    headers: { Authorization: `Bearer ${lk}`, "X-Connection-Api-Key": sk },
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`Roster sheet read failed [${res.status}]: ${body}`);
    return { error: `Lecture du Sheet impossible (${res.status})` };
  }
  const json = (await res.json()) as { valueRanges?: { values?: string[][] }[] };
  const rows: RosterSheetRow[] = [];
  ROSTER_CLASS_TABS.forEach((tab, i) => rows.push(...parseRosterTab(tab, json.valueRanges?.[i]?.values ?? [])));
  rows.push(...parseExternesTab(json.valueRanges?.[ROSTER_CLASS_TABS.length]?.values ?? []));
  if (rows.length < 50) return { error: `Seulement ${rows.length} élèves lus — synchro annulée` };
  return { rows };
}
