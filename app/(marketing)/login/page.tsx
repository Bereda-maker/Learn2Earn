"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ClipboardCheck, GraduationCap, Heart, RotateCcw, ShieldCheck } from "lucide-react";
import { Button, Card, Field, inputCls, useToast } from "../../../components/ui";
import { Wordmark } from "../../../components/Logo";
import { useStore } from "../../../lib/store";
import { homeFor } from "../../../components/MarketingShell";
import { uid } from "../../../lib/state";
import type { Grade, Role, User } from "../../../lib/types";

const ROLE_META: Record<Role, { label: string; icon: typeof GraduationCap }> = {
  STUDENT: { label: "Learners", icon: GraduationCap },
  TEACHER: { label: "Teachers", icon: ClipboardCheck },
  PARENT: { label: "Parents", icon: Heart },
  ADMIN: { label: "Administrator", icon: ShieldCheck },
};

function LoginInner() {
  const { state, login, update, resetDemo } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [mode, setMode] = useState<"login" | "signup">("login");
  useEffect(() => { if (params.get("mode") === "signup") setMode("signup"); }, [params]);

  const schools = [...new Set(state.users.map((u) => u.school).filter((s): s is string => !!s))];
  const [form, setForm] = useState({ name: "", grade: "7", school: schools[0] ?? "", consent: false });

  const enter = (id: string, role: Role) => { login(id); router.push(homeFor(role)); };

  const signUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) { toast("Please enter your name.", "error"); return; }
    if (!form.consent) { toast("A parent or guardian must agree before an account is created.", "error"); return; }
    const teacher = state.users.find((u) => u.role === "TEACHER" && u.school === form.school);
    const user: User = {
      id: uid("u"), name: form.name.trim(), role: "STUDENT", email: `${form.name.trim().toLowerCase().replace(/[^a-z]+/g, ".")}@learn2earn.demo`, school: form.school || undefined,
      grade: Number(form.grade) as Grade, teacherId: teacher?.id, plan: "FREE", active: true, joinedAt: new Date().toISOString(),
    };
    update((s) => ({ ...s, users: [...s.users, user] }));
    enter(user.id, "STUDENT");
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:py-14 lg:grid-cols-2">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Welcome to <Wordmark className="text-primary" /></h1>
        <p className="mt-3 leading-7 text-muted">This is a demo release. Choose a sample account to explore each dashboard — no password needed — or create a learner account.</p>
        <div className="mt-5 inline-flex rounded-full border border-border bg-surface p-1" role="tablist" aria-label="Sign in or sign up">
          {(["login", "signup"] as const).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`rounded-full px-4 py-2 text-sm font-semibold ${mode === m ? "bg-primary text-bg" : "text-muted"}`}>{m === "login" ? "Sample accounts" : "Create learner account"}</button>
          ))}
        </div>
        <button type="button" onClick={() => { if (confirm("Reset all demo data back to the original samples?")) { resetDemo(); toast("Demo data reset."); } }} className="mt-5 flex items-center gap-2 text-xs font-semibold text-muted hover:text-primary"><RotateCcw size={14} aria-hidden /> Reset demo data</button>
      </div>

      {mode === "login" ? (
        <div className="space-y-4">
          {(["STUDENT", "TEACHER", "PARENT", "ADMIN"] as Role[]).map((role) => {
            const { label, icon: Icon } = ROLE_META[role];
            const users = state.users.filter((u) => u.role === role && u.active);
            return (
              <Card key={role}>
                <h2 className="mb-3 flex items-center gap-2 font-bold"><Icon size={18} className="text-primary" aria-hidden /> {label}</h2>
                <div className="flex flex-wrap gap-2">
                  {users.map((u) => (
                    <button key={u.id} onClick={() => enter(u.id, role)} className="min-h-11 rounded-xl border border-border bg-bg px-3 py-2 text-left text-sm transition hover:border-primary hover:bg-primary/5">
                      <span className="block font-semibold">{u.name}</span>
                      <span className="block text-xs text-muted">{u.grade ? `Grade ${u.grade}` : u.school ?? "Platform"}</span>
                    </button>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <form onSubmit={signUp} className="space-y-4" noValidate>
            <h2 className="text-lg font-bold">Create a learner account</h2>
            <Field label="Full name">{(id) => <input id={id} className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />}</Field>
            <Field label="Grade">{(id) => <select id={id} className={inputCls} value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}>{[7, 8, 9].map((g) => <option key={g} value={g}>Grade {g}</option>)}</select>}</Field>
            <Field label="School">{(id) => <select id={id} className={inputCls} value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })}>{schools.map((s) => <option key={s}>{s}</option>)}</select>}</Field>
            <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-1 h-4 w-4" /><span>I am a parent or guardian, or I have a parent or guardian&apos;s permission to create this account.</span></label>
            <Button type="submit" className="w-full">Create account and start learning</Button>
            <p className="text-xs text-muted">New accounts start on the Free plan. Parents can be linked by an administrator.</p>
          </form>
        </Card>
      )}
    </div>
  );
}

export default function Login() {
  return <Suspense fallback={<div className="p-10 text-center text-sm text-muted">Loading…</div>}><LoginInner /></Suspense>;
}
