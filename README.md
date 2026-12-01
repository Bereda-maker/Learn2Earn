# Learn2Earn — Virtual Agricultural Practical Learning Hub

**Learn. Create. Earn.** A practical-learning platform for Kenyan **Grade 7–9** agriculture learners, with
connected **student, teacher, parent and admin** dashboards.

Built from the Learn2Earn project proposal and Business Model Canvas (2026), re-targeting the structure and design
language of the `Bereda-maker/dibo` / Deborah (Grade 12 Ethiopian exam-prep) project to Kenyan agriculture.

> **Status: working MVP prototype / demo.** All data lives in the browser (`localStorage`). There is no server,
> real sign-in, payment or video hosting yet — see [What is real vs. demo](#what-is-real-vs-demo).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # logic tests (scoring, points, badges, reviews)
npm run build      # production build
```

Open `/login`, pick a sample account (learner, teacher, parent, admin) — no password. "Reset demo data" restores samples.
Deploys to Vercel as a standard Next.js app (no env vars needed).

## What it does

| Role | Highlights |
|---|---|
| **Learner** | 10 starter lessons across 5 focus areas · materials, steps, safety · MCQ + scenario/open assessments with instant feedback · end-of-area summative tests · photo/video practical upload · CBC competency levels (EE/ME/AE/BE) · points & badges · class activities |
| **Teacher** | Class overview, participation, learners needing support, per-learner detail + feedback, practical & scenario review queue (confirm/override level), assign practical activities, teaching notes |
| **Parent** | Child progress by focus area, active days, badges, teacher messages, "support at home" ideas |
| **Admin** | Users & schools (add, suspend, link parent→child), lesson CRUD + publish, question bank (MCQ/scenario/open with rubric), point rules, subscriptions/plans, announcements, support inbox, permissions matrix, audit log |

Focus areas (from the proposal): Soil management · Crop production · Livestock production · Climate-smart agriculture · Agricultural entrepreneurship.

### Design decisions worth knowing
- **Points reward understanding, not watching.** Opening a lesson = 0 points. First completion earns points; retakes earn only an *improvement* bonus (+10 score); repeating a score earns nothing.
- **Scenario answers** are scored against a transparent keyword rubric for *instant, provisional* feedback; teachers confirm or override. This is not AI marking and can be gamed by keyword-stuffing — teacher review is the safeguard.
- **No public leaderboards** (children's privacy).
- Free plan sees only lessons flagged `free`; the demo can activate the Student plan with one click.

## Project layout

```
app/(marketing)/   public site: home, features, how-it-works, pricing, FAQ, about, contact, privacy, login
app/student|teacher|parent|admin/   role dashboards (guarded by components/AppShell)
components/        ui kit, shells, logo, assessment runner
lib/content.ts     curriculum: strands + lessons + questions + rubrics
lib/scoring.ts     levels, rubric scoring, points rules
lib/engine.ts      pure state transitions (submit, review, badges)
lib/derive.ts      progress, streaks, support flags, recommendations
lib/badges.ts      badge criteria
lib/seed.ts        fictional demo data
tests/             node:test suite (11 tests)
public/images      logo assets cropped from the supplied brand image
```

## What is real vs. demo
Real: UI for all four roles, scoring/points/badge logic (unit-tested), role-guarded routes in the browser.
Demo / not built:
- **No backend or database.** The original dibo repo had a Bun/Hono + Postgres API; it was **not** ported. Next step is to replace `lib/store.tsx` with an API client (the pure functions in `lib/engine.ts`/`scoring.ts` can move server-side unchanged).
- **No authentication.** Anyone can pick any account. Role checks are client-side only.
- **No video.** Lessons have a `videoUrl` slot (mp4 or YouTube embed); no demonstration videos are produced yet.
- Image uploads are shrunk and stored in the browser; video uploads store the filename only.
- **No payments** (e.g. M-Pesa). Plan prices are **illustrative placeholders** — the proposal gives none.
- English only (no Kiswahili UI yet).

## Items needing human review before real use
1. **Curriculum alignment.** Lessons follow the proposal's five focus areas but have **not** been mapped to official KICD strands/sub-strands or reviewed by a teacher. Agricultural facts (spacings, temperatures, timings) are general guidance and should be checked against local extension advice.
2. **Competency thresholds** (80/60/40) are a simple starting mapping to EE/ME/AE/BE, not an official KNEC rule.
3. **Child data protection** (Kenya Data Protection Act, 2019), parental consent, and upload moderation need legal/technical work — see `/admin/security` checklist and `/privacy`.
4. **Naming:** the proposal PDF says "Learn2Learn"; the canvas and logo say "Learn2Earn". This project uses **Learn2Earn**.
5. Founder phone number on `/contact` is taken from the proposal — remove if you don't want it public.

## Roadmap
Backend + auth (parent-consented accounts) → video production & hosting → low-data/offline mode → Kiswahili UI → M-Pesa payments → teacher gradebook export → KICD alignment mapping.
