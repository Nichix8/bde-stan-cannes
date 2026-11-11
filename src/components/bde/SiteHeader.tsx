import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { BdeLogo } from "@/components/bde/BdeLogo";
import { AuthButton } from "@/components/bde/AuthButton";
import { useAuth } from "@/lib/auth";

export const NAV_LINKS = [
  { to: "/evenements", label: "Événements" },
  { to: "/votes", label: "Votes" },
  { to: "/boutique", label: "Boutique" },
  { to: "/stats", label: "Stats" },
  { to: "/ressources", label: "Ressources" },
  { to: "/forum", label: "Forum" },
  { to: "/galerie", label: "Galerie" },
] as const;

const linkCls =
  "relative shrink-0 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground";
const activeCls = "text-foreground font-medium after:absolute after:inset-x-2.5 after:-bottom-[13px] after:h-0.5 after:bg-foreground";

export function SiteHeader() {
  const { isAdmin } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0" aria-label="BDE Stan Cannes, accueil">
          <BdeLogo className="h-7 w-auto max-w-[150px]" />
        </Link>
        <nav className="hidden flex-1 items-center gap-0.5 lg:flex" aria-label="Navigation principale">
          {NAV_LINKS.map((l) => (
            <Link key={l.to} to={l.to} className={linkCls} activeProps={{ className: activeCls }}>
              {l.label}
            </Link>
          ))}
          {isAdmin ? (
            <Link to="/admin" className={linkCls} activeProps={{ className: activeCls }} activeOptions={{ exact: true }}>
              Admin
            </Link>
          ) : null}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <AuthButton />
          <button
            type="button"
            className="press inline-flex size-11 items-center justify-center rounded-md text-foreground lg:hidden"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label="Ouvrir le menu"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-menu" className="fixed inset-0 z-50 bg-background lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex h-14 items-center justify-between border-b border-border px-4">
            <BdeLogo className="h-7 w-auto max-w-[150px]" />
            <button
              type="button"
              className="press inline-flex size-11 items-center justify-center rounded-md"
              onClick={() => setOpen(false)}
              aria-label="Fermer le menu"
            >
              <X className="size-5" />
            </button>
          </div>
          <nav className="px-4 py-6" aria-label="Navigation mobile">
            <ul>
              {[{ to: "/", label: "Accueil" }, ...NAV_LINKS, ...(isAdmin ? [{ to: "/admin", label: "Admin" }] : [])].map((l, i) => (
                <li key={l.to} className="reveal" style={{ animationDelay: `${i * 35}ms` }}>
                  <Link
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className="block border-b border-border py-4 text-2xl font-semibold tracking-tight text-foreground"
                    activeProps={{ className: "text-primary" }}
                    activeOptions={{ exact: l.to === "/" }}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="max-w-[75ch] text-sm leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">BDE Stan Cannes</span> est l'espace en ligne du Bureau des Élèves de Stanislas Cannes : événements, billets, votes, boutique et ressources pour les élèves. Consultable sans compte ; la connexion (email ou Google) sert seulement à voter et réserver.
        </p>
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <BdeLogo variant="principal" className="size-9" />
            <p className="mt-3 text-sm text-muted-foreground">BDE Stanislas Cannes · Mandat 2026–2027</p>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground" aria-label="Liens de bas de page">
            <a href="https://instagram.com/bdestancannes" target="_blank" rel="noreferrer" className="hover:text-foreground">
              Instagram
            </a>
            <Link to="/stats" className="hover:text-foreground">Stats</Link>
            <Link to="/conditions" className="hover:text-foreground">Conditions</Link>
            <Link to="/confidentialite" className="hover:text-foreground">Confidentialité</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
