import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card } from "./ui";

export type ChartPoint = { label: string; value: number | null };

type TrendChartProps = {
  title: string;
  description: string;
  metricLabel: string;
  points: ChartPoint[];
  valueSuffix?: string;
  comparisonLabel?: string;
};

export function TrendChart({ title, description, metricLabel, points, valueSuffix = "%", comparisonLabel = "previous scored week" }: TrendChartProps) {
  const values = points.map((point) => point.value).filter((value): value is number => value !== null && Number.isFinite(value));
  let latestIndex = -1;
  for (let index = points.length - 1; index >= 0; index--) {
    if (points[index]!.value !== null) { latestIndex = index; break; }
  }
  let previousIndex = -1;
  for (let index = latestIndex - 1; index >= 0; index--) {
    if (points[index]!.value !== null) { previousIndex = index; break; }
  }

  const latest = latestIndex >= 0 ? points[latestIndex]!.value : null;
  const previous = previousIndex >= 0 ? points[previousIndex]!.value : null;
  const delta = latest !== null && previous !== null ? latest - previous : null;
  const ceiling = valueSuffix === "%" ? 100 : Math.max(1, ...values);
  const width = 480;
  const height = 156;
  const padX = 12;
  const padY = 16;
  const chartHeight = height - padY * 2;
  const x = (index: number) => points.length <= 1 ? width / 2 : padX + (index / (points.length - 1)) * (width - padX * 2);
  const y = (value: number) => height - padY - (Math.max(0, Math.min(ceiling, value)) / ceiling) * chartHeight;
  const segments: number[][] = [];
  let segment: number[] = [];
  points.forEach((point, index) => {
    if (point.value === null) {
      if (segment.length) segments.push(segment);
      segment = [];
    } else segment.push(index);
  });
  if (segment.length) segments.push(segment);

  const chartSummary = points.map((point) => `${point.label}: ${point.value === null ? "no assessments" : `${point.value}${valueSuffix}`}`).join("; ");
  const DeltaIcon = delta === null || delta === 0 ? Minus : delta > 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <Card className="h-full">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-bold">{title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
        </div>
        {latest !== null && (
          <div className="shrink-0 rounded-xl bg-primary/8 px-3 py-2 text-right">
            <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">Latest</p>
            <p className="mt-0.5 text-lg font-bold leading-none tabular-nums text-primary">{latest}{valueSuffix}</p>
          </div>
        )}
      </div>

      {values.length === 0 ? (
        <div className="mt-4 flex min-h-[84px] items-center rounded-xl border border-dashed border-border bg-bg/60 px-4 py-3 text-sm text-muted">
          Complete an assessment to see your {metricLabel.toLowerCase()} trend here.
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden />{metricLabel}</span>
            {delta !== null && <span className="inline-flex items-center gap-1 font-semibold text-text"><DeltaIcon size={14} aria-hidden />{delta > 0 ? "+" : ""}{delta}{valueSuffix} vs {comparisonLabel}</span>}
          </div>
          <div className="mt-2" role="img" aria-label={`${title}. ${chartSummary}`}>
            <svg viewBox={`0 0 ${width} ${height}`} className="h-36 w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
              {[0, 0.5, 1].map((fraction) => {
                const guideY = height - padY - fraction * chartHeight;
                return <line key={fraction} x1={padX} x2={width - padX} y1={guideY} y2={guideY} stroke="var(--border)" strokeDasharray="3 5" strokeWidth="1" />;
              })}
              {segments.filter((indices) => indices.length > 1).map((indices, index) => (
                <polyline key={index} fill="none" stroke="var(--primary)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" points={indices.map((i) => `${x(i)},${y(points[i]!.value!)}`).join(" ")} />
              ))}
              {points.map((point, index) => point.value === null ? null : (
                <circle key={point.label} cx={x(index)} cy={y(point.value)} r="5" fill="var(--surface)" stroke="var(--primary)" strokeWidth="3" />
              ))}
            </svg>
          </div>
          <div className="mt-1 grid grid-cols-6 gap-1 text-center text-[10px] font-medium text-muted">
            {points.map((point) => <span key={point.label} className="truncate">{point.label}</span>)}
          </div>
        </>
      )}
    </Card>
  );
}

type ComparisonRow = { label: string; current: number; previous: number };
type ComparisonBarsProps = {
  title: string;
  description: string;
  currentLabel: string;
  previousLabel: string;
  rows: ComparisonRow[];
};

export function ComparisonBars({ title, description, currentLabel, previousLabel, rows }: ComparisonBarsProps) {
  const maximum = Math.max(1, ...rows.flatMap((row) => [row.current, row.previous]));
  return (
    <Card className="h-full">
      <div>
        <h2 className="font-bold">{title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-medium text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary" aria-hidden />{currentLabel}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-accent" aria-hidden />{previousLabel}</span>
      </div>
      <div className="mt-4 space-y-3">
        {rows.map((row) => (
          <div key={row.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
              <span className="min-w-0 truncate font-semibold">{row.label}</span>
              <span className="shrink-0 tabular-nums text-muted">{row.current} <span aria-hidden>·</span> {row.previous}</span>
            </div>
            <div className="space-y-1" role="img" aria-label={`${row.label}: ${currentLabel} ${row.current}, ${previousLabel} ${row.previous}`}>
              <div className="h-2 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(row.current / maximum) * 100}%` }} /></div>
              <div className="h-2 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(row.previous / maximum) * 100}%` }} /></div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
