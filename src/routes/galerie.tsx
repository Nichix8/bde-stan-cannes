import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { DriveGallery } from "@/components/bde/gallery/DriveGallery";
import { mockGallery } from "@/lib/bde-modules-mock";

export const Route = createFileRoute("/galerie")({
  head: () => ({
    meta: [
      { title: "Galerie photos — BDE Stan Cannes" },
      { name: "description", content: "Les photos des soirées et événements du BDE." },
      { property: "og:title", content: "Galerie photos — BDE Stan Cannes" },
      { property: "og:description", content: "Les photos des soirées et événements du BDE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <ModuleShell index="04" eyebrow="Souvenirs" title="Galerie">
      <DriveGallery images={mockGallery} />
    </ModuleShell>
  ),
});
