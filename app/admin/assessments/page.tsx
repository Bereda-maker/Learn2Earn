"use client";
import { useState } from "react";
import { Badge, Button, Card, EmptyState, Field, PageHeader, inputCls, useToast } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { uid } from "../../../lib/state";
import type { Question, RubricItem } from "../../../lib/types";

export default function Assessments() {
  const { state, user, update, audit } = useStore();
  const toast = useToast();
  const [lessonId, setLessonId] = useState(state.lessons[0]?.id ?? "");
  const [kind, setKind] = useState<"MCQ" | "SCENARIO" | "OPEN">("MCQ");
  const [text, setText] = useState(""); const [opts, setOpts] = useState(["", "", "", ""]); const [correct, setCorrect] = useState(0);
  const [expl, setExpl] = useState(""); const [rubric, setRubric] = useState(""); const [model, setModel] = useState("");
  if (!user) return null;
  const lesson = state.lessons.find((l) => l.id === lessonId);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson) return;
    if (text.trim().length < 8) { toast("Write the question.", "error"); return; }
    let q: Question;
    if (kind === "MCQ") {
      const options = opts.map((o) => o.trim());
      if (options.some((o) => !o) || new Set(options).size !== 4) { toast("Provide four different options.", "error"); return; }
      if (expl.trim().length < 5) { toast("Add an explanation shown after answering.", "error"); return; }
      q = { id: uid("q"), kind: "MCQ", text: text.trim(), options, correct, explanation: expl.trim() };
    } else {
      const items: RubricItem[] = rubric.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [concept = "", kws = "", hint = ""] = l.split("|").map((x) => x.trim()); return { concept, keywords: kws.split(",").map((k) => k.trim()).filter(Boolean), hint: hint || `Think about ${concept.toLowerCase()}.` }; });
      if (items.length < 2 || items.some((i) => !i.concept || !i.keywords.length)) { toast("Add at least two rubric lines: concept | keyword, keyword | hint", "error"); return; }
      if (model.trim().length < 10) { toast("Add a model answer.", "error"); return; }
      q = { id: uid("q"), kind, text: text.trim(), rubric: items, modelAnswer: model.trim() };
    }
    update((s) => ({ ...s, lessons: s.lessons.map((l) => (l.id === lesson.id ? { ...l, questions: [...l.questions, q] } : l)) }));
    audit(user.name, `Added ${kind} question to ${lesson.title}`);
    setText(""); setOpts(["", "", "", ""]); setExpl(""); setRubric(""); setModel(""); toast("Question added.");
  };
  const remove = (qid: string) => { if (!lesson) return; update((s) => ({ ...s, lessons: s.lessons.map((l) => (l.id === lesson.id ? { ...l, questions: l.questions.filter((q) => q.id !== qid) } : l)) })); audit(user.name, `Removed a question from ${lesson.title}`); };

  return (
    <>
      <PageHeader title="Assessments" sub="Manage the questions behind each lesson. Multiple-choice answers are marked automatically; scenario and open answers use a keyword checklist (rubric) that teachers can override." />
      <Field label="Lesson">{(i) => <select id={i} className={`${inputCls} max-w-md`} value={lessonId} onChange={(e) => setLessonId(e.target.value)}>{state.lessons.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}</select>}</Field>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          {!lesson || lesson.questions.length === 0 ? <EmptyState title="No questions yet" /> : lesson.questions.map((q, i) => (
            <Card key={q.id}>
              <div className="flex items-start justify-between gap-2"><p className="text-sm font-semibold"><span className="text-muted">{i + 1}.</span> {q.text}</p><Badge tone={q.kind === "MCQ" ? "muted" : "accent"}>{q.kind}</Badge></div>
              {q.kind === "MCQ" ? <ul className="mt-2 text-sm text-muted">{q.options.map((o, idx) => <li key={o} className={idx === q.correct ? "font-semibold text-success" : ""}>{idx === q.correct ? "✓ " : "• "}{o}</li>)}</ul> : <ul className="mt-2 text-sm text-muted">{q.rubric.map((r) => <li key={r.concept}>• <strong className="text-text">{r.concept}</strong> — {r.keywords.join(", ")}</li>)}</ul>}
              <Button variant="ghost" className="mt-2 min-h-9 px-2 py-1 text-error" onClick={() => remove(q.id)}>Remove</Button>
            </Card>))}
        </div>
        <Card>
          <form onSubmit={add} className="space-y-3" noValidate>
            <h2 className="font-bold">Add a question</h2>
            <Field label="Type">{(i) => <select id={i} className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}><option value="MCQ">Multiple choice</option><option value="SCENARIO">Scenario</option><option value="OPEN">Open-ended</option></select>}</Field>
            <Field label="Question">{(i) => <textarea id={i} rows={2} className={inputCls} value={text} onChange={(e) => setText(e.target.value)} />}</Field>
            {kind === "MCQ" ? (<>
              {opts.map((o, i) => <div key={i} className="flex items-center gap-2"><input type="radio" name="correct" aria-label={`Option ${i + 1} is correct`} checked={correct === i} onChange={() => setCorrect(i)} className="h-4 w-4 shrink-0" /><input aria-label={`Option ${i + 1}`} className={inputCls} placeholder={`Option ${i + 1}`} value={o} onChange={(e) => setOpts(opts.map((x, j) => (j === i ? e.target.value : x)))} /></div>)}
              <Field label="Explanation">{(i) => <textarea id={i} rows={2} className={inputCls} value={expl} onChange={(e) => setExpl(e.target.value)} />}</Field>
            </>) : (<>
              <Field label="Rubric (one per line)" hint="concept | keyword, keyword | hint shown if missed">{(i) => <textarea id={i} rows={4} className={inputCls} value={rubric} onChange={(e) => setRubric(e.target.value)} placeholder={"Layering | layer, alternate | How do you arrange the materials?"} />}</Field>
              <Field label="Model answer">{(i) => <textarea id={i} rows={3} className={inputCls} value={model} onChange={(e) => setModel(e.target.value)} />}</Field>
            </>)}
            <Button type="submit">Add question</Button>
          </form>
        </Card>
      </div>
    </>
  );
}
