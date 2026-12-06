import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { getSupabase, supabase } from "@/lib/supabase";
import { payForTicket } from "@/lib/pay-ticket";
import { formatEventDate, formatPrice, ticketError, type EventRow, type TicketRow, type TierRow } from "@/lib/ticketing";
import { CLASS_OPTIONS, pickTier, splitGoogleName, toClassOption } from "@/lib/afterclass-flow";

export const Route = createFileRoute("/afterclass")({
  staticData: { sitemap: true },
  ssr: false,
  head: () => ({
    meta: [
      { title: "Billet After-Class · BDE Stan Cannes" },
      { name: "description", content: "Prends ta place pour l'After-Class du BDE Stanislas Cannes." },
      { property: "og:title", content: "Billet After-Class · BDE Stan Cannes" },
      { property: "og:description", content: "Prends ta place pour l'After-Class du BDE Stanislas Cannes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AfterClassPage,
});

const db = supabase as any;
const selectCls = "mt-1 h-11 w-full rounded-sm border border-input bg-background px-3 text-base";

function AfterClassPage() {
  const { session, profile, loading } = useAuth();
  const [editing, setEditing] = useState(false);

  const { data: ev, isLoading } = useQuery({
    queryKey: ["afterclass_next"],
    queryFn: async () => {
      const since = new Date(Date.now() - 6 * 3600e3).toISOString();
      const { data: events } = await db.from("events").select("*").eq("published", true)
        .ilike("title", "After-Class%").gte("starts_at", since).order("starts_at").limit(1);
      const event = (events?.[0] ?? null) as EventRow | null;
      if (!event) return null;
      const { data: tiers } = await db.from("ticket_tiers").select("*").eq("event_id", event.id).order("position");
      return { event, tiers: (tiers ?? []) as TierRow[] };
    },
  });

  let step: "auth" | "details" | "pending" | "buy" | "wait" = "wait";
  if (!loading) {
    if (!session) step = "auth";
    else if (!profile) step = "wait";
    else if (editing || !profile.onboarded || !profile.first_name || !profile.last_name) step = "details";
    else if (profile.status === "approved") step = "buy";
    else step = "pending";
  }

  return (
    <ModuleShell title={ev?.event.title ?? "After-Class"}>
      <div className="mx-auto max-w-md">
        {ev ? (
          <p className="mb-6 text-sm text-muted-foreground">
            {formatEventDate(ev.event.starts_at)}{ev.event.location ? ` · ${ev.event.location}` : ""}
          </p>
        ) : null}
        {step === "wait" || isLoading ? <p className="text-sm text-muted-foreground">Chargement…</p>
          : !ev ? <p className="text-sm text-muted-foreground">Pas d'after-class en vente pour le moment.</p>
          : step === "auth" ? <AuthStep />
          : step === "details" ? <DetailsStep onDone={() => setEditing(false)} />
          : step === "pending" ? <PendingStep onEdit={() => setEditing(true)} />
          : <BuyStep event={ev.event} tiers={ev.tiers} />}
      </div>
    </ModuleShell>
  );
}

function StepTitle({ n, children }: { n: number; children: string }) {
  return <h2 className="mb-4 font-heading text-2xl font-semibold"><span className="mr-2 font-mono-meta text-sm text-muted-foreground">{n}/3</span>{children}</h2>;
}

function AuthStep() {
  const [hasAccount, setHasAccount] = useState(false);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const back = () => window.location.origin + "/afterclass";

  async function google() {
    const { error } = await getSupabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: back() } });
    if (error) toast.error("Connexion Google impossible, réessaie.");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const auth = getSupabase().auth;
    const creds = { email: email.trim(), password };
    let { error } = hasAccount
      ? await auth.signInWithPassword(creds)
      : await auth.signUp({ ...creds, options: { emailRedirectTo: back() } });
    // Already registered: just sign in with the same details.
    if (error && !hasAccount && /already|registered|exists/i.test(error.message)) {
      ({ error } = await auth.signInWithPassword(creds));
    }
    setBusy(false);
    if (error) toast.error(/invalid/i.test(error.message) ? "Email ou mot de passe incorrect." : error.message);
  }

  return (
    <div>
      <StepTitle n={1}>{hasAccount ? "Connecte-toi" : "Crée ton compte"}</StepTitle>
      <Button type="button" size="lg" variant="outline" className="h-12 w-full rounded-full text-base" onClick={google}>
        Continuer avec Google
      </Button>
      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />ou<span className="h-px flex-1 bg-border" /></div>
      <form onSubmit={submit} className="space-y-3">
        <div><Label htmlFor="ac-email">Email</Label><Input id="ac-email" type="email" autoComplete="email" required className="h-11 text-base" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><Label htmlFor="ac-pw">Mot de passe</Label><Input id="ac-pw" type="password" minLength={6} autoComplete={hasAccount ? "current-password" : "new-password"} required className="h-11 text-base" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <Button type="submit" size="lg" className="h-12 w-full rounded-full text-base" disabled={busy}>{busy ? "…" : hasAccount ? "Se connecter" : "Continuer"}</Button>
      </form>
      <button type="button" className="mt-4 text-sm text-muted-foreground underline underline-offset-4" onClick={() => setHasAccount(!hasAccount)}>
        {hasAccount ? "Pas encore de compte ? Créer un compte" : "J'ai déjà un compte"}
      </button>
    </div>
  );
}

function DetailsStep({ onDone }: { onDone: () => void }) {
  const { session, profile, refresh } = useAuth();
  const [f, setF] = useState({ first: "", last: "", cls: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const g = splitGoogleName(session?.user.user_metadata);
    setF({ first: profile?.first_name || g.first, last: profile?.last_name || g.last, cls: toClassOption(profile?.class_track) });
  }, [session, profile]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!session) return;
    setBusy(true);
    const first = f.first.trim(), last = f.last.trim();
    const { error } = await db.from("profiles").update({ first_name: first, last_name: last, class_track: f.cls, onboarded: true }).eq("id", session.user.id);
    if (!error) await db.rpc("claim_student_roster_status", { _first_name: first, _last_name: last, _class_track: f.cls });
    await refresh();
    setBusy(false);
    if (error) return void toast.error("Impossible d'enregistrer, réessaie.");
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <StepTitle n={2}>Qui es-tu ?</StepTitle>
      <div><Label htmlFor="ac-fn">Prénom</Label><Input id="ac-fn" required autoComplete="given-name" className="h-11 text-base" value={f.first} onChange={(e) => setF({ ...f, first: e.target.value })} /></div>
      <div><Label htmlFor="ac-ln">Nom de famille</Label><Input id="ac-ln" required autoComplete="family-name" className="h-11 text-base" value={f.last} onChange={(e) => setF({ ...f, last: e.target.value })} /></div>
      <div>
        <Label htmlFor="ac-cls">Classe</Label>
        <select id="ac-cls" required className={selectCls} value={f.cls} onChange={(e) => setF({ ...f, cls: e.target.value })}>
          <option value="" disabled>Choisis ta classe</option>
          {CLASS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <Button type="submit" size="lg" className="h-12 w-full rounded-full text-base" disabled={busy || !f.cls}>{busy ? "…" : "Continuer"}</Button>
    </form>
  );
}

function PendingStep({ onEdit }: { onEdit: () => void }) {
  const { profile } = useAuth();
  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl font-semibold">On ne t'a pas trouvé dans la liste</h2>
      <p className="text-sm text-muted-foreground">
        {profile?.first_name} {profile?.last_name} n'apparaît pas dans la liste des élèves. Un membre du BDE va vérifier ton inscription ; reviens sur ce lien ensuite.
      </p>
      <Button variant="outline" className="h-11 w-full rounded-full" onClick={onEdit}>Corriger mon nom ou ma classe</Button>
    </div>
  );
}

function BuyStep({ event, tiers }: { event: EventRow; tiers: TierRow[] }) {
  const { session, isAdherent } = useAuth();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const tier = pickTier(tiers, isAdherent);

  const { data: ticket, isLoading } = useQuery({
    queryKey: ["afterclass_ticket", event.id, session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      const { data } = await db.from("tickets").select("*").eq("user_id", session!.user.id).eq("event_id", event.id)
        .in("status", ["reserved", "paid", "used"]).order("created_at", { ascending: false }).limit(1);
      return (data?.[0] ?? null) as TicketRow | null;
    },
  });

  async function pay() {
    if (!session || !tier) return;
    setBusy(true);
    let id = ticket?.status === "reserved" ? ticket.id : null;
    if (!id) {
      const { data, error } = await db.rpc("reserve_ticket", { _tier: tier.id });
      qc.invalidateQueries({ queryKey: ["afterclass_ticket"] });
      if (error) { setBusy(false); return void toast.error(ticketError(error.message)); }
      id = data as string;
    }
    const started = await payForTicket(session.access_token, id);
    if (!started) setBusy(false);
  }

  if (isLoading) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (ticket && ticket.status !== "reserved") {
    return (
      <div className="space-y-4">
        <h2 className="font-heading text-2xl font-semibold">Ta place est payée</h2>
        <Button asChild size="lg" className="h-12 w-full rounded-full text-base"><Link to="/billets">Ouvrir mon QR code</Link></Button>
      </div>
    );
  }
  if (!tier) return <p className="text-sm text-muted-foreground">La billetterie n'est pas encore ouverte.</p>;

  return (
    <div className="space-y-5">
      <StepTitle n={3}>Ton billet</StepTitle>
      <div className="flex items-baseline justify-between rounded-2xl border border-border bg-card p-5">
        <span className="text-sm text-muted-foreground">{isAdherent ? "Tarif adhérent" : "Tarif non-adhérent"}</span>
        <span className="font-heading text-4xl font-semibold">{formatPrice(tier.price_cents)}</span>
      </div>
      <Button size="lg" className="h-14 w-full rounded-full text-lg" disabled={busy} onClick={pay}>
        {busy ? "Ouverture du paiement…" : "Payer"}
      </Button>
    </div>
  );
}
