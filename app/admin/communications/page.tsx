"use client";
import { useState } from "react";
import { Badge, Button, Card, EmptyState, Field, PageHeader, inputCls, useToast, ago } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { uid } from "../../../lib/state";
import type { Announcement } from "../../../lib/types";

export default function Communications() {
  const { state, user, update, audit } = useStore();
  const toast = useToast();
  const [f, setF] = useState({ title: "", body: "", audience: "ALL" as Announcement["audience"] });
  if (!user) return null;
  const post = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.title.trim().length < 3 || f.body.trim().length < 5) { toast("Add a title and message.", "error"); return; }
    update((s) => ({ ...s, announcements: [{ id: uid("an"), at: new Date().toISOString(), title: f.title.trim(), body: f.body.trim(), audience: f.audience }, ...s.announcements] }));
    audit(user.name, `Posted announcement: ${f.title.trim()}`); setF({ title: "", body: "", audience: "ALL" }); toast("Announcement posted.");
  };
  return (
    <>
      <PageHeader title="Announcements & support" sub="Share news with users and answer their questions." />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <form onSubmit={post} className="space-y-3" noValidate>
              <h2 className="font-bold">New announcement</h2>
              <Field label="Audience">{(i) => <select id={i} className={inputCls} value={f.audience} onChange={(e) => setF({ ...f, audience: e.target.value as Announcement["audience"] })}><option value="ALL">Everyone</option><option value="STUDENT">Learners</option><option value="TEACHER">Teachers</option><option value="PARENT">Parents</option></select>}</Field>
              <Field label="Title">{(i) => <input id={i} className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field>
              <Field label="Message">{(i) => <textarea id={i} rows={3} className={inputCls} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />}</Field>
              <Button type="submit">Post</Button>
            </form>
          </Card>
          {state.announcements.map((a) => <Card key={a.id}><div className="flex items-start justify-between gap-2"><div><p className="font-semibold">{a.title}</p><p className="text-sm text-muted">{a.body}</p><p className="mt-1 text-xs text-muted">{ago(a.at)}</p></div><div className="flex flex-col items-end gap-1"><Badge>{a.audience}</Badge><button className="text-xs font-semibold text-error" onClick={() => update((s) => ({ ...s, announcements: s.announcements.filter((x) => x.id !== a.id) }))}>Delete</button></div></div></Card>)}
        </div>
        <div className="space-y-3">
          <h2 className="font-bold">Support inbox</h2>
          {state.support.length === 0 ? <EmptyState title="No messages" /> : state.support.map((m) => (
            <Card key={m.id}><div className="flex items-start justify-between gap-2"><div><p className="font-semibold">{m.name} <span className="text-xs font-normal text-muted">{m.email}</span></p><p className="mt-1 text-sm">{m.message}</p><p className="mt-1 text-xs text-muted">{ago(m.at)}</p></div>
              <Button variant={m.resolved ? "ghost" : "secondary"} className="min-h-9 px-3 py-1.5" onClick={() => { update((s) => ({ ...s, support: s.support.map((x) => (x.id === m.id ? { ...x, resolved: !x.resolved } : x)) })); audit(user.name, `${m.resolved ? "Reopened" : "Resolved"} support message from ${m.name}`); }}>{m.resolved ? "Reopen" : "Resolve"}</Button></div></Card>))}
        </div>
      </div>
    </>
  );
}
