import { createFileRoute, redirect } from "@tanstack/react-router";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { AdminDashboard, ExportManager } from "@/components/bde/admin/AdminDashboard";
import { AccountsManager } from "@/components/bde/admin/AccountsManager";
import { EventsAdmin, ShopAdmin } from "@/components/bde/admin/TicketingAdmin";
import { AdminPollManager } from "@/components/bde/polls/AdminPollManager";
import { RadarChartWidget } from "@/components/bde/radar/RadarChartWidget";
import { OlympiadesAdmin } from "@/components/bde/olympiades/OlympiadesAdmin";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async () => {
    if (!supabase) throw redirect({ to: "/connexion" });
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/connexion" });
    const { data: isAdmin } = await (supabase as any).rpc("has_role", {
      _user_id: data.user.id,
      _role: "admin",
    });
    if (isAdmin !== true) throw redirect({ to: "/" });
  },
  head: () => ({
    meta: [
      { title: "Espace admin · BDE Stan Cannes" },
      {
        name: "description",
        content: "Pilotage du BDE : Olympiades 2A, formulaires, comptes, votes et exports.",
      },
      { property: "og:title", content: "Espace admin · BDE Stan Cannes" },
      {
        property: "og:description",
        content: "Pilotage du BDE : Olympiades 2A, formulaires, comptes, votes et exports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return (
    <ModuleShell
      title="Tableau de bord du BDE"
      intro="Scores en direct Olympiades 2A, formulaires, comptes étudiants, billetterie et scrutins."
    >
      <AdminDashboard />
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">
          Olympiades 2A : Scores Live & Formulaires
        </h2>
        <OlympiadesAdmin />
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Comptes</h2>
        <AccountsManager />
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Événements et billets</h2>
        <EventsAdmin />
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Boutique sweat</h2>
        <ShopAdmin />
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Exports</h2>
        <ExportManager />
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Sondages</h2>
        <AdminPollManager />
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Radar de bien-être</h2>
        <RadarChartWidget />
      </section>
    </ModuleShell>
  );
}
