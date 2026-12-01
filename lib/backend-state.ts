import type { State } from "./state";
import type { Activity, Announcement, Attempt, BadgeAward, Feedback, Lesson, Plan, PointEntry, PointRules, Subscription, SupportMessage, Upload, User, ViewLog } from "./types";

export type AccountData = {
  attempts: Attempt[];
  uploads: Omit<Upload, "preview">[];
  views: ViewLog[];
  feedback: Feedback[];
  activities: Activity[];
  ledger: PointEntry[];
  awards: BadgeAward[];
};

export type SiteData = {
  rules: PointRules;
  plans: Plan[];
  announcements: Announcement[];
};

export type AdminData = {
  audit: State["audit"];
  subscriptions: Subscription[];
};

export function accountDataFor(state: State, userId: string): AccountData {
  return {
    attempts: state.attempts.filter((row) => row.userId === userId),
    uploads: state.uploads.filter((row) => row.userId === userId).map(({ preview: _preview, ...row }) => row),
    views: state.views.filter((row) => row.userId === userId),
    feedback: state.feedback.filter((row) => row.toId === userId),
    activities: state.activities.filter((row) => row.teacherId === userId),
    ledger: state.ledger.filter((row) => row.userId === userId),
    awards: state.awards.filter((row) => row.userId === userId),
  };
}

export function siteDataFor(state: State): SiteData {
  return { rules: state.rules, plans: state.plans, announcements: state.announcements };
}

export function adminDataFor(state: State): AdminData {
  return { audit: state.audit, subscriptions: state.subscriptions };
}

export function adminDataFrom(value: unknown, fallback: State): Pick<State, "audit" | "subscriptions"> {
  const data = (value && typeof value === "object" ? value : {}) as Partial<AdminData>;
  return {
    audit: Array.isArray(data.audit) ? data.audit : fallback.audit,
    subscriptions: Array.isArray(data.subscriptions) ? data.subscriptions : fallback.subscriptions,
  };
}

export function mergeAccountData(base: State, rows: { user_id: string; data: Partial<AccountData> }[]): State {
  const next = { ...base, attempts: [] as Attempt[], uploads: [] as Upload[], views: [] as ViewLog[], feedback: [] as Feedback[], activities: [] as Activity[], ledger: [] as PointEntry[], awards: [] as BadgeAward[] };
  for (const row of rows) {
    const data = row.data ?? {};
    next.attempts.push(...(data.attempts ?? []));
    next.uploads.push(...(data.uploads ?? []));
    next.views.push(...(data.views ?? []));
    next.feedback.push(...(data.feedback ?? []));
    next.activities.push(...(data.activities ?? []));
    next.ledger.push(...(data.ledger ?? []));
    next.awards.push(...(data.awards ?? []));
  }
  return next;
}

export function userFromProfile(profile: Record<string, unknown>, teacherIds: Set<string>, childIds: Set<string>): User {
  const role = ["STUDENT", "TEACHER", "PARENT", "ADMIN"].includes(String(profile.role)) ? profile.role as User["role"] : "STUDENT";
  const plan = ["FREE", "STUDENT", "SCHOOL"].includes(String(profile.plan)) ? profile.plan as User["plan"] : "FREE";
  const grade = [7, 8, 9].includes(Number(profile.grade)) ? Number(profile.grade) as User["grade"] : undefined;
  return {
    id: String(profile.id),
    email: String(profile.email ?? ""),
    name: String(profile.display_name ?? "Learner"),
    role,
    school: typeof profile.school === "string" ? profile.school : undefined,
    grade,
    teacherId: teacherIds.values().next().value,
    childIds: role === "PARENT" ? [...childIds] : undefined,
    active: profile.active !== false,
    plan,
    joinedAt: String(profile.created_at ?? new Date().toISOString()),
  };
}

export function lessonsFromRows(rows: { payload: Lesson }[]): Lesson[] {
  return rows.map((row) => row.payload).filter((lesson) => lesson && typeof lesson.id === "string");
}

export function siteDataFrom(value: unknown, fallback: State): Pick<State, "rules" | "plans" | "announcements"> {
  const data = (value && typeof value === "object" ? value : {}) as Partial<SiteData>;
  return {
    rules: data.rules ?? fallback.rules,
    plans: Array.isArray(data.plans) ? data.plans : fallback.plans,
    announcements: Array.isArray(data.announcements) ? data.announcements : [],
  };
}

export function stripAccountPreviews(state: State): State {
  return { ...state, uploads: state.uploads.map(({ preview: _preview, ...row }) => row as Upload) };
}

export function supportFromRows(rows: Record<string, unknown>[]): SupportMessage[] {
  return rows.map((row) => ({
    id: String(row.id), at: String(row.created_at), name: String(row.name), email: String(row.email),
    message: String(row.message), resolved: row.resolved === true,
  }));
}
