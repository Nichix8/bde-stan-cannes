const DRIVE_API = "https://www.googleapis.com/drive/v3/files";
const CACHE_TTL_MS = 5 * 60 * 1000;
type GalleryImage = {
  id: string;
  name: string;
  url: string;
  thumbnailUrl: string | null;
  createdTime: string | null;
};
let cached: { expiresAt: number; images: GalleryImage[] } | null = null;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=300",
      "access-control-allow-origin": "*",
    },
  });

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function pemToBytes(pem: string): Uint8Array {
  const base64 = pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, "");
  const binary = atob(base64);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function accessToken(email: string, privateKey: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(new TextEncoder().encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const claim = base64Url(
    new TextEncoder().encode(
      JSON.stringify({
        iss: email,
        scope: "https://www.googleapis.com/auth/drive.readonly",
        aud: "https://oauth2.googleapis.com/token",
        iat: now,
        exp: now + 3600,
      }),
    ),
  );
  const unsigned = `${header}.${claim}`;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToBytes(privateKey) as Uint8Array<ArrayBuffer>,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned),
  );
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${base64Url(new Uint8Array(signature))}`,
    }),
  });
  if (!response.ok) throw new Error(`Google OAuth error (${response.status})`);
  const payload = (await response.json()) as { access_token?: string };
  if (!payload.access_token)
    throw new Error("Google OAuth response did not contain an access token");
  return payload.access_token;
}

async function listImages(): Promise<GalleryImage[]> {
  const folderId = Deno.env.get("GOOGLE_DRIVE_FOLDER_ID");
  const email = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_EMAIL");
  const privateKey = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY")?.replaceAll("\\n", "\n");
  if (!folderId || !email || !privateKey)
    throw new Error("Google Drive secrets are not configured");
  const token = await accessToken(email, privateKey);
  const query = `'${folderId}' in parents and trashed = false and mimeType contains 'image/'`;
  const url = `${DRIVE_API}?q=${encodeURIComponent(query)}&fields=files(id,name,thumbnailLink,createdTime)&orderBy=createdTime%20desc&pageSize=100`;
  const response = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`Google Drive API error (${response.status})`);
  const payload = (await response.json()) as {
    files?: Array<{ id: string; name: string; thumbnailLink?: string; createdTime?: string }>;
  };
  return (payload.files ?? []).map((file) => ({
    id: file.id,
    name: file.name,
    url: `https://drive.google.com/uc?export=view&id=${encodeURIComponent(file.id)}`,
    thumbnailUrl: file.thumbnailLink ?? null,
    createdTime: file.createdTime ?? null,
  }));
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS")
    return new Response(null, {
      headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET, OPTIONS",
      },
    });
  if (request.method !== "GET") return json({ error: "Méthode non autorisée" }, 405);
  try {
    if (cached && cached.expiresAt > Date.now())
      return json({ images: cached.images, cached: true });
    const images = await listImages();
    cached = { images, expiresAt: Date.now() + CACHE_TTL_MS };
    return json({ images, cached: false });
  } catch (error) {
    console.error("gallery:", error);
    return json({ error: "La galerie est momentanément indisponible." }, 502);
  }
});
