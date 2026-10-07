import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { AdminDashboard, ExportManager } from "@/components/bde/admin/AdminDashboard";
import { AdminPollManager } from "@/components/bde/polls/AdminPollManager";
import { RadarChartWidget } from "@/components/bde/radar/RadarChartWidget";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Espace admin — BDE Stan Cannes" },
      { name: "description", content: "Pilotage du BDE : adhérents, votes, bien-être et exports." },
      { property: "og:title", content: "Espace admin — BDE Stan Cannes" },
      { property: "og:description", content: "Pilotage du BDE : adhérents, votes, bien-être et exports." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return (
    <ModuleShell index="06" eyebrow="Démo · accès bientôt réservé au bureau" title="Tableau de bord du BDE">
      <AdminDashboard />
      <section className="space-y-3"><h2 className="text-xl font-semibold">Exports</h2><ExportManager /></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">Sondages</h2><AdminPollManager /></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">Radar de bien-être</h2><RadarChartWidget /></section>
    </ModuleShell>
  );
}
