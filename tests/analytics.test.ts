import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSeedState } from "../lib/seed";
import { weeklyAssessmentTrend } from "../lib/analytics";

const NOW = new Date("2026-11-30T09:00:00Z");

test("weekly assessment trends preserve real attempt counts and averaged scores", () => {
  const state = buildSeedState(NOW.getTime());
  const attempts = state.attempts.filter((attempt) => attempt.userId === "u-s1");
  const points = weeklyAssessmentTrend(attempts, 6, NOW);

  assert.equal(points.length, 6);
  assert.equal(points.reduce((total, point) => total + point.count, 0), attempts.length);
  assert.ok(points.some((point) => point.value !== null));
  for (const point of points) {
    assert.equal(point.value === null, point.count === 0);
    if (point.value !== null) assert.ok(point.value >= 0 && point.value <= 100);
  }
});

test("weekly assessment trends do not invent scores for empty periods", () => {
  const points = weeklyAssessmentTrend([], 6, NOW);
  assert.equal(points.length, 6);
  assert.ok(points.every((point) => point.count === 0 && point.value === null));
});
