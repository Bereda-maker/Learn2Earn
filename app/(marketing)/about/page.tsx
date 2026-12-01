import type { Metadata } from "next";
import { PageHero, Section, SectionTitle } from "../../../components/Sections";

export const metadata: Metadata = { title: "About" };

const impact = [
  "Improve learners' understanding of essential practical agricultural skills",
  "Complement classroom instruction with accessible digital demonstrations",
  "Strengthen problem-solving and practical application of knowledge",
  "Help teachers monitor progress and identify learning gaps",
  "Encourage parental involvement in agricultural education",
  "Show young people agriculture as a field of innovation, entrepreneurship and opportunity",
];
const needs = ["Technical development", "Education expertise", "Financial support", "Institutional partnerships", "Business mentorship"];

export default function About() {
  return (
    <>
      <PageHero eyebrow="About" title="A generation that applies agricultural knowledge." body="Learn2Earn is a virtual agricultural practical learning hub that helps young learners understand, demonstrate and eventually apply essential agricultural skills." />
      <Section>
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <SectionTitle title="Our vision" body="We want learners who do not simply study agriculture as a subject, but understand how to apply agricultural knowledge to real-life challenges and opportunities. Agricultural education should not end with what is read in textbooks." />
            <h3 className="mt-8 font-bold">Expected impact</h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">{impact.map((i) => <li key={i} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf" />{i}</li>)}</ul>
          </div>
          <div className="space-y-5">
            <div className="rounded-3xl border border-border bg-surface p-6">
              <h3 className="font-bold">The team</h3>
              <dl className="mt-3 space-y-3 text-sm">
                <div><dt className="text-muted">Founder</dt><dd className="font-semibold">Agwena Samwel</dd></div>
                <div><dt className="text-muted">Co-founder</dt><dd className="font-semibold">Bereda Wako</dd></div>
                <div><dt className="text-muted">Industry</dt><dd className="font-semibold">Agri-tech + Ed-tech</dd></div>
                <div><dt className="text-muted">Initial market</dt><dd className="font-semibold">Kenya</dd></div>
              </dl>
            </div>
            <div className="rounded-3xl border border-border bg-surface p-6">
              <h3 className="font-bold">Where we are</h3>
              <p className="mt-2 text-sm leading-6 text-muted">We are building a Minimum Viable Product: admin, student and teacher dashboards, curriculum-aligned agricultural resources, practical demonstrations and assessments, progress tracking and a basic points-and-badges system.</p>
              <h3 className="mt-5 font-bold">Looking for collaboration</h3>
              <div className="mt-2 flex flex-wrap gap-2">{needs.map((n) => <span key={n} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{n}</span>)}</div>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
