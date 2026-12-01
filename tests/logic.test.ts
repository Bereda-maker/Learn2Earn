import { test } from "node:test";
import assert from "node:assert/strict";
import { SEED_LESSONS, STRANDS } from "../lib/content";
import { levelFor, pointsForAttempt, scoreAssessment, scoreRubric, summativeQuestions } from "../lib/scoring";
import { DEFAULT_RULES } from "../lib/state";
import { buildSeedState, sampleAnswers } from "../lib/seed";
import { submitAssessment, logView, addUpload, reviewUpload, confirmAttemptLevel } from "../lib/engine";
import { bestAttemptsByLesson, strandProgress, supportFlag, streak, totalPoints, recommendNext } from "../lib/derive";
import { qualifyingBadges, BADGES } from "../lib/badges";

const NOW = Date.parse("2026-11-30T09:00:00Z");

test("CBC level thresholds", () => {
  assert.equal(levelFor(100), "EE"); assert.equal(levelFor(80), "EE");
  assert.equal(levelFor(79), "ME"); assert.equal(levelFor(60), "ME");
  assert.equal(levelFor(59), "AE"); assert.equal(levelFor(40), "AE");
  assert.equal(levelFor(39), "BE"); assert.equal(levelFor(0), "BE");
});

test("content integrity: unique ids, valid MCQ answers, every strand covered, all grades used", () => {
  const ids = new Set<string>();
  for (const l of SEED_LESSONS) {
    assert.ok(!ids.has(l.id), `duplicate lesson ${l.id}`); ids.add(l.id);
    for (const q of l.questions) {
      assert.ok(!ids.has(q.id), `duplicate question ${q.id}`); ids.add(q.id);
      if (q.kind === "MCQ") { assert.ok(q.correct >= 0 && q.correct < q.options.length, q.id); assert.equal(new Set(q.options).size, q.options.length, `repeated options in ${q.id}`); }
      else assert.ok(q.rubric.length >= 2, `rubric too small in ${q.id}`);
    }
    assert.ok(l.questions.some((q) => q.kind === "MCQ") && l.questions.some((q) => q.kind === "SCENARIO"), `${l.id} needs MCQ + scenario`);
  }
  for (const s of STRANDS) assert.ok(SEED_LESSONS.filter((l) => l.strand === s.id).length >= 2, `strand ${s.id} has too few lessons`);
  assert.deepEqual([...new Set(SEED_LESSONS.map((l) => l.grade))].sort(), [7, 8, 9]);
});

test("every model answer fully satisfies its own rubric, and a vague answer scores zero", () => {
  for (const l of SEED_LESSONS) for (const q of l.questions) {
    if (q.kind === "MCQ") continue;
    assert.equal(scoreRubric(q.modelAnswer, q.rubric).fraction, 1, `model answer for ${q.id} misses: ${scoreRubric(q.modelAnswer, q.rubric).missed.map((m) => m.concept).join(", ")}`);
    assert.equal(scoreRubric("I am not sure about this one.", q.rubric).fraction, 0, `vague answer scored for ${q.id}`);
    assert.equal(scoreRubric("", q.rubric).fraction, 0);
  }
});

test("perfect and failing sample answers score 100 and low", () => {
  for (const l of SEED_LESSONS) {
    assert.equal(scoreAssessment(l.questions, sampleAnswers(l, 99, true)).percent, 100, l.id);
    assert.ok(scoreAssessment(l.questions, sampleAnswers(l, 0, false)).percent <= 10, l.id);
  }
});

test("points reward understanding, not repetition", () => {
  assert.equal(pointsForAttempt(100, null, DEFAULT_RULES), 20);
  assert.equal(pointsForAttempt(50, null, DEFAULT_RULES), 15);
  assert.equal(pointsForAttempt(100, 100, DEFAULT_RULES), 0);
  assert.equal(pointsForAttempt(65, 60, DEFAULT_RULES), 0);
  assert.equal(pointsForAttempt(70, 60, DEFAULT_RULES), 5);
});

test("viewing a lesson earns no points; retake spam earns none", () => {
  let s = buildSeedState(NOW);
  const before = totalPoints(s, "u-s6");
  s = logView(s, "u-s6", "compost", new Date(NOW).toISOString());
  assert.equal(totalPoints(s, "u-s6"), before);
  const lesson = SEED_LESSONS.find((l) => l.id === "compost")!;
  const first = submitAssessment(s, { userId: "u-s6", kind: "FORMATIVE", lessonId: "compost", answers: sampleAnswers(lesson, 3, true), at: new Date(NOW).toISOString() });
  const p1 = totalPoints(first.state, "u-s6");
  assert.equal(p1, before + 20);
  const again = submitAssessment(first.state, { userId: "u-s6", kind: "FORMATIVE", lessonId: "compost", answers: sampleAnswers(lesson, 3, true), at: new Date(NOW + 1000).toISOString() });
  assert.equal(totalPoints(again.state, "u-s6"), p1);
});

test("badges are awarded once and unlock on the right events", () => {
  let s = buildSeedState(NOW);
  assert.ok(!s.awards.some((a) => a.userId === "u-s6"));
  const compost = SEED_LESSONS.find((l) => l.id === "compost")!;
  const r = submitAssessment(s, { userId: "u-s6", kind: "FORMATIVE", lessonId: "compost", answers: sampleAnswers(compost, 3, true), at: new Date(NOW).toISOString() });
  assert.deepEqual(r.newBadges.sort(), ["COMPOST_CHAMPION", "FIRST_STEPS"]);
  const r2 = submitAssessment(r.state, { userId: "u-s6", kind: "FORMATIVE", lessonId: "compost", answers: sampleAnswers(compost, 3, true), at: new Date(NOW + 5).toISOString() });
  assert.deepEqual(r2.newBadges, []);
  assert.equal(r2.state.awards.filter((a) => a.userId === "u-s6" && a.badgeId === "FIRST_STEPS").length, 1);
  assert.ok(BADGES.every((b) => b.name && b.desc));
});

test("practical uploads: approval grants points once and a badge; feedback is recorded", () => {
  let s = buildSeedState(NOW);
  const added = addUpload(s, { userId: "u-s6", lessonId: "compost", at: new Date(NOW).toISOString(), note: "heap", fileName: "a.jpg", fileType: "image" });
  s = reviewUpload(added.state, added.upload.id, "u-t2", { status: "APPROVED", level: "EE", comment: "Excellent" }, new Date(NOW).toISOString());
  assert.equal(totalPoints(s, "u-s6"), DEFAULT_RULES.practicalApproved);
  assert.ok(s.awards.some((a) => a.userId === "u-s6" && a.badgeId === "PRACTICAL_CREATOR"));
  assert.ok(s.feedback.some((f) => f.toId === "u-s6" && f.message.includes("Excellent")));
  s = reviewUpload(s, added.upload.id, "u-t2", { status: "APPROVED", level: "EE", comment: "again" }, new Date(NOW).toISOString());
  assert.equal(totalPoints(s, "u-s6"), DEFAULT_RULES.practicalApproved);
});

test("teacher can confirm/override a provisional level", () => {
  const s = buildSeedState(NOW);
  const a = s.attempts.find((x) => x.userId === "u-s1")!;
  const next = confirmAttemptLevel(s, a.id, "u-t1", "EE", "Well argued", new Date(NOW).toISOString());
  assert.equal(next.attempts.find((x) => x.id === a.id)!.teacherLevel, "EE");
  assert.ok(next.feedback.some((f) => f.toId === "u-s1" && f.message.includes("Well argued")));
});

test("derived progress, support flags, streaks and recommendations", () => {
  const s = buildSeedState(NOW);
  const wanjiru = s.users.find((u) => u.id === "u-s1")!;
  assert.ok(bestAttemptsByLesson(s.attempts, "u-s1").size >= 4);
  assert.equal(strandProgress(s, "u-s1").length, 5);
  assert.equal(supportFlag(s, s.users.find((u) => u.id === "u-s6")!, new Date(NOW)).needsSupport, true, "inactive learner flagged");
  assert.equal(supportFlag(s, s.users.find((u) => u.id === "u-s4")!, new Date(NOW)).needsSupport, true, "stale low scorer flagged");
  assert.ok(streak(s, "u-s1", new Date(NOW)) >= 1);
  const next = recommendNext(s, wanjiru);
  assert.ok(next && next.grade <= wanjiru.grade!, "recommendation respects grade");
  assert.ok(qualifyingBadges(s, "u-s1").includes("FIRST_STEPS"));
});

test("summative tests contain only MCQs from the strand", () => {
  for (const st of STRANDS) { const qs = summativeQuestions(SEED_LESSONS, st.id); assert.ok(qs.length >= 6); assert.ok(qs.every((q) => q.kind === "MCQ")); }
});
