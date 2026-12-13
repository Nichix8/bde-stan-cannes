import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteHeader, SiteFooter } from "@/components/bde/SiteHeader";
import { useAuth } from "@/lib/auth";
import { verifyStudentInRoster } from "@/lib/student-roster";
import { getSupabase } from "@/lib/supabase";
import { tracks } from "@/lib/bde-modules-mock";

function sanitizeRedirect(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  if (
    !raw.startsWith("/") ||
    raw.startsWith("//") ||
    raw.includes("\\") ||
    raw.startsWith("/connexion")
  )
    return undefined;
  return raw;
}

export const Route = createFileRoute("/connexion")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    const r = sanitizeRedirect(search["redirect"]);
    return r ? { redirect: r } : {};
  },
  head: () => ({
    meta: [
      { title: "Connexion · BDE Stan Cannes" },
      { name: "description", content: "Connecte-toi à l'espace élèves du BDE Stanislas Cannes." },
      { property: "og:title", content: "Connexion · BDE Stan Cannes" },
      {
        property: "og:description",
        content: "Connecte-toi à l'espace élèves du BDE Stanislas Cannes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { session, profile, loading } = useAuth();
  const { redirect: redirectTo } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const [f, setF] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    class_track: "MPSI",
  });

  useEffect(() => {
    if (loading || !session || !profile) return;
    if (!profile.onboarded && (!profile.first_name || !profile.last_name)) {
      void navigate({
        to: "/bienvenue",
        search: redirectTo ? { redirect: redirectTo } : undefined,
        replace: true,
      } as any);
      return;
    }
    const target = profile.status === "approved" ? (redirectTo ?? "/evenements") : "/en-attente";
    void navigate({
      to: target as any,
      search: profile.status !== "approved" && redirectTo ? { redirect: redirectTo } : undefined,
      replace: true,
    } as any);
  }, [loading, session, profile, navigate, redirectTo]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const auth = getSupabase().auth;
    const callbackPath = redirectTo
      ? `/connexion?redirect=${encodeURIComponent(redirectTo)}`
      : "/connexion";
    try {
      if (mode === "in") {
        const { error } = await auth.signInWithPassword({
          email: f.email.trim(),
          password: f.password,
        });
        if (error) throw error;
      } else if (mode === "up") {
        const { data, error } = await auth.signUp({
          email: f.email.trim(),
          password: f.password,
          options: {
            emailRedirectTo: window.location.origin + callbackPath,
            data: {
              first_name: f.first_name.trim(),
              last_name: f.last_name.trim(),
              class_track: f.class_track,
            },
          },
        });
        if (error) throw error;
        if (!data.session) setSent("Vérifie ta boîte mail pour confirmer ton adresse.");
      } else {
        const { error } = await auth.resetPasswordForEmail(f.email.trim(), {
          redirectTo: window.location.origin + "/reset-password",
        });
        if (error) throw error;
        setSent("Si ce compte existe, un lien de réinitialisation a été envoyé.");
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    const callbackPath = redirectTo
      ? `/connexion?redirect=${encodeURIComponent(redirectTo)}`
      : "/connexion";
    const { error } = await getSupabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + callbackPath },
    });
    if (error) toast.error(error.message);
  }

  const set =
    (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const next = { ...f, [k]: e.target.value };
      if (k === "first_name" || k === "last_name") {
        const m = verifyStudentInRoster(next.first_name, next.last_name);
        if (m.matched && m.classTrack) {
          next.class_track = m.classTrack;
        }
      }
      setF(next);
    };

  const rosterMatch = mode === "up" ? verifyStudentInRoster(f.first_name, f.last_name) : null;

  return (
    <>
      <SiteHeader />
      <main className="wrap split-page login">
        <div className="bill-art hidden lg:flex">
          <img src="/campagne/riviera.webp" alt="" />
          <h2>Stan Cannes</h2>
        </div>
        <div className="module-body">
          <h1 className="poster-title mb-4">
            {mode === "up"
              ? "Créer un compte"
              : mode === "reset"
                ? "Mot de passe oublié"
                : "Connexion"}
          </h1>
          <p className="text-muted-foreground mb-6">
            {mode === "reset"
              ? "Indique l’adresse utilisée pour ton compte."
              : mode === "up"
                ? "Utilise ton nom et ton prénom officiels pour retrouver ta classe."
                : redirectTo === "/billets"
                  ? "Connecte-toi pour retrouver tes billets QR."
                  : "Retrouve tes billets, tes votes et ta promo."}
          </p>
          {sent && (
            <p role="status" className="bg-accent p-4 rounded-xl mb-5">
              {sent}
            </p>
          )}
          {mode !== "reset" ? (
            <>
              <Button variant="outline" className="w-full" onClick={google}>
                Continuer avec Google
              </Button>
              <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border/80" />
                ou
                <span className="h-px flex-1 bg-border/80" />
              </div>
            </>
          ) : null}
          <form onSubmit={submit} className="space-y-4">
            {mode === "up" ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="fn">Prénom</Label>
                  <Input id="fn" required value={f.first_name} onChange={set("first_name")} />
                </div>
                <div>
                  <Label htmlFor="ln">Nom</Label>
                  <Input id="ln" required value={f.last_name} onChange={set("last_name")} />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="tr">Filière</Label>
                  <select
                    id="tr"
                    value={f.class_track}
                    onChange={set("class_track")}
                    className="mt-1 h-9.5 w-full rounded-xl border border-input bg-background/50 px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    {tracks.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                {rosterMatch?.matched && (
                  <p className="col-span-2 rounded-sm border border-primary/25 bg-primary/5 px-3 py-1.5 text-xs text-foreground">
                    Élève reconnu ({rosterMatch.classTrack}
                    {rosterMatch.adhesionStatus ? " · Adhérent BDE" : ""}) — acceptation automatique
                    dès connexion.
                  </p>
                )}
              </div>
            ) : null}
            <div>
              <Label htmlFor="em">Email</Label>
              <Input
                id="em"
                autoComplete="email"
                type="email"
                required
                value={f.email}
                onChange={set("email")}
              />
            </div>
            {mode !== "reset" ? (
              <div>
                <Label htmlFor="pw">Mot de passe</Label>
                <Input
                  id="pw"
                  autoComplete={mode === "up" ? "new-password" : "current-password"}
                  type="password"
                  required
                  minLength={8}
                  value={f.password}
                  onChange={set("password")}
                />
              </div>
            ) : null}
            <Button type="submit" className="w-full" disabled={busy}>
              {mode === "up"
                ? "Créer mon compte"
                : mode === "reset"
                  ? "Envoyer le lien"
                  : "Se connecter"}
            </Button>
          </form>
          <div className="mt-4 flex flex-wrap gap-3 justify-between text-sm font-semibold">
            <button
              type="button"
              className="hover:text-foreground"
              onClick={() => {
                setSent("");
                setMode(mode === "in" ? "up" : "in");
              }}
            >
              {mode === "in" ? "Créer un compte" : "Retour à la connexion"}
            </button>
            {mode === "in" ? (
              <button
                type="button"
                className="hover:text-foreground"
                onClick={() => {
                  setSent("");
                  setMode("reset");
                }}
              >
                Mot de passe oublié
              </button>
            ) : null}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
