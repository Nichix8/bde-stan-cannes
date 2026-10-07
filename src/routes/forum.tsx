import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { ForumLayout } from "@/components/bde/forum/ForumLayout";

export const Route = createFileRoute("/forum")({
  head: () => ({
    meta: [
      { title: "Forum des élèves — BDE Stan Cannes" },
      { name: "description", content: "Discussions entre élèves, en clair ou en mode anonyme modéré." },
      { property: "og:title", content: "Forum des élèves — BDE Stan Cannes" },
      { property: "og:description", content: "Discussions entre élèves, en clair ou en mode anonyme modéré." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <ModuleShell index="03" eyebrow="Discussions" title="Forum">
      <ForumLayout />
    </ModuleShell>
  ),
});
