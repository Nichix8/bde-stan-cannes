import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Banknote, CreditCard, Download, FileSpreadsheet, Ticket, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MemberBadge } from "@/components/bde/ModuleShell";
import { isBdeAdminMember } from "@/lib/bde-team";
import { useAdminMetrics } from "@/hooks/use-bde-data";

import { rowsToCsv, rowsToXlsx, type ExportRow } from "@/lib/admin-exports";
import { type HoodieOrder } from "@/lib/bde-modules-mock";
import { supabase } from "@/lib/supabase";

const fmtEur = (cents: number) =>
  (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

export function hoodieOrdersToRows(orders: HoodieOrder[]): ExportRow[] {
  return orders.map((o) => ({
    Nom: o.name,
    Filière: o.track,
    Adhérent: o.member ? "Oui" : "Non",
    Taille: o.size,
    "Prix (€)": o.price,
  }));
}

function download(data: BlobPart, type: string, filename: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminDashboard() {
  const { data } = useAdminMetrics();
  const rev = data?.revenue;
  const byEvent = rev?.by_event ?? [];
  const chronological = [...byEvent].sort(
    (a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at),
  );
  const currentEvent =
    chronological.find((e) => Date.parse(e.starts_at) > Date.now() - 6 * 3600000) ??
    chronological.at(-1);
  const cards = [
    {
      label: "Fonds Récoltés",
      value: rev ? fmtEur(rev.total_cents) : "—",
      sub: rev
        ? `${rev.paid_count} billet(s) vendu(s) · ${fmtEur(rev.online_cents)} HelloAsso · ${fmtEur(rev.cash_cents)} espèces`
        : undefined,
      icon: Wallet,
    },
    {
      label: "Billets vendus",
      value: currentEvent ? currentEvent.paid_count : "—",
      sub: currentEvent
        ? `${currentEvent.title}${(currentEvent.free_count ?? 0) > 0 ? ` · ${currentEvent.free_count} invitation(s)` : ""}`
        : "Aucun événement actif",
      icon: Ticket,
    },
    {
      label: "Espèces à encaisser",
      value: rev ? fmtEur(rev.cash_pending_cents) : "—",
      sub: rev
        ? `${rev.cash_pending_count} réservation(s) en attente d'espèces`
        : undefined,
      icon: Banknote,
    },
    {
      label: "Total Adhérents",
      value: data?.members ?? "—",
      sub: data ? `${data.activePolls} sondage(s) actif(s)` : undefined,
      icon: Users,
    },
  ];
  const eventsWithActivity = byEvent.filter(
    (e) =>
      e.paid_count > 0 ||
      (e.free_count ?? 0) > 0 ||
      e.cash_pending_count > 0 ||
      e.online_pending_count > 0,
  );
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, sub, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-border/80 bg-card p-6 transition-colors hover:border-border">
            <div className="flex items-center justify-between text-muted-foreground">
              <p className="workspace-kicker">{label}</p>
              <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-4" />
              </span>
            </div>
            <p className="font-display mt-3 text-3xl font-bold tabular-nums text-foreground">{value}</p>
            {sub ? <p className="mt-1.5 text-xs text-muted-foreground">{sub}</p> : null}
          </div>
        ))}
      </div>

      {eventsWithActivity.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 px-5 py-4">
            <div>
              <h3 className="text-base font-semibold text-foreground">Recettes billetterie par événement</h3>
              <p className="text-xs text-muted-foreground">
                Montants réellement encaissés (billets payés et entrés, hors événements de test).
              </p>
            </div>
            {rev ? (
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <CreditCard className="size-3.5 text-primary" />
                  HelloAsso : <strong className="text-foreground">{fmtEur(rev.online_cents)}</strong> ({rev.online_count})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Banknote className="size-3.5 text-emerald-600" />
                  Espèces : <strong className="text-foreground">{fmtEur(rev.cash_cents)}</strong> ({rev.cash_count})
                </span>
              </div>
            ) : null}
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Événement</TableHead>
                <TableHead className="text-right">Vendus</TableHead>
                <TableHead className="text-right">Invit.</TableHead>
                <TableHead className="text-right">HelloAsso</TableHead>
                <TableHead className="text-right">Espèces</TableHead>
                <TableHead className="text-right">Espèces en attente</TableHead>
                <TableHead className="text-right">Total encaissé</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {eventsWithActivity.map((ev) => (
                <TableRow key={ev.event_id}>
                  <TableCell className="font-medium">{ev.title}</TableCell>
                  <TableCell className="text-right tabular-nums">{ev.paid_count}</TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {ev.free_count ?? 0}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{fmtEur(ev.online_cents)}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmtEur(ev.cash_cents)}</TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {ev.cash_pending_count > 0
                      ? `${fmtEur(ev.cash_pending_cents)} (${ev.cash_pending_count})`
                      : "—"}
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {fmtEur(ev.total_cents)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}
    </div>
  );
}

export function ExportManager() {
  const [activeTab, setActiveTab] = useState<"adherents" | "submissions" | "orders">("adherents");

  const { data: profiles = [] } = useQuery({
    queryKey: ["export_profiles"],
    enabled: !!supabase,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("profiles")
        .select("id, email, first_name, last_name, class_track, age, status, adhesion_status, created_at")
        .order("created_at", { ascending: false });
      if (error) return [];
      return data ?? [];
    },
  });

  const { data: formSubs = [] } = useQuery({
    queryKey: ["export_form_submissions"],
    enabled: !!supabase,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("form_submissions")
        .select("id, form_id, user_id, answers, created_at")
        .order("created_at", { ascending: false });
      if (error) return [];
      return data ?? [];
    },
  });

  const {
    data: shopOrders = [],
    isError: ordersError,
    isLoading: ordersLoading,
  } = useQuery({
    queryKey: ["export_hoodie_orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("hoodie_orders")
        .select("id,user_id,size,color,nickname,status,hoodie_products(name,price_cents)")
        .neq("status", "cancelled")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
  const orders = shopOrders.map((order) => {
    const p = profiles.find((profile: { id: string }) => profile.id === order.user_id);
    return {
      ...order,
      name: [p?.first_name, p?.last_name].filter(Boolean).join(" ") || "—",
      track: p?.class_track ?? "—",
      member: p?.adhesion_status === true,
      price: order.hoodie_products ? order.hoodie_products.price_cents / 100 : null,
    };
  });
  const handleExportProfiles = (format: "csv" | "xlsx") => {
    const rows = profiles.map((p: any) => ({
      Prénom: p.first_name || "",
      Nom: p.last_name || "",
      Email: p.email || "",
      Filière: p.class_track || "—",
      Âge: p.age ?? "—",
      Statut: p.status === "approved" ? "Validé" : p.status === "pending" ? "En attente" : "Refusé",
      "Adhérent BDE": p.adhesion_status ? "Oui" : "Non",
      "Date inscription": p.created_at ? new Date(p.created_at).toLocaleDateString("fr-FR") : "",
    }));
    if (format === "csv") {
      download(rowsToCsv(rows), "text/csv;charset=utf-8", "adherents-bde-stan.csv");
    } else {
      download(
        rowsToXlsx(rows) as BlobPart,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "adherents-bde-stan.xlsx",
      );
    }
  };

  const handleExportSubmissions = (format: "csv" | "xlsx") => {
    const rows: ExportRow[] = formSubs.map((s: any) => {
      const ans = s.answers && typeof s.answers === "object" ? s.answers : {};
      return {
        ID: s.id ?? "",
        Formulaire: s.form_id ?? "",
        Date: s.created_at ? new Date(s.created_at).toLocaleString("fr-FR") : "",
        Prénom: ans.firstName ?? ans.prenom ?? "",
        Nom: ans.lastName ?? ans.nom ?? ans.captainName ?? "",
        Classe: ans.classTrack ?? ans.filiere ?? ans.classe ?? "",
        Téléphone: ans.phone ?? ans.captainPhone ?? "",
        "Choix 1 / Football": ans.choice1 ?? ans.footRef ?? "",
        "Choix 2 / Volley": ans.choice2 ?? ans.volleyRef ?? "",
        "Créneau / Basket": ans.shift ?? ans.basketRef ?? "",
        "Relais / Corde / Notes":
          ans.notes ??
          ([ans.relaisRunners, ans.cordeSquad].filter(Boolean).join(" | ") ||
            (typeof s.answers === "object" ? JSON.stringify(s.answers) : String(s.answers ?? ""))),
      };
    });
    if (format === "csv") {
      download(rowsToCsv(rows), "text/csv;charset=utf-8", "reponses-formulaires.csv");
    } else {
      download(
        rowsToXlsx(rows) as BlobPart,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "reponses-formulaires.xlsx",
      );
    }
  };

  const handleExportOrders = (format: "csv" | "xlsx") => {
    const rows = orders.map((o) => ({
      Nom: o.name,
      Filière: o.track,
      Adhérent: o.member ? "Oui" : "Non",
      Article: o.hoodie_products?.name ?? "",
      Taille: o.size,
      Couleur: o.color,
      Surnom: o.nickname,
      Statut: o.status,
      "Prix (€)": o.price,
    }));
    if (format === "csv") {
      download(rowsToCsv(rows), "text/csv;charset=utf-8", "commande-pulls.csv");
    } else {
      download(
        rowsToXlsx(rows) as BlobPart,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "commande-pulls.xlsx",
      );
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <FileSpreadsheet className="size-5 text-primary" /> Centre d'exports & Formulaires
          </h3>
          <p className="text-sm text-muted-foreground">
            Télécharge les listes d'adhérents, formulaires et commandes au format Excel (.xlsx) ou CSV.
          </p>
        </div>
        <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)}>
          <TabsList className="flex flex-wrap h-auto">
            <TabsTrigger value="adherents">Adhérents ({profiles.length})</TabsTrigger>
            <TabsTrigger value="submissions">Formulaires ({formSubs.length})</TabsTrigger>
            <TabsTrigger value="orders">Commandes ({orders.length})</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {activeTab === "adherents" && (
        <div>
          <div className="flex flex-wrap gap-3 items-center justify-between border-b border-border/60 bg-muted/30 px-5 py-3">
            <span className="text-xs text-muted-foreground">{profiles.length} élèves inscrits enregistrés</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => handleExportProfiles("csv")}>
                <Download className="size-3.5" /> CSV
              </Button>
              <Button size="sm" onClick={() => handleExportProfiles("xlsx")}>
                <Download className="size-3.5" /> Excel (.xlsx)
              </Button>
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Élève</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Filière</TableHead>
                <TableHead>Adhérent</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles.length ? (
                profiles.slice(0, 5).map((p: any) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">
                      {[p.first_name, p.last_name].filter(Boolean).join(" ") || "—"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{p.email}</TableCell>
                    <TableCell>{p.class_track ?? "—"}</TableCell>
                    <TableCell>
                      <MemberBadge member={p.adhesion_status === true} bde={isBdeAdminMember(p.first_name, p.last_name)} />
                    </TableCell>
                    <TableCell className="capitalize">{p.status}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="py-6 text-center text-muted-foreground">
                    Aucun profil chargé.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {activeTab === "submissions" && (
        <div>
          <div className="flex flex-wrap gap-3 items-center justify-between border-b border-border/60 bg-muted/30 px-5 py-3">
            <span className="text-xs text-muted-foreground">{formSubs.length} réponse(s) reçue(s)</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={!formSubs.length} onClick={() => handleExportSubmissions("csv")}>
                <Download className="size-3.5" /> CSV
              </Button>
              <Button size="sm" disabled={!formSubs.length} onClick={() => handleExportSubmissions("xlsx")}>
                <Download className="size-3.5" /> Excel (.xlsx)
              </Button>
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Formulaire</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Réponses</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {formSubs.length ? (
                formSubs.map((s: any) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.form_id}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(s.created_at).toLocaleString("fr-FR")}
                    </TableCell>
                    <TableCell className="text-xs font-mono">{JSON.stringify(s.answers)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="py-6 text-center text-muted-foreground">
                    Aucune réponse pour le moment. Les formulaires soumis apparaîtront ici.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {activeTab === "orders" && (
        <div>
          <div className="flex flex-wrap gap-3 items-center justify-between border-b border-border/60 bg-muted/30 px-5 py-3">
            <span className="text-xs text-muted-foreground">
              Boutique · {orders.length} commande(s). Pour les pulls de promo, ouvre Formulaires.
            </span>
            <div className="flex gap-2">
              <Button
                disabled={!orders.length}
                size="sm"
                variant="outline"
                onClick={() => handleExportOrders("csv")}
              >
                <Download className="size-3.5" /> CSV
              </Button>
              <Button
                disabled={!orders.length}
                size="sm"
                onClick={() => handleExportOrders("xlsx")}
              >
                <Download className="size-3.5" /> Excel (.xlsx)
              </Button>
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Filière</TableHead>
                <TableHead>Taille</TableHead>
                <TableHead className="text-right">Prix</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length ? (
                orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">
                      <span className="mr-2">{o.name}</span>
                      <MemberBadge member={o.member} />
                    </TableCell>
                    <TableCell>{o.track}</TableCell>
                    <TableCell>{o.size}</TableCell>
                    <TableCell className="text-right">
                      {o.price == null ? "—" : o.price + " €"}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="py-6 text-center text-muted-foreground">
                    {ordersError
                      ? "Commandes indisponibles."
                      : ordersLoading
                        ? "Chargement…"
                        : "Aucune commande enregistrée."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
