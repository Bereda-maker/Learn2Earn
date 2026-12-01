"use client";
import { useState } from "react";
import { Badge, Button, Card, Field, PageHeader, fmtKes, inputCls, useToast } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import type { Subscription } from "../../../lib/types";

export default function Subscriptions() {
  const { state, user, update, audit } = useStore();
  const toast = useToast();
  const [prices, setPrices] = useState<Record<string, string>>(Object.fromEntries(state.plans.map((p) => [p.id, String(p.priceKes)])));
  if (!user) return null;
  const save = () => {
    const bad = state.plans.some((p) => !(Number.isInteger(Number(prices[p.id])) && Number(prices[p.id]) >= 0));
    if (bad) { toast("Prices must be whole numbers, 0 or more.", "error"); return; }
    update((s) => ({ ...s, plans: s.plans.map((p) => ({ ...p, priceKes: Number(prices[p.id]) })) })); audit(user.name, "Updated plan prices"); toast("Prices saved.");
  };
  const setStatus = (sub: Subscription, status: Subscription["status"]) => { update((s) => ({ ...s, subscriptions: s.subscriptions.map((x) => (x.id === sub.id ? { ...x, status } : x)) })); audit(user.name, `Set ${sub.holder} subscription to ${status}`); };
  return (
    <>
      <PageHeader title="Subscriptions" sub="Plans for students and schools. Prices are illustrative until agreed during the pilot; payments are not connected." />
      <div className="grid gap-4 md:grid-cols-3">{state.plans.map((p) => (
        <Card key={p.id}><h2 className="font-bold">{p.name}</h2><p className="text-sm text-muted">{p.interval === "FREE" ? "No charge" : `per ${p.interval === "TERM" ? "term" : "year"}`} · currently {fmtKes(p.priceKes)}</p>
          <div className="mt-3"><Field label="Price (KES)">{(i) => <input id={i} type="number" min={0} disabled={p.id === "FREE"} className={inputCls} value={prices[p.id]} onChange={(e) => setPrices({ ...prices, [p.id]: e.target.value })} />}</Field></div></Card>))}</div>
      <Button className="mt-3" onClick={save}>Save prices</Button>
      <Card className="mt-6 overflow-x-auto p-0 sm:p-0">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead><tr className="border-b border-border text-xs uppercase tracking-wide text-muted"><th className="p-3">Subscriber</th><th>Plan</th><th>Status</th><th>Renews</th><th className="pr-3">Change</th></tr></thead>
          <tbody>{state.subscriptions.map((s) => (
            <tr key={s.id} className="border-b border-border/60 last:border-0"><td className="p-3 font-semibold">{s.holder}</td><td>{s.planId}</td><td><Badge tone={s.status === "ACTIVE" ? "success" : s.status === "TRIAL" ? "info" : "error"}>{s.status}</Badge></td><td className="text-muted">{s.renews}</td>
              <td className="pr-3"><select aria-label={`Status for ${s.holder}`} className={`${inputCls} min-h-9 py-1`} value={s.status} onChange={(e) => setStatus(s, e.target.value as Subscription["status"])}>{["ACTIVE", "TRIAL", "EXPIRED"].map((x) => <option key={x}>{x}</option>)}</select></td></tr>))}</tbody>
        </table>
      </Card>
    </>
  );
}
