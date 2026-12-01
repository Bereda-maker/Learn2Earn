"use client";
import Link from "next/link";
import { Badge, Card, EmptyState, LevelBadge, PageHeader, ago } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { activeInLast, bestAttemptsByLesson, lastActive, strandProgress, supportFlag, teacherLearners, totalPoints } from "../../../lib/derive";
import { levelFor } from "../../../lib/scoring";

export default function Learners() {
  const { state, user } = useStore();
  if (!user) return null;
  const learners = teacherLearners(state, user.id);
  return (
    <>
      <PageHeader title="Learners" sub="Participation, performance and progress for your class." />
      {learners.length === 0 ? <EmptyState title="No learners assigned yet" body="An administrator can assign learners to you." /> : (
        <Card className="overflow-x-auto p-0 sm:p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead><tr className="border-b border-border text-xs uppercase tracking-wide text-muted"><th className="p-3">Learner</th><th>Grade</th><th>Active (7d)</th><th>Lessons</th><th>Overall</th><th>Points</th><th>Last active</th><th className="pr-3">Status</th></tr></thead>
            <tbody>{learners.map((l) => {
              const prog = strandProgress(state, l.id).filter((p) => p.avg !== null);
              const overall = prog.length ? Math.round(prog.reduce((t, p) => t + (p.avg ?? 0), 0) / prog.length) : null;
              const flag = supportFlag(state, l); const la = lastActive(state, l.id);
              return (
                <tr key={l.id} className="border-b border-border/60 last:border-0">
                  <td className="p-3"><Link href={`/teacher/learners/${l.id}`} className="font-semibold hover:text-primary">{l.name}</Link></td>
                  <td>{l.grade}</td><td className="tabular-nums">{activeInLast(state, l.id, 7)} days</td><td className="tabular-nums">{bestAttemptsByLesson(state.attempts, l.id).size}</td>
                  <td>{overall === null ? "—" : <span className="flex items-center gap-1.5">{overall}% <LevelBadge level={levelFor(overall)} /></span>}</td>
                  <td className="tabular-nums">{totalPoints(state, l.id)}</td><td className="text-muted">{la ? ago(la) : "never"}</td>
                  <td className="pr-3">{flag.needsSupport ? <Badge tone="warning">Check in</Badge> : <Badge tone="success">On track</Badge>}</td>
                </tr>); })}</tbody>
          </table>
        </Card>
      )}
    </>
  );
}
