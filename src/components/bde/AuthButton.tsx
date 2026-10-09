import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { signOut } from "@/lib/supabase";

export function AuthButton() {
  const { session, profile, loading } = useAuth();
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
