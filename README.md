# Learn2Earn — Virtual Agricultural Practical Learning Hub

**Learn. Create. Earn.** A practical-learning platform for Kenyan Grade 7–9 agriculture learners, with learner, teacher, parent and administrator dashboards.

This repository is now wired to Supabase Auth, Postgres, row-level security and private Storage. Real accounts and their learning records are stored remotely; the fictional demo accounts are not loaded into the live app. The project is an early MVP, **not yet ready for real children's data or paid enrolment**; see [Important launch limitations](#important-launch-limitations).

## Run locally

```bash
npm install
cp .env.example .env.local
# Fill in the two browser-safe values from the dedicated Supabase project.
npm run dev        # http://localhost:3000
npm run typecheck
npm test
npm run build
```

The app requires `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. They are safe to expose in the browser only because every database table and Storage object is protected by Supabase RLS. **Never put a Supabase service-role key in a `NEXT_PUBLIC_*` variable or browser code.** `.env.local` is ignored by Git.

## Supabase project and schema

Learn2Earn uses a **separate** Supabase project named `learn2earn` (ref `dvvdrbcidoygyvklyhqi`); it does not use the unrelated `bereda-portofolio` project. The three ordered SQL files in `supabase/migrations/` define Auth profiles, teacher/parent relationships, hashed one-time invitations, per-account learning state, public-safe lesson/site data, administrator-only audit/subscription state, contact messages, RLS, a private `practicals` bucket, and RPC/index hardening. `20261201020000_seed_curriculum.sql` seeds the existing starter lessons and default plan/rule settings.

When setting up a new environment, apply the migrations in timestamp order to the **dedicated Learn2Earn project only**, then configure the project Auth URL/redirect allowlist for local and deployed app URLs. Review Supabase [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) and [Storage access control](https://supabase.com/docs/guides/storage/security/access-control) before changing policies. Do not re-run a migration manually after it has been applied; use a new migration for schema changes.

### First administrator

There are no seeded or default administrator credentials. Create the founder's account using Supabase Dashboard → Authentication → Users (or sign up through the app after configuration), verify the email, and then promote that account in the Supabase SQL Editor by changing only the intended profile:

```sql
update public.profiles
set role = 'ADMIN', updated_at = now()
where email = 'founder@example.org';
```

Confirm the email identifies the intended account before running this statement. Then sign in again. Afterward, administrators can issue invitations for teacher, parent, learner or additional administrator roles. An invitation is bound to the recipient email, expires after seven days, and can be accepted once. The admin page creates a copyable link; sending that link to the invitee is manual (there is no outbound invitation email service yet).

Learner self-registration and invited learner registration collect a consent attestation and guardian contact email. This is **not independent verification** of a guardian's identity or consent.

## Vercel deployment

**Vercel is not linked yet.** The Vercel integration was denied project creation for the `learn2earn` project with HTTP 403, and no usable CLI or authenticated browser fallback is available in this session. A team owner needs to grant project-creation permission or create the project in the `Bereda Negesa Wako's projects` team and connect `Bereda-maker/Learn2Earn`. Then configure these environment variables for **Production, Preview and Development** in Vercel Project Settings → Environment Variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Set the Supabase Auth Site URL and allowed redirect URLs to the production hostname plus the required Preview/local URLs. Deploy with the standard Next.js framework settings (`npm run build`). Do not add a service-role key; the browser client talks to Supabase using the publishable key and authenticated RLS policies.

## What works

| Role | Features |
|---|---|
| **Learner** | Published starter lessons; assessments; progress, points and badges; practical submissions to private Storage. |
| **Teacher** | Assigned learner overview; assessment and practical review; activities and feedback. |
| **Parent** | Linked learner progress and teacher messages. |
| **Admin** | User/profile management, hashed invitations, learner/teacher/parent linking, lesson CRUD, rewards/plans, announcements, support inbox, permissions and application audit view. |

Focus areas: soil management, crop production, livestock production, climate-smart agriculture, and agricultural entrepreneurship. Scoring and progress transitions remain in the existing tested TypeScript domain logic; account state is stored per user in Supabase and protected by RLS.

## Important launch limitations

- **Child consent and compliance:** a checkbox and guardian email are collected, but the app does not independently verify parental authority/consent. Complete legal/privacy review and a suitable guardian approval process before onboarding actual minors. The privacy page is an early notice, not legal advice.
- **Server-trusted assessment logic:** assessment scoring/points are currently computed by the browser and saved in account state. Do not treat scores or points as tamper-proof; move grading/reward decisions to server-validated functions before using them for consequential decisions or rewards.
- **Data rights/retention:** self-service export/deletion, a tested retention policy and a documented backup/restore process are not implemented. Define and test these before real learner enrolment.
- **Uploads:** the bucket is private and access-scoped, but there is no automated scanning, moderation or reporting workflow. Do not upload identifiable child images/video.
- **Operations:** the public contact form does not yet have CAPTCHA/rate limiting, and invitations are not emailed automatically. Add abuse controls and dependable transactional email before broad public promotion.
- **Payments:** no checkout or M-Pesa integration exists. Displayed plan prices are illustrative placeholders, not an active offer.
- **Curriculum:** lessons follow the proposal's five focus areas but have not been mapped to official KICD strands/sub-strands or reviewed by curriculum specialists. Confirm agricultural facts and competency thresholds before classroom use.
- English only; Kiswahili UI, low-data/offline mode, and teacher gradebook export are not implemented.

## Project layout

```
app/(marketing)/              public site, contact, privacy, auth screens
app/student|teacher|parent|admin/ role dashboards
components/                    UI kit, shells, layouts
lib/content.ts                 starter curriculum
lib/scoring.ts, engine.ts      assessment and state transition logic
lib/backend-state.ts           account/site/admin state mappings
lib/store.tsx                  Supabase auth, hydration and persistence
lib/supabase.ts                browser-safe Supabase client
lib/invitations.ts             email-bound, hash-only invite creation
supabase/migrations/           schema/RLS/storage and content seed migrations
tests/                          node:test suite for scoring and domain logic
```

## Checks

```bash
npm run typecheck
npm test
npm run build
```

All 11 existing domain-logic tests cover scoring, points, badges, reviews and derived progress. They do not replace staging tests of Auth email confirmation, each RLS role, invitation expiry/use, Storage access or backup restoration.
