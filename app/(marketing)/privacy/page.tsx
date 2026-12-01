import type { Metadata } from "next";
import { PageHero, Section } from "../../../components/Sections";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <>
      <PageHero eyebrow="Privacy" title="Privacy and children's data." body="Learn2Earn is designed for learners aged roughly 12–15, so we collect as little data as possible and keep it private." />
      <Section>
        <div className="mx-auto max-w-3xl space-y-6 text-sm leading-7 text-muted">
          <div className="rounded-2xl border border-warning/30 bg-warning/10 p-4"><strong className="text-text">Early-access notice.</strong> This app sends account details, learning activity, support messages and practical uploads to Supabase for storage. Practical files use a private bucket with access limited by account role and learner relationship. Do not submit real children's data until a qualified privacy/legal review and the guardian-consent, retention, export and deletion procedures are in place. This draft is not legal advice.</div>
          <section><h2 className="text-lg font-bold text-text">Data collected and why</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Account information: email, display name, role, school, grade and (for learners) a parent/guardian email, to provide sign-in and role-based access.</li>
              <li>Learning data: lesson views, assessment answers/results, points, badges, teacher feedback and class activities, to provide learning and progress features.</li>
              <li>Optional practical evidence: images or videos and the learner's accompanying note, stored privately for teacher review.</li>
              <li>Contact form entries: name, email and message, visible to Learn2Earn administrators so they can respond.</li>
            </ul>
          </section>
          <section><h2 className="text-lg font-bold text-text">Children, access and requests</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Learner registration asks for a parent/guardian consent confirmation and contact email. The current app records these entries but does not independently verify a guardian&apos;s identity or consent.</li>
              <li>There are no public learner profiles or leaderboards. Database policies restrict account records and private uploads by role and linked relationship.</li>
              <li>Parents can see linked learner progress. A self-service data export or deletion workflow has not yet been implemented; these procedures must be established before real learner enrolment.</li>
              <li>Do not upload faces, names, contact details or other sensitive information. Uploads are not automatically reviewed or moderated.</li>
              <li>Requests about account access, correction or deletion can be sent through the contact page, but the response and fulfilment process is still being established.</li>
              <li>Learn2Earn must obtain qualified advice on Kenya&apos;s Data Protection Act, 2019, children&apos;s data, retention, security and its responsibilities before operating with real learners.</li>
            </ul>
          </section>
        </div>
      </Section>
    </>
  );
}
