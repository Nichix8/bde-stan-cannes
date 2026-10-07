import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePolls } from "@/hooks/use-bde-data";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { PollCard } from "./PollCard";

export function PollList({ limit }: { limit?: number }) {
  const { data, isLoading } = usePolls();
  const { access, session, isAdmin } = useAuth();
  const qc = useQueryClient();
  const userId = session?.user.id;
  const { data: votedIds = [] } = useQuery<string[]>({
    queryKey: ["my_votes", userId],
    enabled: !!userId && !!supabase,
    queryFn: async () => {
      const { data } = await (supabase as any).from("poll_responses").select("poll_id").eq("user_id", userId);
      return (data ?? []).map((r: { poll_id: string }) => r.poll_id);
    },
  });
  if (isLoading) return <Skeleton className="h-48 w-full" />;
  const polls = (data ?? []).slice(0, limit);
  if (!polls.length)
    return <p className="border border-border bg-card p-5 text-sm text-muted-foreground">Aucun sondage pour l'instant.</p>;
  return (
    <div className={limit === 1 ? "grid gap-4" : "grid gap-4 md:grid-cols-2"}>
      {polls.map((poll) => (
        <PollCard
          key={`${poll.id}-${votedIds.includes(poll.id)}`}
          poll={poll}
          access={access}
          isAdmin={isAdmin}
          hasVoted={votedIds.includes(poll.id)}
          onVote={async (pollId, optionId) => {
            if (!supabase || !userId) return false;
            const { error } = await (supabase as any)
              .from("poll_responses")
              .insert({ poll_id: pollId, option_id: optionId, user_id: userId });
            if (error) {
              toast.error(error.code === "23505" ? "Tu as déjà voté à ce sondage." : "Vote non enregistré : " + error.message);
              qc.invalidateQueries({ queryKey: ["my_votes"] });
              return false;
            }
            toast.success("Vote enregistré.");
            qc.invalidateQueries({ queryKey: ["polls"] });
            qc.invalidateQueries({ queryKey: ["my_votes"] });
            qc.invalidateQueries({ queryKey: ["admin_votes"] });
            return true;
          }}
        />
      ))}
    </div>
  );
}
