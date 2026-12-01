"use client";
import Link from "next/link";
import { Card, LevelBadge, PageHeader, Progress, fmtDate, toneForPercent } from "../../../components/ui";
import { STRAND_ICONS } from "../../../components/icons";
import { useStore } from "../../../lib/store";
import { bestAttemptsByLesson, effectiveLevel, strandProgress } from "../../../lib/derive";
import { strandName } from "../../../lib/content";
import { levelFor } from "../../../lib/scoring";

export default function ProgressPage() {
  const { state, user } = useStore();
  if (!user) return null;
  const progress = strandProgress(state, user.id);
  const best = bestAttemptsByLesson(state.attempts, user.id);
  const mine = state.attempts.filter((a) => a.userId === user.id).sort((a, b) => b.at.localeCompare(a.at));
  return (
    <>
      <PageHeader title="My progress" sub="Competency levels across the five focus areas, based on your best result in each lesson." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {progress.map((p) => { const Icon = STRAND_ICONS[p.strand]; const summ = state.attempts.filter((a) => a.userId === user.id && a.kind === "SUMMATIVE" && a.strand === p.strand).sort((a, b) => b.percent - a.percent)[0]; return (
          <Card key={p.strand}>
            <div className="flex items-start justify-between gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Icon size={19} aria-hidden /></span><LevelBadge level={p.level} long /></div>
            <h2 className="mt-3 font-bold">{p.name}</h2>
            <div className="mt-3"><Progress value={p.avg ?? 0} label={p.name} tone={toneForPercent(p.avg)} /></div>
            <p className="mt-2 text-xs text-muted">{p.done} of {p.total} lessons assessed{p.avg !== null ? ` · average ${p.avg}%` : ""}</p>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs"><span className="text-muted">{summ ? `End-of-area test: ${summ.percent}% (${levelFor(summ.percent)})` : "End-of-area test not taken"}</span><Link href={`/student/test/${p.strand}`} className="font-bold text-primary">{summ ? "Retake" : "Take test"}</Link></div>
          </Card>); })}
      </div>
      <Card className="mt-5 overflow-x-auto">
        <h2 className="mb-3 font-bold">Lesson results</h2>
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead><tr className="border-b border-border text-xs uppercase tracking-wide text-muted"><th className="py-2 pr-3">Lesson</th><th className="pr-3">Area</th><th className="pr-3">Best</th><th className="pr-3">Level</th><th>Tries</th></tr></thead>
          <tbody>
            {state.lessons.filter((l) => l.status === "PUBLISHED").map((l) => { const b = best.get(l.id); return (
              <tr key={l.id} className="border-b border-border/60 last:border-0">
                <td className="py-2.5 pr-3"><Link href={`/student/lessons/${l.id}`} className="font-semibold hover:text-primary">{l.title}</Link></td>
                <td className="pr-3 text-muted">{strandName(l.strand)}</td><td className="pr-3 tabular-nums">{b ? `${b.percent}%` : "—"}</td>
                <td className="pr-3"><LevelBadge level={b ? effectiveLevel(b) : null} /></td><td className="tabular-nums">{mine.filter((a) => a.lessonId === l.id).length}</td>
              </tr>); })}
          </tbody>
        </table>
      </Card>
      <Card className="mt-5">
        <h2 className="mb-3 font-bold">Recent activity</h2>
        {mine.length === 0 ? <p className="text-sm text-muted">Nothing yet — start a lesson!</p> : (
          <ul className="space-y-2 text-sm">{mine.slice(0, 8).map((a) => <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-bg px-3 py-2"><span>{a.kind === "SUMMATIVE" ? `${strandName(a.strand!)} test` : state.lessons.find((l) => l.id === a.lessonId)?.title}</span><span className="flex items-center gap-2 text-muted">{fmtDate(a.at)} <strong className="text-text">{a.percent}%</strong><LevelBadge level={effectiveLevel(a)} /></span></li>)}</ul>
        )}
      </Card>
    </>
  );
}
