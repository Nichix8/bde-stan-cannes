import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ModuleShell } from "@/components/bde/ModuleShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin_/scanner")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/connexion" });
    const { data: isAdmin } = await (supabase as any).rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    if (isAdmin !== true) throw redirect({ to: "/" });
  },
  head: () => ({
    meta: [
      { title: "Scanner de billets — BDE Stan Cannes" },
      { name: "description", content: "Contrôle des billets QR à l'entrée des événements du BDE." },
      { property: "og:title", content: "Scanner de billets — BDE Stan Cannes" },
      { property: "og:description", content: "Contrôle des billets QR à l'entrée des événements du BDE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ScannerPage,
});

type ScanResult = {
  result: "valid" | "used" | "unpaid" | "invalid" | "expired" | "error";
  name?: string;
  class_track?: string;
  tier?: string;
  event?: string;
  used_at?: string;
};

const VIEW: Record<ScanResult["result"], { title: string; tone: string }> = {
  valid: { title: "Billet valide", tone: "bg-primary text-primary-foreground" },
  used: { title: "Déjà utilisé", tone: "bg-destructive text-destructive-foreground" },
  unpaid: { title: "Non payé", tone: "bg-destructive text-destructive-foreground" },
  invalid: { title: "QR invalide", tone: "bg-destructive text-destructive-foreground" },
  expired: { title: "QR expiré — demande de rafraîchir", tone: "bg-muted text-foreground" },
  error: { title: "Erreur de vérification", tone: "bg-muted text-foreground" },
};

function ScannerPage() {
  const [result, setResult] = useState<ScanResult | null>(null);
  const [count, setCount] = useState(0);
  const [camError, setCamError] = useState<string | null>(null);
  const lock = useRef(false);

  useEffect(() => {
    let scanner: any;
    let stopped = false;
    (async () => {
      const { Html5Qrcode } = await import("html5-qrcode");
      if (stopped) return;
      scanner = new Html5Qrcode("qr-reader");
      try {
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 260, height: 260 } },
          async (text: string) => {
            if (lock.current) return;
            lock.current = true;
            const { data, error } = await (supabase as any).rpc("scan_ticket", { _token: text });
            const r: ScanResult = error ? { result: "error" } : (data as ScanResult);
            setResult(r);
            if (r.result === "valid") setCount((c) => c + 1);
            navigator.vibrate?.(r.result === "valid" ? 80 : [80, 60, 80]);
            setTimeout(() => (lock.current = false), 2500);
          },
          () => {},
        );
      } catch {
        setCamError("Caméra inaccessible : autorise l'accès à la caméra dans le navigateur.");
      }
    })();
    return () => {
      stopped = true;
      if (scanner?.isScanning) void scanner.stop();
    };
  }, []);

  const v = result ? VIEW[result.result] : null;
  return (
    <ModuleShell index="09" eyebrow="Réservé au bureau" title="Scanner de billets">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div id="qr-reader" className="overflow-hidden rounded-2xl border border-border bg-card" />
          {camError ? <p className="mt-3 text-sm text-destructive">{camError}</p> : null}
          <p className="mt-3 text-sm text-muted-foreground">{count} entrée(s) validée(s) sur cet appareil.</p>
          <Button asChild variant="outline" size="sm" className="mt-3"><Link to="/admin">Retour admin</Link></Button>
        </div>
        <div aria-live="assertive">
          {v ? (
            <div className={`rounded-2xl p-8 ${v.tone}`}>
              <p className="font-display text-4xl font-bold">{v.title}</p>
              {result?.name ? <p className="mt-4 text-2xl">{result.name}</p> : null}
              <p className="mt-1 opacity-90">{[result?.class_track, result?.tier, result?.event].filter(Boolean).join(" · ")}</p>
              {result?.used_at ? <p className="mt-2 opacity-90">Scanné à {new Date(result.used_at).toLocaleTimeString("fr-FR")}</p> : null}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-border p-8 text-sm text-muted-foreground">Vise le QR du billet avec la caméra.</p>
          )}
        </div>
      </div>
    </ModuleShell>
  );
}
