import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/lib/supabase";
import type { AccountStatus, Profile } from "@/lib/auth";
import { verifyStudentInRoster } from "@/lib/student-roster";
import { isBdeAdminMember } from "@/lib/bde-team";

const labels: Record<AccountStatus, string> = { pending: "En attente", approved: "Validé", rejected: "Refusé" };

export function AccountsManager() {
  const qc = useQueryClient();
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AccountStatus>("all");

  const { data = [] } = useQuery<(Profile & { created_at?: string })[]>({
    queryKey: ["accounts"],
    queryFn: async () => {
      if (!supabase) return [];
      const { data, error } = await (supabase as any)
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  async function setStatus(id: string, status: AccountStatus) {
    const { error } = await (supabase as any).from("profiles").update({ status }).eq("id", id);
    if (error) return void toast.error(error.message);
    toast.success(`Compte ${labels[status].toLowerCase()}.`);
    qc.invalidateQueries({ queryKey: ["accounts"] });
  }

  async function toggleAdhesion(id: string, nextAdhesion: boolean) {
    const { error } = await (supabase as any)
      .from("profiles")
      .update({ adhesion_status: nextAdhesion })
      .eq("id", id);
    if (error) return void toast.error(error.message);
    toast.success(nextAdhesion ? "Statut Adhérent activé." : "Statut Adhérent retiré.");
    qc.invalidateQueries({ queryKey: ["accounts"] });
  }

  async function syncWithOfficialRoster() {
    if (!supabase) return;
    setSyncing(true);
    let updatedCount = 0;
    for (const p of data) {
      const m = verifyStudentInRoster(p.first_name, p.last_name);
      if (!m.matched) continue;
      const targetStatus: AccountStatus = p.status === "rejected" ? "rejected" : "approved";
      const targetTrack = p.class_track || m.classTrack;
      const targetAdh = Boolean(p.adhesion_status || m.adhesionStatus);
      if (p.status !== targetStatus || p.class_track !== targetTrack || Boolean(p.adhesion_status) !== targetAdh) {
        const { error } = await (supabase as any)
          .from("profiles")
          .update({
            status: targetStatus,
            class_track: targetTrack,
            adhesion_status: targetAdh,
          })
          .eq("id", p.id);
        if (!error) updatedCount++;
      }
    }
    setSyncing(false);
    qc.invalidateQueries({ queryKey: ["accounts"] });
    toast.success(
      updatedCount > 0
        ? `${updatedCount} compte(s) synchronisé(s) avec la liste officielle (349 élèves).`
        : "Tous les comptes inscrits sur la liste officielle sont déjà à jour."
    );
  }

  const pending = data.filter((p) => p.status === "pending").length;
  const adherentsCount = data.filter((p) => p.adhesion_status || isBdeAdminMember(p.first_name, p.last_name) || verifyStudentInRoster(p.first_name, p.last_name).adhesionStatus).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      const hay = [p.first_name, p.last_name, p.email, p.class_track].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [data, search, statusFilter]);

  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
      <div className="space-y-4 border-b border-border/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            <span className="font-mono-meta font-semibold text-foreground">{pending}</span> en attente ·{" "}
            <span className="font-mono-meta font-semibold text-foreground">{adherentsCount}</span> adhérents ·{" "}
            Liste officielle 349 élèves active
          </p>
          <Button size="sm" variant="outline" className="rounded-full" disabled={syncing} onClick={syncWithOfficialRoster}>
            {syncing ? "Synchronisation…" : "Synchroniser liste officielle"}
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Chercher un élève, email, filière…"
              className="h-9 pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([["all", "Tous"], ["pending", "En attente"], ["approved", "Validés"], ["rejected", "Refusés"]] as const).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setStatusFilter(k)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  statusFilter === k
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nom</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Filière</TableHead>
            <TableHead>Adhérent BDE</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((p) => {
            const roster = verifyStudentInRoster(p.first_name, p.last_name);
            const isBde = isBdeAdminMember(p.first_name, p.last_name);
            const isAdh = Boolean(isBde || p.adhesion_status || roster.adhesionStatus);
            return (
              <TableRow key={p.id}>
                <TableCell className="font-medium">
                  {[p.first_name, p.last_name].filter(Boolean).join(" ") || "—"}
                  {roster.matched ? (
                    <span className="ml-2 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                      Liste officielle
                    </span>
                  ) : null}
                </TableCell>
                <TableCell>{p.email}</TableCell>
                <TableCell>{p.class_track ?? roster.classTrack ?? "—"}{p.age ? ` · ${p.age} ans` : ""}</TableCell>
                <TableCell>
                  {isBde ? (
                    <span className="rounded bg-foreground px-2 py-0.5 text-xs font-medium text-background">Membre BDE</span>
                  ) : (
                  <button
                    type="button"
                    onClick={() => toggleAdhesion(p.id, !p.adhesion_status)}
                    className={`rounded border px-2 py-0.5 text-xs font-medium transition-colors ${
                      isAdh
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {isAdh ? "Adhérent" : "Non-adhérent"}
                  </button>
                  )}
                </TableCell>
                <TableCell>{labels[p.status]}</TableCell>
                <TableCell className="space-x-2 text-right">
                  {p.status !== "approved" ? <Button size="sm" onClick={() => setStatus(p.id, "approved")}>Accepter</Button> : null}
                  {p.status !== "rejected" ? <Button size="sm" variant="outline" onClick={() => setStatus(p.id, "rejected")}>{p.status === "approved" ? "Révoquer" : "Refuser"}</Button> : null}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
