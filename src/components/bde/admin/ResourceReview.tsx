import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useResources } from "@/hooks/use-bde-data";
import { proposal } from "@/lib/resource-proposal";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

type Submission = { id: string; answers: Record<string, unknown> | null };
export function ResourceReview({ rows }: { rows: Submission[] }) {
  const { data, isError, isLoading } = useResources();
  const [sending, setSending] = useState("");
  const qc = useQueryClient();
  if (isLoading) return <p>Chargement des fiches…</p>;
  if (isError) return <p>Impossible de vérifier les fiches déjà publiées.</p>;
  return (
    <ul className="divide-y border-y">
      {rows.map((row) => {
        const item = proposal(row.answers);
        if (!item)
          return (
            <li key={row.id} className="py-4">
              Proposition incomplète ou invalide.
            </li>
          );
        const published = data?.some((r) => r.url === item.url);
        return (
          <li key={row.id} className="flex flex-wrap items-center gap-4 py-4">
            <div className="mr-auto min-w-0">
              <b>{item.title}</b> · {item.track} · {item.subject}
              <a
                className="mt-1 block text-sm break-all underline"
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.url}
              </a>
            </div>
            {published ? (
              <span>Déjà publiée</span>
            ) : (
              <Button
                disabled={!!sending}
                onClick={async () => {
                  if (
                    !window.confirm(
                      "Document vérifié et accessible en lecture seule ? Le lien sera public.",
                    )
                  )
                    return;
                  setSending(row.id);
                  const { error } = await supabase.from("resources").insert({
                    name: item.title,
                    uploaded_by: "BDE",
                    url: item.url,
                    track: item.track,
                    subject: item.subject,
                  });
                  if (error)
                    toast.error("Publication impossible. La proposition reste disponible.");
                  else {
                    await qc.invalidateQueries({ queryKey: ["resources"] });
                    toast.success("Fiche publiée.");
                  }
                  setSending("");
                }}
              >
                {sending === row.id ? "Publication…" : "Publier la fiche"}
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
