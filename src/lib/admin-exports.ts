import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Json } from "./database.types";

type Client = SupabaseClient<Database>;
export type ExportRow = Record<string, string | number | boolean | null>;

function assertNoError<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(`Export impossible : ${result.error.message}`);
  return result.data;
}

function flatten(value: Json): string | number | boolean | null {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  )
    return value;
  return JSON.stringify(value);
}

export async function fetchAdminExportRows(client: Client): Promise<ExportRow[]> {
  const [submissions, responses, profiles] = await Promise.all([
    client.from("form_submissions").select("id,form_id,user_id,answers,created_at"),
    client.from("poll_responses").select("id,poll_id,option_id,user_id,created_at"),
    client.from("profiles").select("id,email,class_track,adhesion_status"),
  ]);
  const submissionRows = assertNoError(
    submissions.data ? submissions : { data: [], error: submissions.error },
  ) as Array<Database["public"]["Tables"]["form_submissions"]["Row"]>;
  const responseRows = assertNoError(
    responses.data ? responses : { data: [], error: responses.error },
  ) as Array<Database["public"]["Tables"]["poll_responses"]["Row"]>;
  const profileRows = assertNoError(
    profiles.data ? profiles : { data: [], error: profiles.error },
  ) as Array<Database["public"]["Tables"]["profiles"]["Row"]>;
  const profileById = new Map(profileRows.map((profile) => [profile.id, profile]));

  return [
    ...submissionRows.map((row) => ({
      type: "formulaire",
      id: row.id,
      form_id: row.form_id,
      poll_id: null,
      option_id: null,
      user_id: row.user_id,
      email: profileById.get(row.user_id)?.email ?? null,
      adhesion_status: profileById.get(row.user_id)?.adhesion_status ?? null,
      answers: flatten(row.answers),
      created_at: row.created_at,
    })),
    ...responseRows.map((row) => ({
      type: "vote",
      id: row.id,
      form_id: null,
      poll_id: row.poll_id,
      option_id: row.option_id,
      user_id: row.user_id,
      email: profileById.get(row.user_id)?.email ?? null,
      adhesion_status: profileById.get(row.user_id)?.adhesion_status ?? null,
      answers: null,
      created_at: row.created_at,
    })),
  ];
}

export function rowsToCsv(rows: ExportRow[]): string {
  if (!rows.length) return "\ufeff";
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const escape = (value: ExportRow[string]) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return `\ufeff${[columns, ...rows.map((row) => columns.map((column) => row[column] ?? null))]
    .map((line) => line.map(escape).join(";"))
    .join("\r\n")}`;
}

export function downloadCsv(filename: string, rows: ExportRow[]): void {
  const csvContent = rowsToCsv(rows.length > 0 ? rows : [{ Info: "Aucune donnee" }]);
  if (typeof window !== "undefined" && typeof URL.createObjectURL === "function") {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}

export async function rowsToXlsx(rows: ExportRow[]): Promise<Uint8Array> {
  const XLSX = await import("xlsx");
  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Export BDE");
  sheet["!cols"] = Object.keys(rows[0] ?? {}).map((key) => ({
    wch: Math.min(
      48,
      Math.max(key.length, ...rows.map((row) => String(row[key] ?? "").length)) + 3,
    ),
  }));
  return new Uint8Array(XLSX.write(workbook, { bookType: "xlsx", type: "array" }) as ArrayBuffer);
}

export async function downloadWorkbook(
  filename: string,
  sheets: { name: string; rows: ExportRow[] }[],
): Promise<void> {
  const XLSX = await import("xlsx");
  const workbook = XLSX.utils.book_new();
  for (const s of sheets) {
    const safeName = s.name.slice(0, 31) || "Feuille";
    const ws = XLSX.utils.json_to_sheet(s.rows.length > 0 ? s.rows : [{ Info: "Aucune donnee" }]);
    XLSX.utils.book_append_sheet(workbook, ws, safeName);
  }
  const bytes = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  }) as Uint8Array;
  if (typeof window !== "undefined" && typeof URL.createObjectURL === "function") {
    const blob = new Blob([bytes as BlobPart], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
