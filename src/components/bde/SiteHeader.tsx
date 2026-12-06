import { createPortal } from "react-dom";
import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Calendar,
  Camera,
  Command as CommandIcon,
  Menu,
  MessageSquare,
  QrCode,
  Search,
  Shield,
  ShoppingBag,
  Ticket,
  Vote,
  X,
} from "lucide-react";
import { BdeLogo } from "@/components/bde/BdeLogo";
import { AuthButton } from "@/components/bde/AuthButton";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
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

const CMD_ITEMS = [
  { to: "/evenements", label: "Événements & Soirées", group: "Navigation", icon: Calendar },
  { to: "/billets", label: "Mes billets QR", group: "Navigation", icon: Ticket },
  { to: "/votes", label: "Votes & Sondages", group: "Navigation", icon: Vote },
  { to: "/boutique", label: "Boutique (Pulls de Promo)", group: "Navigation", icon: ShoppingBag },
  { to: "/ressources", label: "Ressources & Fiches", group: "Navigation", icon: BookOpen },
  { to: "/forum", label: "Forum d'entraide", group: "Navigation", icon: MessageSquare },
  { to: "/galerie", label: "Galerie photos", group: "Navigation", icon: Camera },
  { to: "/stats", label: "Statistiques publiques", group: "Navigation", icon: BarChart3 },
] as const;

const linkCls =
  "relative shrink-0 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground";
const activeCls =
  "text-foreground font-medium after:absolute after:inset-x-2.5 after:-bottom-[13px] after:h-0.5 after:rounded-full after:bg-primary";

export function SiteHeader() {
  const { isAdmin } = useAuth();
  const router = useRouter({ warn: false });
  const [open, setOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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

  function go(to: string) {
    setCmdOpen(false);
    if (router && typeof router.navigate === "function") {
      void router.navigate({ to });
    } else {
      window.location.assign(to);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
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
        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="hidden h-8 items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground sm:inline-flex"
            aria-label="Recherche rapide (Cmd+K)"
          >
            <Search className="size-3.5" />
            <span>Accès rapide</span>
            <kbd className="inline-flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 font-mono-meta text-[10px] text-muted-foreground">
              <CommandIcon className="size-2.5" />K
            </kbd>
          </button>
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="press inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground sm:hidden"
            aria-label="Recherche rapide"
          >
            <Search className="size-4" />
          </button>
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

      <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
        <CommandInput placeholder="Aller à une page (soirées, billets, votes, fiches…)" />
        <CommandList>
          <CommandEmpty>Aucun résultat.</CommandEmpty>
          <CommandGroup heading="Pages">
            {CMD_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <CommandItem key={item.to} value={item.label} onSelect={() => go(item.to)}>
                  <Icon className="mr-2 size-4 text-muted-foreground" />
                  <span>{item.label}</span>
                </CommandItem>
              );
            })}
          </CommandGroup>
          {isAdmin ? (
            <CommandGroup heading="Administration">
              <CommandItem value="Espace Admin BDE" onSelect={() => go("/admin")}>
                <Shield className="mr-2 size-4 text-primary" />
                <span>Espace Admin BDE</span>
              </CommandItem>
              <CommandItem value="Scanner QR entrée" onSelect={() => go("/admin/scanner")}>
                <QrCode className="mr-2 size-4 text-primary" />
                <span>Scanner QR entrée</span>
              </CommandItem>
            </CommandGroup>
          ) : null}
        </CommandList>
      </CommandDialog>

      {open && typeof document !== "undefined" ? createPortal(
        <div id="mobile-menu" className="fixed inset-0 z-50 overflow-y-auto bg-background lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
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
                <li key={l.to} className="reveal" style={{ animationDelay: `${i * 25}ms` }}>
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
        </div>,
        document.body,
      ) : null}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <BdeLogo variant="principal" className="size-8" />
            <div>
              <p className="text-sm font-medium text-foreground">BDE Stanislas Cannes</p>
              <p className="text-xs text-muted-foreground">Mandat 2026–2027 · Espace étudiant</p>
            </div>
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
