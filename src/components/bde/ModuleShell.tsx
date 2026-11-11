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
        <div className="mx-auto grid min-h-14 max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <BdeLogo className="h-7 w-auto max-w-[140px] sm:max-w-[155px]" />
          </Link>
          <nav
            className="col-span-3 row-start-2 -mx-4 flex gap-1 overflow-x-auto px-4 text-sm [scrollbar-width:none] md:col-span-1 md:row-start-1 md:mx-0 md:px-0"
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
          <div className="col-start-3 row-start-1 justify-self-end"><AuthButton /></div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl">
            {title}
          </h1>
          {intro ? (
            <p className="mt-3 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground">
              {intro}
            </p>
          ) : null}
        </div>
        <div className="mt-10 space-y-12 sm:mt-14 sm:space-y-16">{children}</div>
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
