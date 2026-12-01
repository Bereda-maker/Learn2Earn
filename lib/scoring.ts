import type { AnswerMap, Level, Lesson, PointRules, Question, QuestionResult, RubricItem, ScoreResult, Strand } from "./types";

export const LEVELS: Record<Level, { label: string; short: string; tone: "success" | "info" | "warning" | "error"; min: number }> = {
  EE: { label: "Exceeding Expectations", short: "EE", tone: "success", min: 80 },
  ME: { label: "Meeting Expectations", short: "ME", tone: "info", min: 60 },
  AE: { label: "Approaching Expectations", short: "AE", tone: "warning", min: 40 },
  BE: { label: "Below Expectations", short: "BE", tone: "error", min: 0 },
};
export const LEVEL_ORDER: Level[] = ["BE", "AE", "ME", "EE"];

/** Map a percentage to the CBC four-level scale. */
export const levelFor = (percent: number): Level => (percent >= 80 ? "EE" : percent >= 60 ? "ME" : percent >= 40 ? "AE" : "BE");

const norm = (s: string) => s.toLowerCase().replace(/(\d),(\d)/g, "$1$2").replace(/[^a-z0-9\s.%-]/g, " ").replace(/\s+/g, " ").trim();

/** Keyword rubric: each concept is "covered" when any of its keywords appears in the answer. */
export function scoreRubric(answer: string, rubric: RubricItem[]) {
  const text = norm(answer);
  const words = text.split(" ").filter(Boolean).length;
  if (words < 4) return { fraction: 0, covered: [] as RubricItem[], missed: rubric };
  const covered = rubric.filter((r) => r.keywords.some((k) => text.includes(norm(k))));
  const missed = rubric.filter((r) => !covered.includes(r));
  return { fraction: rubric.length ? covered.length / rubric.length : 0, covered, missed };
}

export function scoreQuestion(q: Question, answer: number | string | undefined): QuestionResult {
  if (q.kind === "MCQ") {
    const ok = answer === q.correct;
    return { id: q.id, kind: q.kind, fraction: ok ? 1 : 0, provisional: false, feedback: `${answer === undefined ? "No answer. " : ok ? "Correct. " : "Not quite. "}${q.explanation}` };
  }
  const { fraction, covered, missed } = scoreRubric(typeof answer === "string" ? answer : "", q.rubric);
  const parts: string[] = [];
  if (covered.length) parts.push(`You covered: ${covered.map((c) => c.concept).join("; ")}.`);
  if (missed.length) parts.push(`To improve, think about: ${missed.map((m) => m.hint).join(" ")}`);
  if (!covered.length && !missed.length) parts.push("No answer.");
  if (typeof answer === "string" && norm(answer).split(" ").filter(Boolean).length < 4) parts.unshift("Write a fuller answer (at least a short sentence).");
  parts.push("This score is provisional — your teacher will confirm it.");
  return { id: q.id, kind: q.kind, fraction, provisional: true, feedback: parts.join(" ") };
}

export function scoreAssessment(questions: Question[], answers: AnswerMap): ScoreResult {
  const results = questions.map((q) => scoreQuestion(q, answers[q.id]));
  const total = results.reduce((sum, r) => sum + r.fraction, 0);
  const percent = questions.length ? Math.round((total / questions.length) * 100) : 0;
  return { percent, level: levelFor(percent), results };
}

/** Strand-level summative test = every multiple-choice question from the strand's published lessons. */
export function summativeQuestions(lessons: Lesson[], strand: Strand): Question[] {
  return lessons.filter((l) => l.strand === strand && l.status === "PUBLISHED").flatMap((l) => l.questions.filter((q) => q.kind === "MCQ"));
}

/**
 * Points reward understanding, not watching:
 *  - first completed attempt on a target: completion points + score points
 *  - retakes: only an improvement bonus when the score rises by 10+ points
 *  - viewing a lesson never earns points
 */
export function pointsForAttempt(percent: number, previousBest: number | null, rules: PointRules): number {
  if (previousBest === null) return rules.completion + Math.floor(percent / 10) * rules.perTenPercent;
  return percent >= previousBest + 10 ? rules.improvement : 0;
}
