import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/lib/supabase";
import { rowsToCsv, rowsToXlsx } from "@/lib/admin-exports";
import {
  formatEventDate,
  formatPrice,
  nextOrderStatus,
  ORDER_STATUS_LABEL,
  readPaidEmails,
  TICKET_STATUS_LABEL,
  type EventRow,
  type HoodieOrderRow,
  type HoodieProduct,
  type TicketRow,
  type TierRow,
} from "@/lib/ticketing";

const db = supabase as any;
type P = { id: string; email: string | null; first_name: string | null; last_name: string | null; class_track: string | null };
const fullName = (p?: P) => (p ? [p.first_name, p.last_name].filter(Boolean).join(" ") || p.email || "—" : "—");

function useProfiles() {
  return useQuery<Map<string, P>>({
    queryKey: ["admin_profiles_map"],
    queryFn: async () => {
      const { data, error } = await db.from("profiles").select("id,email,first_name,last_name,class_track");
      if (error) throw error;
      return new Map((data ?? []).map((p: P) => [p.id, p]));
    },
  });
}

function download(data: BlobPart, type: string, filename: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const box = "rounded-2xl border border-border/80 bg-card p-5 shadow-2xs";

export function EventsAdmin() {
  const qc = useQueryClient();
  const { data: profiles } = useProfiles();
  const { data, isLoading } = useQuery({
    queryKey: ["admin_events"],
    queryFn: async () => {
      const [e, t, k] = await Promise.all([
        db.from("events").select("*").order("starts_at", { ascending: false }),
        db.from("ticket_tiers").select("*").order("position"),
        db.from("tickets").select("*").order("created_at"),
      ]);
      if (e.error || t.error || k.error) throw e.error ?? t.error ?? k.error;
      return { events: e.data as EventRow[], tiers: t.data as TierRow[], tickets: k.data as TicketRow[] };
    },
  });
  const [form, setForm] = useState({ title: "", starts_at: "", location: "", capacity: "", description: "" });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin_events"] });
    qc.invalidateQueries({ queryKey: ["events"] });
  };

  async function createEvent() {
    if (!form.title.trim() || !form.starts_at) return void toast.error("Titre et date requis.");
    const { error } = await db.from("events").insert({
      title: form.title.trim(),
      starts_at: new Date(form.starts_at).toISOString(),
      location: form.location.trim() || null,
      description: form.description.trim() || null,
      capacity: form.capacity ? Number(form.capacity) : null,
    });
    if (error) return void toast.error(error.message);
    setForm({ title: "", starts_at: "", location: "", capacity: "", description: "" });
    toast.success("Événement créé.");
    refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <Button asChild><Link to="/admin/scanner"><ScanLine /> Ouvrir le scanner</Link></Button>
      </div>
      <div className={box}>
        <p className="mb-3 font-medium">Nouvel événement</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input placeholder="Titre" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
          <Input placeholder="Lieu" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <Input type="number" min={1} placeholder="Capacité totale (vide = illimitée)" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
          <Input className="sm:col-span-2" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <Button className="mt-3" size="sm" onClick={createEvent}>Créer</Button>
      </div>
      {isLoading ? <p className="text-sm text-muted-foreground">Chargement…</p> : null}
      {data?.events.map((ev) => (
        <EventBlock
          key={ev.id}
          event={ev}
          tiers={data.tiers.filter((t) => t.event_id === ev.id)}
          tickets={data.tickets.filter((t) => t.event_id === ev.id)}
          profiles={profiles}
          onChange={refresh}
        />
      ))}
    </div>
  );
}

function EventBlock({ event, tiers, tickets, profiles, onChange }: { event: EventRow; tiers: TierRow[]; tickets: TicketRow[]; profiles: Map<string, P> | undefined; onChange: () => void }) {
  const [tier, setTier] = useState({ name: "", price: "", quota: "", sales_end: "" });
  const [preview, setPreview] = useState<TicketRow[] | null>(null);
  const active = tickets.filter((t) => t.status !== "cancelled");
  const counts = { reserved: 0, paid: 0, used: 0 } as Record<string, number>;
  active.forEach((t) => (counts[t.status] = (counts[t.status] ?? 0) + 1));

  async function addTier() {
    if (!tier.name.trim()) return void toast.error("Nom du tarif requis.");
    const { error } = await db.from("ticket_tiers").insert({
      event_id: event.id,
      name: tier.name.trim(),
      price_cents: Math.round(Number(tier.price || 0) * 100),
      quota: tier.quota ? Number(tier.quota) : null,
      sales_end: tier.sales_end ? new Date(tier.sales_end).toISOString() : null,
      position: tiers.length,
    });
    if (error) return void toast.error(error.message);
    setTier({ name: "", price: "", quota: "", sales_end: "" });
    onChange();
  }
  async function delTier(id: string) {
    const { error } = await db.from("ticket_tiers").delete().eq("id", id);
    if (error) return void toast.error("Impossible : des billets utilisent ce tarif.");
    onChange();
  }
  async function setStatus(ids: string[], status: "paid" | "reserved" | "cancelled") {
    const { error } = await db
      .from("tickets")
      .update({ status, paid_at: status === "paid" ? new Date().toISOString() : null })
      .in("id", ids);
    if (error) return void toast.error(error.message);
    toast.success(`${ids.length} billet(s) mis à jour.`);
    onChange();
  }
  async function togglePublish() {
    await db.from("events").update({ published: !event.published }).eq("id", event.id);
    onChange();
  }
  async function importFile(file: File) {
    const emails = await readPaidEmails(file);
    const match = tickets.filter((t) => t.status === "reserved" && emails.has((profiles?.get(t.user_id)?.email ?? "").toLowerCase()));
    setPreview(match);
    if (!emails.size) toast.error("Aucune colonne « email » trouvée dans le fichier.");
  }
  function exportRows(kind: "csv" | "xlsx") {
    const rows = active.map((t) => {
      const p = profiles?.get(t.user_id);
      return { Nom: fullName(p), Email: p?.email ?? "", Classe: p?.class_track ?? "", Tarif: tiers.find((x) => x.id === t.tier_id)?.name ?? "", Statut: TICKET_STATUS_LABEL[t.status] };
    });
    if (kind === "csv") download(rowsToCsv(rows), "text/csv", `billets-${event.title}.csv`);
    else download(rowsToXlsx(rows) as BlobPart, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", `billets-${event.title}.xlsx`);
  }

  return (
    <article className={box}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-xl font-semibold">{event.title}{event.published ? "" : " (masqué)"}</p>
          <p className="text-sm text-muted-foreground">{formatEventDate(event.starts_at)}{event.capacity ? ` · capacité ${event.capacity}` : ""}</p>
          <p className="mt-1 text-sm">{counts["reserved"]} réservé(s) · {counts["paid"]} payé(s) · {counts["used"]} entré(s)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={togglePublish}>{event.published ? "Masquer" : "Publier"}</Button>
          <Button size="sm" variant="outline" onClick={() => exportRows("csv")}>CSV</Button>
          <Button size="sm" variant="outline" onClick={() => exportRows("xlsx")}>XLSX</Button>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <p className="text-sm font-medium">Tarifs (lots)</p>
        {tiers.map((t) => (
          <div key={t.id} className="flex items-center justify-between text-sm">
            <span>{t.name} · {formatPrice(t.price_cents)}{t.quota ? ` · ${t.quota} places` : ""}{t.sales_end ? ` · jusqu'au ${new Date(t.sales_end).toLocaleString("fr-FR")}` : ""}</span>
            <Button size="sm" variant="ghost" onClick={() => delTier(t.id)}>Supprimer</Button>
          </div>
        ))}
        <div className="grid gap-2 sm:grid-cols-5">
          <Input placeholder="Nom (ex. Early Bird)" value={tier.name} onChange={(e) => setTier({ ...tier, name: e.target.value })} />
          <Input type="number" min={0} step="0.5" placeholder="Prix €" value={tier.price} onChange={(e) => setTier({ ...tier, price: e.target.value })} />
          <Input type="number" min={1} placeholder="Quota" value={tier.quota} onChange={(e) => setTier({ ...tier, quota: e.target.value })} />
          <Input type="datetime-local" value={tier.sales_end} onChange={(e) => setTier({ ...tier, sales_end: e.target.value })} />
          <Button size="sm" onClick={addTier}>Ajouter</Button>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-dashed border-border p-3">
        <Label className="text-sm">Importer les paiements (.xlsx / .csv avec une colonne email)</Label>
        <Input type="file" accept=".xlsx,.xls,.csv" className="mt-2" onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0])} />
        {preview ? (
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            <span>{preview.length} réservation(s) correspondante(s) à marquer payées.</span>
            {preview.length ? <Button size="sm" onClick={() => { void setStatus(preview.map((t) => t.id), "paid"); setPreview(null); }}>Appliquer</Button> : null}
          </div>
        ) : null}
      </div>

      {active.length ? (
        <Table className="mt-4">
          <TableHeader><TableRow><TableHead>Nom</TableHead><TableHead>Classe</TableHead><TableHead>Tarif</TableHead><TableHead>Statut</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {active.map((t) => {
              const p = profiles?.get(t.user_id);
              return (
                <TableRow key={t.id}>
                  <TableCell>{fullName(p)}</TableCell>
                  <TableCell>{p?.class_track ?? "—"}</TableCell>
                  <TableCell>{tiers.find((x) => x.id === t.tier_id)?.name}</TableCell>
                  <TableCell>{TICKET_STATUS_LABEL[t.status]}</TableCell>
                  <TableCell className="space-x-2 text-right">
                    {t.status === "reserved" ? <Button size="sm" onClick={() => setStatus([t.id], "paid")}>Marquer payé</Button> : null}
                    {t.status === "paid" ? <Button size="sm" variant="outline" onClick={() => setStatus([t.id], "reserved")}>Annuler paiement</Button> : null}
                    {t.status !== "used" ? <Button size="sm" variant="ghost" onClick={() => setStatus([t.id], "cancelled")}>Annuler</Button> : null}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      ) : null}
    </article>
  );
}

export function ShopAdmin() {
  const qc = useQueryClient();
  const { data: profiles } = useProfiles();
  const { data } = useQuery({
    queryKey: ["admin_shop"],
    queryFn: async () => {
      const [p, o] = await Promise.all([
        db.from("hoodie_products").select("*").order("created_at"),
        db.from("hoodie_orders").select("*").order("created_at", { ascending: false }),
      ]);
      if (p.error || o.error) throw p.error ?? o.error;
      return { products: p.data as HoodieProduct[], orders: o.data as HoodieOrderRow[] };
    },
  });
  const [form, setForm] = useState({ name: "Sweat BDE", price: "", colors: "", nickname_max: "12" });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin_shop"] });
    qc.invalidateQueries({ queryKey: ["hoodie_products"] });
  };

  async function createProduct() {
    if (!form.price) return void toast.error("Prix requis.");
    const { error } = await db.from("hoodie_products").insert({
      name: form.name.trim(),
      price_cents: Math.round(Number(form.price) * 100),
      colors: form.colors.split(",").map((c) => c.trim()).filter(Boolean),
      nickname_max: Number(form.nickname_max) || 12,
    });
    if (error) return void toast.error(error.message);
    toast.success("Article créé.");
    refresh();
  }
  async function toggle(p: HoodieProduct) {
    await db.from("hoodie_products").update({ active: !p.active }).eq("id", p.id);
    refresh();
  }
  async function advance(ids: string[]) {
    const orders = (data?.orders ?? []).filter((o) => ids.includes(o.id));
    for (const o of orders) {
      const next = nextOrderStatus(o.status);
      if (next) await db.from("hoodie_orders").update({ status: next }).eq("id", o.id);
    }
    setSelected(new Set());
    toast.success("Commandes avancées.");
    refresh();
  }
  async function importFile(file: File) {
    const emails = await readPaidEmails(file);
    const ids = (data?.orders ?? []).filter((o) => o.status === "pending_payment" && emails.has((profiles?.get(o.user_id)?.email ?? "").toLowerCase())).map((o) => o.id);
    if (!ids.length) return void toast.error("Aucune commande en attente ne correspond.");
    const { error } = await db.from("hoodie_orders").update({ status: "paid" }).in("id", ids);
    if (error) return void toast.error(error.message);
    toast.success(`${ids.length} commande(s) marquée(s) payée(s).`);
    refresh();
  }
  function exportOrders(kind: "csv" | "xlsx") {
    const rows = (data?.orders ?? []).filter((o) => o.status !== "cancelled").map((o) => {
      const p = profiles?.get(o.user_id);
      return { Nom: fullName(p), Email: p?.email ?? "", Classe: p?.class_track ?? "", Taille: o.size, Couleur: o.color ?? "", Surnom: o.nickname ?? "", Statut: ORDER_STATUS_LABEL[o.status] };
    });
    if (kind === "csv") download(rowsToCsv(rows), "text/csv", "commandes-sweats.csv");
    else download(rowsToXlsx(rows) as BlobPart, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "commandes-sweats.xlsx");
  }

  const orders = data?.orders ?? [];
  return (
    <div className="space-y-5">
      <div className={box}>
        <p className="mb-3 font-medium">Articles</p>
        {data?.products.map((p) => (
          <div key={p.id} className="flex items-center justify-between py-1 text-sm">
            <span>{p.name} · {formatPrice(p.price_cents)} · {p.active ? "commandes ouvertes" : "fermé"}</span>
            <Button size="sm" variant="outline" onClick={() => toggle(p)}>{p.active ? "Fermer" : "Ouvrir"}</Button>
          </div>
        ))}
        <div className="mt-3 grid gap-2 sm:grid-cols-5">
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nom" />
          <Input type="number" min={0} step="0.5" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Prix €" />
          <Input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="Couleurs (virgules)" />
          <Input type="number" min={1} max={30} value={form.nickname_max} onChange={(e) => setForm({ ...form, nickname_max: e.target.value })} placeholder="Surnom max" />
          <Button size="sm" onClick={createProduct}>Créer l'article</Button>
        </div>
      </div>
      <div className={box}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium">{orders.filter((o) => o.status !== "cancelled").length} commande(s)</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={!selected.size} onClick={() => advance([...selected])}>Étape suivante ({selected.size})</Button>
            <Button size="sm" variant="outline" onClick={() => exportOrders("csv")}>CSV</Button>
            <Button size="sm" variant="outline" onClick={() => exportOrders("xlsx")}>XLSX</Button>
          </div>
        </div>
        <div className="mt-3">
          <Label className="text-sm">Importer les paiements (.xlsx / .csv avec une colonne email)</Label>
          <Input type="file" accept=".xlsx,.xls,.csv" className="mt-2" onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0])} />
        </div>
        {orders.length ? (
          <Table className="mt-4">
            <TableHeader><TableRow><TableHead /><TableHead>Nom</TableHead><TableHead>Taille</TableHead><TableHead>Surnom</TableHead><TableHead>Statut</TableHead></TableRow></TableHeader>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o.id}>
                  <TableCell>
                    <input type="checkbox" aria-label="Sélectionner" checked={selected.has(o.id)} disabled={!nextOrderStatus(o.status)}
                      onChange={(e) => { const s = new Set(selected); e.target.checked ? s.add(o.id) : s.delete(o.id); setSelected(s); }} />
                  </TableCell>
                  <TableCell>{fullName(profiles?.get(o.user_id))}</TableCell>
                  <TableCell>{o.size}{o.color ? ` · ${o.color}` : ""}</TableCell>
                  <TableCell>{o.nickname ?? "—"}</TableCell>
                  <TableCell>{ORDER_STATUS_LABEL[o.status]}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : null}
      </div>
    </div>
  );
}
