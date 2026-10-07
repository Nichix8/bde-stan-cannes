import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MemberBadge } from "@/components/bde/ModuleShell";
import { mockVoters, type Voter } from "@/lib/bde-modules-mock";

export function AdminPollManager({ voters = mockVoters }: { voters?: Voter[] }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [publicResults, setPublicResults] = useState(true);
  const valid = title.trim() && options.filter((o) => o.trim()).length >= 2;

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <form
        className="workspace-panel space-y-4 border border-border bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success("Sondage créé (démo).");
          setTitle("");
          setDescription("");
          setOptions(["", ""]);
        }}
      >
        <h3 className="text-lg font-semibold">Créer un sondage</h3>
        <div className="space-y-1.5">
          <Label htmlFor="poll-title">Titre</Label>
          <Input id="poll-title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="poll-desc">Description</Label>
          <Textarea id="poll-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Options</Label>
          {options.map((o, i) => (
            <div key={i} className="flex gap-2">
              <Input
                aria-label={`Option ${i + 1}`}
                value={o}
                onChange={(e) => setOptions(options.map((v, j) => (j === i ? e.target.value : v)))}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Retirer l'option"
                disabled={options.length <= 2}
                onClick={() => setOptions(options.filter((_, j) => j !== i))}
              >
                <Trash2 />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => setOptions([...options, ""])}>
            <Plus /> Ajouter une option
          </Button>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-4">
          <Label htmlFor="poll-public">Résultats publics</Label>
          <Switch id="poll-public" checked={publicResults} onCheckedChange={setPublicResults} />
        </div>
        <Button type="submit" disabled={!valid} className="w-full">
          Publier le sondage
        </Button>
      </form>
      <div className="workspace-panel border border-border bg-card">
        <h3 className="border-b border-border p-5 text-lg font-semibold">Détail des votes</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Filière</TableHead>
              <TableHead>Adhérent BDE</TableHead>
              <TableHead>Vote</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {voters.map((v) => (
              <TableRow key={v.name}>
                <TableCell className="font-medium">{v.name}</TableCell>
                <TableCell>{v.track}</TableCell>
                <TableCell>
                  <MemberBadge member={v.member} />
                </TableCell>
                <TableCell>{v.vote}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
