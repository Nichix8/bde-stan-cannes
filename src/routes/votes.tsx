import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { PollList } from "@/components/bde/polls/PollList";
import { RadarModal } from "@/components/bde/radar/RadarModal";

export const Route = createFileRoute("/votes")({
  head: () => ({
    meta: [
      { title: "Votes en cours — BDE Stan Cannes" },
      { name: "description", content: "Les sondages ouverts du BDE : vote secret, un seul choix." },
      { property: "og:title", content: "Votes en cours — BDE Stan Cannes" },
      { property: "og:description", content: "Les sondages ouverts du BDE : vote secret, un seul choix." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VotesPage,
});

function VotesPage() {
  return (
    <ModuleShell index="02" eyebrow="Décisions" title="Votes en cours" intro="Un seul vote par sondage. Ton choix reste secret.">
      <div className="flex justify-end"><RadarModal /></div>
      <PollList />
    </ModuleShell>
  );
}
