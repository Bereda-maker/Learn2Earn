"use client";
import { Check, Minus } from "lucide-react";
import { Card, PageHeader, fmtDate } from "../../../components/ui";
import { useStore } from "../../../lib/store";

const PERMS: [string, boolean, boolean, boolean, boolean][] = [
  ["View own progress and points", true, false, false, true],
  ["Take assessments and upload practicals", true, false, false, false],
  ["View class results and learners needing support", false, true, false, true],
  ["Review practicals and confirm scenario levels", false, true, false, false],
  ["View linked child's progress and feedback", false, false, true, true],
  ["Manage accounts, content, rewards and subscriptions", false, false, false, true],
  ["View audit log", false, false, false, true],
];
const CHECKS = [
  "Implemented: Supabase Auth handles email/password identity and verification; no demo account bypass remains.",
  "Implemented: Supabase row-level policies scope profiles, learning state, invitations, support, and private uploads by role and relationship.",
  "Collected but not independently verified: learner signup records a parent/guardian consent attestation and contact email. Obtain qualified legal/privacy review and an effective guardian-verification process before enrolling real minors.",
  "Not implemented: uploaded photos and videos are private and access-scoped, but they are not scanned, safety-reviewed, or automatically moderated.",
  "Not implemented: complete a data protection impact assessment and review Kenya's Data Protection Act, 2019 requirements before production use with children.",
  "Not implemented: document and test data export, retention, backup restoration, and deletion-on-request procedures before enrolling learners.",
  "Not implemented: public contact form has no CAPTCHA or rate limiter; monitor abuse and add appropriate protection before broad public promotion.",
  "Audit activity is an application-level admin log, not a tamper-proof or compliance-grade audit trail.",
];

export default function Security() {
  const { state } = useStore();
  return (
    <>
      <PageHeader title="Security & access" sub="Who can do what, and what is still needed before a real launch." />
      <Card className="overflow-x-auto">
        <h2 className="mb-3 font-bold">Role permissions</h2>
        <table className="w-full min-w-[560px] text-sm">
          <thead><tr className="border-b border-border text-xs uppercase tracking-wide text-muted"><th className="py-2 text-left">Permission</th><th>Learner</th><th>Teacher</th><th>Parent</th><th>Admin</th></tr></thead>
          <tbody>{PERMS.map(([label, ...vals]) => <tr key={label} className="border-b border-border/60 last:border-0"><td className="py-2.5 pr-3">{label}</td>{vals.map((v, i) => <td key={i} className="text-center">{v ? <Check className="mx-auto h-4 w-4 text-success" aria-label="Allowed" /> : <Minus className="mx-auto h-4 w-4 text-muted" aria-label="Not allowed" />}</td>)}</tr>)}</tbody>
        </table>
      </Card>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card><h2 className="mb-3 font-bold">Launch checklist</h2><ul className="space-y-2 text-sm text-muted">{CHECKS.map((c) => <li key={c} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />{c}</li>)}</ul></Card>
        <Card><h2 className="mb-3 font-bold">Audit log</h2><ul className="max-h-96 space-y-2 overflow-y-auto text-sm">{state.audit.map((a) => <li key={a.id} className="rounded-xl bg-bg px-3 py-2"><span className="font-semibold">{a.actor}</span> · {a.action}<span className="block text-xs text-muted">{fmtDate(a.at)}</span></li>)}</ul></Card>
      </div>
    </>
  );
}
