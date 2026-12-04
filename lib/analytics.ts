import type { Attempt } from "./types";

export type WeeklyAssessmentPoint = {
  label: string;
  value: number | null;
  count: number;
};

const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;

/** Aggregate real assessment attempts into rolling seven-day score buckets. Empty buckets stay null, never fabricated as zero scores. */
export function weeklyAssessmentTrend(attempts: Attempt[], weeks = 6, now = new Date()): WeeklyAssessmentPoint[] {
  const bucketCount = Number.isFinite(weeks) ? Math.max(1, Math.min(26, Math.floor(weeks))) : 6;
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const start = end - bucketCount * WEEK_MS;
  const buckets = Array.from({ length: bucketCount }, () => [] as number[]);

  for (const attempt of attempts) {
    const at = new Date(attempt.at).getTime();
    const index = Math.floor((at - start) / WEEK_MS);
    if (Number.isFinite(at) && index >= 0 && index < bucketCount) buckets[index]!.push(attempt.percent);
  }

  return buckets.map((scores, index) => {
    const weekStart = new Date(start + index * WEEK_MS);
    return {
      label: weekStart.toLocaleDateString("en-KE", { day: "numeric", month: "short", timeZone: "UTC" }),
      value: scores.length ? Math.round(scores.reduce((total, score) => total + score, 0) / scores.length) : null,
      count: scores.length,
    };
  });
}
