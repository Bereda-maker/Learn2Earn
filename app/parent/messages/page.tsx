"use client";
import { Card, EmptyState, PageHeader, Badge, ago } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { userById } from "../../../lib/derive";

export default function Messages() {
  const { state, user } = useStore();
  if (!user) return null;
  const kids = new Set(user.childIds ?? []);
  const fb = state.feedback.filter((f) => kids.has(f.toId)).sort((a, b) => b.at.localeCompare(a.at));
  const uploads = state.uploads.filter((u) => kids.has(u.userId) && u.status !== "PENDING");
  return (
    <>
      <PageHeader title="Updates from the teacher" sub="Feedback and recommendations about your child's agricultural learning." />
      {fb.length === 0 ? <EmptyState title="No updates yet" /> : <div className="space-y-3">{fb.map((f) => (
        <Card key={f.id}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted"><span>About <strong className="text-text">{userById(state, f.toId)?.name}</strong> · from {userById(state, f.fromId)?.name}</span><span>{ago(f.at)}</span></div>
          <p className="mt-2 text-sm leading-6">{f.message}</p>
          {f.recommendation && <p className="mt-2 text-sm text-primary"><strong>Recommended:</strong> {f.recommendation}</p>}
        </Card>))}</div>}
      {uploads.length > 0 && <p className="mt-5 text-sm text-muted"><Badge tone="info">{uploads.length}</Badge> practical upload{uploads.length > 1 ? "s" : ""} reviewed so far.</p>}
    </>
  );
}
