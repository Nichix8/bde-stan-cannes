import { useEffect } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";

const FREE_PATHS = [
  "/bienvenue",
  "/connexion",
  "/reset-password",
  "/confidentialite",
  "/conditions",
  "/afterclass",
  "/bal-masque",
];

/** Après connexion, oblige à remplir le questionnaire d'accueil une seule fois. */
export function OnboardingGate() {
  const { loading, session, profile } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (loading || !session || !profile || profile.onboarded) return;
    if (
      FREE_PATHS.includes(pathname) ||
      pathname.startsWith("/formulaires") ||
      pathname.startsWith("/billet/")
    )
      return;
    void navigate({ to: "/bienvenue", search: { redirect: pathname }, replace: true });
  }, [loading, session, profile, pathname, navigate]);
  return null;
}
