import type { AnswerMap, Attempt, Feedback, Level, Strand, Upload } from "./types";
import { uid, type State } from "./state";
import { pointsForAttempt, scoreAssessment, summativeQuestions } from "./scoring";
import { qualifyingBadges } from "./badges";

/** Awards any badges the learner now qualifies for but does not hold yet. */
export function awardBadges(state: State, userId: string, at: string): { state: State; added: string[] } {
  const held = new Set(state.awards.filter((a) => a.userId === userId).map((a) => a.badgeId));
  const added = qualifyingBadges(state, userId).filter((id) => !held.has(id));
  if (!added.length) return { state, added };
  return { state: { ...state, awards: [...state.awards, ...added.map((badgeId) => ({ userId, badgeId, at }))] }, added };
}

export type SubmitInput =
  | { userId: string; kind: "FORMATIVE"; lessonId: string; answers: AnswerMap; at: string }
  | { userId: string; kind: "SUMMATIVE"; strand: Strand; answers: AnswerMap; at: string };

export function submitAssessment(state: State, input: SubmitInput): { state: State; attempt: Attempt; newBadges: string[] } {
  const lesson = input.kind === "FORMATIVE" ? state.lessons.find((l) => l.id === input.lessonId) : undefined;
  if (input.kind === "FORMATIVE" && !lesson) throw new Error("Lesson not found");
  const questions = input.kind === "FORMATIVE" ? lesson!.questions : summativeQuestions(state.lessons, input.strand);
  const score = scoreAssessment(questions, input.answers);
  const sameTarget = (a: Attempt) =>
    a.userId === input.userId && a.kind === input.kind && (input.kind === "FORMATIVE" ? a.lessonId === input.lessonId : a.strand === input.strand);
  const previous = state.attempts.filter(sameTarget);
  const previousBest = previous.length ? Math.max(...previous.map((a) => a.percent)) : null;
  const points = pointsForAttempt(score.percent, previousBest, state.rules);
  const title = lesson?.title ?? `${input.kind === "SUMMATIVE" ? input.strand : ""} summative test`;
  const attempt: Attempt = {
    id: uid("att"), userId: input.userId, kind: input.kind, lessonId: input.kind === "FORMATIVE" ? input.lessonId : undefined,
    strand: input.kind === "SUMMATIVE" ? input.strand : lesson?.strand, at: input.at, answers: input.answers,
    percent: score.percent, level: score.level, results: score.results, points,
  };
  let next: State = { ...state, attempts: [...state.attempts, attempt] };
  if (points > 0) next = { ...next, ledger: [...next.ledger, { id: uid("pt"), userId: input.userId, at: input.at, points, reason: previousBest === null ? `Completed: ${title}` : `Improved score: ${title}` }] };
  const badged = awardBadges(next, input.userId, input.at);
  return { state: badged.state, attempt, newBadges: badged.added };
}

export function logView(state: State, userId: string, lessonId: string, at: string): State {
  const day = at.slice(0, 10);
  if (state.views.some((v) => v.userId === userId && v.lessonId === lessonId && v.at.slice(0, 10) === day)) return state;
  return { ...state, views: [...state.views, { userId, lessonId, at }] };
}

export function addUpload(state: State, input: Omit<Upload, "id" | "status">): { state: State; upload: Upload } {
  const upload: Upload = { ...input, id: uid("up"), status: "PENDING" };
  return { state: { ...state, uploads: [...state.uploads, upload] }, upload };
}

export function reviewUpload(state: State, uploadId: string, reviewerId: string, review: { status: "APPROVED" | "REVISE"; level?: Level; comment: string }, at: string): State {
  const up = state.uploads.find((u) => u.id === uploadId);
  if (!up) return state;
  const wasApproved = state.uploads.some((u) => u.userId === up.userId && u.lessonId === up.lessonId && u.status === "APPROVED" && u.id !== up.id);
  let next: State = { ...state, uploads: state.uploads.map((u) => (u.id === uploadId ? { ...u, status: review.status, level: review.level, teacherComment: review.comment, reviewedAt: at } : u)) };
  const lesson = state.lessons.find((l) => l.id === up.lessonId);
  const fb: Feedback = { id: uid("fb"), fromId: reviewerId, toId: up.userId, at, message: `${lesson?.practical.title ?? "Practical"}: ${review.comment}`, recommendation: review.status === "REVISE" ? "Please improve your practical and upload it again." : undefined };
  next = { ...next, feedback: [...next.feedback, fb] };
  if (review.status === "APPROVED" && !wasApproved && up.status !== "APPROVED") {
    next = { ...next, ledger: [...next.ledger, { id: uid("pt"), userId: up.userId, at, points: next.rules.practicalApproved, reason: `Practical approved: ${lesson?.practical.title ?? up.lessonId}` }] };
  }
  return awardBadges(next, up.userId, at).state;
}

export function confirmAttemptLevel(state: State, attemptId: string, reviewerId: string, level: Level, comment: string, at: string): State {
  const a = state.attempts.find((x) => x.id === attemptId);
  if (!a) return state;
  let next: State = { ...state, attempts: state.attempts.map((x) => (x.id === attemptId ? { ...x, teacherLevel: level } : x)) };
  if (comment.trim()) {
    const title = state.lessons.find((l) => l.id === a.lessonId)?.title ?? "assessment";
    next = { ...next, feedback: [...next.feedback, { id: uid("fb"), fromId: reviewerId, toId: a.userId, at, message: `${title}: ${comment.trim()}` }] };
  }
  return awardBadges(next, a.userId, at).state;
}

/** Attempts with open/scenario answers that no teacher has confirmed yet. */
export const pendingAttemptReviews = (state: State, learnerIds: Set<string>) =>
  state.attempts.filter((a) => learnerIds.has(a.userId) && a.kind === "FORMATIVE" && !a.teacherLevel && a.results.some((r) => r.provisional));
