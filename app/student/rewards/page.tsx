"use client";
import { Lock } from "lucide-react";
import { Card, PageHeader, Stat, fmtDate, cx } from "../../../components/ui";
import { BADGE_ICONS } from "../../../components/icons";
import { BADGES } from "../../../lib/badges";
import { useStore } from "../../../lib/store";
import { totalPoints } from "../../../lib/derive";

export default function Rewards() {
  const { state, user } = useStore();
  if (!user) return null;
  const earned = new Map(state.awards.filter((a) => a.userId === user.id).map((a) => [a.badgeId, a.at]));
  const ledger = state.ledger.filter((p) => p.userId === user.id).sort((a, b) => b.at.localeCompare(a.at));
  const r = state.rules;
  return (
    <>
      <PageHeader title="Rewards" sub="Points and badges celebrate understanding and improvement — not just watching." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Total points" value={totalPoints(state, user.id)} /><Stat label="Badges earned" value={`${earned.size}/${BADGES.length}`} /></div>
      <h2 className="mb-3 mt-6 font-bold">Badges</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BADGES.map((b) => { const Icon = BADGE_ICONS[b.icon]; const at = earned.get(b.id); return (
          <Card key={b.id} className={cx("flex gap-3", !at && "opacity-60")}>
            <span className={cx("grid h-12 w-12 shrink-0 place-items-center rounded-2xl", at ? "bg-accent text-[#2a1800]" : "bg-border text-muted")}>{at && Icon ? <Icon size={22} aria-hidden /> : <Lock size={20} aria-hidden />}</span>
            <div><p className="font-bold">{b.name}</p><p className="text-sm text-muted">{b.desc}</p><p className="mt-1 text-xs font-semibold text-primary">{at ? `Earned ${fmtDate(at)}` : "Locked"}</p></div>
          </Card>); })}
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-bold">How points work</h2>
          <ul className="space-y-2 text-sm leading-6 text-muted">
            <li>Finish an assessment for the first time: <strong className="text-text">{r.completion} points</strong>, plus <strong className="text-text">{r.perTenPercent} per 10%</strong> you score.</li>
            <li>Raise your score by 10 points or more on a retake: <strong className="text-text">{r.improvement} points</strong>.</li>
            <li>Teacher approves a practical: <strong className="text-text">{r.practicalApproved} points</strong>.</li>
            <li>Opening or watching a lesson: <strong className="text-text">0 points</strong>.</li>
          </ul>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold">Points history</h2>
          {ledger.length === 0 ? <p className="text-sm text-muted">No points yet.</p> : <ul className="space-y-2 text-sm">{ledger.map((p) => <li key={p.id} className="flex justify-between gap-3 rounded-xl bg-bg px-3 py-2"><span className="min-w-0 truncate">{p.reason}</span><span className="shrink-0 font-bold text-primary">+{p.points}</span></li>)}</ul>}
        </Card>
      </div>
    </>
  );
}
