import { createFileRoute } from "@tanstack/react-router";
import { buildPkpass, loadWalletTicket, walletAvailability } from "@/lib/wallet.server";

export const Route = createFileRoute("/api/wallet/apple/$token")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        if (!walletAvailability().apple) return new Response("Apple Wallet non configuré", { status: 503 });
        const t = await loadWalletTicket(params.token.trim());
        if (!t) return new Response("Billet introuvable", { status: 404 });
        try {
          const bytes = await buildPkpass(t, new URL(request.url).origin);
          const body = new Uint8Array(bytes.byteLength); body.set(bytes);
          return new Response(body, {
            headers: {
              "Content-Type": "application/vnd.apple.pkpass",
              "Content-Disposition": `attachment; filename="billet-${t.ticket_id.slice(0, 8)}.pkpass"`,
              "Cache-Control": "private, no-store",
              "X-Robots-Tag": "noindex",
            },
          });
        } catch (e) {
          console.error("pkpass build failed", e);
          return new Response("Impossible de créer la carte Wallet", { status: 500 });
        }
      },
    },
  },
});
