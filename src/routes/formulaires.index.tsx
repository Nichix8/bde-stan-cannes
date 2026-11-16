import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ModuleShell } from "@/components/bde/ModuleShell";

export const PUBLIC_FORM_CATALOG = [
  {
    slug: "benevoles",
    formId: "olympiades-2a-benevoles",
    title: "Bénévoles & Arbitres — Olympiades 2A",
    subtitle: "Sans connexion · 20 secondes · Arbitrage Foot 5v5, Volley 4v4, Basket 4v4, Relais 4x100m, Tir à la corde & Ravitaillement.",
    badge: "Ouvert · Sans login",
  },
  {
    slug: "capitaines",
    formId: "olympiades-2a-capitaines",
    title: "Capitaines & Équipes 2A (MP, PSI, ECG2, BL2, STS2)",
    subtitle: "Facultatif · Sans connexion · Déclaration du capitaine et des équipes (sports co min. 1 fille/équipe, relais & corde 2/2). Pas d'inscription préalable obligatoire.",
    badge: "Ouvert · Sans login",
  },
] as const;

export const Route = createFileRoute("/formulaires/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Formulaires · BDE Stan Cannes" },
      {
        name: "description",
        content: "Formulaires rapides du BDE Stanislas Cannes (bénévolat, inscriptions, équipes) accessibles sans connexion.",
      },
    ],
  }),
  component: FormulairesIndexPage,
});

function FormulairesIndexPage() {
  const copyLink = (slug: string) => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/formulaires/${slug}`
        : `/formulaires/${slug}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(url);
    }
    toast.success(`Lien copié : ${url}`);
  };

  return (
    <ModuleShell
      title="Formulaires rapides"
      intro="Accès direct sans connexion aux formulaires de bénévolat et d'organisation du BDE."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {PUBLIC_FORM_CATALOG.map((f) => (
          <div
            key={f.slug}
            className="flex flex-col justify-between rounded-xl border border-border bg-card p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  {f.badge}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  /formulaires/{f.slug}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-foreground">
                {f.title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{f.subtitle}</p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                to="/formulaires/$slug"
                params={{ slug: f.slug }}
                className="press inline-flex h-9 items-center rounded-full bg-foreground px-4 text-xs font-medium text-background"
              >
                Répondre au formulaire
              </Link>
              <button
                type="button"
                onClick={() => copyLink(f.slug)}
                className="press inline-flex h-9 items-center rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-muted"
              >
                Copier le lien direct
              </button>
            </div>
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}
