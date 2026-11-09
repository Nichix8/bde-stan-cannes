import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { BdeLogo } from "@/components/bde/BdeLogo";
import { AuthButton } from "@/components/bde/AuthButton";
import { useAuth } from "@/lib/auth";

const links = [
  { to: "/", label: "Accueil" },
  { to: "/evenements", label: "Olympiades & Événements" },
  { to: "/votes", label: "Votes" },
  { to: "/forum", label: "Forum" },
  { to: "/boutique", label: "Boutique" },
  { to: "/galerie", label: "Galerie" },
  { to: "/ressources", label: "Ressources" },
] as const;

export function ModuleShell({
  title,
  intro,
  children,
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  const { isAdmin } = useAuth();
  return (
    <main className="workspace-shell min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border bg-card">
        <div className="mx-auto flex min-h-14 max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <BdeLogo className="h-7 w-auto max-w-[140px] sm:max-w-[155px]" />
          </Link>
          <nav
            className="flex max-w-full flex-1 flex-wrap gap-x-3 gap-y-1.5 text-sm"
            aria-label="Modules"
          >
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="shrink-0 rounded-md px-2.5 py-1 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                activeProps={{ className: "font-semibold text-foreground bg-muted" }}
                activeOptions={{ exact: true }}
              >
                {l.label}
              </Link>
            ))}
            {isAdmin ? (
              <Link
                to="/admin"
                className="shrink-0 rounded-md px-2.5 py-1 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                activeProps={{ className: "font-semibold text-foreground bg-muted" }}
                activeOptions={{ exact: true }}
              >
                Admin
              </Link>
            ) : null}
          </nav>
          <AuthButton />
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="border-b border-border pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
          {intro ? (
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
              {intro}
            </p>
          ) : null}
        </div>
        <div className="mt-6 space-y-6">{children}</div>
      </div>
    </main>
  );
}

export function MemberBadge({ member }: { member: boolean }) {
  return member ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
      Adhérent
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full border border-border/80 bg-muted/40 px-2.5 py-0.5 text-xs text-muted-foreground">
      Non adhérent
    </span>
  );
}
