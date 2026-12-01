import type { State } from "./state";
import { bestAttemptsByLesson, effectiveLevel, activeDays } from "./derive";
import { STRANDS } from "./content";

export type BadgeDef = { id: string; name: string; desc: string; icon: string };

export const BADGES: BadgeDef[] = [
  { id: "FIRST_STEPS", name: "First Steps", desc: "Complete your first assessment.", icon: "Footprints" },
  { id: "COMPOST_CHAMPION", name: "Compost Champion", desc: "Score 70% or more on Making compost manure.", icon: "Recycle" },
  { id: "SOIL_DETECTIVE", name: "Soil Detective", desc: "Score 70% or more on Testing soil texture at home.", icon: "Search" },
  { id: "STEADY_LEARNER", name: "Steady Learner", desc: "Be active on 3 different days.", icon: "CalendarCheck" },
  { id: "IMPROVER", name: "Improver", desc: "Raise a lesson score by 20 points or more on a retake.", icon: "TrendingUp" },
  { id: "PRACTICAL_CREATOR", name: "Practical Creator", desc: "Have a practical upload approved by your teacher.", icon: "Camera" },
  { id: "STRAND_STAR", name: "Strand Star", desc: "Reach Meeting Expectations or better on every lesson in one focus area.", icon: "Star" },
  { id: "ALL_ROUNDER", name: "All-Rounder", desc: "Complete at least one assessment in all five focus areas.", icon: "Sprout" },
  { id: "EXCELLENCE", name: "Exceeding Expectations", desc: "Reach EE on three different lessons.", icon: "Trophy" },
];

/** Pure badge rules: returns every badge the learner currently qualifies for. */
export function qualifyingBadges(state: State, userId: string): string[] {
  const best = bestAttemptsByLesson(state.attempts, userId);
  const mine = state.attempts.filter((a) => a.userId === userId && a.kind === "FORMATIVE");
  const ids: string[] = [];
  if (state.attempts.some((a) => a.userId === userId)) ids.push("FIRST_STEPS");
  if ((best.get("compost")?.percent ?? 0) >= 70) ids.push("COMPOST_CHAMPION");
  if ((best.get("soil-texture")?.percent ?? 0) >= 70) ids.push("SOIL_DETECTIVE");
  if (activeDays(state, userId).size >= 3) ids.push("STEADY_LEARNER");
  const byLesson = new Map<string, number[]>();
  [...mine].sort((a, b) => a.at.localeCompare(b.at)).forEach((a) => byLesson.set(a.lessonId!, [...(byLesson.get(a.lessonId!) ?? []), a.percent]));
  if ([...byLesson.values()].some((p) => p.length >= 2 && Math.max(...p) - p[0]! >= 20)) ids.push("IMPROVER");
  if (state.uploads.some((u) => u.userId === userId && u.status === "APPROVED")) ids.push("PRACTICAL_CREATOR");
  const published = state.lessons.filter((l) => l.status === "PUBLISHED");
  const starStrand = STRANDS.some((s) => {
    const ls = published.filter((l) => l.strand === s.id);
    return ls.length >= 2 && ls.every((l) => (best.get(l.id)?.percent ?? 0) >= 60);
  });
  if (starStrand) ids.push("STRAND_STAR");
  if (STRANDS.every((s) => published.filter((l) => l.strand === s.id).some((l) => best.has(l.id)))) ids.push("ALL_ROUNDER");
  if ([...best.values()].filter((a) => effectiveLevel(a) === "EE").length >= 3) ids.push("EXCELLENCE");
  return ids;
}
