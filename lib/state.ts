import type { Activity, Announcement, Attempt, AuditEntry, BadgeAward, Feedback, Lesson, Plan, PointEntry, PointRules, Subscription, SupportMessage, Upload, User, ViewLog } from "./types";

export type State = {
  v: 1;
  session: { userId: string } | null;
  users: User[];
  lessons: Lesson[];
  attempts: Attempt[];
  uploads: Upload[];
  views: ViewLog[];
  feedback: Feedback[];
  activities: Activity[];
  ledger: PointEntry[];
  awards: BadgeAward[];
  announcements: Announcement[];
  support: SupportMessage[];
  audit: AuditEntry[];
  plans: Plan[];
  subscriptions: Subscription[];
  rules: PointRules;
};

export const DEFAULT_RULES: PointRules = { completion: 10, perTenPercent: 1, improvement: 5, practicalApproved: 15 };

/** Illustrative sample prices only — the proposal does not set prices. Admins can edit them. */
export const DEFAULT_PLANS: Plan[] = [
  { id: "FREE", name: "Free", priceKes: 0, interval: "FREE", features: ["Selected free lessons", "Assessments with instant feedback", "Points and badges"] },
  { id: "STUDENT", name: "Student", priceKes: 300, interval: "TERM", features: ["All Grade 7–9 lessons", "Practical uploads with teacher feedback", "Progress tracking and parent dashboard"] },
  { id: "SCHOOL", name: "School", priceKes: 15000, interval: "YEAR", features: ["Every learner and teacher in the school", "Teacher dashboard and class reports", "Practical activity planning", "Onboarding support"] },
];

export const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
export const dayKey = (iso: string) => iso.slice(0, 10);
