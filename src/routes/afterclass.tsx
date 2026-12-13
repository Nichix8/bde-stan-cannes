import { createFileRoute } from "@tanstack/react-router";
import { AfterclassDirectPurchase } from "@/components/bde/AfterclassDirectPurchase";

export const Route = createFileRoute("/afterclass")({
  staticData: { sitemap: true },
  ssr: false,
  head: () => ({
    meta: [
      { title: "Billet After-Class · BDE Stan Cannes" },
      {
        name: "description",
        content: "Achète directement ton billet nominatif QR pour la prochaine After-Class.",
      },
      { property: "og:title", content: "Billet After-Class · BDE Stan Cannes" },
      {
        property: "og:description",
        content: "Ta place pour la prochaine soirée du BDE.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <AfterclassDirectPurchase routePath="/afterclass" />,
});
