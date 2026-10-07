import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { PollData } from "@/lib/bde-modules-mock";
import type { VoteAccess } from "@/lib/auth";

/** Résultats visibles par tous si publicResults, sinon après le vote ; toujours pour les admins. */
export function canSeeResults(poll: PollData, voted: boolean, isAdmin: boolean) {
  return poll.publicResults || voted || isAdmin;
}

export function PollCard({
  poll,
  hasVoted = false,
  access = "approved",
  isAdmin = false,
  onVote,
}: {
  poll: PollData;
  hasVoted?: boolean;
  access?: VoteAccess;
  isAdmin?: boolean;
  onVote?: (pollId: string, optionId: string) => Promise<boolean> | boolean;
}) {
  const [choice, setChoice] = useState<string>("");
  const [voted, setVoted] = useState(hasVoted);
  const [sending, setSending] = useState(false);
  const isVoted = voted || hasVoted;
  const blocked =
    access === "anonymous"
      ? "Connecte-toi pour voter"
      : access === "pending"
        ? "Compte en validation par le BDE"
        : access === "rejected"
          ? "Compte non validé"
          : null;
  const totalVotes = poll.options.reduce((s, o) => s + o.votes, 0);
  const showResults = canSeeResults(poll, isVoted, isAdmin);

  return (
    <article className="workspace-panel border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-foreground">{poll.title}</h3>
          {poll.description ? <p className="mt-1 text-sm text-muted-foreground">{poll.description}</p> : null}
        </div>
        {isVoted ? (
          <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
            <Lock className="size-3.5" aria-hidden /> Vote secret enregistré
          </span>
        ) : null}
      </div>

      {showResults ? (
        <ul className="mt-5 space-y-3" aria-label="Résultats">
          {poll.options.map((o) => {
            const pct = totalVotes ? Math.round((o.votes / totalVotes) * 100) : 0;
            return (
              <li key={o.id}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{o.label}</span>
                  <span><strong>{pct}%</strong> <span className="text-muted-foreground">· {o.votes}</span></span>
                </div>
                <Progress value={pct} />
              </li>
            );
          })}
          <li className="text-xs text-muted-foreground">
            {totalVotes} vote{totalVotes > 1 ? "s" : ""} au total
          </li>
        </ul>
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">Résultats visibles après ton vote.</p>
      )}

      {!isVoted ? (
        <div className="mt-5 border-t border-border pt-4">
          <RadioGroup value={choice} onValueChange={setChoice} className="space-y-1" disabled={!!blocked}>
            {poll.options.map((o) => (
              <div key={o.id} className="flex items-center gap-3 rounded-sm border border-border px-3 py-2.5">
                <RadioGroupItem value={o.id} id={`${poll.id}-${o.id}`} />
                <Label htmlFor={`${poll.id}-${o.id}`} className="flex-1 cursor-pointer">
                  {o.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
          <div className="mt-4 flex items-center justify-end gap-3">
            {blocked ? (
              access === "anonymous" ? (
                <Button asChild variant="outline"><Link to="/connexion">{blocked}</Link></Button>
              ) : (
                <span className="text-sm text-muted-foreground">{blocked}</span>
              )
            ) : (
              <Button
                disabled={!choice || sending}
                onClick={async () => {
                  setSending(true);
                  const ok = onVote ? await onVote(poll.id, choice) : true;
                  setSending(false);
                  if (ok) setVoted(true);
                }}
              >
                {sending ? "Envoi…" : "Voter"}
              </Button>
            )}
          </div>
        </div>
      ) : null}
    </article>
  );
}
