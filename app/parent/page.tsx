"use client";
import { useState } from "react";
import { Award, Flame, Home as HomeIcon, ShieldCheck, Star } from "lucide-react";
import { Badge, Card, EmptyState, LevelBadge, PageHeader, Progress, Stat, ago, toneForPercent } from "../../components/ui";
import { useStore } from "../../lib/store";
import { AT_HOME, activeInLast, bestAttemptsByLesson, effectiveLevel, strandProgress, streak, totalPoints, userById } from "../../lib/derive";
import { BADGES } from "../../lib/badges";
import { strandName } from "../../lib/content";

export default function ParentOverview() {
  const { state, user } = useStore();
  const kids = (user?.childIds ?? []).map((id) => userById(state, id)).filter((u): u is NonNullable<typeof u> => !!u);
  const [sel, setSel] = useState(kids[0]?.id ?? "");
  if (!user) return null;
  const child = kids.find((k) => k.id === sel) ?? kids[0];
  if (!child) return <EmptyState title="No learner linked yet" body="Ask your school or the Learn2Earn administrator to link your child's account." />;
  const progress = strandProgress(state, child.id);
  const attempted = progress.filter((p) => p.avg !== null);
  const weakest = [...attempted].sort((a, b) => (a.avg ?? 0) - (b.avg ?? 0))[0];
  const best = [...bestAttemptsByLesson(state.attempts, child.id).values()];
  const awards = state.awards.filter((a) => a.userId === child.id);
  const teacher = userById(state, child.teacherId ?? "");
  const notices = state.announcements.filter((a) => a.audience === "ALL" || a.audience === "PARENT").slice(0, 2);
  return (
    <>
      <PageHeader title="Parent overview" sub={`Following ${child.name} · Grade ${child.grade} · ${child.school ?? ""}${teacher ? ` · Teacher: ${teacher.name}` : ""}`} />
      {kids.length > 1 && <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Choose a learner">{kids.map((k) => <button key={k.id} type="button" aria-pressed={k.id === child.id} onClick={() => setSel(k.id)} className={`min-h-10 rounded-xl border px-4 text-sm font-semibold transition ${k.id === child.id ? "border-primary bg-primary text-bg" : "border-border bg-surface text-muted hover:border-primary/40 hover:text-text"}`}>{k.name}</button>)}</div>}
      {notices.map((n) => <div key={n.id} className="mb-3 rounded-2xl border border-accent/40 bg-accent/10 p-3 text-sm"><strong>{n.title}.</strong> {n.body}</div>)}
      <Card className="mb-5 border-primary/15 bg-primary/[.035]">
        <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><ShieldCheck size={19} aria-hidden /></span><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-secondary">Learner progress</p><h2 className="mt-0.5 font-editorial text-xl font-semibold">A clear view of {child.name.split(" ")[0]}’s learning</h2><p className="mt-1 text-sm leading-relaxed text-muted">Updates shown here are for the learner account linked to your profile.{teacher ? ` Your school contact is ${teacher.name}.` : ""}</p></div></div>
      </Card>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Active days (14d)" value={activeInLast(state, child.id, 14)} icon={<Flame size={18} />} hint={`Streak: ${streak(state, child.id)}`} />
        <Stat label="Lessons assessed" value={best.length} />
        <Stat label="Points" value={totalPoints(state, child.id)} icon={<Star size={18} />} />
        <Stat label="Badges" value={awards.length} icon={<Award size={18} />} />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-bold">Competencies developed</h2>
          <div className="space-y-3">{progress.map((p) => <div key={p.strand}><div className="mb-1 flex items-center justify-between text-sm"><span>{p.name}</span><LevelBadge level={p.level} /></div><Progress value={p.avg ?? 0} label={p.name} tone={toneForPercent(p.avg)} /></div>)}</div>
          <p className="mt-4 text-xs text-muted">EE = Exceeding, ME = Meeting, AE = Approaching, BE = Below Expectations.</p>
        </Card>
        <div className="space-y-5">
          <Card className="border-primary/30 bg-primary/5">
            <h2 className="mb-2 flex items-center gap-2 font-bold"><HomeIcon size={17} className="text-primary" aria-hidden /> Support at home</h2>
            {weakest ? (<><p className="text-sm text-muted">{child.name.split(" ")[0]} could use a little help with <strong className="text-text">{strandName(weakest.strand).toLowerCase()}</strong>.</p><p className="mt-2 text-sm leading-6">{AT_HOME[weakest.strand]}</p></>) : <p className="text-sm text-muted">Once your child completes an assessment, personalised ideas will appear here.</p>}
          </Card>
          <Card>
            <h2 className="mb-3 font-bold">Achievements</h2>
            {awards.length ? <div className="flex flex-wrap gap-2">{awards.map((a) => <Badge key={a.badgeId} tone="accent">{BADGES.find((b) => b.id === a.badgeId)?.name}</Badge>)}</div> : <p className="text-sm text-muted">No badges yet.</p>}
            <h3 className="mb-2 mt-4 text-sm font-semibold">Recent results</h3>
            <ul className="space-y-1.5 text-sm">{state.attempts.filter((a) => a.userId === child.id).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 4).map((a) => <li key={a.id} className="flex justify-between gap-2"><span className="truncate">{state.lessons.find((l) => l.id === a.lessonId)?.title ?? `${strandName(a.strand!)} test`}</span><span className="flex shrink-0 items-center gap-2 text-muted">{ago(a.at)} <LevelBadge level={effectiveLevel(a)} /></span></li>)}</ul>
          </Card>
        </div>
      </div>
    </>
  );
}
