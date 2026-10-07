import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import {
  mockMetrics,
  mockPolls,
  mockPosts,
  mockResources,
  mockWellbeing,
  type AdminMetrics,
  type ForumPost,
  type PollData,
  type Resource,
  type WellbeingPoint,
} from "@/lib/bde-modules-mock";

// Chaque hook interroge le projet Supabase lié ; sans client ou en cas d'erreur, il renvoie la démo.
async function withFallback<T>(fallback: T, load: () => Promise<T | null>): Promise<T> {
  if (!supabase) return fallback;
  try {
    return (await load()) ?? fallback;
  } catch {
    return fallback;
  }
}

export function usePolls() {
  return useQuery<PollData[]>({
    queryKey: ["polls"],
    queryFn: () =>
      withFallback(mockPolls, async () => {
        const { data, error } = await (supabase as any)
          .from("polls")
          .select("id,title,description,public_results,poll_options(id,label)");
        if (error || !data?.length) return null;
        const { data: results } = await (supabase as any).from("poll_results").select("*");
        return data.map((p: any) => ({
          id: p.id,
          title: p.title,
          description: p.description ?? "",
          publicResults: !!p.public_results,
          options: (p.poll_options ?? []).map((o: any) => ({
            id: o.id,
            label: o.label,
            votes: results?.find((r: any) => r.option_id === o.id)?.response_count ?? 0,
          })),
        }));
      }),
  });
}

export function useWellbeing() {
  return useQuery<WellbeingPoint[]>({
    queryKey: ["wellbeing"],
    queryFn: () =>
      withFallback(mockWellbeing, async () => {
        const { data, error } = await (supabase as any).from("wellbeing_entries").select("week_start,score");
        if (error || !data?.length) return null;
        const byWeek = new Map<string, number[]>();
        data.forEach((r: any) => byWeek.set(r.week_start, [...(byWeek.get(r.week_start) ?? []), r.score]));
        return [...byWeek.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([, s], i) => ({
            week: `Semaine ${i + 1}`,
            score: Math.round((s.reduce((a, b) => a + b, 0) / s.length) * 10) / 10,
          }));
      }),
  });
}

export function useForumPosts() {
  return useQuery<ForumPost[]>({
    queryKey: ["forum_posts"],
    queryFn: () =>
      withFallback(mockPosts, async () => {
        const { data, error } = await (supabase as any).from("forum_posts").select("*");
        if (error || !data?.length) return null;
        return data as ForumPost[];
      }),
  });
}

export function useResources() {
  return useQuery<Resource[]>({
    queryKey: ["resources"],
    queryFn: () =>
      withFallback(mockResources, async () => {
        const { data, error } = await (supabase as any).from("resources").select("*");
        if (error || !data?.length) return null;
        return data as Resource[];
      }),
  });
}

export function useAdminMetrics() {
  return useQuery<AdminMetrics>({
    queryKey: ["admin_metrics"],
    queryFn: () =>
      withFallback(mockMetrics, async () => {
        const { count, error } = await supabase!
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("adhesion_status", true);
        if (error || count === null) return null;
        return { ...mockMetrics, members: count };
      }),
  });
}
