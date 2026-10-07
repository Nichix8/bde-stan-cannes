import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { PollData } from "@/lib/bde-modules-mock";
import type { VoteAccess } from "@/lib/auth";

export function PollCard({
  poll,
  hasVoted: initialVoted = false,
  access = "approved",
  onVote,
}: {
  poll: PollData;
  hasVoted?: boolean;
  access?: VoteAccess;
  onVote?: (pollId: string, optionId: string) => void;
}) {
  const [choice, setChoice] = useState<string>("");
  const [voted, setVoted] = useState(initialVoted);
  const options = poll.options.map((o) => ({
    ...o,
    votes: o.votes + (voted && choice === o.id ? 1 : 0),
  }));
  const blocked =
    access === "anonymous"
      ? "Connecte-toi pour voter"
      : access === "pending"
        ? "Compte en validation par le BDE"
        : access === "rejected"
          ? "Compte non validé"
          : null;
  const total = Math.max(1, options.reduce((s, o) => s + o.votes, 0));

  return (
    <article className="workspace-panel border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-foreground">{poll.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{poll.description}</p>
        </div>
        {voted ? (
          <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
            <Lock className="size-3.5" aria-hidden /> Vote secret enregistré
          </span>
        ) : null}
      </div>
      {voted ? (
        <ul className="mt-5 space-y-3" aria-label="Résultats">
          {options.map((o) => {
            const pct = Math.round((o.votes / total) * 100);
            return (
              <li key={o.id}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className={choice === o.id ? "font-semibold" : ""}>{o.label}</span>
                  <strong>{pct}%</strong>
                </div>
                <Progress value={pct} />
              </li>
            );
          })}
        </ul>
      ) : (
        <>
          <RadioGroup value={choice} onValueChange={setChoice} className="mt-5 space-y-1">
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
                disabled={!choice}
                onClick={() => {
                  setVoted(true);
                  onVote?.(poll.id, choice);
                }}
              >
                Voter
              </Button>
            )}
          </div>
        </>
      )}
    </article>
  );
}
