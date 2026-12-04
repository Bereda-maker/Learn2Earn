"use client";
import Link from "next/link";
import { AlertTriangle, ArrowRight, ClipboardCheck, TrendingUp, Users } from "lucide-react";
import { Badge, Card, Progress, Stat, ago, toneForPercent } from "../../components/ui";
import { DashboardHero } from "../../components/DashboardHero";
import { TrendChart } from "../../components/DashboardAnalytics";
import { useStore } from "../../lib/store";
import { activeInLast, lastActive, strandProgress, supportFlag, teacherLearners } from "../../lib/derive";
import { pendingAttemptReviews } from "../../lib/engine";
import { STRANDS } from "../../lib/content";
import { weeklyAssessmentTrend } from "../../lib/analytics";

const actionLink = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-[#2a1800] shadow-sm transition hover:brightness-95";

export default function TeacherOverview() {
  const { state, user } = useStore();
  if (!user) return null;
  const learners = teacherLearners(state, user.id);
  const learnerIds = new Set(learners.map((learner) => learner.id));
  const pendingUploads = state.uploads.filter((upload) => learnerIds.has(upload.userId) && upload.status === "PENDING").length;
  const pendingAnswers = pendingAttemptReviews(state, learnerIds).length;
  const pendingTotal = pendingUploads + pendingAnswers;
  const active = learners.filter((learner) => activeInLast(state, learner.id, 7) > 0).length;
  const flagged = learners.map((learner) => ({ learner, flag: supportFlag(state, learner) })).filter(({ flag }) => flag.needsSupport);
  const progressByLearner = new Map(learners.map((learner) => [learner.id, strandProgress(state, learner.id)]));
  const classAreas = STRANDS.map((strand) => {
    const values = learners.map((learner) => progressByLearner.get(learner.id)!.find((item) => item.strand === strand.id)!);
    const scores = values.map((item) => item.avg).filter((value): value is number => value !== null);
    return { strand, average: scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : null, assessed: scores.length };
  });
  const classAttempts = state.attempts.filter((attempt) => learnerIds.has(attempt.userId));
  const trend = weeklyAssessmentTrend(classAttempts);
  const firstName = user.name.trim().split(/\s+/)[0] || "teacher";

  return (
    <>
      <DashboardHero
        eyebrow="Teaching workspace"
        title={`Welcome back, ${firstName}`}
        description={`${learners.length} active learners · ${active} active in the past week · ${pendingTotal ? `${pendingTotal} review ${pendingTotal === 1 ? "item" : "items"} waiting` : "Your review queue is clear"}.`}
        meta={<>
          {user.school && <span className="rounded-full border border-bg/20 bg-bg/10 px-3 py-1 text-xs font-medium">{user.school}</span>}
          <span className="rounded-full border border-bg/20 bg-bg/10 px-3 py-1 text-xs font-medium">{flagged.length} learner{flagged.length === 1 ? "" : "s"} to check in with</span>
        </>}
        action={<Link href={pendingTotal ? "/teacher/reviews" : "/teacher/learners"} className={actionLink}>{pendingTotal ? "Open review queue" : "View learners"}<ArrowRight size={16} aria-hidden /></Link>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Learners" value={learners.length} icon={<Users size={18} />} />
        <Stat label="Active this week" value={`${active}/${learners.length}`} hint="Learners with recent activity" icon={<TrendingUp size={18} />} />
        <Stat label="Waiting for review" value={pendingTotal} hint={`${pendingUploads} practicals · ${pendingAnswers} answers`} icon={<ClipboardCheck size={18} />} />
        <Stat label="Need a check-in" value={flagged.length} hint="Based on recent activity and results" icon={<AlertTriangle size={18} />} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div><h2 className="font-bold">Class progress by focus area</h2><p className="mt-1 text-xs text-muted">Average best score and learner coverage.</p></div>
          </div>
          <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-medium text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary" aria-hidden />Average score</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-accent" aria-hidden />Learners assessed</span>
          </div>
          <div className="space-y-4">
            {classAreas.map(({ strand, average, assessed }) => (
              <div key={strand.id}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-sm"><span className="min-w-0 truncate font-semibold">{strand.name}</span><span className="shrink-0 tabular-nums text-muted">{average === null ? "—" : `${average}%`} <span className="text-border" aria-hidden>·</span> {assessed}/{learners.length}</span></div>
                {average === null ? <div className="h-2 rounded-full bg-border" role="img" aria-label={`${strand.name}: no learner scores yet`} /> : <Progress value={average} label={`${strand.name} average score`} tone={toneForPercent(average)} />}
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-border" role="progressbar" aria-label={`${strand.name} learner coverage`} aria-valuenow={learners.length ? assessed : 0} aria-valuemin={0} aria-valuemax={learners.length || 1}><div className="h-full rounded-full bg-accent" style={{ width: `${learners.length ? (assessed / learners.length) * 100 : 0}%` }} /></div>
              </div>
            ))}
          </div>
        </Card>
        <TrendChart title="Class assessment trend" description="Mean score across learner assessments in rolling seven-day periods" metricLabel="Class average score" points={trend.map(({ label, value }) => ({ label, value }))} />
      </div>

      <Card className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div><h2 className="font-bold">Learners to check in with</h2><p className="mt-1 text-xs text-muted">Support flags are prompts for a conversation, not judgements.</p></div>
          <Link href="/teacher/learners" className="inline-flex items-center gap-1 text-xs font-bold text-primary">All learners<ArrowRight size={14} aria-hidden /></Link>
        </div>
        {flagged.length === 0 ? <p className="rounded-xl bg-success/10 px-3 py-3 text-sm text-success">No learners currently match a support flag. Keep regular check-ins going.</p> : (
          <ul className="grid gap-2 sm:grid-cols-2">{flagged.slice(0, 4).map(({ learner, flag }) => {
            const last = lastActive(state, learner.id);
            return <li key={learner.id}><Link href={`/teacher/learners/${learner.id}`} className="block rounded-xl border border-border p-3 transition hover:border-primary/40 hover:bg-bg/50">
              <p className="flex items-center justify-between gap-2 text-sm font-semibold"><span className="truncate">{learner.name}</span><Badge tone="warning">Check in</Badge></p>
              <p className="mt-1 truncate text-xs text-muted">{flag.reasons.join(" · ")}</p>
              <p className="mt-1 text-[11px] text-muted">Last active: {last ? ago(last) : "never"}</p>
            </Link></li>;
          })}</ul>
        )}
        {flagged.length > 4 && <p className="mt-2 text-xs text-muted">Showing 4 of {flagged.length} learners who may need support.</p>}
      </Card>
    </>
  );
}
