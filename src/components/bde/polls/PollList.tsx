import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePolls } from "@/hooks/use-bde-data";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { PollCard } from "./PollCard";

export function PollList() {
  const { data, isLoading } = usePolls();
  const { access, session } = useAuth();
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
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(data ?? []).map((poll) => (
        <PollCard
          key={`${poll.id}-${votedIds.includes(poll.id)}`}
          poll={poll}
          access={access}
          hasVoted={votedIds.includes(poll.id)}
          onVote={async (pollId, optionId) => {
            const { error } = await (supabase as any)
              .from("poll_responses")
              .insert({ poll_id: pollId, option_id: optionId, user_id: userId });
            if (error) toast.error("Vote non enregistré : " + error.message);
          }}
        />
      ))}
    </div>
  );
}
