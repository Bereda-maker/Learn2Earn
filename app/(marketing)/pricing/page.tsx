"use client";
import { Check } from "lucide-react";
import { PageHero, Section } from "../../../components/Sections";
import { Button, fmtKes } from "../../../components/ui";
import { useStore } from "../../../lib/store";

export default function Pricing() {
  const { state } = useStore();
  return (
    <>
      <PageHero eyebrow="Pricing" title="Affordable for learners. Practical for schools." body="Learn2Earn will offer simple subscriptions for students and schools, alongside institutional partnerships and sponsorship." />
      <Section>
        <div className="grid gap-5 md:grid-cols-3">
          {state.plans.map((p) => (
            <article key={p.id} className={`flex flex-col rounded-3xl border bg-surface p-6 shadow-sm ${p.id === "STUDENT" ? "border-primary ring-2 ring-primary/20" : "border-border"}`}>
              <h2 className="text-lg font-bold">{p.name}</h2>
              <p className="mt-3 text-3xl font-extrabold">{fmtKes(p.priceKes)}{p.interval !== "FREE" && <span className="text-sm font-medium text-muted"> / {p.interval === "TERM" ? "term" : "year"}</span>}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm leading-6 text-muted">{p.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-leaf" aria-hidden />{f}</li>)}</ul>
              <Button href="/login?mode=signup" variant={p.id === "STUDENT" ? "primary" : "secondary"} className="mt-6">{p.id === "SCHOOL" ? "Talk to us" : "Get started"}</Button>
            </article>
          ))}
        </div>
        <p className="mt-6 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm text-muted"><strong className="text-text">Illustrative prices.</strong> These figures are placeholders for the demo. Final pricing will be set with schools and partners during the pilot, and payments (for example M-Pesa) are not connected yet.</p>
      </Section>
    </>
  );
}
