import { OLYMPIADES_2A_FINAL } from "@/lib/olympiades-results";

const COLS = [
  ["relais", "Relais"], ["basket", "Basket"], ["foot", "Foot"], ["volley", "Volley"],
  ["corde", "Corde"], ["finales", "Finales"], ["bonus", "Bonus"],
] as const;

export function FinalResults() {
  const r = OLYMPIADES_2A_FINAL;
  return (
    <section id="olympiades-resultats" className="scroll-mt-24">
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Olympiades 2A · résultats</h2>
      <p className="mt-2 text-muted-foreground">{r.date}. Terminé. Relais gagné par {r.relaisWinner}.</p>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm tabular-nums">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="py-3 pr-4 font-medium">Rang</th>
              <th className="py-3 pr-4 font-medium">Classe</th>
              {COLS.map(([, l]) => <th key={l} className="py-3 pr-4 font-medium">{l}</th>)}
              <th className="py-3 font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {r.rows.map((row) => (
              <tr key={row.team}>
                <td className="py-4 pr-4">{row.rank}</td>
                <td className="py-4 pr-4 text-base font-semibold">{row.team}</td>
                {COLS.map(([k]) => <td key={k} className="py-4 pr-4">{row[k]}</td>)}
                <td className="py-4 font-heading text-xl font-semibold">{row.total} pts</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
