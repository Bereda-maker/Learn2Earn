import type { Attempt, Lesson, Level, Strand, User } from "./types";
import type { State } from "./state";
import { STRANDS } from "./content";
import { levelFor } from "./scoring";
import { dayKey } from "./state";

export const effectiveLevel = (a: Attempt): Level => a.teacherLevel ?? a.level;

/** Best formative attempt per lesson (highest percentage; ties go to the latest). */
export function bestAttemptsByLesson(attempts: Attempt[], userId: string) {
  const map = new Map<string, Attempt>();
  for (const a of attempts) {
    if (a.userId !== userId || a.kind !== "FORMATIVE" || !a.lessonId) continue;
    const cur = map.get(a.lessonId);
    if (!cur || a.percent > cur.percent || (a.percent === cur.percent && a.at > cur.at)) map.set(a.lessonId, a);
  }
  return map;
}

export type StrandProgress = { strand: Strand; name: string; total: number; done: number; avg: number | null; level: Level | null };

export function strandProgress(state: State, userId: string): StrandProgress[] {
  const best = bestAttemptsByLesson(state.attempts, userId);
  return STRANDS.map((s) => {
    const lessons = state.lessons.filter((l) => l.strand === s.id && l.status === "PUBLISHED");
    const scores = lessons.map((l) => best.get(l.id)).filter((a): a is Attempt => !!a);
    const avg = scores.length ? Math.round(scores.reduce((t, a) => t + a.percent, 0) / scores.length) : null;
    return { strand: s.id, name: s.name, total: lessons.length, done: scores.length, avg, level: avg === null ? null : levelFor(avg) };
  });
}

export const totalPoints = (state: State, userId: string) => state.ledger.filter((p) => p.userId === userId).reduce((t, p) => t + p.points, 0);

/** Days on which a learner did something (viewed a lesson, took an assessment or uploaded a practical). */
export function activeDays(state: State, userId: string): Set<string> {
  const days = new Set<string>();
  state.views.filter((v) => v.userId === userId).forEach((v) => days.add(dayKey(v.at)));
  state.attempts.filter((a) => a.userId === userId).forEach((a) => days.add(dayKey(a.at)));
  state.uploads.filter((u) => u.userId === userId).forEach((u) => days.add(dayKey(u.at)));
  return days;
}

const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);

/** Consecutive active days ending today (or yesterday, so a streak is not lost before the learner's first activity of the day). */
export function streak(state: State, userId: string, now = new Date()): number {
  const days = activeDays(state, userId);
  let cursor = days.has(dayKey(now.toISOString())) ? now : addDays(now, -1);
  let n = 0;
  while (days.has(dayKey(cursor.toISOString()))) { n++; cursor = addDays(cursor, -1); }
  return n;
}

export function activeInLast(state: State, userId: string, days: number, now = new Date()): number {
  const set = activeDays(state, userId);
  let n = 0;
  for (let i = 0; i < days; i++) if (set.has(dayKey(addDays(now, -i).toISOString()))) n++;
  return n;
}

export function lastActive(state: State, userId: string): string | null {
  const all = [...activeDays(state, userId)].sort();
  return all.at(-1) ?? null;
}

export type SupportFlag = { needsSupport: boolean; reasons: string[] };

/** Flags learners a teacher may want to check in with. A prompt for a conversation, not a judgement. */
export function supportFlag(state: State, learner: User, now = new Date()): SupportFlag {
  const reasons: string[] = [];
  const best = [...bestAttemptsByLesson(state.attempts, learner.id).values()];
  const low = best.filter((a) => ["AE", "BE"].includes(effectiveLevel(a)));
  if (low.length >= 2) reasons.push(`${low.length} lessons below Meeting Expectations`);
  const last = lastActive(state, learner.id);
  if (!last) reasons.push("No activity yet");
  else if ((now.getTime() - new Date(last).getTime()) / 86_400_000 > 7) reasons.push("No activity in over a week");
  const weak = strandProgress(state, learner.id).filter((s) => s.avg !== null && s.avg < 50);
  if (weak.length) reasons.push(`Needs support in ${weak.map((w) => w.name.toLowerCase()).join(", ")}`);
  return { needsSupport: reasons.length > 0, reasons };
}

/** Suggest the next lesson: unattempted lessons in the weakest focus area first, then the lowest-scoring retake. */
export function recommendNext(state: State, learner: User): Lesson | null {
  const published = state.lessons.filter((l) => l.status === "PUBLISHED" && (!learner.grade || l.grade <= learner.grade));
  const best = bestAttemptsByLesson(state.attempts, learner.id);
  const progress = strandProgress(state, learner.id);
  const weakness = (s: Strand) => progress.find((p) => p.strand === s)?.avg ?? -1;
  const notStarted = published.filter((l) => !best.has(l.id)).sort((a, b) => weakness(a.strand) - weakness(b.strand) || a.grade - b.grade);
  if (notStarted[0]) return notStarted[0];
  return published.filter((l) => best.has(l.id)).sort((a, b) => best.get(a.id)!.percent - best.get(b.id)!.percent)[0] ?? null;
}

export const AT_HOME: Record<Strand, string> = {
  SOIL: "Dig a small hole together and compare the soil from the top and the bottom. Start a compost bucket with vegetable peelings and dry leaves.",
  CROP: "Plant a few seeds in a tin or sack garden and let your child measure the spacing, water them and record growth every week.",
  LIVESTOCK: "Ask your child to explain how your animals are fed, watered and kept clean, and look together for signs of a healthy animal.",
  CLIMATE: "Place a bucket under a roof edge during rain and talk about ways your home can save water. Try mulching one garden bed.",
  ENTERPRISE: "Let your child record one week of household farm sales and costs, then work out the profit together.",
};

export const teacherLearners = (state: State, teacherId: string) => state.users.filter((u) => u.role === "STUDENT" && u.teacherId === teacherId && u.active);
export const userById = (state: State, id: string) => state.users.find((u) => u.id === id);
export const lessonById = (state: State, id: string) => state.lessons.find((l) => l.id === id);
