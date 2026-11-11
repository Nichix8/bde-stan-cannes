import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useState } from "react";
import { toast } from "sonner";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { useAuth } from "@/lib/auth";
import { tracks } from "@/lib/bde-modules-mock";
import {
  FILIERES_2A,
  submitOlympiadesForm,
  type Filiere2ACode,
} from "@/lib/olympiades";

export const Route = createFileRoute("/formulaires/$slug")({
  staticData: { sitemap: false },
  head: ({ params }) => ({
    meta: [
      { title: `Formulaire ${params.slug} · BDE Stan Cannes` },
      {
        name: "description",
        content: "Formulaire rapide BDE Stanislas Cannes — aucune connexion requise.",
      },
    ],
  }),
  component: DirectFormPage,
});

function DirectFormPage() {
  const { slug } = Route.useParams();
  const { session, profile } = useAuth();

  const normalizedSlug = slug.toLowerCase();
  const isVolunteerForm =
    normalizedSlug === "benevoles" ||
    normalizedSlug === "olympiades-2a-benevoles" ||
    normalizedSlug === "benevolat";
  const isCaptainForm =
    normalizedSlug === "capitaines" ||
    normalizedSlug === "olympiades-2a-capitaines" ||
    normalizedSlug === "equipes-2a";

  // State for Volunteer / Generic Form
  const [firstName, setFirstName] = useState(profile?.first_name ?? "");
  const [lastName, setLastName] = useState(profile?.last_name ?? "");
  const [classTrack, setClassTrack] = useState(profile?.class_track ?? "MPSI");
  const [phone, setPhone] = useState("");
  const [choice1, setChoice1] = useState("Football (Arbitrage / Score)");
  const [choice2, setChoice2] = useState("Check-in & Ravitaillement");
  const [shift, setShift] = useState("Après-midi complet (13h15 – 17h30)");
  const [notes, setNotes] = useState("");

  // State for Captain 2A Form
  const [filiere, setFiliere] = useState<Filiere2ACode>("MP");
  const [captainName, setCaptainName] = useState(
    profile ? `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim() : "",
  );
  const [footRef, setFootRef] = useState("");
  const [volleyRef, setVolleyRef] = useState("");
  const [basketRef, setBasketRef] = useState("");
  const [relaisRunners, setRelaisRunners] = useState("");
  const [cordeSquad, setCordeSquad] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const copyShareUrl = () => {
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : `/formulaires/${slug}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(url);
    }
    toast.success(`Lien copié : ${url}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isCaptainForm) {
        if (!captainName.trim() || !phone.trim()) {
          toast.error("Veuillez renseigner le nom et le téléphone du capitaine.");
          setSubmitting(false);
          return;
        }
        await submitOlympiadesForm(
          "olympiades-2a-capitaines",
          {
            createdAt: new Date().toISOString(),
            filiere,
            captainName: captainName.trim(),
            captainPhone: phone.trim(),
            footRef: footRef.trim(),
            volleyRef: volleyRef.trim(),
            basketRef: basketRef.trim(),
            pingRef: "",
            relaisRunners: relaisRunners.trim(),
            cordeSquad: cordeSquad.trim(),
          },
          session?.user.id ?? null,
        );
      } else {
        if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
          toast.error("Veuillez renseigner prénom, nom et téléphone.");
          setSubmitting(false);
          return;
        }
        const targetFormId = isVolunteerForm
          ? "olympiades-2a-benevoles"
          : normalizedSlug;
        await submitOlympiadesForm(
          targetFormId,
          {
            createdAt: new Date().toISOString(),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            classTrack,
            phone: phone.trim(),
            choice1,
            choice2,
            shift,
            notes: notes.trim(),
          },
          session?.user.id ?? null,
        );
      }
      setSubmitted(true);
      toast.success("Réponse enregistrée !");
    } catch (err: any) {
      toast.error(err?.message ?? "Erreur lors de l'envoi.");
    } finally {
      setSubmitting(false);
    }
  };

  const title = isVolunteerForm
    ? "Bénévoles & Arbitres — Olympiades 2A"
    : isCaptainForm
      ? "Capitaines & Équipes — Olympiades 2A"
      : `Formulaire BDE · ${slug}`;

  const intro = isVolunteerForm
    ? "Aucune connexion requise. Choisis ton poste (Volley 13h30, Foot 15h45, Basket 15h45, Tir à la corde 18h00, Grand Relais 18h40 ou Accueil & Ravitaillement)."
    : isCaptainForm
      ? "Aucune connexion requise. Renseigne le capitaine et les équipes de ta classe 2A (minimum 2 filles par équipe sur chaque discipline)."
      : "Formulaire rapide du BDE Stanislas Cannes — aucune connexion requise.";

  return (
    <ModuleShell title={title} intro={intro}>
      <div className="mx-auto max-w-xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <Link to="/evenements" className="hover:text-foreground">
            ← Retour aux Olympiades 2A
          </Link>
          <button
            type="button"
            onClick={copyShareUrl}
            className="rounded border border-border bg-card px-2.5 py-1 font-medium text-foreground hover:bg-muted"
          >
            Copier le lien de ce formulaire
          </button>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          {submitted ? (
            <div className="space-y-3 py-4 text-center">
              <p className="text-lg font-semibold text-foreground">
                Merci, ta réponse est bien enregistrée !
              </p>
              <p className="text-sm text-muted-foreground">
                {isVolunteerForm
                  ? "Rendez-vous à 13h15 au complexe sportif pour le briefing staff."
                  : isCaptainForm
                    ? `Rendez-vous à 13h30 avec les pancartes de la classe ${filiere}.`
                    : "Le BDE a bien reçu ta participation."}
              </p>
              <div className="pt-2 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="press inline-flex h-9 items-center rounded-full border border-border px-4 text-xs font-medium text-foreground hover:bg-muted"
                >
                  Envoyer une autre réponse
                </button>
                <Link
                  to="/evenements"
                  className="press inline-flex h-9 items-center rounded-full bg-foreground px-4 text-xs font-medium text-background"
                >
                  Voir le direct Olympiades
                </Link>
              </div>
            </div>
          ) : isCaptainForm ? (
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="cap-filiere" className="mb-1.5 block font-medium">
                    Classe 2A
                  </label>
                  <select
                    id="cap-filiere"
                    value={filiere}
                    onChange={(e) => setFiliere(e.target.value as Filiere2ACode)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  >
                    {FILIERES_2A.map((f) => (
                      <option key={f.code} value={f.code}>
                        {f.label} ({f.code}) — {f.studentsCount} él.
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="cap-name" className="mb-1.5 block font-medium">
                    Capitaine
                  </label>
                  <input
                    id="cap-name"
                    type="text"
                    required
                    value={captainName}
                    onChange={(e) => setCaptainName(e.target.value)}
                    placeholder="Prénom Nom"
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cap-phone" className="mb-1.5 block font-medium">
                    Téléphone
                  </label>
                  <input
                    id="cap-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="06 00 00 00 00"
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cap-foot" className="mb-1.5 block font-medium">
                    Football (5v5 · min 2 filles)
                  </label>
                  <input
                    id="cap-foot"
                    type="text"
                    value={footRef}
                    onChange={(e) => setFootRef(e.target.value)}
                    placeholder="5 joueurs + remplaçants"
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cap-volley" className="mb-1.5 block font-medium">
                    Volleyball (4v4 · min 2 filles)
                  </label>
                  <input
                    id="cap-volley"
                    type="text"
                    value={volleyRef}
                    onChange={(e) => setVolleyRef(e.target.value)}
                    placeholder="4 joueurs + remplaçants"
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cap-basket" className="mb-1.5 block font-medium">
                    Basketball (4v4 · min 2 filles)
                  </label>
                  <input
                    id="cap-basket"
                    type="text"
                    value={basketRef}
                    onChange={(e) => setBasketRef(e.target.value)}
                    placeholder="4 joueurs + remplaçants"
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cap-relais" className="mb-1.5 block font-medium">
                    Grand Relais (4 coureurs · min 2 filles · 3 couloirs)
                  </label>
                  <input
                    id="cap-relais"
                    type="text"
                    value={relaisRunners}
                    onChange={(e) => setRelaisRunners(e.target.value)}
                    placeholder="4 relayeurs (100m, 200m, 300m, 400m)"
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cap-corde" className="mb-1.5 block font-medium">
                  Tir à la corde (min 2 filles · duels 1v1 + finale)
                </label>
                <input
                  id="cap-corde"
                  type="text"
                  value={cordeSquad}
                  onChange={(e) => setCordeSquad(e.target.value)}
                  placeholder="Tireurs pour les duels 1v1"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="press h-11 w-full rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? "Envoi en cours..." : `Valider les équipes ${filiere}`}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="vol-fn" className="mb-1.5 block font-medium">
                    Prénom
                  </label>
                  <input
                    id="vol-fn"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Prénom"
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="vol-ln" className="mb-1.5 block font-medium">
                    Nom
                  </label>
                  <input
                    id="vol-ln"
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Nom"
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="vol-cls" className="mb-1.5 block font-medium">
                    Classe
                  </label>
                  <select
                    id="vol-cls"
                    value={classTrack}
                    onChange={(e) => setClassTrack(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  >
                    {tracks.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                    <option value="Bureau BDE">Bureau BDE</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="vol-tel" className="mb-1.5 block font-medium">
                    Téléphone
                  </label>
                  <input
                    id="vol-tel"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="06 00 00 00 00"
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {isVolunteerForm ? (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="vol-c1" className="mb-1.5 block font-medium">
                        Poste souhaité n°1
                      </label>
                      <select
                        id="vol-c1"
                        value={choice1}
                        onChange={(e) => setChoice1(e.target.value)}
                        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value="Volleyball (Arbitrage / Table de marque · 13h30)">
                          Volleyball (Arbitrage / Table de marque · 13h30)
                        </option>
                        <option value="Football (Arbitrage central / Lignes · 15h45)">
                          Football (Arbitrage central / Lignes · 15h45)
                        </option>
                        <option value="Basketball (Arbitrage / Table de score · 15h45)">
                          Basketball (Arbitrage / Table de score · 15h45)
                        </option>
                        <option value="Tir à la corde (Arbitrage & Sécurité corde · 18h00)">
                          Tir à la corde (Arbitrage & Sécurité corde · 18h00)
                        </option>
                        <option value="Grand Relais (Chronométrage & 3 Tracks · 18h40)">
                          Grand Relais (Chronométrage & 3 Tracks · 18h40)
                        </option>
                        <option value="Accueil 13h00, Check-in & Ravitaillement">
                          Accueil 13h00, Check-in & Ravitaillement
                        </option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="vol-c2" className="mb-1.5 block font-medium">
                        Poste souhaité n°2
                      </label>
                      <select
                        id="vol-c2"
                        value={choice2}
                        onChange={(e) => setChoice2(e.target.value)}
                        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value="Accueil 13h00, Check-in & Ravitaillement">
                          Accueil 13h00, Check-in & Ravitaillement
                        </option>
                        <option value="Volleyball (Arbitrage / Table de marque · 13h30)">
                          Volleyball (Arbitrage / Table de marque · 13h30)
                        </option>
                        <option value="Football (Arbitrage central / Lignes · 15h45)">
                          Football (Arbitrage central / Lignes · 15h45)
                        </option>
                        <option value="Basketball (Arbitrage / Table de score · 15h45)">
                          Basketball (Arbitrage / Table de score · 15h45)
                        </option>
                        <option value="Tir à la corde (Arbitrage & Sécurité corde · 18h00)">
                          Tir à la corde (Arbitrage & Sécurité corde · 18h00)
                        </option>
                        <option value="Grand Relais (Chronométrage & 3 Tracks · 18h40)">
                          Grand Relais (Chronométrage & 3 Tracks · 18h40)
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="vol-shift" className="mb-1.5 block font-medium">
                      Disponibilité
                    </label>
                    <select
                      id="vol-shift"
                      value={shift}
                      onChange={(e) => setShift(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="Après-midi complet (12h45 – 19h30)">
                        Après-midi complet (12h45 – 19h30)
                      </option>
                      <option value="Créneau 1 : Accueil & Volley (12h45 – 15h40)">
                        Créneau 1 : Accueil & Volley (12h45 – 15h40)
                      </option>
                      <option value="Créneau 2 : Foot & Basket simultanés (15h30 – 17h45)">
                        Créneau 2 : Foot & Basket simultanés (15h30 – 17h45)
                      </option>
                      <option value="Créneau 3 : Tir à la corde & Grand Relais (17h45 – 19h30)">
                        Créneau 3 : Tir à la corde & Grand Relais (17h45 – 19h30)
                      </option>
                    </select>
                  </div>
                </>
              ) : null}

              <div>
                <label htmlFor="vol-notes" className="mb-1.5 block font-medium">
                  {isVolunteerForm ? "Remarque (optionnel)" : "Ta réponse / commentaire"}
                </label>
                <input
                  id="vol-notes"
                  type="text"
                  required={!isVolunteerForm}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={isVolunteerForm ? "Sifflet, chrono..." : "Ta réponse..."}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="press h-11 w-full rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? "Envoi en cours..." : "Envoyer"}
              </button>
            </form>
          )}
        </div>
      </div>
    </ModuleShell>
  );
}
