import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/en-attente")({
  head: () => ({
    meta: [
      { title: "Compte en validation — BDE Stan Cannes" },
      { name: "description", content: "Ton compte élève attend la validation du BDE." },
      { property: "og:title", content: "Compte en validation — BDE Stan Cannes" },
      { property: "og:description", content: "Ton compte élève attend la validation du BDE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Pending,
});

function Pending() {
  const { access, refresh } = useAuth();
  const text =
    access === "approved"
      ? "Ton compte est validé, tu peux voter."
      : access === "rejected"
        ? "Ton compte n'a pas été validé. Contacte le BDE si c'est une erreur."
        : access === "anonymous"
          ? "Connecte-toi pour accéder à l'espace élèves."
          : "Ton compte est en cours de validation par le BDE.";
  return (
    <ModuleShell index="00" eyebrow="Espace élèves" title="Validation du compte" intro={text}>
      <div className="flex gap-2">
        {access === "approved" ? (
          <Button asChild><Link to="/votes">Aller aux votes</Link></Button>
        ) : access === "anonymous" ? (
          <Button asChild><Link to="/connexion">Se connecter</Link></Button>
        ) : (
          <Button variant="outline" onClick={() => void refresh()}>Vérifier à nouveau</Button>
        )}
      </div>
    </ModuleShell>
  );
}
