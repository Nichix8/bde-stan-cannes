import { usePolls } from "@/hooks/use-bde-data";
import { Skeleton } from "@/components/ui/skeleton";
import { PollCard } from "./PollCard";

export function PollList() {
  const { data, isLoading } = usePolls();
  if (isLoading) return <Skeleton className="h-48 w-full" />;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(data ?? []).map((poll) => (
        <PollCard key={poll.id} poll={poll} />
      ))}
    </div>
  );
}
