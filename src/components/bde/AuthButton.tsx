import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { signOut } from "@/lib/supabase";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export function AuthButton() {
  const { session, profile, isAdherent, isBdeMember, loading } = useAuth();
  const navigate = useNavigate();
  const router = useRouter({ warn: false });
  const pathname = router?.state?.location?.pathname ?? "/";
  const direct = pathname === "/bal-masque" || pathname === "/afterclass";
  if (!session) {
    if (direct || pathname === "/connexion") return null;
    const redirect = pathname === "/" || pathname.startsWith("/billet/") ? undefined : pathname;
    return (
      <Link
        className="account-link"
        to="/connexion"
        search={redirect ? { redirect } : {}}
        aria-label="Connexion"
      >
        <UserRound size={17} />
        <span className="hidden sm:block">Connexion</span>
      </Link>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="account-link" aria-label="Mon compte" disabled={loading}>
        <UserRound size={17} />
        <span className="hidden max-w-24 truncate sm:block">
          {profile?.first_name || "Mon compte"}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-w-[90vw]">
        <DropdownMenuLabel className="break-words">
          {profile?.first_name || session.user.email}
          {isAdherent && (
            <div className="text-xs font-normal">{isBdeMember ? "Membre BDE" : "Adhérent"}</div>
          )}
        </DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link to="/billets">Mes billets</Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={async () => {
            try {
              await signOut();
              if (!direct) await navigate({ to: "/connexion", replace: true });
            } catch {
              toast.error("Déconnexion impossible. Réessaie.");
            }
          }}
        >
          <LogOut className="size-4" />
          Déconnexion
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
