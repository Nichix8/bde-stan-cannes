import { createFileRoute } from "@tanstack/react-router";
import { BDE3_TOKEN_RE, renderQrPngBytes } from "@/lib/qr-png";

export const Route = createFileRoute("/api/qr")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const token = url.searchParams.get("t")?.trim() ?? "";
        if (!BDE3_TOKEN_RE.test(token)) {
          return new Response("Invalid token", { status: 400 });
        }
        const png = await renderQrPngBytes(token, {
          scale: 9,
          marginModules: 3,
          errorCorrectionLevel: "H",
          darkRgb: [0, 0, 0],
          lightRgb: [255, 255, 255],
        });
        const body = new Uint8Array(png.byteLength);
        body.set(png);
        return new Response(body, {
          status: 200,
          headers: {
            "Content-Type": "image/png",
            "Content-Length": String(body.byteLength),
            "Cache-Control": "public, max-age=31536000, immutable",
            "Access-Control-Allow-Origin": "*",
            "X-Robots-Tag": "noindex",
          },
        });
      },
      HEAD: async ({ request }) => {
        const url = new URL(request.url);
        const token = url.searchParams.get("t")?.trim() ?? "";
        if (!BDE3_TOKEN_RE.test(token)) {
          return new Response(null, { status: 400 });
        }
        return new Response(null, {
          status: 200,
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=31536000, immutable",
            "Access-Control-Allow-Origin": "*",
            "X-Robots-Tag": "noindex",
          },
        });
      },
    },
  },
});
