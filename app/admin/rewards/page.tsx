"use client";
import { useState } from "react";
import { Button, Card, Field, PageHeader, inputCls, useToast, fmtDate } from "../../../components/ui";
import { BADGES } from "../../../lib/badges";
import { BADGE_ICONS } from "../../../components/icons";
import { useStore } from "../../../lib/store";
import { userById } from "../../../lib/derive";
import type { PointRules } from "../../../lib/types";

const FIELDS: { key: keyof PointRules; label: string; hint: string }[] = [
  { key: "completion", label: "First completion", hint: "Points for completing an assessment the first time" },
  { key: "perTenPercent", label: "Per 10% scored", hint: "Extra points for each 10% scored on a first attempt" },
  { key: "improvement", label: "Improvement bonus", hint: "Retake raises the best score by 10+ points" },
  { key: "practicalApproved", label: "Practical approved", hint: "Teacher approves a practical upload" },
];

export default function Rewards() {
  const { state, user, update, audit } = useStore();
  const toast = useToast();
  const [rules, setRules] = useState<Record<keyof PointRules, string>>({ ...Object.fromEntries(Object.entries(state.rules).map(([k, v]) => [k, String(v)])) } as Record<keyof PointRules, string>);
  if (!user) return null;
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const next = Object.fromEntries(FIELDS.map((f) => [f.key, Number(rules[f.key])])) as PointRules;
    if (Object.values(next).some((n) => !Number.isInteger(n) || n < 0 || n > 100)) { toast("Use whole numbers from 0 to 100.", "error"); return; }
    update((s) => ({ ...s, rules: next })); audit(user.name, "Updated point rules"); toast("Rules saved. They apply to future activity only.");
  };
  const recent = [...state.ledger].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 10);
  return (
    <>
      <PageHeader title="Points & badges" sub="Rewards recognise understanding and improvement. Opening or watching a lesson never earns points." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <form onSubmit={save} className="space-y-3" noValidate>
            <h2 className="font-bold">Point rules</h2>
            {FIELDS.map((f) => <Field key={f.key} label={f.label} hint={f.hint}>{(i) => <input id={i} type="number" min={0} max={100} className={inputCls} value={rules[f.key]} onChange={(e) => setRules({ ...rules, [f.key]: e.target.value })} />}</Field>)}
            <Button type="submit">Save rules</Button>
          </form>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold">Recent point awards</h2>
          <ul className="space-y-2 text-sm">{recent.map((p) => <li key={p.id} className="flex justify-between gap-3 rounded-xl bg-bg px-3 py-2"><span className="min-w-0 truncate">{userById(state, p.userId)?.name} · {p.reason}</span><span className="shrink-0 text-muted">{fmtDate(p.at)} <strong className="text-primary">+{p.points}</strong></span></li>)}</ul>
        </Card>
      </div>
      <h2 className="mb-3 mt-6 font-bold">Badge catalogue</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{BADGES.map((b) => { const I = BADGE_ICONS[b.icon]; const n = state.awards.filter((a) => a.badgeId === b.id).length; return (
        <Card key={b.id} className="flex gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent text-[#2a1800]">{I && <I size={20} aria-hidden />}</span><div><p className="font-bold">{b.name}</p><p className="text-sm text-muted">{b.desc}</p><p className="mt-1 text-xs font-semibold text-primary">Awarded {n} time{n === 1 ? "" : "s"}</p></div></Card>); })}</div>
      <p className="mt-3 text-xs text-muted">Badge criteria are defined in code (lib/badges.ts); new badges require a developer change.</p>
    </>
  );
}
