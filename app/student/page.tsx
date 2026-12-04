"use client";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, CalendarDays, Flame, Megaphone, MessageSquare, Star } from "lucide-react";
import { Badge, Card, LevelBadge, Progress, Stat, ago, fmtDate, toneForPercent } from "../../components/ui";
import { DashboardHero } from "../../components/DashboardHero";
import { TrendChart } from "../../components/DashboardAnalytics";
import { STRAND_ICONS, BADGE_ICONS } from "../../components/icons";
import { useStore } from "../../lib/store";
import { bestAttemptsByLesson, recommendNext, strandProgress, streak, totalPoints, userById, lessonById } from "../../lib/derive";
import { BADGES } from "../../lib/badges";
import { strandName } from "../../lib/content";
import { weeklyAssessmentTrend } from "../../lib/analytics";

const actionLink = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-[#2a1800] shadow-sm transition hover:brightness-95";

export default function StudentDashboard() {
  const { state, user } = useStore();
  if (!user) return null;
  const firstName = user.name.trim().split(/\s+/)[0] || "learner";
  const progress = strandProgress(state, user.id);
  const best = bestAttemptsByLesson(state.attempts, user.id);
  const published = state.lessons.filter((lesson) => lesson.status === "PUBLISHED").length;
  const done = Math.min(best.size, published);
  const next = recommendNext(state, user);
  const badges = state.awards.filter((award) => award.userId === user.id);
  const feedback = state.feedback.filter((item) => item.toId === user.id).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 2);
  const notices = state.announcements.filter((item) => item.audience === "ALL" || item.audience === "STUDENT").slice(0, 2);
  const tasks = state.activities.filter((activity) => activity.teacherId === user.teacherId).slice(0, 2);
  const attempts = state.attempts.filter((attempt) => attempt.userId === user.id);
  const uploads = state.uploads.filter((upload) => upload.userId === user.id);
  const trend = weeklyAssessmentTrend(attempts);
  const completion = published ? Math.round((done / published) * 100) : 0;
  const description = published
    ? `${done} of ${published} lessons completed, ${attempts.length} assessments recorded, and ${uploads.length} practical ${uploads.length === 1 ? "submission" : "submissions"}. ${next ? `Next up: ${next.title}.` : "You have explored every available lesson."}`
    : "Your learning workspace is ready. New lessons will appear here as soon as your teacher publishes them.";

  return (
    <>
      <DashboardHero
        eyebrow="Your learning journey"
        title={`Welcome back, ${firstName}`}
        description={description}
        meta={<>
          {user.grade && <span className="rounded-full border border-bg/20 bg-bg/10 px-3 py-1 text-xs font-medium">Grade {user.grade}</span>}
          {user.school && <span className="rounded-full border border-bg/20 bg-bg/10 px-3 py-1 text-xs font-medium">{user.school}</span>}
          <span className="rounded-full border border-bg/20 bg-bg/10 px-3 py-1 text-xs font-medium">{completion}% lesson completion</span>
        </>}
        action={<Link href={next ? `/student/lessons/${next.id}` : "/student/lessons"} className={actionLink}>{next ? "Continue learning" : "Browse lessons"}<ArrowRight size={16} aria-hidden /></Link>}
      />

      {notices.map((notice) => (
        <div key={notice.id} className="mb-4 flex gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-3 text-sm sm:p-4"><Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden /><p><strong>{notice.title}.</strong> {notice.body}</p></div>
      ))}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Points earned" value={totalPoints(state, user.id)} icon={<Star size={18} />} />
        <Stat label="Day streak" value={streak(state, user.id)} hint="Keep your rhythm going" icon={<Flame size={18} />} />
        <Stat label="Lessons complete" value={`${done}/${published}`} hint={published ? `${completion}% of published lessons` : "No lessons published yet"} icon={<BookOpen size={18} />} />
        <Stat label="Badges earned" value={badges.length} hint={`of ${BADGES.length} available`} icon={<Award size={18} />} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.08fr_.92fr]">
        <Card>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div><h2 className="font-bold">Skills by focus area</h2><p className="mt-1 text-xs text-muted">Best lesson results and completion, at a glance.</p></div>
            <Link href="/student/progress" className="inline-flex items-center gap-1 text-xs font-bold text-primary">Full progress<ArrowRight size={14} aria-hidden /></Link>
          </div>
          <div className="space-y-4">
            {progress.map((item) => {
              const Icon = STRAND_ICONS[item.strand];
              return (
                <div key={item.strand}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2 text-sm font-semibold"><Icon size={16} className="shrink-0 text-primary" aria-hidden /><span className="truncate">{item.name}</span></span>
                    <span className="flex shrink-0 items-center gap-2 text-xs text-muted">{item.done}/{item.total}<LevelBadge level={item.level} /></span>
                  </div>
                  {item.avg === null
                    ? <div className="h-2 rounded-full bg-border" role="img" aria-label={`${item.name}: not started`} />
                    : <Progress value={item.avg} label={`${item.name} average score`} tone={toneForPercent(item.avg)} />}
                  <p className="mt-1 text-right text-[10px] tabular-nums text-muted">{item.avg === null ? "Not started" : `${item.avg}% best average`}</p>
                </div>
              );
            })}
          </div>
        </Card>
        <TrendChart title="Assessment score trend" description="Average score in rolling seven-day periods · last six weeks" metricLabel="Average score" points={trend.map(({ label, value }) => ({ label, value }))} />
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <div className="mb-3 flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-bold"><CalendarDays size={17} className="text-primary" aria-hidden />Class activities</h2><span className="text-xs text-muted">{tasks.length} shown</span></div>
          {tasks.length ? <div className="space-y-2">{tasks.map((task) => <Link key={task.id} href={`/student/lessons/${task.lessonId}`} className="block rounded-xl border border-border p-3 text-sm transition hover:border-primary/40 hover:bg-bg/50"><p className="font-semibold">{task.title}</p><p className="mt-1 text-xs text-muted">{lessonById(state, task.lessonId)?.title ?? "Lesson activity"} · due {fmtDate(task.due)}</p></Link>)}</div>
            : <p className="rounded-xl bg-bg/60 px-3 py-3 text-sm text-muted">No class activities yet. Check back for your next assignment.</p>}
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-bold"><MessageSquare size={17} className="text-primary" aria-hidden />Teacher feedback</h2><span className="text-xs text-muted">{feedback.length} recent</span></div>
          {feedback.length ? <div className="space-y-2">{feedback.map((item) => <div key={item.id} className="rounded-xl bg-bg/70 p-3 text-sm"><p className="leading-5">{item.message}</p>{item.recommendation && <p className="mt-2 border-l-2 border-primary/30 pl-2 text-xs text-primary">Next: {item.recommendation}</p>}<p className="mt-2 text-[11px] text-muted">{userById(state, item.fromId)?.name} · {ago(item.at)}</p></div>)}</div>
            : <p className="rounded-xl bg-bg/60 px-3 py-3 text-sm text-muted">Feedback and next-step tips from your teacher will appear here.</p>}
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-bold">Recent badges</h2><Link href="/student/rewards" className="text-xs font-bold text-primary">View all</Link></div>
          {badges.length ? <div className="flex flex-wrap gap-2">{badges.slice(0, 6).map((award) => { const badge = BADGES.find((item) => item.id === award.badgeId); if (!badge) return null; const Icon = BADGE_ICONS[badge.icon] ?? Award; return <Badge key={award.badgeId} tone="accent" className="inline-flex items-center gap-1"><Icon size={12} aria-hidden />{badge.name}</Badge>; })}</div>
            : <p className="rounded-xl bg-bg/60 px-3 py-3 text-sm text-muted">Complete an assessment to earn your first badge.</p>}
          {badges.length > 6 && <p className="mt-2 text-xs text-muted">+{badges.length - 6} more earned</p>}
        </Card>
      </div>
    </>
  );
}
