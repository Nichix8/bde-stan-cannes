import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

const links = [
  { to: "/", label: "Accueil" },
  { to: "/votes", label: "Votes" },
  { to: "/forum", label: "Forum" },
  { to: "/galerie", label: "Galerie" },
  { to: "/ressources", label: "Ressources" },
  { to: "/admin", label: "Admin" },
] as const;

export function ModuleShell({
  index,
  eyebrow,
  title,
  intro,
  children,
}: {
  index: string;
  eyebrow: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <main className="workspace-shell min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 overflow-x-auto px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="grid size-8 place-items-center rounded-sm bg-primary text-sm font-bold text-primary-foreground">
              S
            </span>
            <span className="text-sm font-semibold text-foreground">BDE Stan</span>
          </Link>
          <nav className="flex gap-4 text-sm" aria-label="Modules">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="shrink-0 text-muted-foreground hover:text-foreground"
                activeProps={{ className: "font-semibold text-foreground" }}
                activeOptions={{ exact: true }}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-3 border-b border-border pb-5 sm:grid-cols-[2.5rem_1fr]">
          <span className="font-mono text-[11px] text-muted-foreground">{index}</span>
          <div>
            <p className="workspace-kicker text-muted-foreground">{eyebrow}</p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight text-foreground md:text-4xl">
              {title}
            </h1>
            {intro ? (
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{intro}</p>
            ) : null}
          </div>
        </div>
        <div className="mt-8 space-y-8">{children}</div>
      </div>
    </main>
  );
}

export function MemberBadge({ member }: { member: boolean }) {
  return member ? (
    <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-foreground">
      ✓ Adhérent
    </span>
  ) : (
    <span className="inline-flex rounded-sm border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground">
      Non adhérent
    </span>
  );
}
