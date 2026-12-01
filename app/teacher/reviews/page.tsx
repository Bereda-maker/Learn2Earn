"use client";
import { useState } from "react";
import { Camera, Film } from "lucide-react";
import { Button, Card, EmptyState, Field, LevelBadge, Modal, PageHeader, inputCls, useToast, ago } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { confirmAttemptLevel, pendingAttemptReviews, reviewUpload } from "../../../lib/engine";
import { teacherLearners, userById } from "../../../lib/derive";
import { LEVELS, LEVEL_ORDER } from "../../../lib/scoring";
import type { Attempt, Level, Upload } from "../../../lib/types";

export default function Reviews() {
  const { state, user, update } = useStore();
  const toast = useToast();
  const [up, setUp] = useState<Upload | null>(null);
  const [att, setAtt] = useState<Attempt | null>(null);
  const [level, setLevel] = useState<Level>("ME");
  const [comment, setComment] = useState("");
  if (!user) return null;
  const ids = new Set(teacherLearners(state, user.id).map((l) => l.id));
  const uploads = state.uploads.filter((u) => ids.has(u.userId) && u.status === "PENDING").sort((a, b) => a.at.localeCompare(b.at));
  const attempts = pendingAttemptReviews(state, ids).sort((a, b) => a.at.localeCompare(b.at));
  const close = () => { setUp(null); setAtt(null); setComment(""); };

  return (
    <>
      <PageHeader title="Reviews" sub="Practical uploads and scenario answers waiting for your confirmation." />
      <h2 className="mb-3 font-bold">Practical uploads ({uploads.length})</h2>
      {uploads.length === 0 ? <EmptyState title="No practicals waiting" /> : <div className="grid gap-3 md:grid-cols-2">{uploads.map((u) => (
        <Card key={u.id} className="flex gap-3">
          {u.preview ? <img src={u.preview} alt={`Upload by ${userById(state, u.userId)?.name}`} className="h-24 w-24 shrink-0 rounded-xl object-cover" /> : <div className="grid h-24 w-24 shrink-0 place-items-center rounded-xl bg-border/50 text-muted">{u.fileType === "video" ? <Film aria-hidden /> : <Camera aria-hidden />}</div>}
          <div className="min-w-0 flex-1"><p className="font-semibold">{userById(state, u.userId)?.name}</p><p className="text-xs text-muted">{state.lessons.find((l) => l.id === u.lessonId)?.practical.title} · {ago(u.at)}</p><p className="mt-1 line-clamp-2 text-sm">{u.note}</p><Button variant="secondary" className="mt-2" onClick={() => { setUp(u); setLevel("ME"); }}>Review</Button></div>
        </Card>))}</div>}

      <h2 className="mb-3 mt-8 font-bold">Scenario & open answers ({attempts.length})</h2>
      {attempts.length === 0 ? <EmptyState title="No answers waiting" /> : <div className="space-y-3">{attempts.map((a) => (
        <Card key={a.id} className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="font-semibold">{userById(state, a.userId)?.name} · {state.lessons.find((l) => l.id === a.lessonId)?.title}</p><p className="text-xs text-muted">{ago(a.at)} · automatic result {a.percent}%</p></div>
          <div className="flex items-center gap-2"><LevelBadge level={a.level} /><Button variant="secondary" onClick={() => { setAtt(a); setLevel(a.level); }}>Review</Button></div>
        </Card>))}</div>}

      <Modal open={!!up} onClose={close} title="Review practical" wide>
        {up && (<form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (comment.trim().length < 5) { toast("Add a short comment.", "error"); return; } update((s) => reviewUpload(s, up.id, user.id, { status: "APPROVED", level, comment: comment.trim() }, new Date().toISOString())); toast("Approved and feedback sent."); close(); }} noValidate>
          {up.preview && <img src={up.preview} alt="Learner upload" className="max-h-64 w-full rounded-xl object-contain" />}
          <p className="text-sm"><strong>{userById(state, up.userId)?.name}:</strong> {up.note}</p>
          <Field label="Competency level">{(i) => <select id={i} className={inputCls} value={level} onChange={(e) => setLevel(e.target.value as Level)}>{LEVEL_ORDER.map((l) => <option key={l} value={l}>{l} — {LEVELS[l].label}</option>)}</select>}</Field>
          <Field label="Comment">{(i) => <textarea id={i} rows={3} className={inputCls} value={comment} onChange={(e) => setComment(e.target.value)} />}</Field>
          <div className="flex flex-wrap gap-2"><Button type="submit">Approve</Button>
            <Button type="button" variant="secondary" onClick={() => { if (comment.trim().length < 5) { toast("Add a comment explaining what to improve.", "error"); return; } update((s) => reviewUpload(s, up.id, user.id, { status: "REVISE", comment: comment.trim() }, new Date().toISOString())); toast("Asked the learner to improve."); close(); }}>Ask to improve</Button>
            <Button type="button" variant="ghost" onClick={close}>Cancel</Button></div>
        </form>)}
      </Modal>

      <Modal open={!!att} onClose={close} title="Confirm scenario result" wide>
        {att && (() => { const lesson = state.lessons.find((l) => l.id === att.lessonId); return (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); update((s) => confirmAttemptLevel(s, att.id, user.id, level, comment, new Date().toISOString())); toast("Level confirmed."); close(); }}>
            {lesson?.questions.filter((q) => q.kind !== "MCQ").map((q) => { const r = att.results.find((x) => x.id === q.id); return (
              <div key={q.id} className="rounded-xl bg-bg p-3 text-sm"><p className="font-semibold">{q.text}</p><p className="mt-2 whitespace-pre-wrap">{String(att.answers[q.id] ?? "No answer")}</p><p className="mt-2 text-xs text-muted">{r?.feedback}</p></div>); })}
            <Field label="Final level">{(i) => <select id={i} className={inputCls} value={level} onChange={(e) => setLevel(e.target.value as Level)}>{LEVEL_ORDER.map((l) => <option key={l} value={l}>{l} — {LEVELS[l].label}</option>)}</select>}</Field>
            <Field label="Comment to learner (optional)">{(i) => <textarea id={i} rows={2} className={inputCls} value={comment} onChange={(e) => setComment(e.target.value)} />}</Field>
            <div className="flex gap-2"><Button type="submit">Confirm</Button><Button type="button" variant="ghost" onClick={close}>Cancel</Button></div>
          </form>); })()}
      </Modal>
    </>
  );
}
