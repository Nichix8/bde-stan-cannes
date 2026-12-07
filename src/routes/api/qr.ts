import { createFileRoute } from "@tanstack/react-router";
import QRCode from "qrcode";

const BDE3_RE = /^BDE3\.[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[0-9a-f]{32}$/i;

export const Route = createFileRoute("/api/qr")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const token = url.searchParams.get("t")?.trim() ?? "";
        if (!BDE3_RE.test(token)) {
          return new Response("Invalid token", { status: 400 });
        }
        const png = await QRCode.toBuffer(token, {
          type: "png",
          width: 320,
          margin: 2,
          errorCorrectionLevel: "M",
          color: { dark: "#000000", light: "#ffffff" },
        });
        return new Response(new Uint8Array(png), {
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
