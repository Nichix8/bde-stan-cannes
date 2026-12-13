import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calendar,
  Camera,
  ChevronDown,
  ClipboardList,
  House,
  Instagram,
  Menu,
  MessageSquare,
  ScanLine,
  Search,
  Shield,
  ShoppingBag,
  Ticket,
  Vote,
} from "lucide-react";
import { BdeLogo } from "./BdeLogo";
import { AuthButton } from "./AuthButton";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";

export const NAV_LINKS = [
  { to: "/", label: "Accueil", icon: House, group: "main" },
  { to: "/evenements", label: "Événements", icon: Calendar, group: "main" },
  { to: "/galerie", label: "Galerie", icon: Camera, group: "main" },
  { to: "/boutique", label: "Boutique", icon: ShoppingBag, group: "main" },
  { to: "/votes", label: "Votes", icon: Vote, group: "community" },
  { to: "/forum", label: "Forum", icon: MessageSquare, group: "community" },
  { to: "/ressources", label: "Ressources", icon: BookOpen, group: "community" },
  { to: "/formulaires", label: "Formulaires", icon: ClipboardList, group: "community" },
  { to: "/stats", label: "Stats", icon: BarChart3, group: "community" },
  { to: "/admin", label: "Espace BDE", icon: Shield, group: "admin" },
  { to: "/admin/scanner", label: "Scanner", icon: ScanLine, group: "admin" },
  { to: "/billets", label: "Mes billets", icon: Ticket, group: "ticket" },
] as const;

const primary = NAV_LINKS.filter((l) => l.group === "main");
const community = NAV_LINKS.filter((l) => l.group === "community");
const instagram = "https://instagram.com/bdestancannes";
export function SiteHeader() {
  const { isAdmin } = useAuth();
  const router = useRouter({ warn: false });
  const links = NAV_LINKS.filter((l) => isAdmin || l.group !== "admin");
  const [open, setOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(false);
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="site-head">
      <div className="wrap flex items-center justify-between gap-3">
        <Link to="/" aria-label="BDE Stan Cannes, accueil">
          <BdeLogo variant="riviera" />
        </Link>
        <nav
          className="hidden lg:flex items-center gap-[clamp(18px,2vw,36px)]"
          aria-label="Navigation principale"
        >
          {primary.map((l) => (
            <Link key={l.to} to={l.to} className="nav-link" activeOptions={{ exact: true }}>
              {l.label}
            </Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger
              className="nav-link flex items-center gap-1"
              data-current={community.some((l) => l.to === router?.state?.location?.pathname)}
            >
              Vie étudiante <ChevronDown size={15} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52 p-2">
              {community.map((l) => (
                <DropdownMenuItem asChild key={l.to}>
                  <Link to={l.to} className="gap-3 py-3">
                    <l.icon size={17} />
                    {l.label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {isAdmin && (
            <Link className="nav-link" to="/admin">
              Admin
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          <button
            className="hidden xl:grid size-10 place-items-center hover:text-primary"
            onClick={() => setCmdOpen(true)}
            aria-label="Recherche rapide (Cmd+K)"
          >
            <Search size={20} />
          </button>
          <Link to="/billets" className="tickets-link">
            <Ticket size={19} /> Mes billets
          </Link>
          <AuthButton />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="grid size-10 place-items-center lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu />
            </SheetTrigger>
            <SheetContent className="w-full max-w-md overflow-y-auto" aria-describedby={undefined}>
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <BdeLogo variant="riviera" />
              <nav className="mt-6" aria-label="Navigation mobile">
                {links.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    activeOptions={{ exact: true }}
                    activeProps={{ className: "text-primary" }}
                    className="flex items-center gap-3 border-b py-3 text-lg font-bold"
                  >
                    <l.icon size={19} />
                    {l.label}
                    <ArrowUpRight className="ml-auto size-4" />
                  </Link>
                ))}
              </nav>
              <button
                className="mt-5 flex gap-3 py-2"
                onClick={() => {
                  setOpen(false);
                  setCmdOpen(true);
                }}
              >
                <Search />
                Accès rapide
              </button>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
        <CommandInput placeholder="Rechercher une page…" />
        <CommandList>
          <CommandEmpty>Aucun résultat.</CommandEmpty>
          <CommandGroup heading="Accès rapide">
            {links.map((l) => (
              <CommandItem
                key={l.to}
                value={l.label}
                onSelect={() => {
                  setCmdOpen(false);
                  void router?.navigate({ to: l.to });
                }}
              >
                <l.icon className="mr-2 size-4" />
                {l.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <Link to="/" aria-label="Retour à l’accueil">
            <BdeLogo variant="riviera" />
          </Link>
          <a
            className="inline-flex items-center gap-2 text-sm font-bold"
            href={instagram}
            target="_blank"
            rel="noreferrer"
          >
            <Instagram size={18} />
            @bdestancannes <ArrowUpRight size={16} />
          </a>
        </div>
        <nav
          className="my-7 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold"
          aria-label="Liens de bas de page"
        >
          {NAV_LINKS.filter((l) => l.to !== "/" && l.group !== "admin").map((l) => (
            <Link key={l.to} to={l.to}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/20 pt-5 text-xs text-white/75">
          <p className="mr-auto max-sm:w-full">BDE Institut Stanislas Cannes · 2026–2027</p>
          <Link to="/conditions">Conditions</Link>
          <Link to="/confidentialite">Confidentialité</Link>
        </div>
      </div>
    </footer>
  );
}
