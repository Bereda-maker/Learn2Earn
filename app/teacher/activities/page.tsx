"use client";
import { useState } from "react";
import { Card, Button, EmptyState, Field, PageHeader, inputCls, useToast, fmtDate } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { uid } from "../../../lib/state";

export default function Activities() {
  const { state, user, update } = useStore();
  const toast = useToast();
  const [f, setF] = useState({ title: "", lessonId: "", instructions: "", due: "" });
  if (!user) return null;
  const mine = state.activities.filter((a) => a.teacherId === user.id).sort((a, b) => a.due.localeCompare(b.due));
  const published = state.lessons.filter((l) => l.status === "PUBLISHED");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.title.trim().length < 3 || !f.lessonId || !f.due) { toast("Add a title, choose a lesson and set a due date.", "error"); return; }
    update((s) => ({ ...s, activities: [...s.activities, { id: uid("ac"), teacherId: user.id, lessonId: f.lessonId, title: f.title.trim(), instructions: f.instructions.trim(), due: f.due, createdAt: new Date().toISOString() }] }));
    setF({ title: "", lessonId: "", instructions: "", due: "" }); toast("Activity assigned to your class.");
  };
  return (
    <>
      <PageHeader title="Practical activities" sub="Organise practical work for your class. Learners see these on their dashboard." />
      <div className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
        <Card>
          <form onSubmit={submit} className="space-y-3" noValidate>
            <h2 className="font-bold">New activity</h2>
            <Field label="Title">{(i) => <input id={i} className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field>
            <Field label="Lesson">{(i) => <select id={i} className={inputCls} value={f.lessonId} onChange={(e) => setF({ ...f, lessonId: e.target.value })}><option value="">Choose…</option>{published.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}</select>}</Field>
            <Field label="Instructions">{(i) => <textarea id={i} rows={3} className={inputCls} value={f.instructions} onChange={(e) => setF({ ...f, instructions: e.target.value })} />}</Field>
            <Field label="Due date">{(i) => <input id={i} type="date" className={inputCls} value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} />}</Field>
            <Button type="submit">Assign to class</Button>
          </form>
        </Card>
        <div className="space-y-3">
          {mine.length === 0 ? <EmptyState title="No activities yet" /> : mine.map((a) => (
            <Card key={a.id}><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{a.title}</p><p className="text-xs text-muted">{state.lessons.find((l) => l.id === a.lessonId)?.title} · due {fmtDate(a.due)}</p><p className="mt-1 text-sm text-muted">{a.instructions}</p></div><Button variant="ghost" onClick={() => update((s) => ({ ...s, activities: s.activities.filter((x) => x.id !== a.id) }))}>Remove</Button></div></Card>
          ))}
        </div>
      </div>
    </>
  );
}
