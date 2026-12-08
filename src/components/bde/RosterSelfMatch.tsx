import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Check, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export type RosterCandidate = {
  id: number;
  first_name: string;
  last_name: string;
  class_track: string;
  score: number;
};

/**
 * Shows the closest unclaimed matches from the official Google Sheet ("C'est bien toi ?").
 * One click links the account, applies the exact Sheet adhesion status, and unlocks purchasing immediately.
 */
export function RosterSelfMatch({
  firstName,
  lastName,
  classTrack,
  onMatched,
}: {
  firstName?: string | null | undefined;
  lastName?: string | null | undefined;
  classTrack?: string | null | undefined;
  onMatched?: (() => void) | undefined;
}) {
  const { session, refresh } = useAuth();
  const [claimingId, setClaimingId] = useState<number | null>(null);

  const { data: candidates = [], isLoading } = useQuery<RosterCandidate[]>({
    queryKey: ["my_roster_candidates", session?.user.id, firstName, lastName, classTrack],
    enabled: !!session && Boolean(firstName?.trim() || lastName?.trim()),
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc("my_roster_candidates", {
        _first_name: firstName?.trim() || null,
        _last_name: lastName?.trim() || null,
        _class_track: classTrack?.trim() || null,
      });
      if (error) return [];
      return (data ?? []) as RosterCandidate[];
    },
  });

  async function confirmCandidate(c: RosterCandidate) {
    if (claimingId !== null) return;
    setClaimingId(c.id);
    try {
      const { data, error } = await (supabase as any).rpc("claim_roster_candidate", {
        _roster_id: c.id,
        _first_name: firstName?.trim() || null,
        _last_name: lastName?.trim() || null,
        _class_track: classTrack?.trim() || null,
      });
      if (error) {
        toast.error(
          error.message.includes("ROSTER_TAKEN")
            ? "Cet élève est déjà lié à un autre compte."
            : "Impossible de confirmer cette fiche.",
        );
        return;
      }
      await refresh();
      const adh = Boolean((data as { adhesion_status?: boolean } | null)?.adhesion_status);
      toast.success(
        `Compte validé (${c.first_name} ${c.last_name} · ${c.class_track}${adh ? " · Tarif Adhérent BDE" : " · Tarif Non-adhérent"}) !`,
      );
      onMatched?.();
    } finally {
      setClaimingId(null);
    }
  }

  if (isLoading || !candidates.length) return null;

  return (
    <div className="space-y-2.5 rounded-2xl border border-primary/30 bg-primary/[0.04] p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <UserCheck className="size-4 shrink-0 text-primary" />
        <span>C'est bien toi ?</span>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Sélectionne ton nom dans la liste officielle Stanislas pour valider ton compte instantanément et accéder au paiement :
      </p>
      <div className="space-y-2">
        {candidates.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-card px-3.5 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {c.first_name} {c.last_name}
              </p>
              <p className="text-xs text-muted-foreground">{c.class_track}</p>
            </div>
            <Button
              type="button"
              size="sm"
              className="press shrink-0 rounded-full"
              disabled={claimingId !== null}
              onClick={() => void confirmCandidate(c)}
            >
              <Check className="mr-1 size-3.5" />
              {claimingId === c.id ? "Validation…" : "Oui, c'est moi"}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
