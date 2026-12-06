import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useResources } from "@/hooks/use-bde-data";
import { subjects, tracks, type Resource, type Subject, type Track } from "@/lib/bde-modules-mock";

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`press rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground shadow-2xs"
          : "border-border/80 bg-background/50 text-foreground hover:border-border hover:bg-muted"
      }`}
    >
      {children}
    </button>
  );
}

export function ResourceFilters({
  track,
  subject,
  onTrack,
  onSubject,
}: {
  track: Track | null;
  subject: Subject | null;
  onTrack: (t: Track | null) => void;
  onSubject: (s: Subject | null) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm text-muted-foreground">Filière</p>
        <div className="flex flex-wrap gap-1.5">
          <Pill active={!track} onClick={() => onTrack(null)}>Toutes</Pill>
          {tracks.map((t) => <Pill key={t} active={track === t} onClick={() => onTrack(t)}>{t}</Pill>)}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm text-muted-foreground">Matière</p>
        <div className="flex flex-wrap gap-1.5">
          <Pill active={!subject} onClick={() => onSubject(null)}>Toutes</Pill>
          {subjects.map((s) => <Pill key={s} active={subject === s} onClick={() => onSubject(s)}>{s}</Pill>)}
        </div>
      </div>
    </div>
  );
}

function ShareDialog() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="press rounded-full"><Upload /> Partager un document</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Partager un document</DialogTitle></DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            toast.info("Le partage de documents arrive bientôt : envoie-le au BDE en attendant.");
          }}
        >
          <div className="space-y-1.5"><Label htmlFor="file">Fichier</Label><Input id="file" type="file" required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Filière</Label>
              <Select required><SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                <SelectContent>{tracks.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select>
            </div>
            <div className="space-y-1.5"><Label>Matière</Label>
              <Select required><SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                <SelectContent>{subjects.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
            </div>
          </div>
          <DialogFooter><Button type="submit">Envoyer</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ResourceList({ resources }: { resources: Resource[] }) {
  return (
    <div className="border-y border-border">
      <Table>
        <TableHeader><TableRow><TableHead>Fichier</TableHead><TableHead>Partagé par</TableHead><TableHead>Date</TableHead><TableHead className="w-12" /></TableRow></TableHeader>
        <TableBody>
          {resources.length ? resources.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="font-medium">{r.name}<span className="ml-2 text-xs text-muted-foreground">{r.track} · {r.subject}</span></TableCell>
              <TableCell>{r.uploadedBy}</TableCell>
              <TableCell>{r.date}</TableCell>
              <TableCell><Button asChild variant="ghost" size="icon" aria-label={`Télécharger ${r.name}`}><a href={r.url} download><Download /></a></Button></TableCell>
            </TableRow>
          )) : (
            <TableRow><TableCell colSpan={4} className="py-8 text-center text-muted-foreground">Aucun document pour ce filtre.</TableCell></TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export function ResourceHub() {
  const { data = [] } = useResources();
  const [track, setTrack] = useState<Track | null>(null);
  const [subject, setSubject] = useState<Subject | null>(null);
  const filtered = data.filter((r) => (!track || r.track === track) && (!subject || r.subject === subject));
  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <ResourceFilters track={track} subject={subject} onTrack={setTrack} onSubject={setSubject} />
        <ShareDialog />
      </div>
      {(!track || track === "MPSI") && (!subject || subject === ("Mathématiques" as Subject)) ? (
        <a
          href="https://foroagora.org/maths"
          target="_blank"
          rel="noreferrer"
          className="press group flex flex-wrap items-end justify-between gap-6 rounded-xl bg-foreground px-8 py-10 text-background"
        >
          <div>
            <p className="text-sm opacity-70">MPSI · Mathématiques</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">Foro Agora Maths</p>
            <p className="mt-2 max-w-[50ch] opacity-80">Exercices, cours et entraide en mathématiques pour la MPSI.</p>
          </div>
          <span className="text-sm font-medium underline underline-offset-4 transition-transform group-hover:translate-x-0.5">foroagora.org/maths ↗</span>
        </a>
      ) : null}
      <ResourceList resources={filtered} />
    </div>
  );
}
