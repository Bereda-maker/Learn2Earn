"use client";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Info, RotateCcw, Sparkles, XCircle } from "lucide-react";
import type { AnswerMap, Attempt, Question } from "../lib/types";
import { BADGES } from "../lib/badges";
import { LEVELS } from "../lib/scoring";
import { Badge, Button, Card, LevelBadge, Progress, useToast } from "./ui";

export function AttemptResult({ attempt, questions, newBadges = [] }: { attempt: Attempt; questions: Question[]; newBadges?: string[] }) {
  return (
    <div className="space-y-4">
      <Card className="text-center">
        <p className="text-sm font-semibold text-muted">Your result</p>
        <p className="mt-1 text-5xl font-extrabold tabular-nums text-primary">{attempt.percent}%</p>
        <div className="mt-2 flex justify-center"><LevelBadge level={attempt.level} long /></div>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">{LEVELS[attempt.level].label}. {attempt.points > 0 ? `You earned ${attempt.points} points.` : "No new points this time — points are awarded for a first completion or a clear improvement."}</p>
        {newBadges.length > 0 && (
          <div className="mt-4 rounded-2xl bg-accent/15 p-3" role="status">
            <p className="flex items-center justify-center gap-2 text-sm font-bold"><Sparkles size={16} className="text-accent" aria-hidden /> New badge{newBadges.length > 1 ? "s" : ""} earned!</p>
            <p className="mt-1 text-sm">{newBadges.map((id) => BADGES.find((b) => b.id === id)?.name).filter(Boolean).join(" · ")}</p>
          </div>
        )}
      </Card>
      {questions.map((q, i) => {
        const r = attempt.results.find((x) => x.id === q.id);
        if (!r) return null;
        const ok = r.fraction === 1;
        const answer = attempt.answers[q.id];
        return (
          <Card key={q.id}>
            <div className="flex items-start gap-3">
              {ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-label="Correct" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-error" aria-label={r.fraction > 0 ? "Partly correct" : "Incorrect"} />}
              <div className="min-w-0 flex-1">
                <p className="font-semibold"><span className="text-muted">Q{i + 1}.</span> {q.text}</p>
                {q.kind === "MCQ" ? (
                  <p className="mt-2 text-sm text-muted">Your answer: <strong className="text-text">{typeof answer === "number" ? q.options[answer] : "—"}</strong>{!ok && <> · Correct: <strong className="text-success">{q.options[q.correct]}</strong></>}</p>
                ) : (
                  <>
                    <p className="mt-2 whitespace-pre-wrap rounded-xl bg-bg p-3 text-sm">{typeof answer === "string" && answer.trim() ? answer : "No answer given."}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted"><Badge tone={r.fraction >= 0.8 ? "success" : r.fraction >= 0.4 ? "warning" : "error"}>{Math.round(r.fraction * 100)}% of key ideas</Badge>{r.provisional && <Badge tone="info">Provisional</Badge>}</div>
                  </>
                )}
                <p className="mt-2 text-sm leading-6">{r.feedback}</p>
                {q.kind !== "MCQ" && !ok && (
                  <details className="mt-2 text-sm"><summary className="cursor-pointer font-semibold text-primary">See a model answer</summary><p className="mt-1 leading-6 text-muted">{q.modelAnswer}</p></details>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export function AssessmentRunner({ title, questions, backHref, backLabel, onSubmit }: {
  title: string; questions: Question[]; backHref: string; backLabel: string; onSubmit: (answers: AnswerMap) => { attempt: Attempt; newBadges: string[] };
}) {
  const toast = useToast();
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [done, setDone] = useState<{ attempt: Attempt; newBadges: string[] } | null>(null);
  const [key, setKey] = useState(0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const unanswered = questions.filter((q) => q.kind === "MCQ" && answers[q.id] === undefined).length;
    if (unanswered) { toast(`Please answer all multiple-choice questions (${unanswered} left).`, "error"); return; }
    setDone(onSubmit(answers));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (done) {
    return (
      <div className="space-y-4">
        <AttemptResult attempt={done.attempt} questions={questions} newBadges={done.newBadges} />
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => { setAnswers({}); setDone(null); setKey((k) => k + 1); }}><RotateCcw size={16} aria-hidden /> Try again</Button>
          <Button href={backHref}>{backLabel}</Button>
        </div>
      </div>
    );
  }

  return (
    <form key={key} onSubmit={submit} className="space-y-4" noValidate>
      <p className="flex items-start gap-2 rounded-xl bg-info/10 p-3 text-sm text-muted"><Info size={16} className="mt-0.5 shrink-0 text-info" aria-hidden /> Answer in your own words. Scenario answers are checked against the key ideas and then confirmed by your teacher.</p>
      <Progress value={(Object.keys(answers).length / questions.length) * 100} label="Questions answered" tone="accent" />
      {questions.map((q, i) => (
        <Card key={q.id}>
          <fieldset>
            <legend className="mb-3 font-semibold"><span className="text-muted">Q{i + 1}.</span> {q.text}{q.kind === "SCENARIO" && <Badge tone="accent" className="ml-2">Scenario</Badge>}{q.kind === "OPEN" && <Badge tone="info" className="ml-2">Explain</Badge>}</legend>
            {q.kind === "MCQ" ? (
              <div className="space-y-2">
                {q.options.map((o, idx) => (
                  <label key={o} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition ${answers[q.id] === idx ? "border-primary bg-primary/10" : "border-border hover:bg-border/30"}`}>
                    <input type="radio" name={q.id} checked={answers[q.id] === idx} onChange={() => setAnswers({ ...answers, [q.id]: idx })} className="h-4 w-4 accent-[var(--primary)]" />{o}
                  </label>
                ))}
              </div>
            ) : (
              <textarea aria-label={`Your answer to question ${i + 1}`} rows={5} value={typeof answers[q.id] === "string" ? (answers[q.id] as string) : ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} placeholder="Write your answer here…" className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            )}
          </fieldset>
        </Card>
      ))}
      <div className="flex flex-wrap gap-3"><Button type="submit">Submit {title}</Button><Link href={backHref} className="inline-flex min-h-11 items-center px-3 text-sm font-semibold text-muted hover:text-primary">Cancel</Link></div>
    </form>
  );
}
