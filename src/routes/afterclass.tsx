import { createFileRoute } from "@tanstack/react-router";
import { AfterclassDirectPurchase } from "@/components/bde/AfterclassDirectPurchase";

export const Route = createFileRoute("/afterclass")({
  staticData: { sitemap: true },
  ssr: false,
  head: () => ({
    meta: [
      { title: "Billet After-Class #2 — Bal Masqué · BDE Stan Cannes" },
      {
        name: "description",
        content:
          "Achète directement ton billet nominatif QR pour l'After-Class #2 — Bal Masqué du jeudi 17 décembre (Naya Club Cannes).",
      },
      { property: "og:title", content: "Billet After-Class #2 — Bal Masqué · BDE Stan Cannes" },
      {
        property: "og:description",
        content:
          "Billetterie directe After-Class #2 — Bal Masqué (17 décembre · Naya Club Cannes). Adhérent 13 € · Non-adhérent 23 €.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <AfterclassDirectPurchase routePath="/afterclass" />,
});
