"use client";
import { useState } from "react";
import { Badge, Button, Card, Field, Modal, PageHeader, inputCls, useToast } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { STRANDS, strandName } from "../../../lib/content";
import type { Grade, Lesson, Strand } from "../../../lib/types";

const blank = { title: "", strand: "CROP" as Strand, grade: "7", summary: "", minutes: "15", videoUrl: "", materials: "", steps: "", practices: "", practicalTitle: "", practicalInstructions: "" };

export default function Content() {
  const { state, user, update, audit } = useStore();
  const toast = useToast();
  const [edit, setEdit] = useState<Lesson | null>(null);
  const [creating, setCreating] = useState(false);
  const [f, setF] = useState(blank);
  if (!user) return null;

  const openEdit = (l: Lesson) => { setEdit(l); setF({ title: l.title, strand: l.strand, grade: String(l.grade), summary: l.summary, minutes: String(l.minutes), videoUrl: l.videoUrl ?? "", materials: l.materials.join("\n"), steps: l.steps.map((s) => `${s.title}: ${s.body}`).join("\n"), practices: l.practices.join("\n"), practicalTitle: l.practical.title, practicalInstructions: l.practical.instructions }); };
  const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
  const parseSteps = (s: string) => lines(s).map((l) => { const i = l.indexOf(":"); return i > 0 ? { title: l.slice(0, i).trim(), body: l.slice(i + 1).trim() } : { title: l, body: l }; });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.title.trim().length < 3 || f.summary.trim().length < 10) { toast("Add a title and a short summary.", "error"); return; }
    if (f.videoUrl && !/^https:\/\//.test(f.videoUrl)) { toast("Video links must start with https://", "error"); return; }
    const patch = { title: f.title.trim(), strand: f.strand, grade: Number(f.grade) as Grade, summary: f.summary.trim(), minutes: Math.max(1, Number(f.minutes) || 15), videoUrl: f.videoUrl.trim() || undefined, materials: lines(f.materials), steps: parseSteps(f.steps), practices: lines(f.practices), practical: { title: f.practicalTitle.trim() || "My practical", instructions: f.practicalInstructions.trim() || "Upload a photo of your practical work." } };
    if (edit) { update((s) => ({ ...s, lessons: s.lessons.map((l) => (l.id === edit.id ? { ...l, ...patch } : l)) })); audit(user.name, `Edited lesson: ${patch.title}`); setEdit(null); }
    else { const id = patch.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).slice(2, 5); update((s) => ({ ...s, lessons: [...s.lessons, { id, teacherNotes: "", questions: [], status: "DRAFT", free: false, ...patch }] })); audit(user.name, `Created draft lesson: ${patch.title}`); setCreating(false); }
    setF(blank); toast("Lesson saved.");
  };
  const publish = (l: Lesson) => {
    if (l.status === "DRAFT" && !l.questions.some((q) => q.kind === "MCQ")) { toast("Add at least one multiple-choice question under Assessments before publishing.", "error"); return; }
    update((s) => ({ ...s, lessons: s.lessons.map((x) => (x.id === l.id ? { ...x, status: l.status === "DRAFT" ? "PUBLISHED" : "DRAFT" } : x)) }));
    audit(user.name, `${l.status === "DRAFT" ? "Published" : "Unpublished"} lesson: ${l.title}`);
  };
  const form = (
    <form onSubmit={save} className="space-y-3" noValidate>
      <Field label="Title">{(i) => <input id={i} className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Focus area">{(i) => <select id={i} className={inputCls} value={f.strand} onChange={(e) => setF({ ...f, strand: e.target.value as Strand })}>{STRANDS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>}</Field>
        <Field label="Grade">{(i) => <select id={i} className={inputCls} value={f.grade} onChange={(e) => setF({ ...f, grade: e.target.value })}>{[7, 8, 9].map((g) => <option key={g}>{g}</option>)}</select>}</Field>
        <Field label="Minutes">{(i) => <input id={i} type="number" min={1} className={inputCls} value={f.minutes} onChange={(e) => setF({ ...f, minutes: e.target.value })} />}</Field>
      </div>
      <Field label="Summary">{(i) => <textarea id={i} rows={2} className={inputCls} value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} />}</Field>
      <Field label="Demonstration video URL (optional)" hint="An https link to an .mp4 file, or a YouTube embed link (youtube.com/embed/…).">{(i) => <input id={i} className={inputCls} value={f.videoUrl} onChange={(e) => setF({ ...f, videoUrl: e.target.value })} />}</Field>
      <Field label="Materials (one per line)">{(i) => <textarea id={i} rows={3} className={inputCls} value={f.materials} onChange={(e) => setF({ ...f, materials: e.target.value })} />}</Field>
      <Field label="Steps (one per line, as “Title: description”)">{(i) => <textarea id={i} rows={4} className={inputCls} value={f.steps} onChange={(e) => setF({ ...f, steps: e.target.value })} />}</Field>
      <Field label="Good practice & safety (one per line)">{(i) => <textarea id={i} rows={2} className={inputCls} value={f.practices} onChange={(e) => setF({ ...f, practices: e.target.value })} />}</Field>
      <Field label="Practical task title">{(i) => <input id={i} className={inputCls} value={f.practicalTitle} onChange={(e) => setF({ ...f, practicalTitle: e.target.value })} />}</Field>
      <Field label="Practical task instructions">{(i) => <textarea id={i} rows={2} className={inputCls} value={f.practicalInstructions} onChange={(e) => setF({ ...f, practicalInstructions: e.target.value })} />}</Field>
      <div className="flex gap-2"><Button type="submit">Save</Button><Button type="button" variant="ghost" onClick={() => { setEdit(null); setCreating(false); setF(blank); }}>Cancel</Button></div>
    </form>
  );
  return (
    <>
      <PageHeader title="Learning content" sub="Create, edit and publish agricultural lessons. New lessons start as drafts." action={<Button onClick={() => { setF(blank); setCreating(true); }}>New lesson</Button>} />
      <Card className="overflow-x-auto p-0 sm:p-0">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead><tr className="border-b border-border text-xs uppercase tracking-wide text-muted"><th className="p-3">Lesson</th><th>Area</th><th>Grade</th><th>Questions</th><th>Video</th><th>Status</th><th className="pr-3">Actions</th></tr></thead>
          <tbody>{state.lessons.map((l) => (
            <tr key={l.id} className="border-b border-border/60 last:border-0">
              <td className="p-3 font-semibold">{l.title}</td><td className="text-muted">{strandName(l.strand)}</td><td>{l.grade}</td><td>{l.questions.length}</td><td>{l.videoUrl ? "Yes" : "—"}</td>
              <td><Badge tone={l.status === "PUBLISHED" ? "success" : "warning"}>{l.status === "PUBLISHED" ? "Published" : "Draft"}</Badge></td>
              <td className="pr-3"><div className="flex gap-1"><Button variant="secondary" className="min-h-9 px-3 py-1.5" onClick={() => openEdit(l)}>Edit</Button><Button variant="ghost" className="min-h-9 px-3 py-1.5" onClick={() => publish(l)}>{l.status === "DRAFT" ? "Publish" : "Unpublish"}</Button></div></td>
            </tr>))}</tbody>
        </table>
      </Card>
      <Modal open={!!edit || creating} onClose={() => { setEdit(null); setCreating(false); }} title={edit ? "Edit lesson" : "New lesson"} wide>{form}</Modal>
    </>
  );
}
