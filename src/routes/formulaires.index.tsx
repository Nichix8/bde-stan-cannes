import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ModuleShell } from "@/components/bde/ModuleShell";

export const PUBLIC_FORM_CATALOG = [
  {
    slug: "pull-promo",
    formId: "pull-promo-2026",
    title: "Pull de promo",
    subtitle: "Classe, coordonnées, taille et mot au dos.",
    badge: "Ouvert · Sans compte",
  },
] as const;

export const Route = createFileRoute("/formulaires/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Formulaires · BDE Stan Cannes" },
      {
        name: "description",
        content: "Formulaires du BDE Stanislas Cannes accessibles sans connexion.",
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
      title="Formulaires"
      intro="Formulaires du BDE accessibles sans connexion."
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
                className="press inline-flex h-9 items-center rounded-md bg-foreground px-4 text-xs font-medium text-background"
              >
                Ouvrir le formulaire
              </Link>
              <button
                type="button"
                onClick={() => copyLink(f.slug)}
                className="press inline-flex h-9 items-center rounded-md border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-muted"
              >
                Copier le lien
              </button>
            </div>
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}
