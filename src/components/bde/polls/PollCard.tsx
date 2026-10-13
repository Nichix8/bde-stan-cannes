import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { PollData } from "@/lib/bde-modules-mock";
import type { VoteAccess } from "@/lib/auth";

export const VOTE_CHANGE_WINDOW_MS = 60 * 60 * 1000;
/** Un vote peut être modifié pendant 1 heure après son envoi (sauf si le scrutin est clos). */
export function canChangeVote(votedAt: string | null | undefined, isClosed = false, now = Date.now()) {
  if (isClosed) return false;
  return !!votedAt && now - new Date(votedAt).getTime() < VOTE_CHANGE_WINDOW_MS;
}

/** Résultats visibles par tous si publicResults ou si le vote est clos, sinon après le vote ; toujours pour les admins. */
export function canSeeResults(poll: PollData, voted: boolean, isAdmin: boolean) {
  return poll.publicResults || voted || isAdmin || !!poll.isClosed;
}

export function PollCard({
  poll,
  hasVoted = false,
  access = "approved",
  isAdmin = false,
  myOptionId,
  votedAt,
  onVote,
  onChange,
}: {
  poll: PollData;
  hasVoted?: boolean;
  access?: VoteAccess;
  isAdmin?: boolean;
  myOptionId?: string | undefined;
  votedAt?: string | null | undefined;
  onVote?: (pollId: string, optionId: string) => Promise<boolean> | boolean;
  onChange?: (pollId: string, optionId: string) => Promise<boolean> | boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [choice, setChoice] = useState<string>("");
  const [voted, setVoted] = useState(hasVoted);
  const [sending, setSending] = useState(false);
  const isClosed = Boolean(poll.isClosed);
  const isVoted = (voted || hasVoted) && !editing;
  const changeable = !isClosed && (voted || hasVoted) && canChangeVote(votedAt, isClosed) && !!onChange;
  const minutesLeft = votedAt ? Math.max(1, Math.ceil((VOTE_CHANGE_WINDOW_MS - (Date.now() - new Date(votedAt).getTime())) / 60000)) : 0;
  const blocked =
    isClosed
      ? "Scrutin clôturé"
      : access === "anonymous"
        ? "Connecte-toi pour voter"
        : access === "pending"
          ? "Compte en validation par le BDE"
          : access === "rejected"
            ? "Compte non validé"
            : null;
  const totalVotes = poll.options.reduce((s, o) => s + o.votes, 0);
  const showResults = canSeeResults(poll, isVoted, isAdmin);

  return (
    <article className="rounded-2xl border border-border/80 bg-card p-6 shadow-2xs transition-all hover:border-border hover:shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-foreground">{poll.title}</h3>
          {poll.description ? <p className="mt-1 text-sm text-muted-foreground">{poll.description}</p> : null}
        </div>
        {isClosed ? (
          <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-border/80 bg-muted/60 px-2.5 py-1 text-xs font-semibold text-muted-foreground">
            <Lock className="size-3.5 text-muted-foreground" aria-hidden /> Scrutin clôturé
          </span>
        ) : isVoted ? (
          <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-border/70 bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground">
            <Lock className="size-3.5" aria-hidden /> Vote secret enregistré
          </span>
        ) : null}
      </div>

      {showResults ? (
        <ul className="mt-5 space-y-3.5" aria-label="Résultats">
          {poll.options.map((o) => {
            const pct = totalVotes ? Math.round((o.votes / totalVotes) * 100) : 0;
            return (
              <li key={o.id}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className={myOptionId === o.id ? "font-semibold text-foreground" : "text-muted-foreground"}>{o.label}{myOptionId === o.id ? " · ton choix" : ""}</span>
                  <span className="font-mono-meta"><span>{pct}%</span> <span className="text-muted-foreground">· {o.votes}</span></span>
                </div>
                <Progress value={pct} />
              </li>
            );
          })}
          <li className="text-xs text-muted-foreground font-mono-meta">
            {totalVotes} vote{totalVotes > 1 ? "s" : ""} au total
          </li>
        </ul>
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">Résultats visibles après ton vote.</p>
      )}

      {isClosed ? (
        <div className="mt-5 rounded-xl border border-border/70 bg-muted/30 p-3.5 text-xs text-muted-foreground">
          <p className="flex items-center gap-1.5 font-semibold text-foreground">
            <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            Ce scrutin est désormais clos
          </p>
          <p className="mt-1 leading-relaxed">
            Les votes sont fermés. Les pourcentages ci-dessus constituent les résultats définitifs archivés par le BDE.
          </p>
        </div>
      ) : isVoted && changeable ? (
        <div className="mt-4 flex items-center justify-end gap-3 border-t border-border/70 pt-4">
          <span className="text-xs text-muted-foreground">Modifiable encore {minutesLeft} min</span>
          <Button variant="outline" size="sm" onClick={() => { setChoice(myOptionId ?? ""); setEditing(true); }}>
            Changer mon vote
          </Button>
        </div>
      ) : !isVoted ? (
        <div className="mt-5 border-t border-border/70 pt-4">
          <RadioGroup value={choice} onValueChange={setChoice} className="space-y-2" disabled={!!blocked}>
            {poll.options.map((o) => (
              <div
                key={o.id}
                className="flex items-center gap-3 rounded-xl border border-border/70 bg-card/60 px-4 py-3 transition-colors hover:border-border hover:bg-muted/30"
              >
                <RadioGroupItem value={o.id} id={`${poll.id}-${o.id}`} />
                <Label htmlFor={`${poll.id}-${o.id}`} className="flex-1 cursor-pointer text-sm font-medium">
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
                  const fn = editing ? onChange : onVote;
                  const ok = fn ? await fn(poll.id, choice) : true;
                  setSending(false);
                  if (ok) { setVoted(true); setEditing(false); }
                }}
              >
                {sending ? "Envoi…" : editing ? "Confirmer le changement" : "Voter"}
              </Button>
            )}
          </div>
        </div>
      ) : null}
    </article>
  );
}
