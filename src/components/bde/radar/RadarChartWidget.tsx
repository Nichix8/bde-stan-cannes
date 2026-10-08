import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useWellbeing } from "@/hooks/use-bde-data";

export function RadarChartWidget() {
  const { data = [] } = useWellbeing();
  const current = data.at(-1)?.score ?? 0;
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
      <div className="h-72 rounded-2xl border border-border/80 bg-card p-5 shadow-2xs">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis dataKey="week" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
            <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
            <Tooltip />
            <Line type="monotone" dataKey="score" name="Moyenne" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-col justify-center rounded-2xl border border-border/80 bg-muted/40 p-6 shadow-2xs">
        <p className="workspace-kicker text-muted-foreground">Radar de bien-être</p>
        <p className="mt-3 text-sm text-foreground">Moyenne actuelle de la prépa</p>
        <p className="font-display mt-1 text-5xl font-semibold text-foreground">
          {current.toFixed(1)}
          <span className="text-xl text-muted-foreground">/5</span>
        </p>
      </div>
    </div>
  );
}
