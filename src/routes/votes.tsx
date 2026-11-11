import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { PollList } from "@/components/bde/polls/PollList";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { RadarModal } from "@/components/bde/radar/RadarModal";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/votes")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Consultations & Votes · BDE Stan Cannes" },
      { name: "description", content: "Les scrutins et l'historique des votes du BDE Stanislas Cannes." },
      { property: "og:title", content: "Consultations & Votes · BDE Stan Cannes" },
      { property: "og:description", content: "Les scrutins et l'historique des votes du BDE Stanislas Cannes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VotesPage,
});

function VotesPage() {
  const { access, session } = useAuth();
  const qc = useQueryClient();
  const submitRadar = async (score: number) => {
    if (access !== "approved" || !supabase || !session) {
      toast.error("Il faut un compte validé par le BDE pour répondre.");
      return false;
    }
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const { error } = await (supabase as any)
      .from("wellbeing_entries")
      .insert({ user_id: session.user.id, week_start: d.toISOString().slice(0, 10), score });
    if (error) {
      toast.error("Réponse non enregistrée : " + error.message);
      return false;
    }
    qc.invalidateQueries({ queryKey: ["wellbeing"] });
    return true;
  };
  return (
    <ModuleShell
      title="Votes"
      intro="Les décisions du BDE se prennent ici. Ton vote est secret, et tu peux le changer pendant une heure."
      aside={<RadarModal onSubmit={submitRadar} />}
    >
      <PollList />
      <p className="text-sm text-muted-foreground">
        Participation et résultats de tous les votes sur la page <Link to="/stats" hash="votes" className="underline underline-offset-4 hover:text-foreground">Stats</Link>.
      </p>
    </ModuleShell>
  );
}
