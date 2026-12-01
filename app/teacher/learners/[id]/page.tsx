"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Badge, Button, Card, EmptyState, Field, LevelBadge, PageHeader, Progress, inputCls, toneForPercent, useToast, fmtDate } from "../../../../components/ui";
import { useStore } from "../../../../lib/store";
import { bestAttemptsByLesson, effectiveLevel, strandProgress, supportFlag, totalPoints, userById } from "../../../../lib/derive";
import { uid } from "../../../../lib/state";
import { BADGES } from "../../../../lib/badges";

export default function LearnerDetail() {
  const { id } = useParams<{ id: string }>();
  const { state, user, update } = useStore();
  const toast = useToast();
  const [msg, setMsg] = useState(""); const [rec, setRec] = useState("");
  const learner = userById(state, id);
  if (!user) return null;
  if (!learner || learner.role !== "STUDENT" || learner.teacherId !== user.id) return <EmptyState title="Learner not found in your class" action={<Button href="/teacher/learners">Back</Button>} />;
  const best = bestAttemptsByLesson(state.attempts, learner.id);
  const flag = supportFlag(state, learner);
  const fb = state.feedback.filter((f) => f.toId === learner.id).sort((a, b) => b.at.localeCompare(a.at));
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (msg.trim().length < 5) { toast("Write a short message first.", "error"); return; }
    update((s) => ({ ...s, feedback: [...s.feedback, { id: uid("fb"), fromId: user.id, toId: learner.id, at: new Date().toISOString(), message: msg.trim(), recommendation: rec.trim() || undefined }] }));
    setMsg(""); setRec(""); toast("Feedback sent to the learner and parent.");
  };
  return (
    <>
      <Link href="/teacher/learners" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-primary"><ArrowLeft size={15} aria-hidden /> All learners</Link>
      <PageHeader title={learner.name} sub={`Grade ${learner.grade} · ${totalPoints(state, learner.id)} points · ${state.awards.filter((a) => a.userId === learner.id).length} badges`} action={flag.needsSupport ? <Badge tone="warning">{flag.reasons.join(" · ")}</Badge> : <Badge tone="success">On track</Badge>} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-bold">Competency by focus area</h2>
          <div className="space-y-3">{strandProgress(state, learner.id).map((p) => <div key={p.strand}><div className="mb-1 flex items-center justify-between text-sm"><span>{p.name}</span><LevelBadge level={p.level} /></div><Progress value={p.avg ?? 0} label={p.name} tone={toneForPercent(p.avg)} /></div>)}</div>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold">Send feedback</h2>
          <form onSubmit={send} className="space-y-3" noValidate>
            <Field label="Message">{(i) => <textarea id={i} rows={3} className={inputCls} value={msg} onChange={(e) => setMsg(e.target.value)} />}</Field>
            <Field label="Recommendation (optional)">{(i) => <input id={i} className={inputCls} value={rec} onChange={(e) => setRec(e.target.value)} placeholder="e.g. Retake the soil texture assessment" />}</Field>
            <Button type="submit">Send</Button>
          </form>
        </Card>
        <Card className="overflow-x-auto">
          <h2 className="mb-3 font-bold">Lesson results</h2>
          <table className="w-full min-w-[320px] text-sm"><tbody>{state.lessons.filter((l) => l.status === "PUBLISHED").map((l) => { const b = best.get(l.id); return <tr key={l.id} className="border-b border-border/60 last:border-0"><td className="py-2 pr-2">{l.title}</td><td className="tabular-nums">{b ? `${b.percent}%` : "—"}</td><td className="pl-2"><LevelBadge level={b ? effectiveLevel(b) : null} /></td></tr>; })}</tbody></table>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold">Badges & feedback history</h2>
          <div className="mb-3 flex flex-wrap gap-2">{state.awards.filter((a) => a.userId === learner.id).map((a) => <Badge key={a.badgeId} tone="accent">{BADGES.find((b) => b.id === a.badgeId)?.name}</Badge>)}</div>
          {fb.map((f) => <p key={f.id} className="mb-2 rounded-xl bg-bg p-3 text-sm">{f.message}<span className="mt-1 block text-xs text-muted">{userById(state, f.fromId)?.name} · {fmtDate(f.at)}</span></p>)}
        </Card>
      </div>
    </>
  );
}
