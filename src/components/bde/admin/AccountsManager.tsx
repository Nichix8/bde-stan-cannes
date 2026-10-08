import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/lib/supabase";
import type { AccountStatus, Profile } from "@/lib/auth";

const labels: Record<AccountStatus, string> = { pending: "En attente", approved: "Validé", rejected: "Refusé" };

export function AccountsManager() {
  const qc = useQueryClient();
  const { data = [] } = useQuery<(Profile & { created_at?: string })[]>({
    queryKey: ["accounts"],
    queryFn: async () => {
      if (!supabase) return [];
      const { data, error } = await (supabase as any)
        .from("profiles")
        .select("id,email,first_name,last_name,class_track,age,status,created_at")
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

  const pending = data.filter((p) => p.status === "pending").length;
  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
      <p className="border-b border-border/80 p-5 text-sm text-muted-foreground">{pending} demande(s) en attente</p>
      <Table>
        <TableHeader><TableRow><TableHead>Nom</TableHead><TableHead>Email</TableHead><TableHead>Filière</TableHead><TableHead>Statut</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>
          {data.map((p) => (
            <TableRow key={p.id}>
              <TableCell className="font-medium">{[p.first_name, p.last_name].filter(Boolean).join(" ") || "—"}</TableCell>
              <TableCell>{p.email}</TableCell>
              <TableCell>{p.class_track ?? "—"}{p.age ? ` · ${p.age} ans` : ""}</TableCell>
              <TableCell>{labels[p.status]}</TableCell>
              <TableCell className="space-x-2 text-right">
                {p.status !== "approved" ? <Button size="sm" onClick={() => setStatus(p.id, "approved")}>Accepter</Button> : null}
                {p.status !== "rejected" ? <Button size="sm" variant="outline" onClick={() => setStatus(p.id, "rejected")}>{p.status === "approved" ? "Révoquer" : "Refuser"}</Button> : null}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
