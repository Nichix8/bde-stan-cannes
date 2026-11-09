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
  SEVEN_DIVISIONS,
  SPORTS_META,
  submitOlympiadesForm,
  TALONS_BUVETTE,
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

  // Volunteer form state
  const [vFirstName, setVFirstName] = useState(profile?.first_name ?? "");
  const [vLastName, setVLastName] = useState(profile?.last_name ?? "");
  const [vClass, setVClass] = useState(profile?.class_track ?? "MPSI");
  const [vPhone, setVPhone] = useState("");
  const [vChoice1, setVChoice1] = useState("Arbitrage Football");
  const [vChoice2, setVChoice2] = useState("Cantina / Buvette");
  const [vShift, setVShift] = useState("Journee complete (12h30 - 18h00)");
  const [vNotes, setVNotes] = useState("");
  const [vSubmitting, setVSubmitting] = useState(false);
  const [vSubmitted, setVSubmitted] = useState(false);

  // Captain 2A form state
  const [cFiliere, setCFiliere] = useState<Filiere2ACode>("MP");
  const [cName, setCName] = useState(
    profile ? `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim() : "",
  );
  const [cPhone, setCPhone] = useState("");
  const [cFoot, setCFoot] = useState("");
  const [cBasket, setCBasket] = useState("");
  const [cVolley, setCVolley] = useState("");
  const [cPing, setCPing] = useState("");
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

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vFirstName.trim() || !vLastName.trim() || !vPhone.trim()) {
      toast.error("Veuillez renseigner nom, prenom et telephone.");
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
        session?.user.id,
      );
      setVSubmitted(true);
      toast.success("Inscription benevole enregistree.");
    } catch (err: any) {
      toast.error(err?.message ?? "Erreur lors de l'envoi.");
    } finally {
      setVSubmitting(false);
    }
  };

  const handleCaptainSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cPhone.trim()) {
      toast.error("Veuillez renseigner le nom et le telephone du capitaine.");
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
          basketRef: cBasket.trim(),
          volleyRef: cVolley.trim(),
          pingRef: cPing.trim(),
          relaisRunners: cRelais.trim(),
          cordeSquad: cCorde.trim(),
        },
        session?.user.id,
      );
      setCSubmitted(true);
      toast.success(`Delegation ${cFiliere} enregistree.`);
    } catch (err: any) {
      toast.error(err?.message ?? "Erreur lors de l'envoi.");
    } finally {
      setCSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Compact Header Strip */}
      <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">
              Olympiades 2e Annee · MP, PSI, ECG2, BL2, STS2
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded border border-primary/40 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                {OLYMPIADES_EVENT_META.dateLabel} • {OLYMPIADES_EVENT_META.hoursLabel}
              </span>
              {liveCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {liveCount} match(s) en cours
                </span>
              )}
              <span className="text-xs tabular-nums text-muted-foreground">
                {completedCount}/{state.matches.length} matchs termines
              </span>
            </div>
            {state.announcement && (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {state.announcement}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("form-benevoles")}
              className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted active:scale-[0.98]"
            >
              Devenir Benevole 1A
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("form-capitaines")}
              className="rounded-md bg-foreground px-3 py-1.5 text-xs font-semibold text-background transition-opacity hover:opacity-90 active:scale-[0.98]"
            >
              Inscrire une Filiere 2A
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border pt-3">
          {(
            [
              { id: "live", label: "Classements & Scores Live" },
              { id: "planning", label: "Planning, Bareme & Buvette" },
              { id: "form-benevoles", label: "Formulaire Benevoles 1A" },
              { id: "form-capitaines", label: "Formulaire Capitaines 2A" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === t.id
                  ? "bg-foreground text-background"
                  : "bg-secondary/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: LIVE STANDINGS & POOLS */}
      {activeTab === "live" && (
        <div className="space-y-5">
          {/* General Standings / 500 pts */}
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/30 px-4 py-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Classement General Inter-Filieres (Sur 500 pts)
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Foot (100) + Basket (100) + Volley (100) + Relais 4x100m (70) + Ping-Pong (60) + Corde (50) + Kop (20)
                </p>
              </div>
              <span className="text-[11px] tabular-nums text-muted-foreground">
                Maj : {new Date(state.updatedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="border-b border-border bg-muted/20 text-[11px] font-medium text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2.5">Rang</th>
                    <th className="px-3 py-2.5">Filiere</th>
                    <th className="px-3 py-2.5">Effectif</th>
                    <th className="px-3 py-2.5 text-right">Foot</th>
                    <th className="px-3 py-2.5 text-right">Basket</th>
                    <th className="px-3 py-2.5 text-right">Volley</th>
                    <th className="px-3 py-2.5 text-right">Ping</th>
                    <th className="px-3 py-2.5 text-right">Relais</th>
                    <th className="px-3 py-2.5 text-right">Corde</th>
                    <th className="px-3 py-2.5 text-right">Kop</th>
                    <th className="px-3 py-2.5 text-right font-bold text-foreground">Total /500</th>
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
                          <span
                            className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-bold ${row.meta.badgeClass}`}
                          >
                            {row.team}
                          </span>
                          <span className="hidden text-muted-foreground sm:inline">
                            {row.meta.colorName}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-muted-foreground">
                        {row.meta.studentsCount} ({row.meta.femaleCount}F/{row.meta.maleCount}M)
                      </td>
                      <td className="px-3 py-2.5 text-right">{row.footballPts}</td>
                      <td className="px-3 py-2.5 text-right">{row.basketballPts}</td>
                      <td className="px-3 py-2.5 text-right">{row.volleyballPts}</td>
                      <td className="px-3 py-2.5 text-right">{row.pingpongPts}</td>
                      <td className="px-3 py-2.5 text-right">{row.relaisPts}</td>
                      <td className="px-3 py-2.5 text-right">{row.cordePts}</td>
                      <td className="px-3 py-2.5 text-right">{row.kopPts}</td>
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
                    { code: "football", label: "Football 5v5" },
                    { code: "basketball", label: "Basketball 4v4" },
                    { code: "volleyball", label: "Volleyball 6v6" },
                    { code: "pingpong", label: "Ping-Pong Coupe Davis" },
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
              <span className="text-[11px] tabular-nums text-muted-foreground">
                Victoire = 3 pts • Nul = 1 pt • Bonus Mixite = +1 pt
              </span>
            </div>

            <div className="grid gap-4 lg:grid-cols-12">
              {/* Pool Standings Table */}
              <div className="overflow-hidden rounded-lg border border-border bg-card lg:col-span-5">
                <div className="border-b border-border bg-muted/30 px-4 py-2.5">
                  <h4 className="text-xs font-semibold text-foreground">
                    Poule {selectedSport.toUpperCase()} : Classement
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="border-b border-border bg-muted/20 text-[11px] font-medium text-muted-foreground">
                      <tr>
                        <th className="px-2.5 py-2">#</th>
                        <th className="px-2.5 py-2">Equipe</th>
                        <th className="px-2 py-2 text-center">J</th>
                        <th className="px-2 py-2 text-center">V</th>
                        <th className="px-2 py-2 text-center">N</th>
                        <th className="px-2 py-2 text-center">D</th>
                        <th className="px-2 py-2 text-right">Diff</th>
                        <th className="px-2 py-2 text-right">Mix</th>
                        <th className="px-2.5 py-2 text-right font-bold text-foreground">Pts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {poolStandings.map((r) => {
                        const teamMeta = FILIERES_2A.find((f) => f.code === r.team)!;
                        return (
                          <tr key={r.team}>
                            <td className="px-2.5 py-2 font-bold">{r.rank}</td>
                            <td className="px-2.5 py-2">
                              <span
                                className={`inline-block rounded border px-1.5 py-0.5 text-[11px] font-bold ${teamMeta.badgeClass}`}
                              >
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
                            <td className="px-2 py-2 text-right">+{r.mixiteBonus}</td>
                            <td className="px-2.5 py-2 text-right font-bold text-primary">
                              {r.poolPoints}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 10 Pool Matches List */}
              <div className="overflow-hidden rounded-lg border border-border bg-card lg:col-span-7">
                <div className="border-b border-border bg-muted/30 px-4 py-2.5">
                  <h4 className="text-xs font-semibold text-foreground">
                    10 Matchs de Poule ({selectedSport.toUpperCase()})
                  </h4>
                </div>
                <div className="divide-y divide-border">
                  {sportMatches.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 px-3.5 py-2 text-xs tabular-nums"
                    >
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span>{m.slot}</span>
                        <span>•</span>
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
                          ? "Termine"
                          : m.status === "live"
                            ? "En cours"
                            : "A jouer"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PLANNING, BAREME & BUVETTE */}
      {activeTab === "planning" && (
        <div className="space-y-5">
          {/* Chronogramme */}
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="border-b border-border bg-muted/30 px-4 py-3">
              <h3 className="text-xs font-semibold text-foreground">
                Chronogramme Samedi 21 Novembre (12h00 à 18h05)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-muted/20 text-[11px] font-medium text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">Horaire</th>
                    <th className="px-3 py-2">Phase</th>
                    <th className="px-3 py-2">Foot 5v5</th>
                    <th className="px-3 py-2">Basket 4v4</th>
                    <th className="px-3 py-2">Volley 6v6</th>
                    <th className="px-3 py-2">Ping-Pong / Piste</th>
                    <th className="px-3 py-2">Speakers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {OLYMPIADES_SCHEDULE.map((s) => (
                    <tr key={s.time} className="hover:bg-muted/20">
                      <td className="whitespace-nowrap px-3 py-2 text-[11px] font-semibold tabular-nums">
                        {s.time}
                      </td>
                      <td className="px-3 py-2 font-semibold text-foreground">
                        {s.phase}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">{s.football}</td>
                      <td className="px-3 py-2 text-muted-foreground">{s.basketball}</td>
                      <td className="px-3 py-2 text-muted-foreground">{s.volleyball}</td>
                      <td className="px-3 py-2 text-muted-foreground">{s.pingAndTrack}</td>
                      <td className="px-3 py-2 text-muted-foreground">{s.speakers}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bareme + Buvette Grid */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="overflow-hidden rounded-lg border border-border bg-card lg:col-span-7">
              <div className="border-b border-border bg-muted/30 px-4 py-2.5">
                <h4 className="text-xs font-semibold text-foreground">
                  Bareme Officiel (Total : 500 pts)
                </h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="border-b border-border bg-muted/20 text-[11px] font-medium text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2">Epreuve</th>
                      <th className="px-2 py-2 text-right">1er</th>
                      <th className="px-2 py-2 text-right">2e</th>
                      <th className="px-2 py-2 text-right">3e</th>
                      <th className="px-2 py-2 text-right">4e</th>
                      <th className="px-2 py-2 text-right">5e</th>
                      <th className="px-3 py-2">Regle cle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {SPORTS_META.map((sp) => (
                      <tr key={sp.code}>
                        <td className="px-3 py-2 font-semibold">{sp.label}</td>
                        <td className="px-2 py-2 text-right font-bold text-primary">
                          {sp.pointsScale[0]}
                        </td>
                        <td className="px-2 py-2 text-right">{sp.pointsScale[1]}</td>
                        <td className="px-2 py-2 text-right">{sp.pointsScale[2]}</td>
                        <td className="px-2 py-2 text-right">{sp.pointsScale[3]}</td>
                        <td className="px-2 py-2 text-right">{sp.pointsScale[4]}</td>
                        <td className="px-3 py-2 text-[11px] text-muted-foreground">
                          {sp.ruleSummary}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-border bg-card lg:col-span-5">
              <div className="border-b border-border bg-muted/30 px-4 py-2.5">
                <h4 className="text-xs font-semibold text-foreground">
                  Point de Vente & Talons Buvette (Modele SEVEN)
                </h4>
              </div>
              <div className="divide-y divide-border">
                {TALONS_BUVETTE.map((t) => (
                  <div key={t.code} className="flex items-start justify-between gap-3 px-4 py-2.5 text-xs">
                    <div>
                      <p className="font-semibold text-foreground">{t.name}</p>
                      <p className="text-[11px] text-muted-foreground">{t.details}</p>
                    </div>
                    <span className="shrink-0 rounded bg-primary/15 px-2 py-0.5 text-xs font-bold tabular-nums text-primary">
                      {t.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FORMULAIRE BENEVOLES 1A */}
      {activeTab === "form-benevoles" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-lg border border-border bg-card p-5 lg:col-span-7">
            <h3 className="font-display text-lg font-bold text-foreground">
              Inscription Benevoles & Arbitres (1A / Staff BDE)
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Les 160 eleves de 2A jouent pour leur filiere. Le staff 1A assure l'arbitrage neutre, la buvette et le son. Repas Talon de Plata offert.
            </p>

            {vSubmitted ? (
              <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-700 dark:text-emerald-300">
                <p className="font-semibold">Inscription enregistree.</p>
                <p className="mt-1">
                  Briefing staff samedi 21 novembre a 12h30 a la Table Centrale.
                </p>
                <button
                  type="button"
                  onClick={() => setVSubmitted(false)}
                  className="mt-3 rounded border border-emerald-500/40 px-3 py-1 font-semibold"
                >
                  Ajouter un autre benevole
                </button>
              </div>
            ) : (
              <form onSubmit={handleVolunteerSubmit} className="mt-4 space-y-3 text-xs">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Prenom</label>
                    <input
                      type="text"
                      required
                      value={vFirstName}
                      onChange={(e) => setVFirstName(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                      placeholder="Prenom"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Nom</label>
                    <input
                      type="text"
                      required
                      value={vLastName}
                      onChange={(e) => setVLastName(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                      placeholder="Nom"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Classe / Role</label>
                    <select
                      value={vClass}
                      onChange={(e) => setVClass(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                    >
                      <option value="MPSI">MPSI</option>
                      <option value="PCSI">PCSI</option>
                      <option value="ECG 1">ECG 1</option>
                      <option value="BL 1">BL 1</option>
                      <option value="BTS 1">STS 1 / BTS 1</option>
                      <option value="Bureau BDE">Bureau BDE</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Telephone</label>
                    <input
                      type="tel"
                      required
                      value={vPhone}
                      onChange={(e) => setVPhone(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                      placeholder="06 00 00 00 00"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Poste Choix n°1</label>
                    <select
                      value={vChoice1}
                      onChange={(e) => setVChoice1(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                    >
                      <option value="Arbitrage Football">Arbitrage Football 5v5</option>
                      <option value="Arbitrage Basketball">Arbitrage Basketball 4v4</option>
                      <option value="Arbitrage Volleyball">Arbitrage Volleyball 6v6</option>
                      <option value="Ping-Pong & Piste">Pole Ping-Pong & Relais 4x100m</option>
                      <option value="Speakers & Son">Stand de Sonido & Speakers</option>
                      <option value="Point de Vente Finanzas">Point de Vente (Caisse & Talons)</option>
                      <option value="Cantina / Buvette">Cantina / Buvette (Crepes & Snacks)</option>
                      <option value="Medias & Secours">Photos Live & Premiers Soins</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Poste Choix n°2</label>
                    <select
                      value={vChoice2}
                      onChange={(e) => setVChoice2(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                    >
                      <option value="Cantina / Buvette">Cantina / Buvette (Crepes & Snacks)</option>
                      <option value="Arbitrage Football">Arbitrage Football 5v5</option>
                      <option value="Arbitrage Basketball">Arbitrage Basketball 4v4</option>
                      <option value="Arbitrage Volleyball">Arbitrage Volleyball 6v6</option>
                      <option value="Ping-Pong & Piste">Pole Ping-Pong & Relais 4x100m</option>
                      <option value="Point de Vente Finanzas">Point de Vente (Caisse & Talons)</option>
                      <option value="Speakers & Son">Stand de Sonido & Speakers</option>
                      <option value="Medias & Secours">Photos Live & Premiers Soins</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-semibold">Creneau (Shift)</label>
                  <select
                    value={vShift}
                    onChange={(e) => setVShift(e.target.value)}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                  >
                    <option value="Journee complete (12h30 - 18h00)">
                      Journee complete (12h30 - 18h00)
                    </option>
                    <option value="Shift 1 : Poules (12h45 - 15h30)">
                      Shift 1 : Poules (12h45 - 15h30)
                    </option>
                    <option value="Shift 2 : Finales & Piste (15h15 - 18h00)">
                      Shift 2 : Finales & Piste (15h15 - 18h00)
                    </option>
                    <option value="Montage & Rangement">
                      Montage (12h00-13h00) + Rangement (18h00-18h30)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold">
                    Materiel prete ou remarque (optionnel)
                  </label>
                  <input
                    type="text"
                    value={vNotes}
                    onChange={(e) => setVNotes(e.target.value)}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                    placeholder="Sifflet, crepiere, appareil photo..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={vSubmitting}
                  className="w-full rounded-md bg-foreground px-4 py-2.5 text-xs font-semibold text-background transition-opacity hover:opacity-90 active:scale-[0.99] disabled:opacity-50"
                >
                  {vSubmitting ? "Enregistrement..." : "Valider mon inscription benevole"}
                </button>
              </form>
            )}
          </div>

          <div className="rounded-lg border border-border bg-card p-5 lg:col-span-5">
            <h4 className="text-xs font-semibold text-foreground">
              6 Divisions Operationnelles (21 Postes)
            </h4>
            <div className="mt-3 space-y-2.5">
              {SEVEN_DIVISIONS.map((div) => (
                <div key={div.id} className="rounded border border-border bg-muted/20 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">{div.name}</span>
                    <span className="text-[11px] font-bold tabular-nums text-primary">
                      {div.headcount} pers.
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">{div.role}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FORMULAIRE CAPITAINES 2A */}
      {activeTab === "form-capitaines" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-lg border border-border bg-card p-5 lg:col-span-7">
            <h3 className="font-display text-lg font-bold text-foreground">
              Feuille de Delegation 2A (Capitaines & Referents)
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Un formulaire par filiere (MP, PSI, ECG2, BL2, STS2) pour enregistrer les referents des 6 epreuves.
            </p>

            {cSubmitted ? (
              <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-700 dark:text-emerald-300">
                <p className="font-semibold">
                  Delegation {cFiliere} enregistree.
                </p>
                <p className="mt-1">
                  Pointage des capitaines samedi 21 novembre a 13h00.
                </p>
                <button
                  type="button"
                  onClick={() => setCSubmitted(false)}
                  className="mt-3 rounded border border-emerald-500/40 px-3 py-1 font-semibold"
                >
                  Modifier / Autre filiere
                </button>
              </div>
            ) : (
              <form onSubmit={handleCaptainSubmit} className="mt-4 space-y-3 text-xs">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-semibold">Filiere 2A</label>
                    <select
                      value={cFiliere}
                      onChange={(e) => setCFiliere(e.target.value as Filiere2ACode)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                    >
                      {FILIERES_2A.map((f) => (
                        <option key={f.code} value={f.code}>
                          {f.code} ({f.studentsCount} eleves)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Capitaine General</label>
                    <input
                      type="text"
                      required
                      value={cName}
                      onChange={(e) => setCName(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                      placeholder="Prenom Nom"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Telephone</label>
                    <input
                      type="tel"
                      required
                      value={cPhone}
                      onChange={(e) => setCPhone(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                      placeholder="06 00 00 00 00"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">
                      Referent & Joueurs Football 5v5
                    </label>
                    <input
                      type="text"
                      value={cFoot}
                      onChange={(e) => setCFoot(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                      placeholder="Capitaine Foot + joueurs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">
                      Referent & Joueurs Basketball 4v4
                    </label>
                    <input
                      type="text"
                      value={cBasket}
                      onChange={(e) => setCBasket(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                      placeholder="Capitaine Basket + joueurs"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">
                      Referent & Joueurs Volleyball 6v6
                    </label>
                    <input
                      type="text"
                      value={cVolley}
                      onChange={(e) => setCVolley(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                      placeholder="Capitaine Volley + joueurs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">
                      Referent Ping-Pong Coupe Davis
                    </label>
                    <input
                      type="text"
                      value={cPing}
                      onChange={(e) => setCPing(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                      placeholder="Simple A, Simple B, Double Mixte"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">
                      Relais 4x100m Mixte (2 Filles + 2 Garcons)
                    </label>
                    <input
                      type="text"
                      value={cRelais}
                      onChange={(e) => setCRelais(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                      placeholder="4 sprinteurs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">
                      Tir a la Corde (8 tirants dont min 3F/3M)
                    </label>
                    <input
                      type="text"
                      value={cCorde}
                      onChange={(e) => setCCorde(e.target.value)}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                      placeholder="8 participants"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={cSubmitting}
                  className="w-full rounded-md bg-foreground px-4 py-2.5 text-xs font-semibold text-background transition-opacity hover:opacity-90 active:scale-[0.99] disabled:opacity-50"
                >
                  {cSubmitting ? "Enregistrement..." : `Enregistrer la delegation ${cFiliere}`}
                </button>
              </form>
            )}
          </div>

          <div className="rounded-lg border border-border bg-card p-5 lg:col-span-5">
            <h4 className="text-xs font-semibold text-foreground">
              Effectifs Officiels 2A (160 Etudiants)
            </h4>
            <div className="mt-3 space-y-2">
              {FILIERES_2A.map((f) => (
                <div
                  key={f.code}
                  className="flex items-center justify-between rounded border border-border bg-muted/20 px-3 py-2 text-xs"
                >
                  <div>
                    <span
                      className={`inline-block rounded border px-2 py-0.5 text-xs font-bold ${f.badgeClass}`}
                    >
                      {f.code}
                    </span>
                    <span className="ml-2 font-medium text-foreground">
                      {f.colorName}
                    </span>
                  </div>
                  <div className="text-right text-[11px] tabular-nums text-muted-foreground">
                    <div>
                      {f.studentsCount} el. ({f.femaleCount}F / {f.maleCount}M)
                    </div>
                    <div>{f.bdeMembers} adherents BDE</div>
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
