import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BarChart3, Camera, ClipboardCheck, GraduationCap, Heart, Leaf, MonitorPlay, ShieldCheck, Trophy, Users } from "lucide-react";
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
      <section className="relative isolate overflow-hidden border-b border-border/70 bg-bg">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-8 sm:gap-10 sm:px-6 sm:py-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:px-8 lg:py-16 xl:py-20">
          <div className="relative z-10 max-w-[35rem]">
            <span className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-lg border border-warning/25 bg-warning/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.07em] text-primary">
              <Leaf className="h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
              Agri-tech + Ed-tech · Kenya · Grade 7–9
            </span>
            <h1 className="mt-5 text-balance font-serif text-[2.65rem] font-bold leading-[1.02] tracking-[-0.035em] text-text sm:text-5xl lg:text-6xl xl:text-7xl">
              Agriculture you can <span className="text-warning">do</span>, not just read.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
              <Wordmark className="font-bold text-text" /> is a virtual practical-learning hub where students develop agricultural skills through short demonstrations, real-life scenarios, and practical activities — while teachers and parents follow their progress.
            </p>
            <div className="mt-6 flex flex-col gap-3 min-[420px]:flex-row sm:mt-7">
              <Link href="/login" className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-bold text-bg shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning focus-visible:ring-offset-2 focus-visible:ring-offset-bg">
                Try the demo <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link href="/features" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-border bg-surface px-5 py-3 font-semibold text-text transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning focus-visible:ring-offset-2 focus-visible:ring-offset-bg">
                Explore features
              </Link>
            </div>
          </div>

          <figure className="relative mx-auto w-full max-w-[640px] lg:absolute lg:inset-y-0 lg:right-0 lg:z-0 lg:mx-0 lg:h-full lg:w-[52%] lg:max-w-none">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-md lg:absolute lg:inset-0 lg:aspect-auto lg:rounded-none lg:border-0 lg:shadow-none">
              <Image
                src="/images/mahiga-school-garden.jpg"
                alt="Rows of vegetable seedlings growing in the school garden at Mahiga Girls School in Kenya"
                fill
                sizes="(min-width: 1024px) 52vw, 100vw"
                priority
                className="object-cover object-center"
              />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-bg via-bg/60 to-transparent lg:block" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-black/45 via-transparent to-bg/10 lg:block" />
            </div>
            <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs leading-5 text-muted lg:absolute lg:bottom-5 lg:left-6 lg:right-6 lg:z-10 lg:mt-0 lg:text-white">
              <span>School garden · Mahiga Girls School, Kenya</span>
              <span className="lg:rounded-sm lg:bg-black/25 lg:px-2 lg:py-1 lg:backdrop-blur-sm">
                Photo: <a href="https://commons.wikimedia.org/wiki/File:School_garden_at_Mahiga_Girls_School_(3503743175).jpg" className="underline decoration-border underline-offset-2 hover:text-primary lg:decoration-white/60 lg:hover:text-white/80">SuSanA Secretariat via Wikimedia Commons</a>
                {" · "}<a href="https://creativecommons.org/licenses/by/2.0/deed.en" className="underline decoration-border underline-offset-2 hover:text-primary lg:decoration-white/60 lg:hover:text-white/80">CC BY 2.0</a>
              </span>
            </figcaption>
          </figure>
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
