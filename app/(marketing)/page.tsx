import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BarChart3, Camera, ClipboardCheck, GraduationCap, Heart, Leaf, MonitorPlay, RefreshCw, ShieldCheck, Trophy, Users } from "lucide-react";
import { STRANDS } from "../../lib/content";
import type { Strand } from "../../lib/types";
import { STRAND_ICONS } from "../../components/icons";
import { HeroFieldTransition, Section, SectionTitle, LinkPill, SectionTransition } from "../../components/Sections";
import { Wordmark } from "../../components/Logo";

const gaps = [
  ["/images/gap-learners.webp", "Learners", "Kenyan CBC learners in Grade 7–9 must show practical agricultural competencies, but many have few chances to see, try and practise real skills."],
  ["/images/gap-teachers.webp", "Teachers", "Teachers find it hard to give continuous practical learning and to monitor each learner's practical progress."],
  ["/images/gap-parents.webp", "Parents", "Parents rarely see what their child is learning in agriculture or how their skills are developing."],
] as const;
const focusImages: Record<Strand, string> = {
  SOIL: "/images/focus-soil.webp",
  CROP: "/images/focus-crops.webp",
  LIVESTOCK: "/images/focus-livestock.webp",
  CLIMATE: "/images/focus-climate.webp",
  ENTERPRISE: "/images/focus-business.webp",
};
const loop = [
  [MonitorPlay, "Watch", "A short demonstration shows the materials, steps and care practices."],
  [Leaf, "Try", "Learners practise the skill at school or at home."],
  [ClipboardCheck, "Answer", "Scenario questions test real problem-solving, not memory."],
  [Camera, "Create", "A photo or video upload shows the practical work."],
  [RefreshCw, "Improve", "Instant feedback and teacher comments guide the next try."],
  [Trophy, "Earn", "Points and badges reward understanding and progress."],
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
      <section className="relative isolate min-h-[640px] overflow-hidden border-b border-border/40 bg-[#0a1d10] text-white sm:min-h-[660px] lg:min-h-[700px]">
        <Image
          src="/images/hero-kenyan-students.webp"
          alt=""
          fill
          sizes="100vw"
          priority
          className="object-cover object-[63%_center] lg:object-center"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black/20" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/65 via-black/35 to-black/55 lg:bg-gradient-to-r lg:from-black/80 lg:via-black/45 lg:to-black/10" />
        <div className="relative z-10 mx-auto flex min-h-[640px] w-full max-w-7xl items-center px-4 py-16 sm:min-h-[660px] sm:px-6 sm:py-20 lg:min-h-[700px] lg:px-8 lg:py-24">
          <div className="max-w-[38rem]">
            <span className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-lg border border-white/30 bg-black/30 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.07em] text-white shadow-sm backdrop-blur-sm">
              <Leaf className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              Agri-tech + Ed-tech · Kenya · Grade 7–9
            </span>
            <h1 className="mt-5 text-balance font-serif text-[2.65rem] font-bold leading-[1.02] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl xl:text-7xl">
              Agriculture you can <span className="text-accent">do</span>, not just read.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/90 sm:text-lg sm:leading-8">
              <Wordmark className="font-bold text-white" /> is a virtual practical-learning hub where students develop agricultural skills through short demonstrations, real-life scenarios, and practical activities — while teachers and parents follow their progress.
            </p>
            <div className="mt-6 flex flex-col gap-3 min-[420px]:flex-row sm:mt-7">
              <Link href="/login" className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 font-bold text-[#2a1800] shadow-md transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-black">
                Try the demo <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link href="/features" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/60 bg-white/10 px-5 py-3 font-semibold text-white backdrop-blur-sm transition hover:border-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-black">
                Explore features
              </Link>
            </div>
          </div>
        </div>
        <HeroFieldTransition />
      </section>

      <Section tint seamless className="py-10 sm:py-16">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0b4b25] via-[#073a1c] to-[#052a15] px-5 py-8 text-white shadow-xl ring-1 ring-primary/20 sm:px-9 sm:py-10 lg:px-12 lg:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border-[42px] border-white/[0.06]" />
          <div className="relative z-10 grid items-center gap-9 lg:grid-cols-[0.88fr_1.12fr] lg:gap-12">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-accent shadow-sm backdrop-blur-sm">
                <Leaf className="h-4 w-4" aria-hidden="true" /> Welcome to Learn2Earn
              </span>
              <h2 className="mt-5 max-w-lg text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[2.7rem]">
                Learning that grows <span className="font-serif italic text-accent">beyond</span> the classroom.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
                Watch a skill come to life, try it in the garden, and share what you grow. Learners, teachers, and families build confidence together—one practical step at a time.
              </p>
              <Link href="/how-it-works" className="group mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-accent px-5 py-3 font-bold text-[#241600] shadow-md transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#073a1c]">
                See how it works <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <div className="mt-7 flex flex-wrap gap-2" aria-label="The learning journey: watch, try, grow">
                {["Watch", "Try", "Grow"].map((step, index) => (
                  <span key={step} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-2 text-sm font-semibold text-white/90">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-white/15 text-[10px] font-extrabold text-accent">{index + 1}</span>{step}
                  </span>
                ))}
              </div>
            </div>
            <div className="relative">
              <div aria-hidden="true" className="pointer-events-none absolute -inset-3 rounded-[2rem] border border-white/10" />
              <div className="relative overflow-hidden rounded-[1.5rem] border border-white/20 bg-black shadow-2xl ring-4 ring-white/[0.06]">
                <video
                  className="aspect-video w-full object-cover"
                  controls
                  playsInline
                  preload="metadata"
                  poster="/images/gap-teachers.webp"
                  aria-label="A welcome reel showing learners and their teacher exploring agriculture in a Kenyan school garden"
                >
                  <source src="/videos/learn2earn-welcome.mp4" type="video/mp4" />
                  Your browser does not support the video element.
                </video>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-semibold text-white/70">
                <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-accent" /> A glimpse into practical learning</span>
                <span>Kenya · Grades 7–9</span>
              </div>
            </div>
          </div>
        </div>
      </Section>
      <SectionTransition from="tint" to="base" style="rolling" />

      <Section>
        <SectionTitle eyebrow="The gap" title="Theory is taught. Practice is hard to reach." body="Agriculture matters to Kenya's economy, yet learners need far more than textbook knowledge to develop real competencies." />
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {gaps.map(([image, title, body]) => (
            <article key={title} className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm transition hover:-translate-y-1 hover:shadow-card">
              <div className="relative aspect-[16/10] overflow-hidden bg-leaf/10">
                <Image src={image} alt={`${title} learning agriculture in Kenya`} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-500 hover:scale-105" />
              </div>
              <div className="p-5 sm:p-6">
                <h3 className="text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{body}</p>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <SectionTransition from="base" to="tint" style="terraces" />

      <Section tint seamless>
        <div className="flex flex-wrap items-end justify-between gap-4"><SectionTitle eyebrow="What learners practise" title="Five focus areas" body="Essential agricultural skills, from the soil to the market." /><LinkPill href="/student/lessons">See the lessons</LinkPill></div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STRANDS.map((s) => { const Icon = STRAND_ICONS[s.id]; return (
            <article key={s.id} className="group overflow-hidden rounded-3xl border border-border bg-surface shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-card">
              <div className="relative aspect-[4/3] overflow-hidden bg-leaf/10">
                <Image src={focusImages[s.id]} alt={`${s.name} in a Kenyan learning garden`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent" aria-hidden="true" />
                <span className="absolute bottom-3 left-3 grid h-10 w-10 place-items-center rounded-2xl border border-white/30 text-white shadow-md backdrop-blur-sm" style={{ background: `${s.color}dd` }}>
                  <Icon size={20} aria-hidden />
                </span>
              </div>
              <div className="p-4 sm:p-5">
                <h3 className="font-bold leading-snug">{s.name}</h3><p className="mt-2 text-sm leading-6 text-muted">{s.blurb}</p>
              </div>
            </article>); })}
        </div>
      </Section>
      <SectionTransition from="tint" to="base" style="rolling" />

      <Section>
        <div className="mx-auto max-w-3xl text-center">
          <SectionTitle eyebrow="A learning loop that builds skill" title="Watch. Try. Answer. Create. Improve. Earn." body="Every lesson moves through a complete cycle—from seeing a skill to earning recognition for real progress." />
        </div>
        <div className="relative mx-auto mt-8 aspect-square w-full max-w-[680px]" aria-hidden="true">
          <div className="absolute inset-[9%] rounded-full border-2 border-dashed border-primary/25" />
          <div className="absolute inset-[16%] rounded-full border border-leaf/20 bg-[radial-gradient(circle_at_center,rgba(62,158,28,0.08),transparent_68%)]" />
          <div className="absolute left-1/2 top-[2%] flex h-[clamp(76px,16vw,112px)] w-[clamp(76px,16vw,112px)] -translate-x-1/2 flex-col items-center justify-center rounded-full border-4 border-bg bg-gradient-to-br from-[#f8bd32] to-[#e99108] text-[#2a1800] shadow-[0_12px_30px_rgba(159,101,0,0.22)] ring-1 ring-accent/30">
            <MonitorPlay className="h-5 w-5 sm:h-6 sm:w-6" /><span className="mt-1 text-[10px] font-extrabold uppercase tracking-wide sm:text-xs">01 · Watch</span>
          </div>
          {loop.slice(1).map(([Icon, title], index) => {
            const spots = ["left-[82%] top-[25%]", "left-[82%] top-[75%]", "left-1/2 top-[98%]", "left-[18%] top-[75%]", "left-[18%] top-[25%]"];
            const tone = ["from-[#4b9b2a] to-[#176c35]", "from-[#2d79b9] to-[#15548d]", "from-[#b86e00] to-[#8c4f00]", "from-[#8655b7] to-[#5c3486]", "from-[#14958a] to-[#087065]"][index];
            return (
              <div key={title} className={`absolute ${spots[index]} flex h-[clamp(76px,16vw,112px)] w-[clamp(76px,16vw,112px)] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-4 border-bg bg-gradient-to-br ${tone} text-white shadow-[0_12px_30px_rgba(5,50,25,0.18)] ring-1 ring-white/70`}>
                <Icon className="h-5 w-5 sm:h-6 sm:w-6" /><span className="mt-1 text-[10px] font-extrabold uppercase tracking-wide sm:text-xs">0{index + 2} · {title}</span>
              </div>
            );
          })}
          <div className="absolute left-1/2 top-1/2 grid h-[clamp(116px,26vw,184px)] w-[clamp(116px,26vw,184px)] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-gradient-to-br from-[#0b4b25] via-[#073a1c] to-[#052a15] text-center text-white shadow-xl ring-8 ring-primary/[0.06]">
            <div><Leaf className="mx-auto h-7 w-7 text-accent" /><p className="mt-2 text-xs font-extrabold uppercase tracking-[0.12em] sm:text-sm">Learn</p><p className="text-xs font-semibold text-white/65 sm:text-sm">practice · grow</p></div>
          </div>
        </div>
        <ol className="mt-16 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {loop.map(([Icon, title, body], i) => (
            <li key={title} className="group flex gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-card sm:p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white"><Icon size={20} aria-hidden="true" /></span>
              <div><span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-accent">Step 0{i + 1}</span><p className="mt-0.5 font-bold">{title}</p><p className="mt-1 text-sm leading-5 text-muted">{body}</p></div>
            </li>
          ))}
        </ol>
      </Section>
      <SectionTransition from="base" to="tint" style="contours" />

      <Section tint seamless>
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
      <SectionTransition from="tint" to="base" style="terraces" />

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
      <SectionTransition from="base" to="base" style="rolling" />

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
