import type { Metadata } from "next";
import { Award, BarChart3, Bell, Camera, ClipboardCheck, Gift, GraduationCap, Heart, Lock, MonitorPlay, Users, Wallet } from "lucide-react";
import { PageHero, Section } from "../../../components/Sections";

export const metadata: Metadata = { title: "Features" };

const groups = [
  { icon: GraduationCap, title: "Student dashboard", points: ["Agricultural lessons and practical demonstrations", "Online assessments: multiple choice, open-ended, scenario-based and creative upload", "Instant feedback and learning recommendations", "Progress tracking and competency levels (EE · ME · AE · BE)", "Points, badges and learning rewards"] },
  { icon: ClipboardCheck, title: "Teacher dashboard", points: ["Access to agricultural learning materials and teaching notes", "Participation and assessment performance for the class", "Learners who may need support, flagged early", "Review practical uploads and confirm scenario scores", "Plan practical activities for the class"] },
  { icon: Heart, title: "Parent dashboard", points: ["Child's learning participation and progress", "Updates and feedback from the teacher", "Achievements, badges and competencies developed", "Simple ideas to support learning at home"] },
  { icon: Users, title: "Platform admin dashboard", points: ["Manage student, teacher, parent and school accounts", "Upload, edit and publish learning content", "Create and manage assessments and feedback resources", "Manage points, badges and reward records", "Subscriptions, announcements and user support", "Security, access permissions and audit log"] },
] as const;
const extras = [
  [MonitorPlay, "Practical demonstrations", "Lessons show materials, steps and management practices before learners try them."],
  [Camera, "Creative upload", "Photo or video evidence of practical work, reviewed with teacher feedback."],
  [Award, "Competency levels", "Results use the four CBC levels: Exceeding, Meeting, Approaching and Below Expectations."],
  [Gift, "Meaningful rewards", "Points come from completing assessments and improving. Watching alone earns nothing."],
  [BarChart3, "Focus-area tracking", "Progress across soil, crops, livestock, climate-smart farming and entrepreneurship."],
  [Bell, "Announcements", "Admins can share news with all learners, teachers or parents."],
  [Wallet, "Affordable plans", "Free lessons, plus student and school subscriptions."],
  [Lock, "Privacy first", "Minimal data, no public leaderboards, designed with children's data in mind."],
] as const;

export default function Features() {
  return (
    <>
      <PageHero eyebrow="Features" title="Everything learners, teachers and parents need in one place." body="Learn2Earn connects practical agricultural learning with feedback, progress tracking and encouragement." />
      <Section>
        <div className="grid gap-5 md:grid-cols-2">
          {groups.map(({ icon: Icon, title, points }) => (
            <article key={title} className="rounded-3xl border border-border bg-surface p-6 shadow-sm">
              <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon size={21} aria-hidden /></span><h2 className="text-lg font-bold">{title}</h2></div>
              <ul className="mt-4 space-y-2 text-sm leading-6 text-muted">{points.map((p) => <li key={p} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf" />{p}</li>)}</ul>
            </article>
          ))}
        </div>
      </Section>
      <Section tint>
        <h2 className="text-2xl font-extrabold tracking-tight">Designed for real classrooms</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {extras.map(([Icon, title, body]) => (
            <article key={title} className="rounded-2xl border border-border bg-surface p-5">
              <Icon className="h-5 w-5 text-primary" aria-hidden /><h3 className="mt-3 font-bold">{title}</h3><p className="mt-1 text-sm leading-6 text-muted">{body}</p>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
