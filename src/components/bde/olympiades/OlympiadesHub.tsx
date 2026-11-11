import { Link } from "@tanstack/react-router";
import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { useOlympiadesState } from "@/hooks/use-bde-data";
import {
  computeGeneralStandings,
  computePoolStandings,
  createInitialOlympiadesState,
  FILIERES_2A,
  OLYMPIADES_EVENT_META,
  OLYMPIADES_SCHEDULE,
  SPORTS_META,
  submitOlympiadesForm,
  type Filiere2ACode,
  type OlympiadesSportCode,
} from "@/lib/olympiades";

type HubTab = "live" | "planning" | "form-benevoles" | "form-capitaines";

export function OlympiadesHub({
  initialTab = "live",
}: {
  initialTab?: HubTab;
}) {
  const { session, profile } = useAuth();
  const { data: liveState } = useOlympiadesState();
  const state = liveState ?? createInitialOlympiadesState();

  const [activeTab, setActiveTab] = useState<HubTab>(initialTab);
  const [selectedSport, setSelectedSport] =
    useState<OlympiadesSportCode>("football");

  // Volunteer form state (No login required!)
  const [vFirstName, setVFirstName] = useState(profile?.first_name ?? "");
  const [vLastName, setVLastName] = useState(profile?.last_name ?? "");
  const [vClass, setVClass] = useState(profile?.class_track ?? "MPSI");
  const [vPhone, setVPhone] = useState("");
  const [vChoice1, setVChoice1] = useState("Football (Arbitrage / Score)");
  const [vChoice2, setVChoice2] = useState("Check-in & Ravitaillement");
  const [vShift, setVShift] = useState("Après-midi complet (13h15 – 17h30)");
  const [vNotes, setVNotes] = useState("");
  const [vSubmitting, setVSubmitting] = useState(false);
  const [vSubmitted, setVSubmitted] = useState(false);

  // Captain 2A form state (No login required!)
  const [cFiliere, setCFiliere] = useState<Filiere2ACode>("MP");
  const [cName, setCName] = useState(
    profile ? `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim() : "",
  );
  const [cPhone, setCPhone] = useState("");
  const [cFoot, setCFoot] = useState("");
  const [cVolley, setCVolley] = useState("");
  const [cBasket, setCBasket] = useState("");
  const [cRelais, setCRelais] = useState("");
  const [cCorde, setCCorde] = useState("");
  const [cSubmitting, setCSubmitting] = useState(false);
  const [cSubmitted, setCSubmitted] = useState(false);

  const generalStandings = useMemo(
    () => computeGeneralStandings(state),
    [state],
  );
  const poolStandings = useMemo(
    () => computePoolStandings(state.matches, selectedSport),
    [state.matches, selectedSport],
  );
  const sportMatches = useMemo(
    () => state.matches.filter((m) => m.sport === selectedSport),
    [state.matches, selectedSport],
  );

  const completedCount = useMemo(
    () => state.matches.filter((m) => m.status === "completed").length,
    [state.matches],
  );
  const liveCount = useMemo(
    () => state.matches.filter((m) => m.status === "live").length,
    [state.matches],
  );

  const copyDirectFormLink = (slug: "benevoles" | "capitaines") => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/formulaires/${slug}`
        : `/formulaires/${slug}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(url);
      toast.success(`Lien copié : ${url}`);
    } else {
      toast.success(`Lien direct : ${url}`);
    }
  };

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vFirstName.trim() || !vLastName.trim() || !vPhone.trim()) {
      toast.error("Veuillez renseigner prénom, nom et téléphone.");
      return;
    }
    setVSubmitting(true);
    try {
      await submitOlympiadesForm(
        "olympiades-2a-benevoles",
        {
          createdAt: new Date().toISOString(),
          firstName: vFirstName.trim(),
          lastName: vLastName.trim(),
          classTrack: vClass,
          phone: vPhone.trim(),
          choice1: vChoice1,
          choice2: vChoice2,
          shift: vShift,
          notes: vNotes.trim(),
        },
        session?.user.id ?? null,
      );
      setVSubmitted(true);
      toast.success("Inscription bénévole enregistrée !");
    } catch (err: any) {
      toast.error(err?.message ?? "Erreur lors de l'envoi.");
    } finally {
      setVSubmitting(false);
    }
  };

  const handleCaptainSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cPhone.trim()) {
      toast.error("Veuillez renseigner le nom et le téléphone du capitaine.");
      return;
    }
    setCSubmitting(true);
    try {
      await submitOlympiadesForm(
        "olympiades-2a-capitaines",
        {
          createdAt: new Date().toISOString(),
          filiere: cFiliere,
          captainName: cName.trim(),
          captainPhone: cPhone.trim(),
          footRef: cFoot.trim(),
          volleyRef: cVolley.trim(),
          basketRef: cBasket.trim(),
          pingRef: "",
          relaisRunners: cRelais.trim(),
          cordeSquad: cCorde.trim(),
        },
        session?.user.id ?? null,
      );
      setCSubmitted(true);
      toast.success(`Délégation ${cFiliere} enregistrée.`);
    } catch (err: any) {
      toast.error(err?.message ?? "Erreur lors de l'envoi.");
    } finally {
      setCSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="text-sm text-muted-foreground">
            {OLYMPIADES_EVENT_META.dateLabel} · {OLYMPIADES_EVENT_META.hoursLabel}
            {liveCount > 0 ? (
              <span className="ml-2 font-medium text-primary">
                · {liveCount} match{liveCount > 1 ? "s" : ""} en cours
              </span>
            ) : null}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Olympiades 2e année
          </h2>
          <p className="mt-3 max-w-[65ch] text-muted-foreground">
            5 classes (MP, PSI, ECG2, BL2, STS2) · 5 sports (Foot 5v5, Volley 4v4, Basket 4v4, Relais 4x100m, Tir à la corde) · Min. 2 filles/équipe · {completedCount}/{state.matches.length} matchs joués.{" "}
            <Link
              to="/stats"
              hash="olympiades"
              className="underline underline-offset-4 hover:text-foreground"
            >
              Toutes les stats
            </Link>
          </p>
          {state.announcement ? (
            <p className="mt-3 max-w-[65ch] text-sm text-foreground">
              {state.announcement}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2 lg:col-span-4 lg:justify-end">
          <button
            type="button"
            onClick={() => setActiveTab("form-benevoles")}
            className="press inline-flex h-11 items-center rounded-full bg-muted px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            Formulaire bénévoles
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("form-capitaines")}
            className="press inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background"
          >
            Équipes & capitaines
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Olympiades"
        className="-mx-1 flex gap-1 overflow-x-auto border-b border-border px-1 [scrollbar-width:none]"
      >
        {(
          [
            { id: "live", label: "Classement & Matchs" },
            { id: "planning", label: "Format & Horaires (13h30)" },
            { id: "form-benevoles", label: "Bénévoles 1A" },
            { id: "form-capitaines", label: "Capitaines 2A" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => setActiveTab(t.id)}
            className={`relative shrink-0 px-3 py-3 text-sm transition-colors ${
              activeTab === t.id
                ? "font-medium text-foreground after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: LIVE STANDINGS & POOLS */}
      {activeTab === "live" && (
        <div className="space-y-5">
          <div className="overflow-hidden rounded-xl bg-muted/40">
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-5 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Classement Général Inter-Filières (5 Sports)
                </h3>
                <p className="text-xs text-muted-foreground">
                  Barème match : 2 pts victoire · 1 pt égalité · 0 pt défaite · Minimum 2 filles par équipe
                </p>
              </div>
              <span className="text-xs tabular-nums text-muted-foreground">
                Maj :{" "}
                {new Date(state.updatedAt).toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm tabular-nums">
                <thead className="border-b border-border text-xs font-medium text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2.5">Rang</th>
                    <th className="px-3 py-2.5">Classe</th>
                    <th className="px-3 py-2.5">Effectif</th>
                    <th className="px-3 py-2.5 text-right">Foot (5v5)</th>
                    <th className="px-3 py-2.5 text-right">Volley (4v4)</th>
                    <th className="px-3 py-2.5 text-right">Basket (4v4)</th>
                    <th className="px-3 py-2.5 text-right">Relais 4x100m</th>
                    <th className="px-3 py-2.5 text-right">Tir à la corde</th>
                    <th className="px-3 py-2.5 text-right font-bold text-foreground">
                      Total Points
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {generalStandings.map((row) => (
                    <tr key={row.team} className="hover:bg-muted/20">
                      <td className="px-3 py-2.5 font-bold text-foreground">
                        #{row.rank}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center rounded-md bg-background px-2 py-0.5 text-sm font-semibold">
                            {row.team}
                          </span>
                          <span className="hidden text-muted-foreground sm:inline">
                            {row.meta.colorName}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-muted-foreground">
                        {row.meta.studentsCount} ({row.meta.femaleCount}F/
                        {row.meta.maleCount}M)
                      </td>
                      <td className="px-3 py-2.5 text-right">{row.footballPts}</td>
                      <td className="px-3 py-2.5 text-right">{row.volleyballPts}</td>
                      <td className="px-3 py-2.5 text-right">{row.basketballPts}</td>
                      <td className="px-3 py-2.5 text-right">{row.relaisPts}</td>
                      <td className="px-3 py-2.5 text-right">{row.cordePts}</td>
                      <td className="px-3 py-2.5 text-right text-sm font-bold text-primary">
                        {row.totalPts} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sport Pool Selector & Matches */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { code: "football", label: "Football (5v5 · 10 min)" },
                    { code: "volleyball", label: "Volleyball (4v4 · 21 pts)" },
                    { code: "basketball", label: "Basketball (4v4 · 10 min)" },
                    { code: "corde", label: "Tir à la corde (5 équipes)" },
                  ] as const
                ).map((sp) => (
                  <button
                    key={sp.code}
                    type="button"
                    onClick={() => setSelectedSport(sp.code)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      selectedSport === sp.code
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
              <span className="text-xs tabular-nums text-muted-foreground">
                Gagné = 2 pts · Égalité = 1 pt · Perdu = 0 pt
              </span>
            </div>

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="overflow-hidden rounded-xl bg-muted/40 lg:col-span-5">
                <div className="px-5 pt-5 pb-3">
                  <h4 className="text-xs font-semibold text-foreground">
                    Poule {selectedSport.toUpperCase()} (10 matchs)
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm tabular-nums">
                    <thead className="border-b border-border text-xs font-medium text-muted-foreground">
                      <tr>
                        <th className="px-2.5 py-2">#</th>
                        <th className="px-2.5 py-2">Classe</th>
                        <th className="px-2 py-2 text-center">J</th>
                        <th className="px-2 py-2 text-center">G</th>
                        <th className="px-2 py-2 text-center">N</th>
                        <th className="px-2 py-2 text-center">P</th>
                        <th className="px-2 py-2 text-right">Diff</th>
                        <th className="px-2.5 py-2 text-right font-bold text-foreground">
                          Pts
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {poolStandings.map((r) => (
                        <tr key={r.team}>
                          <td className="px-2.5 py-2 font-bold">{r.rank}</td>
                          <td className="px-2.5 py-2">
                            <span className="inline-block text-sm font-semibold">
                              {r.team}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-center">{r.played}</td>
                          <td className="px-2 py-2 text-center">{r.won}</td>
                          <td className="px-2 py-2 text-center">{r.drawn}</td>
                          <td className="px-2 py-2 text-center">{r.lost}</td>
                          <td className="px-2 py-2 text-right">
                            {r.diff > 0 ? `+${r.diff}` : r.diff}
                          </td>
                          <td className="px-2.5 py-2 text-right font-bold text-primary">
                            {r.poolPoints}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl bg-muted/40 lg:col-span-7">
                <div className="px-5 pt-5 pb-3">
                  <h4 className="text-xs font-semibold text-foreground">
                    10 Matchs ({selectedSport.toUpperCase()})
                  </h4>
                </div>
                <div className="divide-y divide-border">
                  {sportMatches.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 px-3.5 py-2 text-xs tabular-nums"
                    >
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{m.slot}</span>
                        <span>·</span>
                        <span>{m.round}</span>
                      </div>
                      <div className="flex items-center gap-2 font-semibold">
                        <span className="w-12 text-right">{m.teamA}</span>
                        <span className="rounded border border-border bg-muted/40 px-2 py-0.5 text-xs font-bold text-foreground">
                          {m.status === "upcoming"
                            ? "vs"
                            : `${m.scoreA} - ${m.scoreB}`}
                        </span>
                        <span className="w-12 text-left">{m.teamB}</span>
                      </div>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          m.status === "completed"
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : m.status === "live"
                              ? "bg-amber-500/20 text-amber-600 dark:text-amber-300"
                              : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {m.status === "completed"
                          ? "Terminé"
                          : m.status === "live"
                            ? "En cours"
                            : "À jouer"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FORMAT, RÈGLES & HORAIRES */}
      {activeTab === "planning" && (
        <div className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl bg-muted/40 lg:col-span-7">
              <div className="px-5 pt-5 pb-3">
                <h3 className="text-xs font-semibold text-foreground">
                  Les 5 Sports Officiels & Format
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs font-medium text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2">Sport</th>
                      <th className="px-3 py-2">Format</th>
                      <th className="px-3 py-2">Durée / Règle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {SPORTS_META.map((sp) => (
                      <tr key={sp.code}>
                        <td className="px-3 py-2.5 font-semibold text-foreground">
                          {sp.label}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-muted-foreground">
                          {sp.format}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-muted-foreground">
                          <span className="font-medium text-foreground">{sp.duration}</span> · {sp.ruleSummary}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl bg-muted/40 lg:col-span-5">
              <div className="px-5 pt-5 pb-3">
                <h4 className="text-xs font-semibold text-foreground">
                  Règles Essentielles (En 30s)
                </h4>
              </div>
              <div className="divide-y divide-border text-xs">
                <div className="px-5 py-3">
                  <p className="font-semibold text-foreground">1. Arrivée à 13h30 & Pancartes</p>
                  <p className="mt-0.5 text-muted-foreground">
                    Rendez-vous à 13h30. Chaque classe (MP, PSI, ECG2, BL2, STS2) prépare et apporte ses pancartes / affiches.
                  </p>
                </div>
                <div className="px-5 py-3">
                  <p className="font-semibold text-foreground">2. Minimum 2 filles par équipe</p>
                  <p className="mt-0.5 text-muted-foreground">
                    Obligatoire sur le terrain pour chaque match (Foot 5v5, Volley 4v4, Basket 4v4, Relais 4x100m, Tir à la corde).
                  </p>
                </div>
                <div className="px-5 py-3">
                  <p className="font-semibold text-foreground">3. Barème des matchs : 2 / 1 / 0</p>
                  <p className="mt-0.5 text-muted-foreground">
                    Match gagné = 2 points · Égalité = 1 point · Match perdu = 0 point.
                  </p>
                </div>
                <div className="px-5 py-3">
                  <p className="font-semibold text-foreground">4. Ravitaillement de fin de journée</p>
                  <p className="mt-0.5 text-muted-foreground">
                    Goûter et boissons prévus par le BDE en fin d'après-midi lors de la remise des résultats (17h00).
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl bg-muted/40">
            <div className="px-5 pt-5 pb-3">
              <h3 className="text-xs font-semibold text-foreground">
                Planning de l'après-midi (13h30 – 17h30)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs font-medium text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">Horaire</th>
                    <th className="px-3 py-2">Phase</th>
                    <th className="px-3 py-2">Football (5v5)</th>
                    <th className="px-3 py-2">Volley (4v4)</th>
                    <th className="px-3 py-2">Basket (4v4)</th>
                    <th className="px-3 py-2">Piste 400m & Corde</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {OLYMPIADES_SCHEDULE.map((s) => (
                    <tr key={s.time} className="hover:bg-muted/20">
                      <td className="whitespace-nowrap px-3 py-2 text-xs font-semibold tabular-nums">
                        {s.time}
                      </td>
                      <td className="px-3 py-2 font-semibold text-foreground">
                        {s.phase}
                      </td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">{s.football}</td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">{s.volleyball}</td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">{s.basketball}</td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">{s.trackAndRope}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FORMULAIRE BENEVOLES 1A (NO LOGIN REQUIRED) */}
      {activeTab === "form-benevoles" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-xl bg-muted/40 p-5 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-foreground">
                  Inscription Bénévoles & Arbitres
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Aucune connexion requise · Réponse en 20 secondes.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyDirectFormLink("benevoles")}
                  className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                >
                  Copier le lien direct
                </button>
                <Link
                  to="/formulaires/$slug"
                  params={{ slug: "benevoles" }}
                  className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  Page plein écran ↗
                </Link>
              </div>
            </div>

            {vSubmitted ? (
              <div className="mt-4 rounded-lg border bg-muted p-5 text-sm text-foreground">
                <p className="font-semibold">Inscription enregistrée !</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Rendez-vous à 13h15 au complexe sportif pour le briefing arbitres & staff.
                </p>
                <button
                  type="button"
                  onClick={() => setVSubmitted(false)}
                  className="mt-3 rounded border border-border px-3 py-1 text-xs font-semibold"
                >
                  Ajouter une autre réponse
                </button>
              </div>
            ) : (
              <form onSubmit={handleVolunteerSubmit} className="mt-4 space-y-3 text-xs">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Prénom</label>
                    <input
                      type="text"
                      required
                      value={vFirstName}
                      onChange={(e) => setVFirstName(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                      placeholder="Prénom"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Nom</label>
                    <input
                      type="text"
                      required
                      value={vLastName}
                      onChange={(e) => setVLastName(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                      placeholder="Nom"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Classe</label>
                    <select
                      value={vClass}
                      onChange={(e) => setVClass(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                    >
                      <option value="MPSI">MPSI</option>
                      <option value="PCSI">PCSI</option>
                      <option value="ECG1">ECG1</option>
                      <option value="BL1">BL1</option>
                      <option value="STS1">STS1</option>
                      <option value="Bureau BDE">Bureau BDE</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Téléphone</label>
                    <input
                      type="tel"
                      required
                      value={vPhone}
                      onChange={(e) => setVPhone(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                      placeholder="06 00 00 00 00"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Poste souhaité n°1</label>
                    <select
                      value={vChoice1}
                      onChange={(e) => setVChoice1(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                    >
                      <option value="Football (Arbitrage / Score)">Football 5v5 (Arbitrage / Score)</option>
                      <option value="Volleyball (Arbitrage / Score)">Volleyball 4v4 (Arbitrage / Score)</option>
                      <option value="Basketball (Arbitrage / Score)">Basketball 4v4 (Arbitrage / Score)</option>
                      <option value="Relais 4x100m & Tir à la corde">Relais 4x100m & Tir à la corde</option>
                      <option value="Check-in & Ravitaillement">Check-in 13h30 & Ravitaillement fin de journée</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Poste souhaité n°2</label>
                    <select
                      value={vChoice2}
                      onChange={(e) => setVChoice2(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                    >
                      <option value="Check-in & Ravitaillement">Check-in 13h30 & Ravitaillement fin de journée</option>
                      <option value="Football (Arbitrage / Score)">Football 5v5 (Arbitrage / Score)</option>
                      <option value="Volleyball (Arbitrage / Score)">Volleyball 4v4 (Arbitrage / Score)</option>
                      <option value="Basketball (Arbitrage / Score)">Basketball 4v4 (Arbitrage / Score)</option>
                      <option value="Relais 4x100m & Tir à la corde">Relais 4x100m & Tir à la corde</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">Disponibilité</label>
                  <select
                    value={vShift}
                    onChange={(e) => setVShift(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                  >
                    <option value="Après-midi complet (13h15 – 17h30)">
                      Après-midi complet (13h15 – 17h30)
                    </option>
                    <option value="Créneau 1 (13h15 – 15h30)">
                      Créneau 1 (13h15 – 15h30)
                    </option>
                    <option value="Créneau 2 (15h15 – 17h30)">
                      Créneau 2 (15h15 – 17h30)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Remarque (optionnel)
                  </label>
                  <input
                    type="text"
                    value={vNotes}
                    onChange={(e) => setVNotes(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                    placeholder="Sifflet, chrono..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={vSubmitting}
                  className="press h-11 w-full rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 active:scale-[0.99] disabled:opacity-50"
                >
                  {vSubmitting ? "Enregistrement..." : "Envoyer ma disponibilité"}
                </button>
              </form>
            )}
          </div>

          <div className="rounded-xl bg-muted/40 p-5 lg:col-span-5">
            <h4 className="text-xs font-semibold text-foreground">
              Répartition Staff (14 Bénévoles Cibles)
            </h4>
            <div className="mt-3 space-y-2.5 text-xs">
              {[
                { name: "Terrain Football (5v5)", count: "3 pers.", desc: "2 arbitres + 1 table de marque (10 matchs de 10 min)" },
                { name: "Terrain Volleyball (4v4)", count: "3 pers.", desc: "2 arbitres + 1 scoreur (10 matchs en 21 pts sec)" },
                { name: "Terrain Basketball (4v4)", count: "3 pers.", desc: "2 arbitres + 1 chrono/score (10 matchs de 10 min)" },
                { name: "Piste 400m & Tir à la corde", count: "2 pers.", desc: "Starter, chronos couloirs 1–5 et juge de ligne corde" },
                { name: "Check-in 13h30 & Ravitaillement", count: "3 pers.", desc: "Accueil des 5 classes, pancartes et goûter de clôture" },
              ].map((st) => (
                <div key={st.name} className="rounded border border-border bg-muted/20 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">{st.name}</span>
                    <span className="font-bold tabular-nums text-primary">{st.count}</span>
                  </div>
                  <p className="mt-1 text-muted-foreground">{st.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FORMULAIRE CAPITAINES 2A (NO LOGIN REQUIRED) */}
      {activeTab === "form-capitaines" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-xl bg-muted/40 p-5 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-foreground">
                  Feuille de Délégation 2A (Capitaines & Équipes)
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Aucune connexion requise · Minimum 2 filles par équipe dans chaque sport.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyDirectFormLink("capitaines")}
                  className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                >
                  Copier le lien direct
                </button>
                <Link
                  to="/formulaires/$slug"
                  params={{ slug: "capitaines" }}
                  className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  Page plein écran ↗
                </Link>
              </div>
            </div>

            {cSubmitted ? (
              <div className="mt-4 rounded-lg border bg-muted p-5 text-sm text-foreground">
                <p className="font-semibold">Délégation {cFiliere} enregistrée !</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Rendez-vous à 13h30 avec les pancartes de la classe {cFiliere}.
                </p>
                <button
                  type="button"
                  onClick={() => setCSubmitted(false)}
                  className="mt-3 rounded border border-border px-3 py-1 text-xs font-semibold"
                >
                  Modifier / Autre classe
                </button>
              </div>
            ) : (
              <form onSubmit={handleCaptainSubmit} className="mt-4 space-y-3 text-xs">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Classe 2A</label>
                    <select
                      value={cFiliere}
                      onChange={(e) => setCFiliere(e.target.value as Filiere2ACode)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                    >
                      {FILIERES_2A.map((f) => (
                        <option key={f.code} value={f.code}>
                          {f.code} ({f.studentsCount} élèves)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Capitaine de classe</label>
                    <input
                      type="text"
                      required
                      value={cName}
                      onChange={(e) => setCName(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                      placeholder="Prénom Nom"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Téléphone</label>
                    <input
                      type="tel"
                      required
                      value={cPhone}
                      onChange={(e) => setCPhone(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                      placeholder="06 00 00 00 00"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Équipe Football (5v5 · min 2 filles)
                    </label>
                    <input
                      type="text"
                      value={cFoot}
                      onChange={(e) => setCFoot(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                      placeholder="5 joueurs + remplaçants"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Équipe Volleyball (4v4 · min 2 filles)
                    </label>
                    <input
                      type="text"
                      value={cVolley}
                      onChange={(e) => setCVolley(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                      placeholder="4 joueurs + remplaçants"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Équipe Basketball (4v4 · min 2 filles)
                    </label>
                    <input
                      type="text"
                      value={cBasket}
                      onChange={(e) => setCBasket(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                      placeholder="4 joueurs + remplaçants"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Relais 4x100m (4 coureurs · min 2 filles)
                    </label>
                    <input
                      type="text"
                      value={cRelais}
                      onChange={(e) => setCRelais(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                      placeholder="4 relayeurs (piste 400m)"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Tir à la corde (min 2 filles)
                  </label>
                  <input
                    type="text"
                    value={cCorde}
                    onChange={(e) => setCCorde(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
                    placeholder="Membres de l'équipe Tir à la corde"
                  />
                </div>

                <button
                  type="submit"
                  disabled={cSubmitting}
                  className="press h-11 w-full rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 active:scale-[0.99] disabled:opacity-50"
                >
                  {cSubmitting ? "Enregistrement..." : `Enregistrer les équipes ${cFiliere}`}
                </button>
              </form>
            )}
          </div>

          <div className="rounded-xl bg-muted/40 p-5 lg:col-span-5">
            <h4 className="text-xs font-semibold text-foreground">
              Effectifs Officiels 2A (160 Élèves)
            </h4>
            <div className="mt-3 space-y-2">
              {FILIERES_2A.map((f) => (
                <div
                  key={f.code}
                  className="flex items-center justify-between rounded border border-border bg-muted/20 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="inline-block text-sm font-semibold">
                      {f.code}
                    </span>
                    <span className="ml-2 font-medium text-foreground">
                      {f.colorName}
                    </span>
                  </div>
                  <div className="text-right text-xs tabular-nums text-muted-foreground">
                    <div>
                      {f.studentsCount} él. ({f.femaleCount}F / {f.maleCount}M)
                    </div>
                    <div>{f.bdeMembers} adhérents BDE</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
