"use client";
import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardCheck, MessageSquare, Users, Wallet } from "lucide-react";
import { Card, Stat } from "../../components/ui";
import { DashboardHero } from "../../components/DashboardHero";
import { ComparisonBars, TrendChart } from "../../components/DashboardAnalytics";
import { useStore } from "../../lib/store";
import { activeInLast } from "../../lib/derive";
import { STRANDS } from "../../lib/content";
import { weeklyAssessmentTrend } from "../../lib/analytics";

const DAY_MS = 86_400_000;
const actionLink = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-[#2a1800] shadow-sm transition hover:brightness-95";

export default function AdminOverview() {
  const { state, user } = useStore();
  const students = state.users.filter((person) => person.role === "STUDENT");
  const active = students.filter((student) => activeInLast(state, student.id, 7) > 0).length;
  const schools = new Set(state.users.map((person) => person.school).filter(Boolean)).size;
  const now = Date.now();
  const currentStart = now - 7 * DAY_MS;
  const previousStart = now - 14 * DAY_MS;
  const inPeriod = (at: string, start: number, end: number) => {
    const time = new Date(at).getTime();
    return Number.isFinite(time) && time >= start && time < end;
  };
  const currentAttempts = state.attempts.filter((attempt) => inPeriod(attempt.at, currentStart, now + 1));
  const previousAttempts = state.attempts.filter((attempt) => inPeriod(attempt.at, previousStart, currentStart));
  const areas = STRANDS.map((strand) => ({
    label: strand.name,
    current: currentAttempts.filter((attempt) => attempt.strand === strand.id || (!attempt.strand && state.lessons.find((lesson) => lesson.id === attempt.lessonId)?.strand === strand.id)).length,
    previous: previousAttempts.filter((attempt) => attempt.strand === strand.id || (!attempt.strand && state.lessons.find((lesson) => lesson.id === attempt.lessonId)?.strand === strand.id)).length,
  }));
  const weekly = weeklyAssessmentTrend(state.attempts).map(({ label, count }) => ({ label, value: count }));
  const drafts = state.lessons.filter((lesson) => lesson.status === "DRAFT").length;
  const pendingUploads = state.uploads.filter((upload) => upload.status === "PENDING").length;
  const openMessages = state.support.filter((message) => !message.resolved).length;
  const trials = state.subscriptions.filter((subscription) => subscription.status === "TRIAL").length;
  const firstName = user?.name.trim().split(/\s+/)[0] || "administrator";

  return (
    <>
      <DashboardHero
        eyebrow="Platform operations"
        title={`Welcome back, ${firstName}`}
        description={`${students.length} learners across ${schools} schools · ${active} learners active this week · ${currentAttempts.length} assessments in the past seven days.`}
        meta={<>
          <span className="rounded-full border border-bg/20 bg-bg/10 px-3 py-1 text-xs font-medium">{state.users.filter((person) => person.role === "TEACHER").length} teachers</span>
          <span className="rounded-full border border-bg/20 bg-bg/10 px-3 py-1 text-xs font-medium">{state.lessons.filter((lesson) => lesson.status === "PUBLISHED").length} published lessons</span>
        </>}
        action={<Link href="/admin/users" className={actionLink}>Manage platform<ArrowRight size={16} aria-hidden /></Link>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Platform users" value={state.users.length} hint={`${students.length} learners · ${schools} schools`} icon={<Users size={18} />} />
        <Stat label="Learners active · 7d" value={`${active}/${students.length}`} hint="At least one recorded activity" />
        <Stat label="Published lessons" value={state.lessons.filter((lesson) => lesson.status === "PUBLISHED").length} hint={`${drafts} drafts need attention`} icon={<BookOpen size={18} />} />
        <Stat label="Assessments · 7d" value={currentAttempts.length} hint={`${previousAttempts.length} in the previous 7 days`} icon={<ClipboardCheck size={18} />} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <ComparisonBars title="Assessment activity by focus area" description="Completed assessment attempts · compare the past seven days with the previous seven." currentLabel="Past 7 days" previousLabel="Previous 7 days" rows={areas} />
        <TrendChart title="Weekly platform activity" description="Completed assessment attempts in rolling seven-day periods" metricLabel="Assessments completed" valueSuffix="" comparisonLabel="previous week" points={weekly} />
      </div>

      <Card className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold">Needs attention</h2><p className="mt-1 text-xs text-muted">Open operational queues, linked to the right workspace.</p></div><span className="rounded-full bg-warning/10 px-2.5 py-1 text-xs font-bold text-warning">{openMessages + pendingUploads + drafts + trials} items</span></div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/admin/communications" className="rounded-xl border border-border p-3 transition hover:border-primary/40 hover:bg-bg/50"><p className="flex items-center justify-between gap-2 text-xs text-muted"><span className="inline-flex items-center gap-1.5"><MessageSquare size={14} aria-hidden />Support messages</span><ArrowRight size={14} aria-hidden /></p><p className="mt-2 text-2xl font-bold tabular-nums">{openMessages}</p><p className="text-[11px] text-muted">unresolved</p></Link>
          <Link href="/admin/users" className="rounded-xl border border-border p-3 transition hover:border-primary/40 hover:bg-bg/50"><p className="flex items-center justify-between gap-2 text-xs text-muted"><span>Practical reviews</span><ArrowRight size={14} aria-hidden /></p><p className="mt-2 text-2xl font-bold tabular-nums">{pendingUploads}</p><p className="text-[11px] text-muted">awaiting teacher review</p></Link>
          <Link href="/admin/content" className="rounded-xl border border-border p-3 transition hover:border-primary/40 hover:bg-bg/50"><p className="flex items-center justify-between gap-2 text-xs text-muted"><span>Draft lessons</span><ArrowRight size={14} aria-hidden /></p><p className="mt-2 text-2xl font-bold tabular-nums">{drafts}</p><p className="text-[11px] text-muted">not yet published</p></Link>
          <Link href="/admin/subscriptions" className="rounded-xl border border-border p-3 transition hover:border-primary/40 hover:bg-bg/50"><p className="flex items-center justify-between gap-2 text-xs text-muted"><span className="inline-flex items-center gap-1.5"><Wallet size={14} aria-hidden />Trial plans</span><ArrowRight size={14} aria-hidden /></p><p className="mt-2 text-2xl font-bold tabular-nums">{trials}</p><p className="text-[11px] text-muted">active trials</p></Link>
        </div>
      </Card>
    </>
  );
}
