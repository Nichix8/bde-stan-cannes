import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { signOut } from "@/lib/supabase";

const DIRECT_PURCHASE_PATHS = ["/bal-masque", "/afterclass"];

export function AuthButton() {
  const { session, profile, isAdherent, isBdeMember, loading } = useAuth();
  const navigate = useNavigate();
  const router = useRouter({ warn: false });
  const pathname =
    router?.state?.location?.pathname ??
    (typeof window !== "undefined" ? window.location.pathname : "/");
  if (loading) return null;
  if (!session) {
    if (DIRECT_PURCHASE_PATHS.includes(pathname)) return null;
    const redirect =
      pathname && pathname !== "/" && !pathname.startsWith("/connexion") ? pathname : undefined;
    return (
      <Button asChild variant="outline" size="sm">
        <Link to="/connexion" search={redirect ? { redirect } : {}}>
          Se connecter
        </Link>
      </Button>
    );
  }
  const name = profile?.first_name || session.user.email;
  return (
    <div className="flex items-center gap-2 text-sm">
      <Link to="/billets" className="text-muted-foreground hover:text-foreground">Mes billets</Link>
      <span className="hidden text-muted-foreground sm:inline">{name}</span>
      {isAdherent ? (
        <span className="hidden rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary sm:inline-block">
          {isBdeMember ? "Membre BDE" : "Adhérent"}
        </span>
      ) : null}
      <Button
        variant="ghost"
        size="icon"
        aria-label="Déconnexion"
        onClick={async () => {
          await signOut();
          if (!DIRECT_PURCHASE_PATHS.includes(pathname)) {
            navigate({ to: "/connexion", replace: true });
          }
        }}
      >
        <LogOut />
      </Button>
    </div>
  );
}
