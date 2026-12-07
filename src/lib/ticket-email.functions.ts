import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import QRCode from "qrcode";

const SENDER_EMAIL = "bde@bdestancannes.com";
const SENDER_NAME = "BDE Stanislas Cannes";
const DEFAULT_ORIGIN = "https://bdestancannes.com";

const supabaseUrl = () =>
  (process.env["VITE_SUPABASE_URL"] as string | undefined) ??
  "https://pxabjrkyzmtcwbbbvmvo.supabase.co";
const anonKey = () =>
  (process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined) ??
  "sb_publishable_1QWe1HbCD4M3fiWnpEqQLw_t8B5nERq";
const paymentSecret = () => {
  const s = process.env["TICKET_PAYMENT_SECRET"];
  if (!s) throw new Error("TICKET_PAYMENT_SECRET manquant");
  return s;
};
const brevoKey = () => process.env["BREVO_API_KEY"]?.trim() || "";

function anonClient() {
  return createClient(supabaseUrl(), anonKey(), { auth: { persistSession: false } });
}

function userClient(accessToken: string) {
  return createClient(supabaseUrl(), anonKey(), {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { persistSession: false },
  });
}

type TicketEmailPayload = {
  ticket_id: string;
  status: string;
  qr_token: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  class_track: string | null;
  event_id: string;
  event_title: string;
  event_starts_at: string;
  event_location: string | null;
  tier_name: string;
  price_cents: number;
  confirmation_sent_at: string | null;
  reminder_sent_at: string | null;
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatParisDate(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  });
}

function formatEur(cents: number): string {
  if (cents === 0) return "Gratuit";
  return (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

function buildTicketEmailHtml(p: TicketEmailPayload, kind: "confirmation" | "reminder", origin: string) {
  const publicOrigin = origin.startsWith("https://") ? origin : DEFAULT_ORIGIN;
  const ticketUrl = `${publicOrigin}/billet/${encodeURIComponent(p.qr_token)}`;
  const qrImgUrl = `${publicOrigin}/api/qr?t=${encodeURIComponent(p.qr_token)}`;
  const fullName = [p.first_name, p.last_name].filter(Boolean).join(" ").trim() || "Étudiant";
  const holderLine = [fullName, p.class_track].filter(Boolean).join(" · ");
  const dateStr = formatParisDate(p.event_starts_at);
  const priceStr = formatEur(p.price_cents);

  const heading =
    kind === "reminder"
      ? `C'est aujourd'hui : ${escapeHtml(p.event_title)}`
      : `Ton billet est prêt !`;
  const intro =
    kind === "reminder"
      ? `Voici ton QR code pour ce soir. Présente-le directement à l'entrée (luminosité au max, pas besoin de te connecter).`
      : `Ton paiement est confirmé. Conserve cet e-mail ou enregistre le QR code ci-dessous : il te servira directement à l'entrée.`;

  return `<!doctype html>
<html lang="fr">
<body style="margin:0;padding:24px 12px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;border:1px solid #e4e4e7;overflow:hidden;">
    <tr>
      <td style="padding:24px 24px 12px;">
        <p style="margin:0;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#64748b;">BDE Stanislas Cannes</p>
        <h1 style="margin:8px 0 0;font-size:22px;line-height:1.25;color:#0f172a;">${heading}</h1>
        <p style="margin:10px 0 0;font-size:14px;line-height:1.5;color:#475569;">${intro}</p>
      </td>
    </tr>
    <tr>
      <td style="padding:12px 24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
          <tr>
            <td style="padding:14px 16px;font-size:13px;line-height:1.6;color:#334155;">
              <strong style="font-size:15px;color:#0f172a;">${escapeHtml(p.event_title)}</strong><br/>
              ${escapeHtml(dateStr)}${p.event_location ? ` · ${escapeHtml(p.event_location)}` : ""}<br/>
              <strong>${escapeHtml(holderLine)}</strong> · ${escapeHtml(p.tier_name)} (${escapeHtml(priceStr)})
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding:16px 24px 8px;">
        <img src="${qrImgUrl}" width="220" height="220" alt="QR code du billet" style="display:block;border-radius:12px;border:1px solid #e2e8f0;background:#ffffff;padding:8px;" />
        <p style="margin:10px 0 0;font-size:12px;color:#64748b;">Le QR code est aussi joint en pièce jointe (accessible hors-ligne).</p>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding:14px 24px 24px;">
        <a href="${ticketUrl}" style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:999px;">
          Ouvrir mon billet (sans connexion)
        </a>
        <p style="margin:14px 0 0;font-size:11px;color:#94a3b8;">
          Ce billet est nominatif et à usage unique. En cas de souci, réponds à cet e-mail.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Sends a confirmation or day-of reminder email with the static QR code via Brevo HTTP API.
 * Idempotent unless `force` is true.
 */
export async function sendTicketEmailById(
  ticketId: string,
  kind: "confirmation" | "reminder",
  opts: { force?: boolean | undefined; origin?: string | undefined } = {},
): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = brevoKey();
  if (!apiKey) {
    console.warn("BREVO_API_KEY non configurée : e-mail non envoyé");
    return { sent: false, reason: "no_api_key" };
  }
  const sb = anonClient();
  const secret = paymentSecret();
  const { data, error } = await sb.rpc("ticket_email_payload", {
    _ticket: ticketId,
    _secret: secret,
  });
  if (error || !data) return { sent: false, reason: "not_found" };
  const payload = data as TicketEmailPayload;
  if (!payload.email) return { sent: false, reason: "no_email" };
  if (payload.status !== "paid" && !(kind === "confirmation" && payload.status === "used")) {
    return { sent: false, reason: "not_paid" };
  }
  if (!opts.force) {
    if (kind === "confirmation" && payload.confirmation_sent_at) return { sent: false, reason: "already_sent" };
    if (kind === "reminder" && payload.reminder_sent_at) return { sent: false, reason: "already_sent" };
  }

  const pngBuf = await QRCode.toBuffer(payload.qr_token, {
    type: "png",
    width: 360,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#000000", light: "#ffffff" },
  });
  const base64Png = Buffer.from(pngBuf).toString("base64");
  const fullName = [payload.first_name, payload.last_name].filter(Boolean).join(" ").trim() || undefined;
  const subject =
    kind === "reminder"
      ? `C'est ce soir ! Ton billet · ${payload.event_title}`
      : `Ton billet · ${payload.event_title}`;
  const htmlContent = buildTicketEmailHtml(payload, kind, opts.origin ?? DEFAULT_ORIGIN);

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: { email: SENDER_EMAIL, name: SENDER_NAME },
      replyTo: { email: SENDER_EMAIL, name: SENDER_NAME },
      to: [{ email: payload.email, name: fullName }],
      subject,
      htmlContent,
      attachment: [{ name: "billet-qr.png", content: base64Png }],
    }),
  });

  if (!res.ok) {
    console.error(`Brevo send failed [${res.status}]: ${await res.text()}`);
    return { sent: false, reason: `brevo_${res.status}` };
  }

  await sb.rpc("ticket_mark_email_sent", {
    _ticket: ticketId,
    _kind: kind,
    _secret: secret,
  });

  return { sent: true };
}

/** Lets a signed-in user resend their own paid ticket by email. */
export const resendMyTicketEmail = createServerFn({ method: "POST" })
  .inputValidator((d: { accessToken: string; ticketId: string; origin?: string }) => {
    if (!d?.accessToken || !/^[0-9a-f-]{36}$/i.test(d.ticketId ?? ""))
      throw new Error("Requête invalide");
    return d;
  })
  .handler(async ({ data }) => {
    const sb = userClient(data.accessToken);
    const { data: u } = await sb.auth.getUser(data.accessToken);
    if (!u.user) throw new Error("Connexion requise");
    const { data: tk } = await sb
      .from("tickets")
      .select("id,user_id,status")
      .eq("id", data.ticketId)
      .eq("user_id", u.user.id)
      .maybeSingle();
    if (!tk || tk.status !== "paid") throw new Error("Billet introuvable ou non payé");
    const res = await sendTicketEmailById(tk.id, "confirmation", { force: true, origin: data.origin });
    if (!res.sent) throw new Error("Envoi impossible (vérifie la configuration e-mail)");
    return { ok: true, email: u.user.email ?? "" };
  });

/** Admin: resend a single ticket email (confirmation or reminder). */
export const adminSendTicketEmail = createServerFn({ method: "POST" })
  .inputValidator((d: { accessToken: string; ticketId: string; kind: "confirmation" | "reminder"; origin?: string }) => {
    if (!d?.accessToken || !/^[0-9a-f-]{36}$/i.test(d.ticketId ?? ""))
      throw new Error("Requête invalide");
    if (d.kind !== "confirmation" && d.kind !== "reminder") throw new Error("Type invalide");
    return d;
  })
  .handler(async ({ data }) => {
    const sb = userClient(data.accessToken);
    const { data: u } = await sb.auth.getUser(data.accessToken);
    if (!u.user) throw new Error("Connexion requise");
    const { data: isAdmin } = await sb.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
    if (isAdmin !== true) throw new Error("Accès refusé");
    const res = await sendTicketEmailById(data.ticketId, data.kind, { force: true, origin: data.origin });
    if (!res.sent) throw new Error(`Échec de l'envoi (${res.reason ?? "inconnu"})`);
    return { ok: true };
  });

/** Admin: send J-0 reminder emails to all paid tickets of an event not yet reminded. */
export const adminSendEventReminders = createServerFn({ method: "POST" })
  .inputValidator((d: { accessToken: string; eventId: string; origin?: string; forceAll?: boolean }) => {
    if (!d?.accessToken || !/^[0-9a-f-]{36}$/i.test(d.eventId ?? ""))
      throw new Error("Requête invalide");
    return d;
  })
  .handler(async ({ data }) => {
    const sb = userClient(data.accessToken);
    const { data: u } = await sb.auth.getUser(data.accessToken);
    if (!u.user) throw new Error("Connexion requise");
    const { data: isAdmin } = await sb.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
    if (isAdmin !== true) throw new Error("Accès refusé");

    let q = sb
      .from("tickets")
      .select("id")
      .eq("event_id", data.eventId)
      .eq("status", "paid");
    if (!data.forceAll) q = q.is("reminder_sent_at", null);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);

    let sent = 0;
    let skipped = 0;
    let failed = 0;
    for (const row of (rows ?? []) as { id: string }[]) {
      const r = await sendTicketEmailById(row.id, "reminder", {
        force: !!data.forceAll,
        origin: data.origin,
      });
      if (r.sent) sent++;
      else if (r.reason === "already_sent" || r.reason === "no_email") skipped++;
      else failed++;
    }
    return { sent, skipped, failed };
  });
