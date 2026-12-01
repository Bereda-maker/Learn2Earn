import type { AnswerMap, Lesson, User } from "./types";
import { DEFAULT_PLANS, DEFAULT_RULES, type State } from "./state";
import { SEED_LESSONS } from "./content";
import { submitAssessment, addUpload, reviewUpload } from "./engine";

const iso = (now: number, daysAgo: number, hour = 9) => new Date(now - daysAgo * 86_400_000 + (hour - 12) * 3_600_000).toISOString();

/** Builds answers where the first `correct` multiple-choice questions are right and open answers are strong or weak. */
export function sampleAnswers(lesson: Lesson, correct: number, openStrong: boolean): AnswerMap {
  const answers: AnswerMap = {};
  let mc = 0;
  for (const q of lesson.questions) {
    if (q.kind === "MCQ") { answers[q.id] = mc < correct ? q.correct : (q.correct + 1) % q.options.length; mc++; }
    else answers[q.id] = openStrong ? q.modelAnswer : "I am not sure about this one.";
  }
  return answers;
}

export const DEMO_ACCOUNTS = { admin: "u-admin", teacher1: "u-t1", teacher2: "u-t2", student1: "u-s1", parent1: "u-p1" };

/** Sample data so every dashboard has something to show on first launch. All names are fictional. */
export function buildSeedState(nowMs = Date.now()): State {
  const joined = iso(nowMs, 30);
  const base = { active: true, joinedAt: joined };
  const users: User[] = [
    { id: "u-admin", name: "Platform Admin", role: "ADMIN", email: "admin@learn2earn.demo", plan: "SCHOOL", ...base },
    { id: "u-t1", name: "Mr. Peter Mwangi", role: "TEACHER", email: "pmwangi@learn2earn.demo", school: "Nakuru Hills Junior School", plan: "SCHOOL", ...base },
    { id: "u-t2", name: "Ms. Grace Achieng", role: "TEACHER", email: "gachieng@learn2earn.demo", school: "Kisumu Lakeside Junior School", plan: "SCHOOL", ...base },
    { id: "u-s1", name: "Wanjiru Njeri", role: "STUDENT", email: "wanjiru@learn2earn.demo", school: "Nakuru Hills Junior School", grade: 7, teacherId: "u-t1", plan: "SCHOOL", ...base },
    { id: "u-s2", name: "Brian Kiptoo", role: "STUDENT", email: "brian@learn2earn.demo", school: "Nakuru Hills Junior School", grade: 8, teacherId: "u-t1", plan: "SCHOOL", ...base },
    { id: "u-s3", name: "Amina Hassan", role: "STUDENT", email: "amina@learn2earn.demo", school: "Kisumu Lakeside Junior School", grade: 9, teacherId: "u-t2", plan: "SCHOOL", ...base },
    { id: "u-s4", name: "Kevin Otieno", role: "STUDENT", email: "kevin@learn2earn.demo", school: "Nakuru Hills Junior School", grade: 7, teacherId: "u-t1", plan: "FREE", ...base },
    { id: "u-s5", name: "Faith Chebet", role: "STUDENT", email: "faith@learn2earn.demo", school: "Kisumu Lakeside Junior School", grade: 8, teacherId: "u-t2", plan: "SCHOOL", ...base },
    { id: "u-s6", name: "Joseph Mutua", role: "STUDENT", email: "joseph@learn2earn.demo", school: "Kisumu Lakeside Junior School", grade: 9, teacherId: "u-t2", plan: "SCHOOL", ...base },
    { id: "u-p1", name: "Mrs. Mary Njeri", role: "PARENT", email: "mnjeri@learn2earn.demo", plan: "FREE", childIds: ["u-s1"], ...base },
    { id: "u-p2", name: "Mr. Daniel Kiptoo", role: "PARENT", email: "dkiptoo@learn2earn.demo", plan: "FREE", childIds: ["u-s2"], ...base },
    { id: "u-p3", name: "Mrs. Halima Hassan", role: "PARENT", email: "hhassan@learn2earn.demo", plan: "FREE", childIds: ["u-s3"], ...base },
  ];

  let state: State = {
    v: 1, session: null, users, lessons: SEED_LESSONS, attempts: [], uploads: [], views: [], feedback: [], activities: [], ledger: [], awards: [],
    announcements: [{ id: "an-1", at: iso(nowMs, 3), title: "Welcome to Learn2Earn", body: "This is a demo release. Try a lesson, take the assessment and see your points and badges grow.", audience: "ALL" }],
    support: [{ id: "sp-1", at: iso(nowMs, 2), name: "Mrs. Mary Njeri", email: "mnjeri@learn2earn.demo", message: "How do I see my child's practical uploads?", resolved: false }],
    audit: [{ id: "au-1", at: joined, actor: "System", action: "Demo data loaded" }],
    plans: DEFAULT_PLANS,
    subscriptions: [
      { id: "sub-1", holder: "Nakuru Hills Junior School", planId: "SCHOOL", status: "ACTIVE", renews: iso(nowMs, -200).slice(0, 10) },
      { id: "sub-2", holder: "Kisumu Lakeside Junior School", planId: "SCHOOL", status: "TRIAL", renews: iso(nowMs, -20).slice(0, 10) },
      { id: "sub-3", holder: "Kevin Otieno", planId: "FREE", status: "ACTIVE", renews: "—" },
    ],
    rules: DEFAULT_RULES,
  };

  const lesson = (id: string) => SEED_LESSONS.find((l) => l.id === id)!;
  const take = (userId: string, lessonId: string, correct: number, strong: boolean, daysAgo: number) => {
    const at = iso(nowMs, daysAgo);
    state = { ...state, views: [...state.views, { userId, lessonId, at }] };
    state = submitAssessment(state, { userId, kind: "FORMATIVE", lessonId, answers: sampleAnswers(lesson(lessonId), correct, strong), at }).state;
  };

  take("u-s1", "compost", 3, true, 9);
  take("u-s1", "maize-planting", 2, true, 6);
  take("u-s1", "brooding-chicks", 2, false, 3);
  take("u-s1", "brooding-chicks", 3, true, 1);
  take("u-s1", "mulch-moisture", 3, true, 0);
  take("u-s2", "soil-texture", 3, true, 8);
  take("u-s2", "kale-nursery", 1, false, 4);
  take("u-s2", "farm-records", 3, true, 1);
  take("u-s3", "dairy-hygiene", 3, true, 5);
  take("u-s3", "legume-rotation", 2, true, 2);
  take("u-s3", "value-addition", 1, false, 0);
  take("u-s4", "compost", 1, false, 14);
  take("u-s5", "farm-records", 3, true, 1);

  const up = (userId: string, lessonId: string, daysAgo: number, note: string, fileName: string) => {
    const r = addUpload(state, { userId, lessonId, at: iso(nowMs, daysAgo), note, fileName, fileType: "image" });
    state = r.state;
    return r.upload.id;
  };
  const approved = up("u-s1", "compost", 8, "My compost heap in a drum: dry leaves at the bottom, then manure and vegetable peels.", "compost-drum.jpg");
  state = reviewUpload(state, approved, "u-t1", { status: "APPROVED", level: "ME", comment: "Good layers and clear labels. Next time tell us how often you will turn it." }, iso(nowMs, 7));
  up("u-s2", "soil-texture", 3, "Jar test of soil from our school garden. The sand settled first.", "jar-test.jpg");
  up("u-s3", "dairy-hygiene", 4, "Poster of the milking steps for our class.", "milking-steps.jpg");

  state = { ...state, feedback: [...state.feedback, { id: "fb-seed-1", fromId: "u-t1", toId: "u-s1", at: iso(nowMs, 2), message: "Great improvement on brooding chicks, Wanjiru — your answer about reading chick behaviour was excellent.", recommendation: "Try the mulching practical next and compare a mulched and a bare pot." }] };
  state = { ...state, activities: [{ id: "ac-1", teacherId: "u-t1", lessonId: "mulch-moisture", title: "Mulch vs. bare soil experiment", instructions: "Set up two pots, one mulched and one bare, and compare after three days.", due: iso(nowMs, -4).slice(0, 10), createdAt: iso(nowMs, 1) }] };
  return state;
}
