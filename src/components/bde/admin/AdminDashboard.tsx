import { Download, Users, Vote, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MemberBadge } from "@/components/bde/ModuleShell";
import { useAdminMetrics } from "@/hooks/use-bde-data";
import { rowsToCsv, rowsToXlsx, type ExportRow } from "@/lib/admin-exports";
import { mockHoodieOrders, type HoodieOrder } from "@/lib/bde-modules-mock";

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
  const cards = [
    { label: "Total Adhérents", value: data?.members ?? "—", icon: Users },
    { label: "Fonds Récoltés", value: data ? `${data.funds.toLocaleString("fr-FR")} €` : "—", icon: Wallet },
    { label: "Votes Actifs", value: data?.activePolls ?? "—", icon: Vote },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map(({ label, value, icon: Icon }) => (
        <div key={label} className="rounded-2xl border border-border/80 bg-card p-6 shadow-2xs transition-all hover:border-border hover:shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <p className="workspace-kicker">{label}</p>
            <Icon className="size-4" />
          </div>
          <p className="font-display mt-3 text-3xl font-bold text-foreground">{value}</p>
        </div>
      ))}
    </div>
  );
}

export function ExportManager({ orders = mockHoodieOrders }: { orders?: HoodieOrder[] }) {
  const rows = hoodieOrdersToRows(orders);
  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <h3 className="text-lg font-semibold">Commande de pulls</h3>
          <p className="text-sm text-muted-foreground">{orders.length} commandes · le statut adhérent fixe le prix.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => download(rowsToCsv(rows), "text/csv;charset=utf-8", "commande-pulls.csv")}>
            <Download /> Télécharger en .CSV
          </Button>
          <Button variant="outline" onClick={() => download(rowsToXlsx(rows) as BlobPart, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "commande-pulls.xlsx")}>
            <Download /> Télécharger en .XLSX
          </Button>
        </div>
      </div>
      <Table>
        <TableHeader><TableRow><TableHead>Nom</TableHead><TableHead>Filière</TableHead><TableHead>Taille</TableHead><TableHead className="text-right">Prix</TableHead></TableRow></TableHeader>
        <TableBody>
          {orders.map((o) => (
            <TableRow key={o.name}>
              <TableCell className="font-medium"><span className="mr-2">{o.name}</span><MemberBadge member={o.member} /></TableCell>
              <TableCell>{o.track}</TableCell>
              <TableCell>{o.size}</TableCell>
              <TableCell className="text-right">{o.price} €</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
