import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { signOut } from "@/lib/supabase";

export function AuthButton() {
  const { session, profile, isAdherent, isBdeMember, loading } = useAuth();
  const navigate = useNavigate();
  if (loading) return null;
  if (!session)
    return (
      <Button asChild variant="outline" size="sm">
        <Link to="/connexion">Se connecter</Link>
      </Button>
    );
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
          navigate({ to: "/connexion", replace: true });
        }}
      >
        <LogOut />
      </Button>
    </div>
  );
}
