import { useEffect } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";

const FREE_PATHS = ["/bienvenue", "/connexion", "/reset-password", "/confidentialite", "/conditions"];

/** Après connexion, oblige à remplir le questionnaire d'accueil une seule fois. */
export function OnboardingGate() {
  const { loading, session, profile } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (loading || !session || !profile || profile.onboarded) return;
    if (FREE_PATHS.includes(pathname) || pathname.startsWith("/formulaires")) return;
    void navigate({ to: "/bienvenue", replace: true });
  }, [loading, session, profile, pathname, navigate]);
  return null;
}
