import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";


/** Admin-only: reads every class tab of the BDE Sheet and applies it to the roster + matching profiles. */
export const syncRosterFromSheet = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ accessToken: z.string().min(10) }).parse(d))
  .handler(async ({ data }) => {

    const url = (import.meta.env["VITE_SUPABASE_URL"] as string | undefined) ?? "https://pxabjrkyzmtcwbbbvmvo.supabase.co";
    const key =
      (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined) ??
      (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined) ??
      "sb_publishable_1QWe1HbCD4M3fiWnpEqQLw_t8B5nERq";
    const db = createClient(url, key, {
      global: { headers: { Authorization: `Bearer ${data.accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: who } = await db.auth.getUser(data.accessToken);
    if (!who.user) return { ok: false as const, error: "Session expirée" };
    const { data: isAdmin } = await db.rpc("has_role", { _user_id: who.user.id, _role: "admin" } as never);
    if (isAdmin !== true) return { ok: false as const, error: "Réservé aux admins" };

    const { readRosterSheet } = await import("./roster-sheet.server");
    const sheet = await readRosterSheet();
    if ("error" in sheet) return { ok: false as const, error: sheet.error };
    const rows = sheet.rows;

    const { data: result, error } = await db.rpc("admin_sync_roster", { _rows: rows } as never);
    if (error) return { ok: false as const, error: error.message };
    const r = result as { total: number; adherents: number; profiles_matched: number };
    return { ok: true as const, read: rows.length, total: r.total, adherents: r.adherents, profilesMatched: r.profiles_matched };
  });
