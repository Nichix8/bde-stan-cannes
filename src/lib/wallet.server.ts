import forge from "node-forge";
import { zipSync, strToU8 } from "fflate";
import { supabase } from "./supabase";
import logo from "@/assets/bde-stan-logo-compact.png.asset.json";

export type WalletTicket = {
  ticket_id: string;
  status: "paid" | "used";
  token: string;
  event_title: string;
  event_starts_at: string;
  event_location: string | null;
  tier_name: string;
  price_cents: number;
  holder_name: string | null;
  class_track: string | null;
};

const OIDS = forge.pki.oids as Record<string, string>;
const env = (k: string) => process.env[k]?.trim() || "";

export function walletAvailability() {
  return {
    apple: !!(env("APPLE_PASS_CERT_P12") && env("APPLE_PASS_TYPE_ID") && env("APPLE_TEAM_ID")),
    google: !!(env("GOOGLE_WALLET_SERVICE_ACCOUNT") && env("GOOGLE_WALLET_ISSUER_ID")),
  };
}

export async function loadWalletTicket(token: string): Promise<WalletTicket | null> {
  const { data, error } = await (supabase as any).rpc("public_ticket_by_token", { _token: token });
  if (error) {
    console.error("wallet ticket lookup failed", error);
    return null;
  }
  const t = (Array.isArray(data) ? data[0] : data) as WalletTicket | null;
  if (!t || (t.status !== "paid" && t.status !== "used")) return null;
  return t;
}

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
const fmtEur = (c: number) => (c === 0 ? "Invitation" : `${(c / 100).toFixed(2).replace(".", ",")} €`);

/* ---------------- Apple Wallet ---------------- */

// Apple WWDR G4 intermediate, fetched once per isolate.
const WWDR_URL = "https://www.apple.com/certificateauthority/AppleWWDRCAG4.cer";
let wwdrPem: string | null = null;
async function getWwdr(): Promise<string> {
  if (wwdrPem) return wwdrPem;
  const custom = env("APPLE_WWDR_PEM");
  if (custom) return (wwdrPem = custom);
  const der = new Uint8Array(await (await fetch(WWDR_URL)).arrayBuffer());
  let bin = "";
  der.forEach((b) => (bin += String.fromCharCode(b)));
  wwdrPem = forge.pki.certificateToPem(forge.pki.certificateFromAsn1(forge.asn1.fromDer(bin)));
  return wwdrPem;
}

function sha1Hex(bytes: Uint8Array): string {
  const md = forge.md.sha1.create();
  let bin = "";
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  md.update(bin);
  return md.digest().toHex();
}

export async function buildPkpass(t: WalletTicket, origin: string): Promise<Uint8Array> {
  const p12b64 = env("APPLE_PASS_CERT_P12").replace(/\s+/g, "");
  const p12 = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(forge.util.decode64(p12b64)), env("APPLE_PASS_CERT_PASSWORD"));
  const cert = p12.getBags({ bagType: OIDS["certBag"]! })[OIDS["certBag"]!]?.[0]?.cert;
  const key = p12.getBags({ bagType: OIDS["pkcs8ShroudedKeyBag"]! })[OIDS["pkcs8ShroudedKeyBag"]!]?.[0]?.key;
  if (!cert || !key) throw new Error("Apple pass certificate unreadable");

  const pass = {
    formatVersion: 1,
    passTypeIdentifier: env("APPLE_PASS_TYPE_ID"),
    teamIdentifier: env("APPLE_TEAM_ID"),
    serialNumber: t.ticket_id,
    organizationName: "BDE Stanislas Cannes",
    description: t.event_title,
    logoText: "BDE STAN",
    foregroundColor: "rgb(255,255,255)",
    backgroundColor: "rgb(28,37,51)",
    labelColor: "rgb(203,213,225)",
    relevantDate: t.event_starts_at,
    barcodes: [{ format: "PKBarcodeFormatQR", message: t.token, messageEncoding: "iso-8859-1" }],
    eventTicket: {
      primaryFields: [{ key: "event", label: "Soirée", value: t.event_title }],
      secondaryFields: [
        { key: "date", label: "Date", value: fmtDate(t.event_starts_at) },
        ...(t.event_location ? [{ key: "loc", label: "Lieu", value: t.event_location }] : []),
      ],
      auxiliaryFields: [
        { key: "name", label: "Nom", value: t.holder_name || "—" },
        { key: "tier", label: "Tarif", value: `${t.tier_name} · ${fmtEur(t.price_cents)}` },
      ],
      backFields: [
        { key: "ref", label: "Référence", value: t.ticket_id.slice(0, 8).toUpperCase() },
        { key: "link", label: "Billet en ligne", value: `${origin}/billet/${encodeURIComponent(t.token)}` },
      ],
    },
  };

  const logoBytes = new Uint8Array(await (await fetch(new URL(logo.url, origin))).arrayBuffer());
  const files: Record<string, Uint8Array> = {
    "pass.json": strToU8(JSON.stringify(pass)),
    "icon.png": logoBytes,
    "icon@2x.png": logoBytes,
    "logo.png": logoBytes,
    "logo@2x.png": logoBytes,
  };
  const manifest: Record<string, string> = {};
  for (const [n, b] of Object.entries(files)) manifest[n] = sha1Hex(b);
  const manifestStr = JSON.stringify(manifest);

  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(manifestStr, "utf8");
  p7.addCertificate(cert);
  p7.addCertificate(forge.pki.certificateFromPem(await getWwdr()));
  p7.addSigner({
    key: key as forge.pki.rsa.PrivateKey,
    certificate: cert,
    digestAlgorithm: OIDS["sha256"]!,
    authenticatedAttributes: [
      { type: OIDS["contentType"]!, value: OIDS["data"]! },
      { type: OIDS["messageDigest"]! },
      { type: OIDS["signingTime"]!, value: new Date() as any },
    ],
  });
  p7.sign({ detached: true });
  const sigBin = forge.asn1.toDer(p7.toAsn1()).getBytes();
  const sig = new Uint8Array(sigBin.length);
  for (let i = 0; i < sigBin.length; i++) sig[i] = sigBin.charCodeAt(i);

  return zipSync({ ...files, "manifest.json": strToU8(manifestStr), signature: sig });
}

/* ---------------- Google Wallet ---------------- */

const b64url = (s: string) => forge.util.encode64(s).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

export function buildGoogleSaveUrl(t: WalletTicket, origin: string): string {
  const sa = JSON.parse(env("GOOGLE_WALLET_SERVICE_ACCOUNT")) as { client_email: string; private_key: string };
  const issuer = env("GOOGLE_WALLET_ISSUER_ID");
  const slug = t.event_title.normalize("NFD").replace(/[^\w]+/g, "_").slice(0, 60);
  const classId = `${issuer}.bde_${slug}`;
  const payload = {
    iss: sa.client_email,
    aud: "google",
    typ: "savetowallet",
    origins: [origin],
    payload: {
      eventTicketClasses: [{
        id: classId,
        issuerName: "BDE Stanislas Cannes",
        eventName: { defaultValue: { language: "fr", value: t.event_title } },
        venue: t.event_location ? { name: { defaultValue: { language: "fr", value: t.event_location } }, address: { defaultValue: { language: "fr", value: t.event_location } } } : undefined,
        dateTime: { start: t.event_starts_at },
        reviewStatus: "UNDER_REVIEW",
        hexBackgroundColor: "#1c2533",
      }],
      eventTicketObjects: [{
        id: `${issuer}.${t.ticket_id.replace(/-/g, "")}`,
        classId,
        state: "ACTIVE",
        ticketHolderName: t.holder_name || undefined,
        ticketType: { defaultValue: { language: "fr", value: t.tier_name } },
        barcode: { type: "QR_CODE", value: t.token, alternateText: t.ticket_id.slice(0, 8).toUpperCase() },
      }],
    },
  };
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = b64url(forge.util.encodeUtf8(JSON.stringify(payload)));
  const md = forge.md.sha256.create();
  md.update(`${head}.${body}`);
  const sig = b64url((forge.pki.privateKeyFromPem(sa.private_key) as forge.pki.rsa.PrivateKey).sign(md));
  return `https://pay.google.com/gp/v/save/${head}.${body}.${sig}`;
}
