"use client";
import Link from "next/link";
import { BookOpen, ClipboardCheck, Users, Wallet } from "lucide-react";
import { Card, PageHeader, Stat, Progress } from "../../components/ui";
import { useStore } from "../../lib/store";
import { activeInLast } from "../../lib/derive";
import { STRANDS } from "../../lib/content";

export default function AdminOverview() {
  const { state } = useStore();
  const students = state.users.filter((u) => u.role === "STUDENT");
  const active = students.filter((s) => activeInLast(state, s.id, 7) > 0).length;
  const schools = new Set(state.users.map((u) => u.school).filter(Boolean)).size;
  const week = Date.now() - 7 * 86_400_000;
  const recent = state.attempts.filter((a) => new Date(a.at).getTime() > week);
  const max = Math.max(1, ...STRANDS.map((s) => state.attempts.filter((a) => a.strand === s.id).length));
  return (
    <>
      <PageHeader title="Platform overview" sub="Accounts, content and learner engagement at a glance." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Users" value={state.users.length} hint={`${students.length} learners · ${schools} schools`} icon={<Users size={18} />} />
        <Stat label="Active learners (7d)" value={`${active}/${students.length}`} />
        <Stat label="Published lessons" value={state.lessons.filter((l) => l.status === "PUBLISHED").length} hint={`${state.lessons.filter((l) => l.status === "DRAFT").length} drafts`} icon={<BookOpen size={18} />} />
        <Stat label="Assessments (7d)" value={recent.length} icon={<ClipboardCheck size={18} />} />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-bold">Assessment activity by focus area</h2>
          <div className="space-y-3">{STRANDS.map((s) => { const n = state.attempts.filter((a) => a.strand === s.id).length; return <div key={s.id}><div className="mb-1 flex justify-between text-sm"><span>{s.name}</span><span className="tabular-nums text-muted">{n}</span></div><Progress value={(n / max) * 100} label={s.name} tone="accent" /></div>; })}</div>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold">Needs attention</h2>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between"><span>Open support messages</span><Link href="/admin/communications" className="font-bold text-primary">{state.support.filter((s) => !s.resolved).length}</Link></li>
            <li className="flex justify-between"><span>Practicals awaiting teacher review</span><span className="font-bold">{state.uploads.filter((u) => u.status === "PENDING").length}</span></li>
            <li className="flex justify-between"><span>Draft lessons</span><Link href="/admin/content" className="font-bold text-primary">{state.lessons.filter((l) => l.status === "DRAFT").length}</Link></li>
            <li className="flex justify-between"><span>Trial subscriptions</span><Link href="/admin/subscriptions" className="flex items-center gap-1 font-bold text-primary"><Wallet size={14} aria-hidden />{state.subscriptions.filter((s) => s.status === "TRIAL").length}</Link></li>
          </ul>
        </Card>
      </div>
    </>
  );
}
