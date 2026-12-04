"use client";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, CalendarDays, Flame, Megaphone, MessageSquare, Sprout, Star } from "lucide-react";
import { Badge, Card, EmptyState, LevelBadge, PageHeader, Progress, Stat, ago, fmtDate, toneForPercent } from "../../components/ui";
import { STRAND_ICONS } from "../../components/icons";
import { useStore } from "../../lib/store";
import { bestAttemptsByLesson, recommendNext, strandProgress, streak, totalPoints, userById, lessonById } from "../../lib/derive";
import { BADGES } from "../../lib/badges";
import { BADGE_ICONS } from "../../components/icons";
import { strandName } from "../../lib/content";

export default function StudentDashboard() {
  const { state, user } = useStore();
  if (!user) return null;
  const progress = strandProgress(state, user.id);
  const best = bestAttemptsByLesson(state.attempts, user.id);
  const published = state.lessons.filter((l) => l.status === "PUBLISHED").length;
  const next = recommendNext(state, user);
  const badges = state.awards.filter((a) => a.userId === user.id);
  const feedback = state.feedback.filter((f) => f.toId === user.id).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 3);
  const notices = state.announcements.filter((a) => a.audience === "ALL" || a.audience === "STUDENT").slice(0, 2);
  const tasks = state.activities.filter((a) => a.teacherId === user.teacherId);

  return (
    <>
      <PageHeader title={`Welcome back, ${user.name.split(" ")[0]}`} sub={`${user.grade ? `Grade ${user.grade}` : "Learner account"} · ${user.school ?? "Learn2Earn"} · ${user.plan === "FREE" ? "Free plan" : "Full access"}`} />
      {notices.map((n) => (
        <div key={n.id} className="mb-4 flex gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-sm"><Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden /><p><strong>{n.title}.</strong> {n.body}</p></div>
      ))}
      <Card className="mb-5 overflow-hidden border-primary/20 bg-[linear-gradient(115deg,color-mix(in_srgb,var(--primary)_8%,var(--surface)),var(--surface)_72%)]">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary text-bg"><Sprout size={23} aria-hidden /></span>
            <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-secondary">A little progress, every day</p><h2 className="mt-1 font-editorial text-xl font-semibold sm:text-2xl">{next ? "Your next learning step" : "Keep your learning growing"}</h2><p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">{next ? `${next.title} · ${strandName(next.strand)} · about ${next.minutes} minutes` : "Explore your lessons and choose a focus area to get started."}</p></div>
          </div>
          <Link href={next ? `/student/lessons/${next.id}` : "/student/lessons"} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-bg transition hover:bg-primary-light sm:self-center">{next ? "Continue learning" : "Browse lessons"}<ArrowRight size={16} aria-hidden /></Link>
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Points" value={totalPoints(state, user.id)} icon={<Star size={18} />} />
        <Stat label="Day streak" value={streak(state, user.id)} hint="Days in a row" icon={<Flame size={18} />} />
        <Stat label="Lessons done" value={`${best.size}/${published}`} icon={<BookOpen size={18} />} />
        <Stat label="Badges" value={badges.length} hint={`of ${BADGES.length}`} icon={<Award size={18} />} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <div className="space-y-5">
          <Card>
            <h2 className="mb-4 font-bold">My competency by focus area</h2>
            <div className="space-y-4">
              {progress.map((p) => { const Icon = STRAND_ICONS[p.strand]; return (
                <div key={p.strand}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-sm"><span className="flex min-w-0 items-center gap-2 font-medium"><Icon size={16} className="text-primary" aria-hidden /><span className="truncate">{p.name}</span></span><span className="flex shrink-0 items-center gap-2 text-xs text-muted">{p.done}/{p.total} lessons <LevelBadge level={p.level} /></span></div>
                  <Progress value={p.avg ?? 0} label={p.name} tone={toneForPercent(p.avg)} />
                </div>); })}
            </div>
          </Card>
        </div>
        <div className="space-y-5">
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-bold"><CalendarDays size={17} className="text-primary" aria-hidden /> Class activities</h2>
            {tasks.length ? tasks.map((t) => (
              <Link key={t.id} href={`/student/lessons/${t.lessonId}`} className="mb-2 block rounded-xl border border-border p-3 text-sm hover:border-primary">
                <p className="font-semibold">{t.title}</p><p className="text-xs text-muted">{lessonById(state, t.lessonId)?.title} · due {fmtDate(t.due)}</p>
              </Link>
            )) : <p className="text-sm text-muted">No activities from your teacher yet.</p>}
          </Card>
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-bold"><MessageSquare size={17} className="text-primary" aria-hidden /> Teacher feedback</h2>
            {feedback.length ? feedback.map((f) => (
              <div key={f.id} className="mb-3 rounded-xl bg-bg p-3 text-sm"><p className="leading-6">{f.message}</p>{f.recommendation && <p className="mt-1 text-xs text-primary">Next: {f.recommendation}</p>}<p className="mt-1 text-xs text-muted">{userById(state, f.fromId)?.name} · {ago(f.at)}</p></div>
            )) : <p className="text-sm text-muted">Feedback from your teacher will show up here.</p>}
          </Card>
          <Card>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">My badges</h2><Link href="/student/rewards" className="text-xs font-bold text-primary">All</Link></div>
            {badges.length ? <div className="flex flex-wrap gap-2">{badges.map((b) => { const d = BADGES.find((x) => x.id === b.badgeId)!; const I = BADGE_ICONS[d.icon] ?? Award; return <Badge key={b.badgeId} tone="accent" className="inline-flex items-center gap-1"><I size={12} aria-hidden />{d.name}</Badge>; })}</div> : <EmptyState title="No badges yet" body="Complete an assessment to earn your first one." />}
          </Card>
        </div>
      </div>
    </>
  );
}
