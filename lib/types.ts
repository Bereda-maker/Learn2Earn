export type Role = "STUDENT" | "TEACHER" | "PARENT" | "ADMIN";
export type Grade = 7 | 8 | 9;
export type Strand = "SOIL" | "CROP" | "LIVESTOCK" | "CLIMATE" | "ENTERPRISE";
/** CBC four-level competency scale: Exceeding / Meeting / Approaching / Below Expectations. */
export type Level = "EE" | "ME" | "AE" | "BE";
export type PlanId = "FREE" | "STUDENT" | "SCHOOL";

export type User = {
  id: string;
  name: string;
  role: Role;
  email: string;
  school?: string;
  grade?: Grade;
  /** STUDENT: the teacher responsible for this learner. */
  teacherId?: string;
  /** PARENT: linked learners. */
  childIds?: string[];
  active: boolean;
  plan: PlanId;
  joinedAt: string;
};

export type RubricItem = { concept: string; keywords: string[]; hint: string };
export type McQuestion = { id: string; kind: "MCQ"; text: string; options: string[]; correct: number; explanation: string };
export type OpenQuestion = { id: string; kind: "OPEN" | "SCENARIO"; text: string; rubric: RubricItem[]; modelAnswer: string };
export type Question = McQuestion | OpenQuestion;

export type Lesson = {
  id: string;
  strand: Strand;
  grade: Grade;
  title: string;
  summary: string;
  minutes: number;
  /** Optional demonstration video (mp4 URL or YouTube embed URL). Empty until content is produced. */
  videoUrl?: string;
  materials: string[];
  steps: { title: string; body: string }[];
  practices: string[];
  teacherNotes: string;
  questions: Question[];
  practical: { title: string; instructions: string };
  status: "PUBLISHED" | "DRAFT";
  /** Free-plan learners can open free lessons only. */
  free: boolean;
};

export type AnswerMap = Record<string, number | string>;

export type QuestionResult = {
  id: string;
  kind: Question["kind"];
  /** 0..1 */
  fraction: number;
  feedback: string;
  /** Open/scenario answers are scored by a keyword rubric and should be confirmed by a teacher. */
  provisional: boolean;
};

export type ScoreResult = { percent: number; level: Level; results: QuestionResult[] };

export type Attempt = {
  id: string;
  userId: string;
  kind: "FORMATIVE" | "SUMMATIVE";
  lessonId?: string;
  strand?: Strand;
  at: string;
  answers: AnswerMap;
  percent: number;
  level: Level;
  results: QuestionResult[];
  points: number;
  /** Teacher-confirmed level overrides the automatic one. */
  teacherLevel?: Level;
};

export type Upload = {
  id: string;
  userId: string;
  lessonId: string;
  at: string;
  note: string;
  fileName: string;
  fileType: "image" | "video";
  /** Temporary signed URL from the private Supabase Storage bucket. */
  preview?: string;
  /** Private object path; durable file bytes are stored outside the database. */
  storagePath?: string;
  status: "PENDING" | "APPROVED" | "REVISE";
  level?: Level;
  teacherComment?: string;
  reviewedAt?: string;
};

export type Feedback = { id: string; fromId: string; toId: string; at: string; message: string; recommendation?: string; readByParent?: boolean };
export type Activity = { id: string; teacherId: string; lessonId: string; title: string; instructions: string; due: string; createdAt: string };
export type PointEntry = { id: string; userId: string; at: string; points: number; reason: string };
export type BadgeAward = { userId: string; badgeId: string; at: string };
export type Announcement = { id: string; at: string; title: string; body: string; audience: "ALL" | Role };
export type SupportMessage = { id: string; at: string; name: string; email: string; message: string; resolved: boolean };
export type AuditEntry = { id: string; at: string; actor: string; action: string };
export type Plan = { id: PlanId; name: string; priceKes: number; interval: "FREE" | "TERM" | "YEAR"; features: string[] };
export type PointRules = { completion: number; perTenPercent: number; improvement: number; practicalApproved: number };
export type ViewLog = { userId: string; lessonId: string; at: string };
export type Subscription = { id: string; holder: string; planId: PlanId; status: "ACTIVE" | "TRIAL" | "EXPIRED"; renews: string };
