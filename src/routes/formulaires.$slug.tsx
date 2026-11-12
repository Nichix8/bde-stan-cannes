import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useState } from "react";
import { toast } from "sonner";
import { SiteFooter, SiteHeader } from "@/components/bde/SiteHeader";
import { useAuth } from "@/lib/auth";
import { tracks } from "@/lib/bde-modules-mock";
import { FILIERES_2A, submitOlympiadesForm, type Filiere2ACode } from "@/lib/olympiades";

export const Route = createFileRoute("/formulaires/$slug")({
  staticData: { sitemap: false },
  head: ({ params }) => {
    const s = params.slug.toLowerCase();
    const t = CAPTAIN_SLUGS.includes(s)
      ? "Inscris ton équipe · Olympiades 2A"
      : VOLUNTEER_SLUGS.includes(s)
        ? "Bénévoles · Olympiades 2A"
        : `Formulaire ${params.slug}`;
    return {
      meta: [
        { title: `${t} · BDE Stan Cannes` },
        { name: "description", content: "Formulaire rapide du BDE Stanislas Cannes, sans connexion." },
        { property: "og:title", content: t },
        { property: "og:description", content: "Formulaire rapide du BDE Stanislas Cannes, sans connexion." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: DirectFormPage,
});

const VOLUNTEER_SLUGS = ["benevoles", "olympiades-2a-benevoles", "benevolat"];
const CAPTAIN_SLUGS = ["capitaines", "olympiades-2a-capitaines", "equipes-2a"];

const POSTES = [
  "Volleyball (Arbitrage / Table de marque · 13h30)",
  "Football (Arbitrage central / Lignes · 15h45)",
  "Basketball (Arbitrage / Table de score · 15h45)",
  "Tir à la corde (Arbitrage & Sécurité corde · 18h00)",
  "Grand Relais (Chronométrage & 3 Tracks · 18h40)",
  "Accueil 13h00, Check-in & Ravitaillement",
];
const SHIFTS = [
  "Après-midi complet (12h45 – 19h30)",
  "Créneau 1 : Accueil & Volley (12h45 – 15h40)",
  "Créneau 2 : Foot & Basket simultanés (15h30 – 17h45)",
  "Créneau 3 : Tir à la corde & Grand Relais (17h45 – 19h30)",
];
const EPREUVES = [
  { key: "volleyRef", label: "Volley", hint: "4 joueurs + remplaçants" },
  { key: "footRef", label: "Foot", hint: "5 joueurs + remplaçants" },
  { key: "basketRef", label: "Basket", hint: "4 joueurs + remplaçants" },
  { key: "cordeSquad", label: "Tir à la corde", hint: "Les tireurs" },
  { key: "relaisRunners", label: "Grand Relais", hint: "4 coureurs" },
] as const;
type EpreuveKey = (typeof EPREUVES)[number]["key"];

const inputCls =
  "h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus:border-foreground";

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="flex items-baseline gap-3 font-heading text-2xl">
        <span className="text-muted-foreground">{n}.</span> {title}
      </legend>
      {children}
    </fieldset>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string | undefined; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-base font-medium">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-sm text-primary">{error}</p>}
    </div>
  );
}

function Choices<T extends string>({ value, options, onChange, label }: { value: T; options: readonly { v: T; l: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-2 sm:grid-cols-2">
      {options.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)}
          className={`press min-h-12 rounded-xl border px-4 py-3 text-left text-base ${value === o.v ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}>
          {o.l}
        </button>
      ))}
    </div>
  );
}

function DirectFormPage() {
  const { slug } = Route.useParams();
  const { session, profile } = useAuth();
  const s = slug.toLowerCase();
  const isCaptain = CAPTAIN_SLUGS.includes(s);
  const isVolunteer = VOLUNTEER_SLUGS.includes(s);

  const [firstName, setFirstName] = useState(profile?.first_name ?? "");
  const [lastName, setLastName] = useState(profile?.last_name ?? "");
  const [classTrack, setClassTrack] = useState(profile?.class_track ?? "MPSI");
  const [phone, setPhone] = useState("");
  const [choice1, setChoice1] = useState<string>(POSTES[0]!);
  const [choice2, setChoice2] = useState<string>(POSTES[5]!);
  const [shift, setShift] = useState<string>(SHIFTS[0]!);
  const [notes, setNotes] = useState("");

  const [filiere, setFiliere] = useState<Filiere2ACode | "">("");
  const [captainName, setCaptainName] = useState(
    profile ? `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim() : "",
  );
  const [players, setPlayers] = useState<Record<EpreuveKey, string>>({
    volleyRef: "", footRef: "", basketRef: "", cordeSquad: "", relaisRunners: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    const tel = phone.replace(/[\s.-]/g, "");
    if (!/^\+?\d{9,13}$/.test(tel)) e["phone"] = "Mets un numéro de téléphone valide, ex. 06 12 34 56 78.";
    if (isCaptain) {
      if (!filiere) e["filiere"] = "Choisis ta classe.";
      if (!captainName.trim()) e["captainName"] = "Écris le nom du capitaine.";
    } else {
      if (!firstName.trim()) e["firstName"] = "Écris ton prénom.";
      if (!lastName.trim()) e["lastName"] = "Écris ton nom.";
      if (!isVolunteer && !notes.trim()) e["notes"] = "Écris ta réponse.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) {
      toast.error("Il manque une information, regarde en rouge.");
      return;
    }
    setSubmitting(true);
    try {
      if (isCaptain) {
        await submitOlympiadesForm("olympiades-2a-capitaines", {
          createdAt: new Date().toISOString(),
          filiere,
          captainName: captainName.trim().slice(0, 120),
          captainPhone: phone.trim().slice(0, 30),
          ...Object.fromEntries(EPREUVES.map((x) => [x.key, players[x.key].trim().slice(0, 1000)])),
          pingRef: "",
        }, session?.user.id ?? null);
      } else {
        await submitOlympiadesForm(isVolunteer ? "olympiades-2a-benevoles" : s, {
          createdAt: new Date().toISOString(),
          firstName: firstName.trim().slice(0, 80),
          lastName: lastName.trim().slice(0, 80),
          classTrack,
          phone: phone.trim().slice(0, 30),
          ...(isVolunteer ? { choice1, choice2, shift } : {}),
          notes: notes.trim().slice(0, 1000),
        }, session?.user.id ?? null);
      }
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      toast.error(err?.message ?? "L'envoi a échoué. Réessaie.");
    } finally {
      setSubmitting(false);
    }
  };

  const title = isCaptain ? "Inscris ton équipe" : isVolunteer ? "Deviens bénévole" : `Formulaire BDE`;
  const intro = isCaptain
    ? "Olympiades 2A. Un seul formulaire par classe : le capitaine remplit pour toute l'équipe."
    : isVolunteer
      ? "Olympiades 2A. Aide-nous à arbitrer ou à l'accueil. Ça prend une minute, sans compte."
      : "Formulaire rapide du BDE Stanislas Cannes, sans compte.";
  const filiereLabel = FILIERES_2A.find((f) => f.code === filiere)?.label ?? filiere;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-12 sm:pt-16">
        {submitted ? (
          <div className="space-y-6 py-10">
            <h1 className="font-heading text-4xl sm:text-5xl">
              {isCaptain ? `Équipe ${filiereLabel} inscrite !` : "C'est noté, merci !"}
            </h1>
            <p className="text-lg text-muted-foreground">
              {isCaptain
                ? `Le BDE a bien reçu l'équipe. Capitaine : ${captainName}.`
                : isVolunteer
                  ? `Rendez-vous à 12h45 au Complexe Sportif Stanislas pour le briefing. Poste : ${choice1}.`
                  : "Le BDE a bien reçu ta réponse."}
            </p>
            {isCaptain && (
              <dl className="divide-y divide-border border-y border-border">
                {EPREUVES.filter((x) => players[x.key].trim()).map((x) => (
                  <div key={x.key} className="grid grid-cols-3 gap-4 py-3">
                    <dt className="font-medium">{x.label}</dt>
                    <dd className="col-span-2 whitespace-pre-line text-muted-foreground">{players[x.key]}</dd>
                  </div>
                ))}
              </dl>
            )}
            <Link to="/evenements" className="press inline-flex h-12 items-center rounded-full bg-foreground px-6 text-base font-medium text-background">
              Voir les Olympiades
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-balance font-heading text-4xl sm:text-6xl">{title}</h1>
            <p className="mt-4 max-w-[55ch] text-lg text-muted-foreground">{intro}</p>

            <form onSubmit={handleSubmit} noValidate className="mt-12 space-y-14">
              {isCaptain ? (
                <>
                  <Step n={1} title="Ta classe">
                    <Choices label="Ta classe" value={filiere as Filiere2ACode} onChange={(v) => setFiliere(v)}
                      options={FILIERES_2A.map((f) => ({ v: f.code, l: f.label }))} />
                    {errors["filiere"] && <p className="text-sm text-primary">{errors["filiere"]}</p>}
                  </Step>
                  <Step n={2} title="Le capitaine">
                    <p className="-mt-2 text-muted-foreground">La personne que le BDE peut appeler le jour J.</p>
                    <Field id="cap-name" label="Prénom et nom" error={errors["captainName"]}>
                      <input id="cap-name" className={inputCls} value={captainName} onChange={(e) => setCaptainName(e.target.value)} placeholder="ex. Léa Martin" autoComplete="name" />
                    </Field>
                    <Field id="cap-phone" label="Téléphone" error={errors["phone"]}>
                      <input id="cap-phone" type="tel" inputMode="tel" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="ex. 06 12 34 56 78" autoComplete="tel" />
                    </Field>
                  </Step>
                  <Step n={3} title="L'équipe">
                    <p className="-mt-2 text-muted-foreground">Un nom par ligne. Minimum 2 filles par épreuve. Tu peux laisser vide si tu ne sais pas encore.</p>
                    {EPREUVES.map((x) => (
                      <Field key={x.key} id={`ep-${x.key}`} label={`${x.label} · ${x.hint}`}>
                        <textarea id={`ep-${x.key}`} rows={4} value={players[x.key]}
                          onChange={(e) => setPlayers((p) => ({ ...p, [x.key]: e.target.value }))}
                          placeholder={"Léa Martin\nHugo Bernard"}
                          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-base outline-none focus:border-foreground" />
                      </Field>
                    ))}
                  </Step>
                </>
              ) : (
                <>
                  <Step n={1} title="Toi">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field id="vol-fn" label="Prénom" error={errors["firstName"]}>
                        <input id="vol-fn" className={inputCls} value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="ex. Léa" autoComplete="given-name" />
                      </Field>
                      <Field id="vol-ln" label="Nom" error={errors["lastName"]}>
                        <input id="vol-ln" className={inputCls} value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="ex. Martin" autoComplete="family-name" />
                      </Field>
                    </div>
                    <Field id="vol-cls" label="Classe">
                      <select id="vol-cls" className={inputCls} value={classTrack} onChange={(e) => setClassTrack(e.target.value)}>
                        {tracks.map((t) => <option key={t} value={t}>{t}</option>)}
                        <option value="Bureau BDE">Bureau BDE</option>
                      </select>
                    </Field>
                    <Field id="vol-tel" label="Téléphone" error={errors["phone"]}>
                      <input id="vol-tel" type="tel" inputMode="tel" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="ex. 06 12 34 56 78" autoComplete="tel" />
                    </Field>
                  </Step>
                  {isVolunteer && (
                    <>
                      <Step n={2} title="Ton poste préféré">
                        <Choices label="Poste préféré" value={choice1} onChange={setChoice1} options={POSTES.map((v) => ({ v, l: v }))} />
                      </Step>
                      <Step n={3} title="Ton 2e choix">
                        <Choices label="2e choix" value={choice2} onChange={setChoice2} options={POSTES.map((v) => ({ v, l: v }))} />
                      </Step>
                      <Step n={4} title="Quand es-tu là ?">
                        <Choices label="Disponibilité" value={shift} onChange={setShift} options={SHIFTS.map((v) => ({ v, l: v }))} />
                      </Step>
                    </>
                  )}
                  <Field id="vol-notes" label={isVolunteer ? "Une remarque ? (facultatif)" : "Ta réponse"} error={errors["notes"]}>
                    <input id="vol-notes" className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={isVolunteer ? "ex. j'ai un sifflet" : "Ta réponse"} />
                  </Field>
                </>
              )}

              <button type="submit" disabled={submitting}
                className="press h-14 w-full rounded-full bg-foreground px-6 text-lg font-medium text-background disabled:opacity-50">
                {submitting ? "Envoi…" : isCaptain ? "Inscrire mon équipe" : isVolunteer ? "Je m'inscris" : "Envoyer"}
              </button>
            </form>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
