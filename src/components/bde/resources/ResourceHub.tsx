import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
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
      <ResourceFilters track={track} subject={subject} onTrack={setTrack} onSubject={setSubject} />
      {(!track || track === "MPSI") && (!subject || subject === ("Mathématiques" as Subject)) ? (
        <a
          href="https://foroagora.org/maths"
          target="_blank"
          rel="noreferrer"
          className="group flex flex-wrap items-baseline justify-between gap-4 border-y border-border py-6"
        >
          <div>
            <p className="text-sm text-muted-foreground">MPSI · Mathématiques</p>
            <p className="mt-1 font-heading text-3xl font-semibold tracking-tight group-hover:underline">Foro Agora Maths</p>
            <p className="mt-1 max-w-[50ch] text-sm text-muted-foreground">Exercices et cours de mathématiques pour la MPSI.</p>
          </div>
          <span className="text-sm font-medium underline underline-offset-4">foroagora.org/maths</span>
        </a>
      ) : null}
      <ResourceList resources={filtered} />
    </div>
  );
}
