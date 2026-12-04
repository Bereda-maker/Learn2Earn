"use client";
import Link from "next/link";
import { AlertTriangle, ArrowRight, ClipboardCheck, TrendingUp, Users } from "lucide-react";
import { Card, EmptyState, PageHeader, Stat, Badge, Progress, toneForPercent, ago } from "../../components/ui";
import { useStore } from "../../lib/store";
import { activeInLast, lastActive, strandProgress, supportFlag, teacherLearners } from "../../lib/derive";
import { pendingAttemptReviews } from "../../lib/engine";
import { STRANDS } from "../../lib/content";

export default function TeacherOverview() {
  const { state, user } = useStore();
  if (!user) return null;
  const learners = teacherLearners(state, user.id);
  const ids = new Set(learners.map((l) => l.id));
  const pendingUploads = state.uploads.filter((u) => ids.has(u.userId) && u.status === "PENDING").length;
  const pendingScen = pendingAttemptReviews(state, ids).length;
  const pendingTotal = pendingUploads + pendingScen;
  const active = learners.filter((l) => activeInLast(state, l.id, 7) > 0).length;
  const flagged = learners.map((l) => ({ l, f: supportFlag(state, l) })).filter((x) => x.f.needsSupport);
  const classAvg = STRANDS.map((s) => {
    const vals = learners.map((l) => strandProgress(state, l.id).find((p) => p.strand === s.id)?.avg).filter((v): v is number => v != null);
    return { s, avg: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null };
  });
  return (
    <>
      <PageHeader title="Class overview" sub={`${user.school ?? ""} · ${learners.length} learners`} />
      <Card className="mb-5 border-primary/15 bg-primary/[.035]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-secondary">Teaching workspace</p><h2 className="mt-1 font-editorial text-xl font-semibold">{pendingTotal ? `${pendingTotal} item${pendingTotal === 1 ? "" : "s"} ready for your review` : "Your class at a glance"}</h2><p className="mt-1 text-sm text-muted">{pendingTotal ? `${pendingUploads} practical submission${pendingUploads === 1 ? "" : "s"} and ${pendingScen} written response${pendingScen === 1 ? "" : "s"} are waiting.` : "Review learner progress and open your class workspace."}</p></div><Link href={pendingTotal ? "/teacher/reviews" : "/teacher/learners"} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-bg transition hover:bg-primary-light sm:self-center">{pendingTotal ? "Open review queue" : "View learners"}<ArrowRight size={16} aria-hidden /></Link></div>
      </Card>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Learners" value={learners.length} icon={<Users size={18} />} />
        <Stat label="Active this week" value={`${active}/${learners.length}`} icon={<TrendingUp size={18} />} />
        <Stat label="Waiting for review" value={pendingUploads + pendingScen} hint={`${pendingUploads} practical${pendingUploads === 1 ? "" : "s"} · ${pendingScen} answer${pendingScen === 1 ? "" : "s"}`} icon={<ClipboardCheck size={18} />} />
        <Stat label="Need support" value={flagged.length} icon={<AlertTriangle size={18} />} />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-bold">Class average by focus area</h2>
          <div className="space-y-3">{classAvg.map(({ s, avg }) => <div key={s.id}><div className="mb-1 flex justify-between text-sm"><span>{s.name}</span><span className="font-semibold tabular-nums">{avg === null ? "—" : `${avg}%`}</span></div><Progress value={avg ?? 0} label={s.name} tone={toneForPercent(avg)} /></div>)}</div>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold">Learners who may need support</h2>
          {flagged.length === 0 ? <EmptyState title="Everyone is on track" /> : (
            <ul className="space-y-2">{flagged.map(({ l, f }) => (
              <li key={l.id}><Link href={`/teacher/learners/${l.id}`} className="block rounded-xl border border-border p-3 hover:border-primary">
                <p className="flex items-center justify-between gap-2 font-semibold">{l.name}<Badge tone="warning">Check in</Badge></p>
                <p className="mt-1 text-xs text-muted">{f.reasons.join(" · ")}</p>
                <p className="mt-0.5 text-xs text-muted">Last active: {lastActive(state, l.id) ? ago(lastActive(state, l.id)!) : "never"}</p>
              </Link></li>))}</ul>
          )}
        </Card>
      </div>
    </>
  );
}
