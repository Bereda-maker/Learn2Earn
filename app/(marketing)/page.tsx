import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BarChart3, Camera, ClipboardCheck, GraduationCap, Heart, MonitorPlay, ShieldCheck, Sparkles, Trophy, Users } from "lucide-react";
import { STRANDS } from "../../lib/content";
import { STRAND_ICONS } from "../../components/icons";
import { Section, SectionTitle, LinkPill } from "../../components/Sections";
import { Wordmark } from "../../components/Logo";

const gaps = [
  [GraduationCap, "Learners", "Kenyan CBC learners in Grade 7–9 must show practical agricultural competencies, but many have few chances to see, try and practise real skills."],
  [Users, "Teachers", "Teachers find it hard to give continuous practical learning and to monitor each learner's practical progress."],
  [Heart, "Parents", "Parents rarely see what their child is learning in agriculture or how their skills are developing."],
] as const;
const loop = [
  ["Watch", "A short demonstration shows the materials, steps and care practices."],
  ["Try", "Learners practise the skill at school or at home."],
  ["Answer", "Scenario questions test real problem-solving, not memory."],
  ["Create", "A photo or video upload shows the practical work."],
  ["Improve", "Instant feedback and teacher comments guide the next try."],
  ["Earn", "Points and badges reward understanding and progress."],
] as const;
const dashboards = [
  [GraduationCap, "Learner", "Lessons, demonstrations, assessments, instant feedback, competency levels, points and badges."],
  [ClipboardCheck, "Teacher", "Class participation, performance, learners needing support, practical reviews and feedback."],
  [Heart, "Parent", "Progress, achievements, teacher updates and ideas to support learning at home."],
  [ShieldCheck, "Admin", "Accounts, content, assessments, rewards, subscriptions, announcements and security."],
] as const;

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-leaf/15 via-transparent to-transparent">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary"><Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden /> Agri-tech + Ed-tech · Kenya · Grade 7–9</span>
            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">Agriculture you can <span className="text-accent">do</span>, not just read.</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted"><Wordmark className="font-bold text-text" /> is a virtual practical-learning hub. Short demonstrations, real-life scenarios and practical uploads help learners build agricultural skills — while teachers and parents see the progress.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/login" className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-bg shadow-md transition hover:-translate-y-0.5 hover:bg-primary-light">Try the demo <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden /></Link>
              <Link href="/features" className="inline-flex min-h-12 items-center rounded-full border border-border bg-surface px-6 py-3 font-bold transition hover:border-primary hover:text-primary">Explore features</Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-sm">
            <Image src="/images/logo-full-light.png" alt="Learn2Earn logo: an open book, graduate and leaf with the tagline Learn. Create. Earn." width={624} height={588} priority className="h-auto w-full drop-shadow-xl dark:hidden" />
            <Image src="/images/logo-full-dark.png" alt="" aria-hidden width={626} height={588} className="hidden h-auto w-full drop-shadow-xl dark:block" />
          </div>
        </div>
      </section>

      <Section>
        <SectionTitle eyebrow="The gap" title="Theory is taught. Practice is hard to reach." body="Agriculture matters to Kenya's economy, yet learners need far more than textbook knowledge to develop real competencies." />
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {gaps.map(([Icon, title, body]) => (
            <article key={title} className="rounded-3xl border border-border bg-surface p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-card sm:p-6">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon size={21} aria-hidden /></span>
              <h3 className="mt-4 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{body}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section tint>
        <div className="flex flex-wrap items-end justify-between gap-4"><SectionTitle eyebrow="What learners practise" title="Five focus areas" body="Essential agricultural skills, from the soil to the market." /><LinkPill href="/student/lessons">See the lessons</LinkPill></div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STRANDS.map((s) => { const Icon = STRAND_ICONS[s.id]; return (
            <article key={s.id} className="rounded-3xl border border-border bg-surface p-5 shadow-sm">
              <span className="grid h-11 w-11 place-items-center rounded-2xl text-white" style={{ background: s.color }}><Icon size={21} aria-hidden /></span>
              <h3 className="mt-4 font-bold leading-snug">{s.name}</h3><p className="mt-2 text-sm leading-6 text-muted">{s.blurb}</p>
            </article>); })}
        </div>
      </Section>

      <Section>
        <SectionTitle eyebrow="A learning loop that builds skill" title="Watch. Try. Answer. Create. Improve. Earn." />
        <ol className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {loop.map(([title, body], i) => (
            <li key={title} className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs font-extrabold uppercase tracking-widest text-accent">Step 0{i + 1}</span>
              <p className="mt-2 font-bold">{title}</p><p className="mt-1 text-sm leading-5 text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tint>
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow="Understanding, not just watching" title="Learners show what they know." body="After a lesson, learners answer practical scenarios. Points are earned by completing assessments and improving — never just for pressing play." />
            <ul className="mt-5 space-y-2 text-sm text-muted">
              <li className="flex gap-2"><MonitorPlay className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /> Short demonstrations of real practices</li>
              <li className="flex gap-2"><ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /> Multiple-choice, open-ended and scenario questions</li>
              <li className="flex gap-2"><Camera className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /> Creative upload of photos or video of practical work</li>
              <li className="flex gap-2"><Trophy className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden /> Points and badges tied to competency</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-border bg-surface p-5 shadow-card sm:p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-accent">Sample scenario · Making compost manure</p>
            <p className="mt-3 font-semibold leading-7">“You have access to dry leaves, animal manure and vegetable remains. How would you use these materials to prepare compost manure?”</p>
            <div className="mt-4 rounded-2xl bg-primary/5 p-4 text-sm leading-6">
              <p className="font-semibold">Instant feedback</p>
              <p className="mt-1 text-muted">You covered: layering; moisture; turning. To improve, think about: where you put the heap and how you will know when it is ready.</p>
            </div>
          </div>
        </div>
      </Section>

      <Section>
        <div className="flex flex-wrap items-end justify-between gap-4"><SectionTitle eyebrow="One connected platform" title="Four dashboards, one learning story." /><LinkPill href="/features">All features</LinkPill></div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {dashboards.map(([Icon, title, body]) => (
            <article key={title} className="rounded-3xl border border-border bg-surface p-5 shadow-sm">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon size={21} aria-hidden /></span>
              <h3 className="mt-4 font-bold">{title} dashboard</h3><p className="mt-2 text-sm leading-6 text-muted">{body}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section>
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-9 text-bg shadow-lg sm:px-10 sm:py-12">
          <div aria-hidden className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[32px] border-white/10" />
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 text-sm font-semibold opacity-80"><BarChart3 className="h-4 w-4" aria-hidden /> Accounts are managed securely</span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">See the learner, teacher, parent and admin views.</h2>
            <p className="mt-3 leading-7 opacity-80">Learners can create an account with parent or guardian consent. Teacher, parent and administrator access is invitation-only.</p>
            <Link href="/login?mode=signup" className="group mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-5 py-3 font-bold text-[#2a1800] shadow-sm transition hover:-translate-y-0.5">Create a learner account <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden /></Link>
          </div>
        </div>
      </Section>
    </>
  );
}
