"use client";
import { useState } from "react";
import { Badge, Button, Card, Field, Modal, PageHeader, inputCls, useToast, fmtDate } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { uid } from "../../../lib/state";
import type { Grade, Role, User } from "../../../lib/types";

export default function Users() {
  const { state, user, update, audit } = useStore();
  const toast = useToast();
  const [role, setRole] = useState<Role | "ALL">("ALL");
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState<User | null>(null);
  const [f, setF] = useState({ name: "", role: "STUDENT" as Role, school: "", grade: "7", teacherId: "" });
  const [childId, setChildId] = useState("");
  if (!user) return null;
  const list = state.users.filter((u) => role === "ALL" || u.role === role);
  const teachers = state.users.filter((u) => u.role === "TEACHER");
  const students = state.users.filter((u) => u.role === "STUDENT");

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 2) { toast("Enter a name.", "error"); return; }
    const t = teachers.find((x) => x.id === f.teacherId);
    const u: User = { id: uid("u"), name: f.name.trim(), role: f.role, email: `${f.name.trim().toLowerCase().replace(/[^a-z]+/g, ".")}@learn2earn.demo`, school: (f.role === "STUDENT" ? (t?.school ?? f.school) : f.school) || undefined, grade: f.role === "STUDENT" ? (Number(f.grade) as Grade) : undefined, teacherId: f.role === "STUDENT" ? t?.id : undefined, childIds: f.role === "PARENT" ? [] : undefined, plan: "FREE", active: true, joinedAt: new Date().toISOString() };
    update((s) => ({ ...s, users: [...s.users, u] })); audit(user.name, `Created ${f.role.toLowerCase()} account: ${u.name}`);
    setOpen(false); setF({ name: "", role: "STUDENT", school: "", grade: "7", teacherId: "" }); toast("Account created.");
  };
  const toggle = (u: User) => { update((s) => ({ ...s, users: s.users.map((x) => (x.id === u.id ? { ...x, active: !x.active } : x)) })); audit(user.name, `${u.active ? "Suspended" : "Reactivated"} ${u.name}`); };

  return (
    <>
      <PageHeader title="Users & schools" sub="Manage student, teacher, parent and school accounts." action={<Button onClick={() => setOpen(true)}>Add account</Button>} />
      <div className="mb-4 flex flex-wrap gap-2">{(["ALL", "STUDENT", "TEACHER", "PARENT", "ADMIN"] as const).map((r) => <button key={r} onClick={() => setRole(r)} className={`min-h-10 rounded-full border px-4 text-sm font-semibold ${role === r ? "border-primary bg-primary text-bg" : "border-border bg-surface text-muted"}`}>{r === "ALL" ? "All" : r[0] + r.slice(1).toLowerCase() + "s"}</button>)}</div>
      <Card className="overflow-x-auto p-0 sm:p-0">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead><tr className="border-b border-border text-xs uppercase tracking-wide text-muted"><th className="p-3">Name</th><th>Role</th><th>School</th><th>Plan</th><th>Joined</th><th className="pr-3">Actions</th></tr></thead>
          <tbody>{list.map((u) => (
            <tr key={u.id} className="border-b border-border/60 last:border-0">
              <td className="p-3"><p className="font-semibold">{u.name}</p><p className="text-xs text-muted">{u.email}{u.grade ? ` · Grade ${u.grade}` : ""}</p></td>
              <td><Badge tone={u.active ? "info" : "error"}>{u.active ? u.role : "SUSPENDED"}</Badge></td><td className="text-muted">{u.school ?? "—"}</td><td>{u.plan}</td><td className="text-muted">{fmtDate(u.joinedAt)}</td>
              <td className="pr-3"><div className="flex flex-wrap gap-1">
                {u.role === "PARENT" && <Button variant="secondary" className="min-h-9 px-3 py-1.5" onClick={() => { setLink(u); setChildId(""); }}>Link child</Button>}
                {u.id !== user.id && <Button variant="ghost" className="min-h-9 px-3 py-1.5" onClick={() => toggle(u)}>{u.active ? "Suspend" : "Reactivate"}</Button>}
              </div></td>
            </tr>))}</tbody>
        </table>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Add account">
        <form onSubmit={create} className="space-y-3" noValidate>
          <Field label="Full name">{(i) => <input id={i} className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />}</Field>
          <Field label="Role">{(i) => <select id={i} className={inputCls} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })}>{(["STUDENT", "TEACHER", "PARENT", "ADMIN"] as Role[]).map((r) => <option key={r}>{r}</option>)}</select>}</Field>
          {f.role === "STUDENT" ? (<>
            <Field label="Grade">{(i) => <select id={i} className={inputCls} value={f.grade} onChange={(e) => setF({ ...f, grade: e.target.value })}>{[7, 8, 9].map((g) => <option key={g}>{g}</option>)}</select>}</Field>
            <Field label="Teacher">{(i) => <select id={i} className={inputCls} value={f.teacherId} onChange={(e) => setF({ ...f, teacherId: e.target.value })}><option value="">None</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.school}</option>)}</select>}</Field>
          </>) : f.role === "TEACHER" ? <Field label="School">{(i) => <input id={i} className={inputCls} value={f.school} onChange={(e) => setF({ ...f, school: e.target.value })} />}</Field> : null}
          <div className="flex gap-2"><Button type="submit">Create</Button><Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button></div>
        </form>
      </Modal>
      <Modal open={!!link} onClose={() => setLink(null)} title={`Link a child to ${link?.name ?? ""}`}>
        <div className="space-y-3">
          <Field label="Learner">{(i) => <select id={i} className={inputCls} value={childId} onChange={(e) => setChildId(e.target.value)}><option value="">Choose…</option>{students.map((s) => <option key={s.id} value={s.id}>{s.name} (Grade {s.grade})</option>)}</select>}</Field>
          <div className="flex gap-2"><Button onClick={() => { if (!link || !childId) return; update((s) => ({ ...s, users: s.users.map((x) => (x.id === link.id ? { ...x, childIds: [...new Set([...(x.childIds ?? []), childId])] } : x)) })); audit(user.name, `Linked parent ${link.name} to learner`); toast("Linked."); setLink(null); }}>Link</Button><Button variant="ghost" onClick={() => setLink(null)}>Cancel</Button></div>
        </div>
      </Modal>
    </>
  );
}
