import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { DriveGallery } from "@/components/bde/gallery/DriveGallery";
import { ArrowUpRight } from "lucide-react";
import { EXTERNAL_ALBUMS } from "@/lib/gallery-albums";

export const Route = createFileRoute("/galerie")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Galerie photos · BDE Stan Cannes" },
      { name: "description", content: "Les photos des soirées et événements du BDE." },
      { property: "og:title", content: "Galerie photos · BDE Stan Cannes" },
      { property: "og:description", content: "Les photos des soirées et événements du BDE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <ModuleShell title="Galerie">
      <section className="grid gap-5 sm:grid-cols-2" aria-label="Albums du BDE">
        {EXTERNAL_ALBUMS.map((a) => (
          <a
            href={a.url}
            key={a.url}
            target="_blank"
            rel="noopener noreferrer"
            className="album-link"
          >
            <img src="/campagne/after.webp" alt="" width={960} height={640} />
            <div>
              <p className="eyeline mb-3">{a.date}</p>
              <h2 className="section-title">{a.title}</h2>
              <p className="mt-4 flex items-center gap-2 font-bold">
                Voir sur {a.source} <ArrowUpRight size={18} />
              </p>
            </div>
          </a>
        ))}
        <DriveGallery />
      </section>
    </ModuleShell>
  ),
});
