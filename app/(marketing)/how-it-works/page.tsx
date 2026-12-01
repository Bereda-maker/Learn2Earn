import type { Metadata } from "next";
import { PageHero, Section } from "../../../components/Sections";
import { LEVELS, LEVEL_ORDER } from "../../../lib/scoring";

export const metadata: Metadata = { title: "How it works" };

const steps = [
  ["Learn", "Open a short lesson with a demonstration, the materials needed, the steps and good practice."],
  ["Practise", "Try the skill at school or at home — a compost heap, a jar test, a nursery bed, a record page."],
  ["Show understanding", "Answer multiple-choice questions and a real-life scenario. Get instant feedback on what you covered and what to think about next."],
  ["Create", "Upload a photo or video of the practical work. Your teacher reviews it and gives feedback."],
  ["Improve", "Retake the assessment to improve. Points reward real improvement, so repeating the same score earns nothing extra."],
  ["Celebrate", "Collect points and badges, and watch competency grow in each focus area. Parents and teachers see the same progress."],
] as const;

export default function HowItWorks() {
  return (
    <>
      <PageHero eyebrow="How it works" title="From watching to doing to earning." body="Each lesson follows the same simple path so learners always know what to do next." />
      <Section>
        <ol className="grid gap-4 md:grid-cols-2">
          {steps.map(([title, body], i) => (
            <li key={title} className="flex gap-4 rounded-3xl border border-border bg-surface p-5 shadow-sm">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary text-lg font-extrabold text-bg">{i + 1}</span>
              <div><h2 className="font-bold">{title}</h2><p className="mt-1 text-sm leading-6 text-muted">{body}</p></div>
            </li>
          ))}
        </ol>
      </Section>
      <Section tint>
        <h2 className="text-2xl font-extrabold tracking-tight">How competency is shown</h2>
        <p className="mt-3 max-w-2xl leading-7 text-muted">Scores are translated into the four competency levels used in Kenya&apos;s Competency Based Curriculum. Scenario answers are scored against a transparent checklist for instant feedback, and teachers can confirm or adjust the level.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[...LEVEL_ORDER].reverse().map((k) => (
            <div key={k} className="rounded-2xl border border-border bg-surface p-4">
              <p className="text-2xl font-extrabold text-primary">{k}</p>
              <p className="mt-1 text-sm font-semibold">{LEVELS[k].label}</p>
              <p className="mt-1 text-xs text-muted">{k === "BE" ? "Below 40%" : `${LEVELS[k].min}% and above`}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">Score boundaries are starting points and should be confirmed with teachers.</p>
      </Section>
    </>
  );
}
