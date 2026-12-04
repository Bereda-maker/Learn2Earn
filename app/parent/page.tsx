"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Award, Flame, Home as HomeIcon, ShieldCheck, Star } from "lucide-react";
import { Badge, Card, EmptyState, LevelBadge, Progress, Stat, ago, toneForPercent } from "../../components/ui";
import { DashboardHero } from "../../components/DashboardHero";
import { TrendChart } from "../../components/DashboardAnalytics";
import { useStore } from "../../lib/store";
import { AT_HOME, activeInLast, bestAttemptsByLesson, effectiveLevel, strandProgress, streak, totalPoints, userById } from "../../lib/derive";
import { BADGES } from "../../lib/badges";
import { strandName } from "../../lib/content";
import { weeklyAssessmentTrend } from "../../lib/analytics";

const actionLink = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-[#2a1800] shadow-sm transition hover:brightness-95";

export default function ParentOverview() {
  const { state, user } = useStore();
  const kids = (user?.childIds ?? []).map((id) => userById(state, id)).filter((learner): learner is NonNullable<typeof learner> => !!learner);
  const [selectedId, setSelectedId] = useState(kids[0]?.id ?? "");
  if (!user) return null;
  const child = kids.find((learner) => learner.id === selectedId) ?? kids[0];
  if (!child) return <><DashboardHero eyebrow="Family learning" title={`Welcome, ${user.name.trim().split(/\s+/)[0] || "parent"}`} description="Your family dashboard will show learner progress as soon as an account is linked." /><EmptyState title="No learner linked yet" body="Ask your school or Learn2Earn administrator to link your child’s account." /></>;

  const progress = strandProgress(state, child.id);
  const attempted = progress.filter((item) => item.avg !== null);
  const weakest = [...attempted].sort((a, b) => (a.avg ?? 0) - (b.avg ?? 0))[0];
  const best = [...bestAttemptsByLesson(state.attempts, child.id).values()];
  const attempts = state.attempts.filter((attempt) => attempt.userId === child.id);
  const awards = state.awards.filter((award) => award.userId === child.id);
  const teacher = userById(state, child.teacherId ?? "");
  const notices = state.announcements.filter((notice) => notice.audience === "ALL" || notice.audience === "PARENT").slice(0, 2);
  const trend = weeklyAssessmentTrend(attempts);
  const firstName = child.name.trim().split(/\s+/)[0] || "your learner";

  return (
    <>
      {kids.length > 1 && <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Choose a learner">{kids.map((learner) => <button key={learner.id} type="button" aria-pressed={learner.id === child.id} onClick={() => setSelectedId(learner.id)} className={`min-h-10 rounded-xl border px-4 text-sm font-semibold transition ${learner.id === child.id ? "border-primary bg-primary text-bg shadow-sm" : "border-border bg-surface text-muted hover:border-primary/40 hover:text-text"}`}>{learner.name}</button>)}</div>}

      <DashboardHero
        eyebrow="Family learning snapshot"
        title={`${firstName}’s learning journey`}
        description={`${best.length} lessons assessed across ${attempts.length} assessment attempts. ${teacher ? `Teacher contact: ${teacher.name}.` : "Progress updates from the school will appear here."}`}
        meta={<>
          <span className="rounded-full border border-bg/20 bg-bg/10 px-3 py-1 text-xs font-medium">Grade {child.grade}</span>
          {child.school && <span className="rounded-full border border-bg/20 bg-bg/10 px-3 py-1 text-xs font-medium">{child.school}</span>}
          <span className="rounded-full border border-bg/20 bg-bg/10 px-3 py-1 text-xs font-medium">{progress.filter((item) => item.avg !== null).length}/{progress.length} areas assessed</span>
        </>}
        action={teacher ? <Link href="/parent/messages" className={actionLink}>Message teacher<ArrowRight size={16} aria-hidden /></Link> : undefined}
      />

      {notices.map((notice) => <div key={notice.id} className="mb-3 rounded-2xl border border-accent/40 bg-accent/10 p-3 text-sm"><strong>{notice.title}.</strong> {notice.body}</div>)}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Active days · 14d" value={activeInLast(state, child.id, 14)} hint={`Current streak: ${streak(state, child.id)} days`} icon={<Flame size={18} />} />
        <Stat label="Lessons assessed" value={best.length} hint="Unique lessons with results" />
        <Stat label="Points earned" value={totalPoints(state, child.id)} icon={<Star size={18} />} />
        <Stat label="Badges earned" value={awards.length} icon={<Award size={18} />} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <div className="mb-4"><h2 className="font-bold">Competencies developed</h2><p className="mt-1 text-xs text-muted">Best result and current level in each focus area.</p></div>
          <div className="space-y-4">{progress.map((item) => <div key={item.strand}>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-sm"><span className="min-w-0 truncate font-semibold">{item.name}</span><span className="flex shrink-0 items-center gap-2 text-xs text-muted">{item.avg === null ? "Not started" : `${item.avg}%`}<LevelBadge level={item.level} /></span></div>
            {item.avg === null ? <div className="h-2 rounded-full bg-border" role="img" aria-label={`${item.name}: not started`} /> : <Progress value={item.avg} label={`${item.name} result`} tone={toneForPercent(item.avg)} />}
            <p className="mt-1 text-right text-[10px] text-muted">{item.done} of {item.total} lessons assessed</p>
          </div>)}</div>
        </Card>
        <TrendChart title={`${firstName}’s score trend`} description="Average assessment score in rolling seven-day periods · last six weeks" metricLabel="Average score" points={trend.map(({ label, value }) => ({ label, value }))} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="border-primary/20 bg-primary/[.025]">
          <h2 className="mb-2 flex items-center gap-2 font-bold"><HomeIcon size={17} className="text-primary" aria-hidden />Support at home</h2>
          {weakest ? <><p className="text-sm text-muted">A helpful focus for {firstName}: <strong className="text-text">{strandName(weakest.strand).toLowerCase()}</strong>.</p><p className="mt-2 rounded-xl bg-surface/80 p-3 text-sm leading-6">{AT_HOME[weakest.strand]}</p></>
            : <p className="rounded-xl bg-surface/80 px-3 py-3 text-sm text-muted">Once an assessment is completed, a personalised activity will appear here.</p>}
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-bold">Achievements & recent results</h2><span className="text-xs text-muted">{awards.length} badges</span></div>
          {awards.length ? <div className="mb-4 flex flex-wrap gap-2">{awards.slice(0, 5).map((award) => <Badge key={award.badgeId} tone="accent">{BADGES.find((badge) => badge.id === award.badgeId)?.name ?? award.badgeId}</Badge>)}</div>
            : <p className="mb-3 rounded-xl bg-bg/60 px-3 py-2.5 text-sm text-muted">Badges appear here as learning milestones are reached.</p>}
          {attempts.length ? <ul className="space-y-2">{[...attempts].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 4).map((attempt) => <li key={attempt.id} className="flex items-center justify-between gap-3 border-t border-border/70 pt-2 text-sm"><span className="min-w-0 truncate font-medium">{state.lessons.find((lesson) => lesson.id === attempt.lessonId)?.title ?? (attempt.strand ? `${strandName(attempt.strand)} assessment` : "Assessment")}</span><span className="flex shrink-0 items-center gap-2 text-xs text-muted">{ago(attempt.at)}<LevelBadge level={effectiveLevel(attempt)} /></span></li>)}</ul>
            : <p className="text-sm text-muted">Completed assessments will show here.</p>}
        </Card>
      </div>
    </>
  );
}
