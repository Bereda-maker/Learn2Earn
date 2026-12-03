"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import type { State } from "./state";
import { DEFAULT_PLANS, DEFAULT_RULES } from "./state";
import { buildSeedState } from "./seed";
import type { User } from "./types";
import { getSupabase, supabaseConfigured } from "./supabase";
import { accountDataFor, adminDataFor, adminDataFrom, mergeAccountData, siteDataFor, siteDataFrom, userFromProfile, lessonsFromRows, supportFromRows, type AccountData } from "./backend-state";

const emptyState = (): State => {
  const seed = buildSeedState();
  return {
    ...seed, session: null, users: [], attempts: [], uploads: [], views: [], feedback: [], activities: [],
    ledger: [], awards: [], announcements: [], support: [], audit: [], subscriptions: [],
    plans: DEFAULT_PLANS, rules: DEFAULT_RULES,
  };
};

type Ctx = {
  state: State;
  ready: boolean;
  user: User | null;
  backendConfigured: boolean;
  syncError: string | null;
  update: (fn: (s: State) => State) => void;
  act: <T>(fn: (s: State) => { state: State; result: T }) => T;
  login: (userId: string) => void;
  logout: () => void;
  resetDemo: () => void;
  audit: (actor: string, action: string) => void;
};
const C = createContext<Ctx | null>(null);

function profileFields(user: User) {
  return {
    display_name: user.name,
    role: user.role,
    school: user.school ?? null,
    grade: user.grade ?? null,
    plan: user.plan,
    active: user.active,
    updated_at: new Date().toISOString(),
  };
}

function accountRows(state: State, userId: string): AccountData {
  return accountDataFor(state, userId);
}

function equal(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(() => emptyState());
  const [ready, setReady] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const ref = useRef<State>(state);
  const sessionRef = useRef<Session | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const disposed = useRef(false);
  const loadSequence = useRef(0);

  const load = useCallback(async (session: Session | null) => {
    const sequence = ++loadSequence.current;
    sessionRef.current = session;
    setSyncError(null);
    if (!session) {
      const blank = emptyState();
      ref.current = blank;
      setState(blank);
      setReady(true);
      return;
    }
    setReady(false);
    const client = getSupabase();
    try {
      const [{ data: ownProfile, error: profileError }, { data: profileRows, error: profilesError }, { data: teacherLinks, error: teacherError }, { data: parentLinks, error: parentError }, { data: states, error: statesError }, { data: lessonRows, error: lessonError }, { data: settingsRow, error: settingsError }, { data: adminStateRow, error: adminStateError }, { data: supportRows, error: supportError }] = await Promise.all([
        client.from("profiles").select("*").eq("id", session.user.id).maybeSingle(),
        client.from("profiles").select("*").limit(500),
        client.from("teacher_students").select("teacher_id,student_id").limit(1000),
        client.from("parent_students").select("parent_id,student_id,relationship").limit(1000),
        client.from("account_state").select("user_id,data").limit(1000),
        client.from("lesson_content").select("payload").limit(500),
        client.from("site_settings").select("data").eq("id", "main").maybeSingle(),
        client.from("admin_state").select("data").eq("id", "main").maybeSingle(),
        client.from("support_messages").select("id,name,email,message,resolved,created_at").order("created_at", { ascending: false }).limit(500),
      ]);
      const firstError = profileError ?? profilesError ?? teacherError ?? parentError ?? statesError ?? lessonError ?? settingsError ?? adminStateError ?? supportError;
      if (firstError) throw firstError;
      if (!ownProfile) throw new Error("Your profile is not ready yet. If this is a new account, contact the administrator.");
      if (ownProfile.active === false) {
        await client.auth.signOut();
        throw new Error("This account is not active. Contact your school administrator.");
      }

      const teacherByStudent = new Map<string, Set<string>>();
      for (const link of teacherLinks ?? []) {
        const set = teacherByStudent.get(link.student_id) ?? new Set<string>();
        set.add(link.teacher_id); teacherByStudent.set(link.student_id, set);
      }
      const childrenByParent = new Map<string, Set<string>>();
      for (const link of parentLinks ?? []) {
        const set = childrenByParent.get(link.parent_id) ?? new Set<string>();
        set.add(link.student_id); childrenByParent.set(link.parent_id, set);
      }
      const users = (profileRows ?? []).map((row) => userFromProfile(row, teacherByStudent.get(row.id) ?? new Set(), childrenByParent.get(row.id) ?? new Set()));
      if (!users.some((candidate) => candidate.id === session.user.id)) users.push(userFromProfile(ownProfile, teacherByStudent.get(ownProfile.id) ?? new Set(), childrenByParent.get(ownProfile.id) ?? new Set()));

      let next = emptyState();
      next = {
        ...next,
        session: { userId: session.user.id },
        users,
        lessons: lessonRows?.length ? lessonsFromRows(lessonRows as { payload: import("./types").Lesson }[]) : next.lessons,
        support: supportFromRows(supportRows ?? []),
        ...siteDataFrom(settingsRow?.data, next),
        ...adminDataFrom(adminStateRow?.data, next),
      };
      next = mergeAccountData(next, (states ?? []) as { user_id: string; data: Partial<AccountData> }[]);
      const uploadsWithUrls = await Promise.all(next.uploads.map(async (upload) => {
        if (!upload.storagePath) return upload;
        const { data } = await client.storage.from("practicals").createSignedUrl(upload.storagePath, 3600);
        return data?.signedUrl ? { ...upload, preview: data.signedUrl } : upload;
      }));
      next = { ...next, uploads: uploadsWithUrls };
      if (disposed.current || sequence !== loadSequence.current) return;
      ref.current = next;
      setState(next);
      setReady(true);
    } catch (error) {
      if (disposed.current || sequence !== loadSequence.current) return;
      const blank = emptyState();
      ref.current = blank;
      setState(blank);
      setSyncError(error instanceof Error ? error.message : "Unable to load your Learn2Earn account.");
      setReady(true);
    }
  }, []);

  useEffect(() => {
    disposed.current = false;
    if (!supabaseConfigured) {
      setReady(true);
      setSyncError("Supabase configuration is missing. Add the two NEXT_PUBLIC_SUPABASE_* variables to run the live app.");
      return () => { disposed.current = true; };
    }
    const client = getSupabase();
    const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => { void load(session); }, 0);
    });
    void client.auth.getSession().then(({ data, error }) => {
      if (error) setSyncError(error.message);
      void load(data.session);
    });
    return () => { disposed.current = true; authListener.subscription.unsubscribe(); };
  }, [load]);

  const persist = useCallback((next: State, previous: State) => {
    const session = sessionRef.current;
    if (!session || !supabaseConfigured) return;
    const currentUser = next.users.find((user) => user.id === session.user.id);
    if (!currentUser) return;
    const client = getSupabase();
    const write = async () => {
      const previousUsers = new Map(previous.users.map((user) => [user.id, user]));
      for (const account of next.users) {
        const before = previousUsers.get(account.id);
        if (before && equal(profileFields(account), profileFields(before))) continue;
        const isSelf = account.id === currentUser.id;
        if (!isSelf && currentUser.role !== "ADMIN") continue;
        const fields = isSelf && currentUser.role !== "ADMIN"
          ? { display_name: account.name, school: account.school ?? null, grade: account.grade ?? null, updated_at: new Date().toISOString() }
          : profileFields(account);
        const { error } = await client.from("profiles").update(fields).eq("id", account.id);
        if (error) throw error;
      }

      const previousById = new Map(previous.users.map((user) => [user.id, user]));
      if (currentUser.role === "ADMIN") {
        for (const account of next.users) {
          const before = previousById.get(account.id);
          if (!before) continue;
          if (before.teacherId !== account.teacherId) {
            if (before.teacherId) await client.from("teacher_students").delete().eq("teacher_id", before.teacherId).eq("student_id", account.id);
            if (account.teacherId) {
              const { error } = await client.from("teacher_students").upsert({ teacher_id: account.teacherId, student_id: account.id });
              if (error) throw error;
            }
          }
          const oldChildren = new Set(before.childIds ?? []);
          const newChildren = new Set(account.childIds ?? []);
          for (const studentId of oldChildren) if (!newChildren.has(studentId)) await client.from("parent_students").delete().eq("parent_id", account.id).eq("student_id", studentId);
          for (const studentId of newChildren) if (!oldChildren.has(studentId)) {
            const { error } = await client.from("parent_students").upsert({ parent_id: account.id, student_id: studentId, relationship: "parent" });
            if (error) throw error;
          }
        }
      }

      const previousLessonMap = new Map(previous.lessons.map((lesson) => [lesson.id, lesson]));
      if (currentUser.role === "ADMIN") {
        for (const lesson of next.lessons) {
          if (equal(lesson, previousLessonMap.get(lesson.id))) continue;
          const { error } = await client.from("lesson_content").upsert({ id: lesson.id, payload: lesson, updated_at: new Date().toISOString() });
          if (error) throw error;
        }
        for (const old of previous.lessons) if (!next.lessons.some((lesson) => lesson.id === old.id)) {
          const { error } = await client.from("lesson_content").delete().eq("id", old.id);
          if (error) throw error;
        }
        const oldSite = siteDataFor(previous);
        const newSite = siteDataFor(next);
        if (!equal(oldSite, newSite)) {
          const { error } = await client.from("site_settings").upsert({ id: "main", data: newSite, updated_at: new Date().toISOString() });
          if (error) throw error;
        }
        const oldAdmin = adminDataFor(previous);
        const newAdmin = adminDataFor(next);
        if (!equal(oldAdmin, newAdmin)) {
          const { error } = await client.from("admin_state").upsert({ id: "main", data: newAdmin, updated_at: new Date().toISOString() });
          if (error) throw error;
        }
        const oldSupport = new Map(previous.support.map((row) => [row.id, row]));
        for (const message of next.support) {
          const old = oldSupport.get(message.id);
          if (old && old.resolved !== message.resolved) {
            const { error } = await client.from("support_messages").update({ resolved: message.resolved }).eq("id", message.id);
            if (error) throw error;
          }
        }
      }

      const nextIds = new Set(next.users.map((user) => user.id));
      const previousIds = new Set(previous.users.map((user) => user.id));
      const writableIds = new Set<string>([currentUser.id]);
      if (currentUser.role === "ADMIN") for (const user of next.users) writableIds.add(user.id);
      if (currentUser.role === "TEACHER") for (const user of next.users) if (user.teacherId === currentUser.id) writableIds.add(user.id);
      for (const userId of writableIds) {
        if (!nextIds.has(userId) && !previousIds.has(userId)) continue;
        const oldData = accountRows(previous, userId);
        const newData = accountRows(next, userId);
        if (equal(oldData, newData)) continue;
        const { error } = await client.from("account_state").upsert({ user_id: userId, data: newData, updated_at: new Date().toISOString() });
        if (error) throw error;
      }
    };
    queue.current = queue.current.then(write).catch((error: unknown) => {
      setSyncError(error instanceof Error ? error.message : "Some changes could not be saved to Supabase.");
    });
  }, []);

  const commit = useCallback((next: State) => {
    const previous = ref.current;
    ref.current = next;
    setState(next);
    persist(next, previous);
  }, [persist]);

  const update = useCallback((fn: (s: State) => State) => commit(fn(ref.current)), [commit]);
  const act = useCallback(<T,>(fn: (s: State) => { state: State; result: T }): T => {
    const out = fn(ref.current);
    commit(out.state);
    return out.result;
  }, [commit]);
  const audit = useCallback((actor: string, action: string) => update((s) => ({ ...s, audit: [{ id: `au-${crypto.randomUUID()}`, at: new Date().toISOString(), actor, action }, ...s.audit].slice(0, 500) })), [update]);
  const login = useCallback((_userId: string) => { /* Accounts must authenticate with Supabase email and password. */ }, []);
  const logout = useCallback(() => { if (supabaseConfigured) void getSupabase().auth.signOut(); }, []);
  const resetDemo = useCallback(() => { /* Demo reset is intentionally disabled for live user data. */ }, []);

  const value = useMemo<Ctx>(() => ({
    state, ready, user: state.users.find((user) => user.id === state.session?.userId) ?? null,
    backendConfigured: supabaseConfigured, syncError, update, act, login, logout, resetDemo, audit,
  }), [state, ready, syncError, update, act, login, logout, resetDemo, audit]);

  if (!ready) return (
    <div className="min-h-dvh bg-bg" role="status">
      <span className="sr-only">Connecting securely to Learn2Earn…</span>
      <div aria-hidden="true" className="min-h-dvh animate-pulse motion-reduce:animate-none">
        <header className="border-b border-border bg-surface">
          <div className="mx-auto flex h-14 max-w-[1536px] items-center gap-3 px-4 sm:h-16 sm:gap-5 sm:px-8">
            <div className="skeleton-placeholder-subtle h-7 w-16 shrink-0 rounded-full sm:w-32" />
            <div className="mx-auto flex h-9 min-w-0 w-full max-w-[760px] items-center overflow-hidden rounded-full border border-border bg-surface sm:h-10">
              <div className="h-full flex-1" />
              <div className="h-full w-12 shrink-0 border-l border-border sm:w-16" />
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <div className="skeleton-placeholder-subtle h-8 w-8 rounded-full sm:h-10 sm:w-10" />
              <div className="skeleton-placeholder-subtle h-8 w-8 rounded-full sm:h-10 sm:w-10" />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1536px] px-4 pb-12 pt-9 sm:px-8 sm:pt-14">
          <div className="mb-6 h-px w-full bg-border" />
          <div className="grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 sm:gap-y-16 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index}>
                <div className="skeleton-placeholder aspect-[16/9] w-full rounded-xl" />
                <div className="mt-3 flex min-w-0 gap-4">
                  <div className="skeleton-placeholder-subtle mt-0.5 h-12 w-12 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-3 pt-0.5">
                    <div className="skeleton-placeholder-subtle h-6 w-full rounded-sm" />
                    <div className="skeleton-placeholder-subtle h-6 w-3/5 rounded-sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useStore() {
  const c = useContext(C);
  if (!c) throw new Error("StoreProvider missing");
  return c;
}
