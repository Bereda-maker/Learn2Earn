import type { Metadata } from "next";
import { PageHero, Section } from "../../../components/Sections";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <>
      <PageHero eyebrow="Privacy" title="Privacy and children's data." body="Learn2Earn is designed for learners aged roughly 12–15, so we collect as little data as possible and keep it private." />
      <Section>
        <div className="mx-auto max-w-3xl space-y-6 text-sm leading-7 text-muted">
          <div className="rounded-2xl border border-warning/30 bg-warning/10 p-4"><strong className="text-text">Demo notice.</strong> This is a prototype. Everything you enter is stored only in this browser (localStorage). Nothing is sent to a server. Use the “Reset demo data” button on the login page to clear it. This page is a working draft and must be reviewed by a qualified legal adviser before any real launch.</div>
          <section><h2 className="text-lg font-bold text-text">Principles for the full product</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Collect only what is needed: name, school, grade and learning activity.</li>
              <li>Obtain parent or guardian permission before a child creates an account.</li>
              <li>Comply with Kenya&apos;s Data Protection Act, 2019, including rules for children&apos;s data.</li>
              <li>Never show a child&apos;s name, school, results or uploaded photos publicly. There are no public leaderboards.</li>
              <li>Let parents view, export and request deletion of their child&apos;s data.</li>
              <li>Restrict each role to the data it needs; keep an audit log of administrator actions.</li>
              <li>Review uploaded photos and videos for safety, and discourage showing faces or personal details.</li>
            </ul>
          </section>
        </div>
      </Section>
    </>
  );
}
