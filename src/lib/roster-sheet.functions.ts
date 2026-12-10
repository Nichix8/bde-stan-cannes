import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { EXTERNES_RANGE, parseExternesTab, parseRosterTab, ROSTER_CLASS_TABS, ROSTER_SHEET_ID, type RosterSheetRow } from "./roster-sheet";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_sheets/v4";
const AUTO_SYNC_TTL_MS = 2 * 60 * 1000; // 2 minutes between automatic Sheet pulls
const ADMIN_STALE_TTL_MS = 10 * 60 * 1000; // 10 minutes for background admin refresh

let lastSheetSyncAt = 0;
let inFlightSync: Promise<SheetSyncOutcome> | null = null;

type SheetSyncOutcome =
  | { ok: true; read: number; total: number; adherents: number; profilesMatched: number; relinked: number; skipped?: boolean }
  | { ok: false; error: string };

const supabaseUrl = () =>
  (process.env["VITE_SUPABASE_URL"] as string | undefined) ??
  (import.meta.env["VITE_SUPABASE_URL"] as string | undefined) ??
  "https://pxabjrkyzmtcwbbbvmvo.supabase.co";

const supabaseAnonKey = () =>
  (process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined) ??
  (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined) ??
  (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined) ??
  "sb_publishable_1QWe1HbCD4M3fiWnpEqQLw_t8B5nERq";

async function fetchSheetRows(): Promise<{ ok: true; rows: RosterSheetRow[] } | { ok: false; error: string }> {
  const lk = process.env["LOVABLE_API_KEY"];
  const sk = process.env["GOOGLE_SHEETS_API_KEY"];
  if (!lk || !sk) return { ok: false, error: "Google Sheet non connecté" };

  const qs = ROSTER_CLASS_TABS.map((t) => `ranges=${t}!B2:G300`).join("&") + `&ranges=${EXTERNES_RANGE}!B2:F300`;
  const res = await fetch(`${GATEWAY_URL}/spreadsheets/${ROSTER_SHEET_ID}/values:batchGet?${qs}`, {
    headers: { Authorization: `Bearer ${lk}`, "X-Connection-Api-Key": sk },
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`Roster sheet read failed [${res.status}]: ${body}`);
    return { ok: false, error: `Lecture du Sheet impossible (${res.status})` };
  }
  const json = (await res.json()) as { valueRanges?: { values?: string[][] }[] };
  const rows: RosterSheetRow[] = [];
  ROSTER_CLASS_TABS.forEach((tab, i) => rows.push(...parseRosterTab(tab, json.valueRanges?.[i]?.values ?? [])));
  rows.push(...parseExternesTab(json.valueRanges?.[ROSTER_CLASS_TABS.length]?.values ?? []));
  if (rows.length < 50) return { ok: false, error: `Seulement ${rows.length} élèves lus — synchro annulée` };
  return { ok: true, rows };
}

/**
 * Pulls the latest Google Sheet into private.student_roster using the shared server secret,
 * deduplicating concurrent calls and honoring a TTL unless force=true.
 */
async function syncSheetWithServerSecret(opts: { force?: boolean; ttlMs?: number } = {}): Promise<SheetSyncOutcome> {
  const ttl = opts.ttlMs ?? AUTO_SYNC_TTL_MS;
  if (!opts.force && Date.now() - lastSheetSyncAt < ttl) {
    return { ok: true, read: 0, total: 0, adherents: 0, profilesMatched: 0, relinked: 0, skipped: true };
  }
  if (inFlightSync) return inFlightSync;

  inFlightSync = (async (): Promise<SheetSyncOutcome> => {
    const secret = process.env["TICKET_PAYMENT_SECRET"]?.trim();
    if (!secret) return { ok: false, error: "Secret serveur non configuré" };
    const fetched = await fetchSheetRows();
    if (!fetched.ok) return fetched;

    const db = createClient(supabaseUrl(), supabaseAnonKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: result, error } = await db.rpc("server_sync_roster", {
      _rows: fetched.rows,
      _secret: secret,
    } as never);
    if (error) return { ok: false, error: error.message };
    lastSheetSyncAt = Date.now();
    const r = result as { total: number; adherents: number; profiles_matched: number; relinked?: number };
    return {
      ok: true,
      read: fetched.rows.length,
      total: r.total,
      adherents: r.adherents,
      profilesMatched: r.profiles_matched,
      relinked: r.relinked ?? 0,
    };
  })().finally(() => {
    inFlightSync = null;
  });

  return inFlightSync;
}

/** Admin-only: reads every class tab of the BDE Sheet and applies it to the roster + matching profiles. */
export const syncRosterFromSheet = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ accessToken: z.string().min(10), onlyIfStale: z.boolean().optional() }).parse(d),
  )
  .handler(async ({ data }) => {
    if (data.onlyIfStale && Date.now() - lastSheetSyncAt < ADMIN_STALE_TTL_MS) {
      return {
        ok: true as const,
        skipped: true as const,
        read: 0,
        total: 0,
        adherents: 0,
        profilesMatched: 0,
        relinked: 0,
      };
    }

    const db = createClient(supabaseUrl(), supabaseAnonKey(), {
      global: { headers: { Authorization: `Bearer ${data.accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: who } = await db.auth.getUser(data.accessToken);
    if (!who.user) return { ok: false as const, error: "Session expirée" };
    const { data: isAdmin } = await db.rpc("has_role", { _user_id: who.user.id, _role: "admin" } as never);
    if (isAdmin !== true) return { ok: false as const, error: "Réservé aux admins" };

    const fetched = await fetchSheetRows();
    if (!fetched.ok) return { ok: false as const, error: fetched.error };

    const { data: result, error } = await db.rpc("admin_sync_roster", { _rows: fetched.rows } as never);
    if (error) return { ok: false as const, error: error.message };
    lastSheetSyncAt = Date.now();
    const r = result as { total: number; adherents: number; profiles_matched: number; relinked?: number };
    return {
      ok: true as const,
      skipped: false as const,
      read: fetched.rows.length,
      total: r.total,
      adherents: r.adherents,
      profilesMatched: r.profiles_matched,
      relinked: r.relinked ?? 0,
    };
  });

/**
 * Called automatically when a student isn't matched against the cached DB roster:
 * refreshes private.student_roster from the live Google Sheet (throttled) and re-runs
 * claim_student_roster_status for the caller. If still not on the Sheet, keeps them pending.
 */
export const reverifyStudentWithSheet = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        accessToken: z.string().min(10),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        classTrack: z.string().optional(),
        forceSync: z.boolean().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const db = createClient(supabaseUrl(), supabaseAnonKey(), {
      global: { headers: { Authorization: `Bearer ${data.accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: who } = await db.auth.getUser(data.accessToken);
    if (!who.user) return { ok: false as const, matched: false, approved: false, adhesionStatus: false, synced: false };

    const syncRes = await syncSheetWithServerSecret({ force: Boolean(data.forceSync) });

    const { data: claim, error } = await db.rpc("claim_student_roster_status", {
      _first_name: data.firstName?.trim() || null,
      _last_name: data.lastName?.trim() || null,
      _class_track: data.classTrack?.trim() || null,
    } as never);
    if (error) {
      return {
        ok: false as const,
        matched: false,
        approved: false,
        adhesionStatus: false,
        synced: syncRes.ok,
      };
    }
    const c = (claim ?? {}) as {
      matched?: boolean;
      approved?: boolean;
      adhesion_status?: boolean;
      class_track?: string | null;
    };
    return {
      ok: true as const,
      matched: Boolean(c.matched),
      approved: Boolean(c.approved || c.matched),
      adhesionStatus: Boolean(c.adhesion_status),
      classTrack: c.class_track ?? null,
      synced: syncRes.ok,
    };
  });
