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
          .select("id,title,description,public_results,created_at,poll_options(id,label)")
          .order("created_at", { ascending: false });
        if (error) return null;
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
        if (error) return null;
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
  return useQuery<(ForumPost & { realAuthor?: string })[]>({
    queryKey: ["forum_posts"],
    queryFn: () =>
      withFallback(mockPosts, async () => {
        const { data, error } = await (supabase as any)
          .from("forum_posts")
          .select("id, author, track, content, comments, anonymous, created_at")
          .order("created_at", { ascending: false });
        if (error) return null;
        return (data ?? []).map((p: any) => ({
          id: p.id,
          author: p.anonymous ? "Élève anonyme" : (p.author || "Élève"),
          realAuthor: p.author || "Élève",
          track: (p.track ?? "Stan") as any,
          createdAt: new Date(p.created_at).toLocaleDateString("fr-FR"),
          content: p.content,
          comments: p.comments ?? 0,
          anonymous: !!p.anonymous,
        }));
      }),
  });
}

export function useResources() {
  return useQuery<Resource[]>({
    queryKey: ["resources"],
    queryFn: () =>
      withFallback(mockResources, async () => {
        const { data, error } = await (supabase as any)
          .from("resources")
          .select("id, name, uploaded_by, track, subject, url, created_at")
          .order("created_at", { ascending: false });
        if (error) return null;
        return (data ?? []).map((r: any) => ({
          id: r.id,
          name: r.name,
          uploadedBy: r.uploaded_by || "BDE",
          date: r.created_at ? new Date(r.created_at).toLocaleDateString("fr-FR") : "",
          track: r.track,
          subject: r.subject,
          url: r.url,
        }));
      }),
  });
}

export function useAdminMetrics() {
  return useQuery<AdminMetrics>({
    queryKey: ["admin_metrics"],
    queryFn: () =>
      withFallback(mockMetrics, async () => {
        const [profilesRes, pollsRes] = await Promise.all([
          supabase!
            .from("profiles")
            .select("id", { count: "exact", head: true })
            .eq("adhesion_status", true),
          supabase!
            .from("polls")
            .select("id", { count: "exact", head: true }),
        ]);

        return {
          ...mockMetrics,
          members: profilesRes.count ?? mockMetrics.members,
          activePolls: pollsRes.count ?? mockMetrics.activePolls,
        };
      }),
  });
}
