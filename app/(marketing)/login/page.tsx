"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ClipboardCheck, GraduationCap, Heart, ShieldCheck } from "lucide-react";
import { Button, Card, Field, inputCls, useToast } from "../../../components/ui";
import { Wordmark } from "../../../components/Logo";
import { useStore } from "../../../lib/store";
import { homeFor } from "../../../components/MarketingShell";
import { getSupabase } from "../../../lib/supabase";
import type { Grade, Role } from "../../../lib/types";

const ROLE_META: Record<Role, { label: string; icon: typeof GraduationCap }> = {
  STUDENT: { label: "Learners", icon: GraduationCap },
  TEACHER: { label: "Teachers", icon: ClipboardCheck },
  PARENT: { label: "Parents", icon: Heart },
  ADMIN: { label: "Administrator", icon: ShieldCheck },
};

function LoginInner() {
  const { user, backendConfigured } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const inviteToken = params.get("invite") ?? "";
  const [form, setForm] = useState({ name: "", email: "", password: "", grade: "7", school: "", guardianEmail: "", consent: false });

  useEffect(() => {
    if (params.get("mode") === "signup" || inviteToken) setMode("signup");
  }, [params, inviteToken]);
  useEffect(() => { if (user) router.replace(homeFor(user.role)); }, [user, router]);

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setNotice("");
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase.auth.signInWithPassword({ email: form.email.trim(), password: form.password });
      if (error) throw error;
      if (!data.user) throw new Error("Sign-in could not be completed.");
      const { data: profile, error: profileError } = await supabase.from("profiles").select("role,active").eq("id", data.user.id).maybeSingle();
      if (profileError) throw profileError;
      if (!profile || profile.active === false) {
        await supabase.auth.signOut();
        throw new Error("This account is not active yet. Contact the Learn2Earn administrator.");
      }
      router.replace(homeFor(profile.role));
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not sign in. Check your email and password.", "error");
    } finally { setBusy(false); }
  };

  const signUp = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.name.trim().length < 2) { toast("Please enter your full name.", "error"); return; }
    if (form.password.length < 10) { toast("Use a password with at least 10 characters.", "error"); return; }
    if (!form.consent) { toast("A parent or guardian must confirm consent before the learner account is created.", "error"); return; }
    if (!form.guardianEmail.trim() && !inviteToken) { toast("Enter a parent or guardian email address.", "error"); return; }
    setBusy(true); setNotice("");
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(), password: form.password,
        options: { data: {
          full_name: form.name.trim(), grade: Number(form.grade) as Grade, school: form.school.trim() || null,
          guardian_email: form.guardianEmail.trim().toLowerCase() || null, parental_consent: true,
          ...(inviteToken ? { invite_token: inviteToken } : {}),
        } },
      });
      if (error) throw error;
      if (!data.session) {
        setNotice("Check your email for a verification link. After verifying, sign in here with your new password.");
        setMode("login");
      } else if (data.user) {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
        router.replace(homeFor(profile?.role ?? "STUDENT"));
      }
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not create the account. Please check the details and try again.", "error");
    } finally { setBusy(false); }
  };

  if (!backendConfigured) return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Card><h1 className="text-2xl font-extrabold">Live service setup is incomplete</h1><p className="mt-3 text-sm leading-6 text-muted">The Learn2Earn app is connected to Supabase in production. For a local run, set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in <code>.env.local</code>, then restart Next.js.</p><p className="mt-3 text-sm text-muted">No sample-account bypass is available: sign-in and role access are handled by Supabase Auth and database policies.</p><Link href="/" className="mt-5 inline-block font-bold text-primary">Back to Learn2Earn</Link></Card>
    </div>
  );

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:py-14 lg:grid-cols-2">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">{mode === "login" ? "Sign in to " : "Create your account at "}<Wordmark className="text-primary" /></h1>
        <p className="mt-3 leading-7 text-muted">Use your verified email account. Your role and learning records are protected by Supabase authentication and row-level database policies.</p>
        <div className="mt-5 inline-flex rounded-full border border-border bg-surface p-1" role="tablist" aria-label="Sign in or sign up">
          {(["login", "signup"] as const).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setNotice(""); }} className={`rounded-full px-4 py-2 text-sm font-semibold ${mode === m ? "bg-primary text-bg" : "text-muted"}`}>{m === "login" ? "Sign in" : inviteToken ? "Accept invitation" : "Create learner account"}</button>
          ))}
        </div>
        <div className="mt-6 space-y-3 text-sm text-muted">
          {(Object.keys(ROLE_META) as Role[]).map((role) => { const { label, icon: Icon } = ROLE_META[role]; return <p key={role} className="flex items-center gap-2"><Icon size={17} className="text-primary" aria-hidden /> {label}: access is assigned by a Learn2Earn administrator.</p>; })}
        </div>
        <p className="mt-6 text-xs leading-5 text-muted">Learner signup requires a parent/guardian consent confirmation. Do not include sensitive personal details in lesson work or uploads.</p>
      </div>

      <Card>
        {notice && <div role="status" className="mb-4 rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm leading-6">{notice}</div>}
        {mode === "login" ? (
          <form onSubmit={signIn} className="space-y-4" noValidate>
            <h2 className="text-lg font-bold">Sign in</h2>
            <Field label="Email address">{(id) => <input id={id} className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" autoComplete="email" required />}</Field>
            <Field label="Password">{(id) => <input id={id} className={inputCls} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" autoComplete="current-password" required />}</Field>
            <Button type="submit" className="w-full" loading={busy}>Sign in securely</Button>
            <p className="text-xs text-muted">New learner? <button type="button" onClick={() => setMode("signup")} className="font-bold text-primary">Create an account</button></p>
          </form>
        ) : (
          <form onSubmit={signUp} className="space-y-4" noValidate>
            <h2 className="text-lg font-bold">{inviteToken ? "Accept your invitation" : "Create a learner account"}</h2>
            {inviteToken && <p className="rounded-xl bg-primary/5 p-3 text-sm text-muted">This invitation is tied to the email address entered below and expires after seven days.</p>}
            <Field label="Full name">{(id) => <input id={id} className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" required />}</Field>
            <Field label="Email address">{(id) => <input id={id} className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" autoComplete="email" required />}</Field>
            <Field label="Password" hint="At least 10 characters.">{(id) => <input id={id} className={inputCls} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" autoComplete="new-password" minLength={10} required />}</Field>
            {!inviteToken && <>
              <Field label="Grade">{(id) => <select id={id} className={inputCls} value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}>{[7, 8, 9].map((g) => <option key={g} value={g}>Grade {g}</option>)}</select>}</Field>
              <Field label="School (optional)">{(id) => <input id={id} className={inputCls} value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} autoComplete="organization" />}</Field>
            </>}
            <Field label={inviteToken ? "Parent or guardian email (for learner accounts)" : "Parent or guardian email"} hint={inviteToken ? "Required for learner invitations; optional for invited adults." : undefined}>{(id) => <input id={id} className={inputCls} value={form.guardianEmail} onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })} type="email" autoComplete="email" required={!inviteToken} />}</Field>
            <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-1 h-4 w-4" /><span>I confirm a parent or guardian has given permission for this learner account, or I am an adult accepting an invitation.</span></label>
            <Button type="submit" className="w-full" loading={busy}>{inviteToken ? "Accept invitation" : "Create account and start learning"}</Button>
            <p className="text-xs leading-5 text-muted">Student accounts default to the Free plan. Teacher, parent and administrator access is issued through an invitation; it cannot be selected or self-assigned here.</p>
          </form>
        )}
      </Card>
    </div>
  );
}

export default function Login() {
  return <Suspense fallback={<div className="p-10 text-center text-sm text-muted">Loading…</div>}><LoginInner /></Suspense>;
}
