"use client";
import { useState } from "react";
import { Badge, Button, Card, Field, Modal, PageHeader, inputCls, useToast, fmtDate } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { createInvite } from "../../../lib/invitations";
import type { Grade, Role, User } from "../../../lib/types";

export default function Users() {
  const { state, user, update, audit, backendConfigured } = useStore();
  const toast = useToast();
  const [role, setRole] = useState<Role | "ALL">("ALL");
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState<User | null>(null);
  const [inviteUrl, setInviteUrl] = useState("");
  const [inviteBusy, setInviteBusy] = useState(false);
  const [f, setF] = useState({ name: "", email: "", role: "STUDENT" as Role, school: "", grade: "7", teacherId: "", linkedStudentId: "" });
  const [childId, setChildId] = useState("");
  if (!user) return null;
  const list = state.users.filter((u) => role === "ALL" || u.role === role);
  const teachers = state.users.filter((u) => u.role === "TEACHER");
  const students = state.users.filter((u) => u.role === "STUDENT");

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(f.email)) { toast("Enter a name and valid email address.", "error"); return; }
    if (!backendConfigured) { toast("Supabase is not configured.", "error"); return; }
    const t = teachers.find((x) => x.id === f.teacherId);
    setInviteBusy(true); setInviteUrl("");
    try {
      const url = await createInvite({ name: f.name, email: f.email, role: f.role, school: f.role === "STUDENT" ? (t?.school ?? f.school) : f.school, grade: f.role === "STUDENT" ? Number(f.grade) as Grade : undefined, teacherId: f.role === "STUDENT" ? t?.id : undefined, linkedStudentId: f.role === "PARENT" ? f.linkedStudentId || undefined : undefined, invitedBy: user.id });
      setInviteUrl(url); audit(user.name, `Issued ${f.role.toLowerCase()} invitation for ${f.email.trim().toLowerCase()}`); toast("Invitation created. Copy and send the link to the invited user.");
    } catch (error) { toast(error instanceof Error ? error.message : "Invitation could not be created.", "error"); }
    finally { setInviteBusy(false); }
  };
  const toggle = (u: User) => { update((s) => ({ ...s, users: s.users.map((x) => (x.id === u.id ? { ...x, active: !x.active } : x)) })); audit(user.name, `${u.active ? "Suspended" : "Reactivated"} ${u.name}`); };

  return (
    <>
      <PageHeader title="Users & schools" sub="Manage registered accounts and issue secure, expiring invitations." action={<Button onClick={() => { setInviteUrl(""); setOpen(true); }}>Invite account</Button>} />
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

      <Modal open={open} onClose={() => setOpen(false)} title="Invite account">
        <form onSubmit={create} className="space-y-3" noValidate>
          <p className="text-sm leading-6 text-muted">Invitations are tied to the email address, expire after seven days and can be used once. Account access begins after the invitee verifies their email.</p>
          <Field label="Full name">{(i) => <input id={i} className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />}</Field>
          <Field label="Email address">{(i) => <input id={i} type="email" className={inputCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" required />}</Field>
          <Field label="Role">{(i) => <select id={i} className={inputCls} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })}>{(["STUDENT", "TEACHER", "PARENT", "ADMIN"] as Role[]).map((r) => <option key={r}>{r}</option>)}</select>}</Field>
          {f.role === "STUDENT" ? (<>
            <Field label="Grade">{(i) => <select id={i} className={inputCls} value={f.grade} onChange={(e) => setF({ ...f, grade: e.target.value })}>{[7, 8, 9].map((g) => <option key={g}>{g}</option>)}</select>}</Field>
            <Field label="Teacher">{(i) => <select id={i} className={inputCls} value={f.teacherId} onChange={(e) => setF({ ...f, teacherId: e.target.value })}><option value="">None</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.school}</option>)}</select>}</Field>
          </>) : <>
            <Field label="School (optional)">{(i) => <input id={i} className={inputCls} value={f.school} onChange={(e) => setF({ ...f, school: e.target.value })} />}</Field>
            {f.role === "PARENT" && <Field label="Link learner (optional)">{(i) => <select id={i} className={inputCls} value={f.linkedStudentId} onChange={(e) => setF({ ...f, linkedStudentId: e.target.value })}><option value="">Link later</option>{students.map((s) => <option key={s.id} value={s.id}>{s.name} (Grade {s.grade})</option>)}</select>}</Field>}
          </>}
          <div className="flex gap-2"><Button type="submit" loading={inviteBusy}>Create invitation</Button><Button type="button" variant="ghost" onClick={() => setOpen(false)}>Close</Button></div>
          {inviteUrl && <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3"><p className="text-sm font-semibold">Invitation link</p><input readOnly value={inviteUrl} className={inputCls} onFocus={(e) => e.currentTarget.select()} /><Button type="button" variant="secondary" onClick={async () => { try { await navigator.clipboard.writeText(inviteUrl); toast("Invitation link copied."); } catch { toast("Select and copy the invitation link above.", "error"); } }}>Copy invitation link</Button></div>}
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
