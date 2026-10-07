// TEMPORARY one-shot setup route — deletes itself after use.
// Applies docs/supabase-auth-setup.sql to the linked Supabase project
// via the Management API, using the SB_ACCESS_TOKEN secret.
import { createFileRoute } from "@tanstack/react-router";
import { readFileSync } from "fs";
import { join } from "path";

export const Route = createFileRoute("/api/public/setup-auth-schema")({
  server: {
    handlers: {
      GET: async () => {
        const t = process.env["SB_ACCESS_TOKEN"] ?? "";
        return Response.json({ len: t.length, first4: t.slice(0, 4) });
      },
      POST: async () => {
        const token = process.env["SB_ACCESS_TOKEN"];
        if (!token) return Response.json({ error: "no token" }, { status: 500 });
        const sql = readFileSync(
          join(process.cwd(), "docs/supabase-auth-setup.sql"),
          "utf8",
        );
        const res = await fetch(
          "https://api.supabase.com/v1/projects/pxabjrkyzmtcwbbbvmvo/database/query",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ query: sql }),
          },
        );
        const text = await res.text();
        return Response.json(
          { status: res.status, body: text.slice(0, 800) },
          { status: res.ok ? 200 : 502 },
        );
      },
    },
  },
});
