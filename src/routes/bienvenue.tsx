import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { tracks } from "@/lib/bde-modules-mock";

export const Route = createFileRoute("/bienvenue")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Bienvenue — BDE Stan Cannes" },
      { name: "description", content: "Complète ton profil élève pour rejoindre l'espace du BDE." },
      { property: "og:title", content: "Bienvenue — BDE Stan Cannes" },
      { property: "og:description", content: "Complète ton profil élève pour rejoindre l'espace du BDE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Onboarding,
});

function Onboarding() {
  const { session, profile, loading, refresh, access } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ first_name: "", last_name: "", class_track: tracks[0] as string, age: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !session) void navigate({ to: "/connexion" });
    if (profile)
      setF({
        first_name: profile.first_name ?? "",
        last_name: profile.last_name ?? "",
        class_track: profile.class_track ?? (tracks[0] as string),
        age: profile.age ? String(profile.age) : "",
      });
  }, [loading, session, profile, navigate]);

  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!session) return;
    setBusy(true);
    const { error } = await (supabase as any)
      .from("profiles")
      .update({ ...f, age: Number(f.age), onboarded: true })
      .eq("id", session.user.id);
    setBusy(false);
    if (error) return void toast.error("Impossible d'enregistrer ton profil.");
    await refresh();
    toast.success("Profil enregistré.");
    void navigate({ to: access === "approved" ? "/votes" : "/en-attente" });
  }

  return (
    <ModuleShell index="00" eyebrow="Espace élèves" title="Bienvenue" intro="Quelques questions pour que le BDE puisse valider ton compte élève.">
      <form onSubmit={submit} className="grid max-w-md grid-cols-2 gap-3">
        <div><Label htmlFor="fn">Prénom</Label><Input id="fn" required value={f.first_name} onChange={set("first_name")} /></div>
        <div><Label htmlFor="ln">Nom</Label><Input id="ln" required value={f.last_name} onChange={set("last_name")} /></div>
        <div>
          <Label htmlFor="tr">Classe</Label>
          <select id="tr" value={f.class_track} onChange={set("class_track")} className="mt-1 h-9 w-full rounded-sm border border-input bg-background px-2 text-sm">
            {tracks.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div><Label htmlFor="age">Âge</Label><Input id="age" type="number" min={14} max={40} required value={f.age} onChange={set("age")} /></div>
        <div className="col-span-2"><Button type="submit" disabled={busy}>{busy ? "Enregistrement…" : "Continuer"}</Button></div>
      </form>
    </ModuleShell>
  );
}
