import type { Metadata } from "next";
import { PageHero, Section } from "../../../components/Sections";

export const metadata: Metadata = { title: "FAQ" };

const faqs = [
  ["Who is Learn2Earn for?", "Primarily Grade 7–9 learners in Kenya studying agriculture. Teachers, parents and school administrators also have their own dashboards."],
  ["Does it replace practical work in the field?", "No. Learn2Earn complements classroom teaching and real practice. Demonstrations show learners what to do, and uploads let them show what they did."],
  ["Do points reward watching videos?", "No. Points are earned by completing assessments and improving on them. Opening a lesson earns nothing, and repeating the same score earns nothing extra."],
  ["How are scenario answers marked?", "Each scenario has a checklist of key ideas. The platform shows instantly which ideas you covered and what to think about next. Teachers can confirm or change the level."],
  ["What are EE, ME, AE and BE?", "The four CBC competency levels: Exceeding, Meeting, Approaching and Below Expectations."],
  ["What can parents see?", "Participation, progress in each focus area, badges, teacher feedback and suggestions for supporting learning at home."],
  ["Will it work on a phone with limited data?", "The interface is designed mobile-first, and accessibility, affordability and simplicity are core design principles. Offline use and low-data video are planned, not built yet."],
  ["Is the lesson content aligned to the curriculum?", "The lessons follow the five focus areas in the project proposal. Alignment to the official KICD curriculum designs still needs review by curriculum specialists before classroom use."],
  ["Is this a finished product?", "No. This is a working demo (MVP prototype). Data is stored in your browser only, and there is no real sign-in, payment or server yet."],
] as const;

export default function Faq() {
  return (
    <>
      <PageHero eyebrow="FAQ" title="Questions, answered." body="If you can't find what you need, send us a message from the contact page." />
      <Section>
        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="group rounded-2xl border border-border bg-surface p-5 open:shadow-card">
              <summary className="cursor-pointer list-none font-semibold [&::-webkit-details-marker]:hidden"><span className="mr-2 text-accent group-open:hidden">+</span><span className="mr-2 hidden text-accent group-open:inline">−</span>{q}</summary>
              <p className="mt-3 text-sm leading-7 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </Section>
    </>
  );
}
