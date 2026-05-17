# Phase 1: Trust Foundation - Research

**Researched:** 2026-05-17
**Domain:** Next.js tablet-first web foundation, Supabase-backed child profile/data boundaries, curated curriculum slice, deterministic task-template control plane
**Confidence:** MEDIUM

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
### Profile Setup
- **D-01:** Minimal setup is a parent-plus-child handoff flow: the parent completes setup and the child takes over for the child-facing experience immediately after.
- **D-02:** The first child profile includes only nickname, grade, and interests.
- **D-03:** Interests are captured as free text in Phase 1.
- **D-04:** Free-text interests must be parent-entered only in Phase 1.

### Curriculum Slice
- **D-05:** The first reviewed curriculum slice focuses on fractions basics.
- **D-06:** The initial fractions rollout should be only one micro-skill, not a broader cluster or full grade-band rollout.
- **D-07:** Curriculum records must include source reference plus explicit reviewed status before they are considered usable.
- **D-08:** The first curriculum slice should be shown to children with a child-friendly topic label rather than only internal or formal Lehrplan wording.

### Tablet Entry
- **D-09:** After setup, the child should land on a mission home screen.
- **D-10:** The first child home screen should use big touch cards as the dominant interaction pattern.
- **D-11:** The home screen should emphasize starting practice over rewards or parent reassurance cues.
- **D-12:** The first child entry experience should be guided, with one obvious next step rather than exploratory navigation.

### Claude's Discretion
- No areas were left to Claude's discretion in this discussion.

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PLAT-01 | Child can use MeinLernen as a tablet-first web app with touch-friendly navigation and mission controls. | Next.js App Router structure, Server/Client component split, Tailwind tablet-first layout guidance, Playwright tablet/WebKit test coverage. |
| PLAT-02 | System stores core learning data in a relational backend with access boundaries for parent-owned child profiles. | Supabase Postgres + RLS + parent-owned schema recommendations. |
| PLAT-03 | System records learning events, generated-content provenance, validation outcomes, and errors without storing unnecessary child PII. | Event/audit table design, pseudonymous identifiers, Sentry PII caution, server-side observability boundaries. |
| PROF-01 | Parent can create a pseudonymous child profile with nickname, grade level, and coarse interests. | Parent-led setup flow, child profile schema, form validation stack. |
| PROF-03 | System uses grade level and interests to select appropriate missions without exposing raw child identity to AI prompts. | Store grade/interests separately from identity, redact prompts, use structured curriculum/template references. |
| CURR-01 | System includes a curated Mathematics skill map for Swiss grades 3–6 with source notes and review status. | Curriculum table structure with source URL/reference, review status, and child-facing label. |
| CURR-02 | System can represent prerequisites, difficulty bands, grade suitability, and competency references for each math skill. | Recommended relational schema for skill graph, prerequisite edges, grade bands, competency refs. |
| CURR-03 | System includes deterministic task templates with parameters, solution logic, accepted answer formats, hints, and validation metadata. | Template schema, JSON/Zod validation, no hand-rolled freeform generation. |
| CURR-04 | System can seed a narrow reviewed curriculum slice before broad grade 3–6 expansion. | Seed only one fractions micro-skill with explicit reviewed status and provenance. |
| PARENT-01 | Parent can complete minimal setup required for child use. | Parent-first setup form, handoff redirect to mission home, minimal auth/data requirements. |
</phase_requirements>

## Summary

Phase 1 should establish a strict separation between three concerns: parent-owned identity and access, child-facing mission entry UI, and curriculum/template control data. Next.js App Router is the right implementation surface for this because pages/layouts are Server Components by default, which keeps secrets and database access on the server while allowing small interactive Client Components only where touch interaction is needed. [CITED: https://nextjs.org/docs/app/getting-started/installation] [CITED: https://nextjs.org/docs/app/getting-started/server-and-client-components]

For data and trust boundaries, the safest standard foundation is Supabase Auth + Postgres + Row Level Security, with a parent account owning pseudonymous child profiles and all child-facing telemetry keyed to internal IDs rather than raw identity. Supabase documents that RLS policies act like per-query filters and that unauthenticated `auth.uid()` is `null`, which matters for avoiding accidental public access. [CITED: https://supabase.com/docs/guides/auth] [CITED: https://supabase.com/docs/guides/database/postgres/row-level-security]

For curriculum and task control, Phase 1 should not attempt broad content coverage. The locked decision to start with one fractions micro-skill fits the requirement to seed a narrow reviewed slice. Use curated relational curriculum records plus deterministic task-template records with parameter schemas, accepted-answer definitions, hints, and review metadata. The official Lehrplan 21 site could not be fetched directly in this session, so exact competency identifiers and Swiss wording remain a validation item before implementation. [CITED: https://www.lehrplan21.ch/] [ASSUMED]

**Primary recommendation:** Build Phase 1 as a greenfield Next.js 16 App Router app with Supabase Auth/Postgres/RLS, Zod-validated curriculum/template seed data, and a parent-to-child handoff flow that lands the child on a guided mission home using large touch cards. [CITED: https://nextjs.org/docs/app/getting-started/installation] [CITED: https://supabase.com/docs/guides/auth/server-side/nextjs] [CITED: https://zod.dev/]

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Parent authentication and session ownership | Frontend Server (SSR) | API / Backend | Auth cookies and token refresh belong server-side; browser should never hold service credentials. [CITED: https://supabase.com/docs/guides/auth/server-side/nextjs] |
| Parent setup form for child profile | Browser / Client | Frontend Server (SSR) | Touch input and immediate form UX live in Client Components; submission/validation persistence stays server-side. [CITED: https://nextjs.org/docs/app/getting-started/server-and-client-components] |
| Child mission home entry screen | Browser / Client | Frontend Server (SSR) | Large touch cards and navigation are interactive UI, while initial data fetch can remain server-rendered. [CITED: https://nextjs.org/docs/app/getting-started/server-and-client-components] |
| Parent-owned child profile storage | Database / Storage | API / Backend | Relational ownership, identifiers, and access rules should be enforced at the database tier via RLS. [CITED: https://supabase.com/docs/guides/database/postgres/row-level-security] |
| Curriculum slice and prerequisite graph | Database / Storage | API / Backend | Curriculum truth is controlled content data, not client state. [ASSUMED] |
| Deterministic task template registry | Database / Storage | API / Backend | Templates, validators, and review metadata are controlled records consumed by server logic. [ASSUMED] |
| Event/provenance/error logging | API / Backend | Database / Storage | Logging should be emitted from server-side actions/handlers and stored with minimized PII. [CITED: https://docs.sentry.io/platforms/javascript/guides/nextjs/] |
| Child-safe content selection | API / Backend | Database / Storage | Selection should use grade/interests + approved curriculum/template records on the server, not client trust. [ASSUMED] |

## Project Constraints (from CLAUDE.md)

- Swiss primary school context and Lehrplan 21 wording must fit Swiss families. [CITED: /Users/admin/CLAUDE.md]
- Scope is Mathematics grades 3–6 only for v1. [CITED: /Users/admin/CLAUDE.md]
- Platform is tablet-first web; layout and controls must prioritize iPad/tablet use. [CITED: /Users/admin/CLAUDE.md]
- AI may personalize, but curated curriculum must define competency structure. [CITED: /Users/admin/CLAUDE.md]
- Correctness, Lehrplan alignment, and child-appropriate content are non-negotiable. [CITED: /Users/admin/CLAUDE.md]
- Parent accounts own child profiles; avoid unnecessary child identity data by default. [CITED: /Users/admin/CLAUDE.md]
- Do not recommend open child chat, client-side AI calls, or pure AI-generated math tasks without deterministic validation. [CITED: /Users/admin/CLAUDE.md]
- Use GSD workflow entry points for implementation work; this research file is planning output only. [CITED: /Users/admin/CLAUDE.md]

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `next` [ASSUMED] | 16.2.6 | Full-stack React framework with App Router | Official docs show App Router as recommended and default setup includes TypeScript, Tailwind, ESLint, and Turbopack. [CITED: https://nextjs.org/docs/app/getting-started/installation] |
| `@supabase/supabase-js` [ASSUMED] | 2.105.4 | Supabase browser/server client | Official Next.js SSR guide uses Supabase JS plus SSR helpers for auth/session flows. [CITED: https://supabase.com/docs/guides/auth/server-side/nextjs] |
| `@supabase/ssr` [ASSUMED] | 0.10.3 | Next.js SSR auth/cookie helpers | Official Supabase Next.js guide recommends it for browser/server client setup with cookies. [CITED: https://supabase.com/docs/guides/auth/server-side/nextjs] |
| `prisma` [ASSUMED] | 7.8.0 | ORM schema/migrations tool | Prisma docs position it for type-safe access and migrations with PostgreSQL support. [CITED: https://www.prisma.io/docs/orm/overview/introduction/what-is-prisma] |
| `@prisma/client` [ASSUMED] | 7.8.0 | Generated DB client | Standard companion package for Prisma query access. [CITED: https://www.prisma.io/docs/orm/overview/introduction/what-is-prisma] |
| `zod` [ASSUMED] | 4.4.3 | Runtime schema validation | Official site identifies Zod 4 as current major version and TypeScript-first schema validation. [CITED: https://zod.dev/] |
| `tailwindcss` [ASSUMED] | 4.3.0 | Utility-first styling | Official Next.js guide uses Tailwind v4 with App Router and PostCSS. [CITED: https://tailwindcss.com/docs/installation/framework-guides/nextjs] |
| `@tailwindcss/postcss` [ASSUMED] | 4.3.0 | Tailwind PostCSS integration | Required by current official Tailwind Next.js install flow. [CITED: https://tailwindcss.com/docs/installation/framework-guides/nextjs] |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `react-hook-form` [ASSUMED] | 7.76.0 | Parent setup form state | Use for the parent-only setup flow, not necessarily for child task inputs. [ASSUMED] |
| `@hookform/resolvers` [ASSUMED] | 5.2.2 | Zod form integration | Use when binding `react-hook-form` to Zod schemas. [ASSUMED] |
| `lucide-react` [ASSUMED] | 0.511.0 | General UI icons | Use for labeled navigation/actions; avoid icon-only child controls. [ASSUMED] |
| `framer-motion` [ASSUMED] | 12.23.24 | Minimal touch-friendly motion | Use sparingly for handoff polish or mission-card transitions. [ASSUMED] |
| `@sentry/nextjs` [ASSUMED] | 10.53.1 | Error monitoring across browser/server/edge | Official docs cover client, server, and edge runtimes; disable default PII capture patterns for child data. [CITED: https://docs.sentry.io/platforms/javascript/guides/nextjs/] |
| `playwright` [ASSUMED] | 1.60.0 | End-to-end testing | Official docs support Chromium, WebKit, Firefox, plus mobile emulation for tablet-like flows. [CITED: https://playwright.dev/docs/intro] |
| `vitest` [ASSUMED] | 4.1.6 | Unit tests for validators and selectors | Good fit for deterministic template logic and schema tests. [ASSUMED] |
| `@testing-library/react` [ASSUMED] | 16.3.2 | Component interaction tests | Use for parent form and mission-card interactions below E2E cost. [ASSUMED] |
| `nanoid` [ASSUMED] | 5.1.6 | Non-sequential public-safe IDs | Use for invite/setup tokens or public-safe references if needed. [ASSUMED] |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Supabase Auth + Postgres + RLS | Firebase/Firestore | Firestore is less natural for prerequisite graphs, ownership joins, and audited curriculum/template control data. [CITED: /Users/admin/CLAUDE.md] |
| Prisma | Direct SQL or another ORM | Direct SQL gives more control, but Prisma speeds greenfield schema iteration; keep authorization in RLS either way. [CITED: https://www.prisma.io/docs/orm/overview/introduction/what-is-prisma] [ASSUMED] |
| Tailwind + source-owned components | Heavy component library | Phase 1 needs a small tablet-first surface, so source-owned components are easier to child-customize. [CITED: https://ui.shadcn.com/docs] [ASSUMED] |

**Installation:**
```bash
npm install next @supabase/supabase-js @supabase/ssr prisma @prisma/client zod tailwindcss @tailwindcss/postcss react-hook-form @hookform/resolvers lucide-react framer-motion @sentry/nextjs nanoid
npm install -D playwright vitest @testing-library/react
```

**Version verification:** Registry existence and current versions were checked with `npm view`. Publish dates observed on 2026-05-17: `next` 16.2.6 (modified 2026-05-15), `@supabase/supabase-js` 2.105.4 (2026-05-15), `@supabase/ssr` 0.10.3 (2026-05-07), `prisma`/`@prisma/client` 7.8.0 (2026-05-15), `zod` 4.4.3 (2026-05-04), `tailwindcss`/`@tailwindcss/postcss` 4.3.0 (2026-05-14). [VERIFIED: npm registry]

## Package Legitimacy Audit

> Required whenever this phase installs external packages. `slopcheck` installed, but the available CLI did not support the JSON/reporting workflow required by the planning template without attempting a real install. Per protocol, all recommended packages remain `[ASSUMED]` for legitimacy status and planner should gate install decisions with human verification.

| Package | Registry | Age | Downloads | Source Repo | slopcheck | Disposition |
|---------|----------|-----|-----------|-------------|-----------|-------------|
| `next` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/vercel/next.js | unavailable for safe audit | Approved with human verify |
| `@supabase/supabase-js` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/supabase/supabase-js | unavailable for safe audit | Approved with human verify |
| `@supabase/ssr` | npm | recent but official [ASSUMED] | unknown [ASSUMED] | github.com/supabase/ssr | unavailable for safe audit | Approved with human verify |
| `prisma` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/prisma/prisma | unavailable for safe audit | Approved with human verify |
| `@prisma/client` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/prisma/prisma | unavailable for safe audit | Approved with human verify |
| `zod` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/colinhacks/zod | unavailable for safe audit | Approved with human verify |
| `tailwindcss` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/tailwindlabs/tailwindcss | unavailable for safe audit | Approved with human verify |
| `react-hook-form` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/react-hook-form/react-hook-form | unavailable for safe audit | Approved with human verify |
| `@hookform/resolvers` | npm | mature [ASSUMED] | medium/high [ASSUMED] | github.com/react-hook-form/resolvers | unavailable for safe audit | Approved with human verify |
| `lucide-react` | npm | mature [ASSUMED] | medium/high [ASSUMED] | github.com/lucide-icons/lucide | unavailable for safe audit | Approved with human verify |
| `framer-motion` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/motiondivision/motion | unavailable for safe audit | Approved with human verify |
| `@sentry/nextjs` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/getsentry/sentry-javascript | unavailable for safe audit | Approved with human verify |
| `playwright` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/microsoft/playwright | unavailable for safe audit | Approved with human verify |
| `vitest` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/vitest-dev/vitest | unavailable for safe audit | Approved with human verify |
| `@testing-library/react` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/testing-library/react-testing-library | unavailable for safe audit | Approved with human verify |
| `nanoid` | npm | mature [ASSUMED] | high [ASSUMED] | github.com/ai/nanoid | unavailable for safe audit | Approved with human verify |

**Packages removed due to slopcheck [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none confirmed

*Because the available `slopcheck` path could not produce a safe non-install audit report in this environment, all package legitimacy statuses are treated as `[ASSUMED]` and the planner should add `checkpoint:human-verify` before initial install decisions.*

## Architecture Patterns

### System Architecture Diagram

```text
Parent browser
  |
  v
Setup form (Client Component: nickname, grade, interests)
  |
  v
Next.js Server Action / Route Handler
  |-- validate with Zod
  |-- create/update parent-owned child profile
  |-- write audit/event record
  v
Supabase Postgres
  |-- parent_user
  |-- child_profile
  |-- curriculum_skill / prerequisite edges
  |-- task_template / template_version
  |-- observability_event
  v
Post-setup handoff redirect
  |
  v
Mission Home (Server-rendered shell + Client touch cards)
  |
  |-- fetch approved fractions micro-skill + child-facing label
  |-- fetch available template summaries
  v
Child sees one obvious next step: Start practice
```

### Recommended Project Structure
```text
app/
├── (marketing)/           # optional non-child pages kept separate from app flow
├── setup/                 # parent setup route and handoff completion
├── child/                 # mission home and child-facing entry shell
├── api/                   # route handlers for auth-safe operations and webhooks
└── layout.tsx             # root layout and global providers
src/
├── components/            # source-owned UI components
├── lib/                   # server clients, validators, shared utilities
├── features/
│   ├── profiles/          # child-profile schemas, actions, selectors
│   ├── curriculum/        # skill map, seed data, prerequisite logic
│   ├── templates/         # deterministic task-template registry
│   └── observability/     # event/audit emitters with redaction
├── db/                    # Prisma schema, migrations, seed scripts
└── styles/                # global styles and design tokens
```

### Pattern 1: Server-First Route Composition
**What:** Keep pages/layouts as Server Components by default, then isolate only touch interactions into small Client Components.
**When to use:** All Phase 1 routes; especially setup shell, mission home shell, and curriculum/template browsing.
**Example:**
```tsx
// Source: https://nextjs.org/docs/app/getting-started/server-and-client-components
import MissionHomeCard from '@/components/mission-home-card'
import { getChildHomeData } from '@/lib/home-data'

export default async function ChildHomePage() {
  const data = await getChildHomeData()
  return <MissionHomeCard child={data.child} skill={data.skill} />
}
```

### Pattern 2: Dual Supabase Client Boundary
**What:** Create separate browser and server Supabase clients, with cookie-based SSR auth handling.
**When to use:** Any auth/session flow and any route needing parent-owned access boundaries.
**Example:**
```ts
// Source: https://supabase.com/docs/guides/auth/server-side/nextjs
// browser client for Client Components
// server client per request for Server Components, Actions, and Route Handlers
```

### Pattern 3: Controlled Curriculum + Template Seed Path
**What:** Seed reviewed curriculum records and deterministic templates as app-owned data, not ad hoc JSON blobs entered through UI first.
**When to use:** Initial fractions micro-skill rollout and future reviewed content expansion.
**Example:**
```ts
// Source: app-owned pattern derived from locked decisions + Zod validation
const skillSeed = {
  slug: 'fractions-basics-half-quarter',
  childLabel: 'Bruchteile entdecken',
  gradeBand: ['3', '4'],
  reviewStatus: 'reviewed',
  sourceReference: 'Lehrplan 21 mathematics reference',
}
```

### Anti-Patterns to Avoid
- **Putting ownership rules only in application code:** enforce parent/child boundaries in RLS, not just route checks. [CITED: https://supabase.com/docs/guides/database/postgres/row-level-security]
- **Marking large app trees with `"use client"`:** this bloats JS and weakens server-side secret boundaries. [CITED: https://nextjs.org/docs/app/getting-started/server-and-client-components]
- **Storing raw free-text child identity in prompts/logs:** interests may be free text in Phase 1, but prompt payloads and observability records must minimize and redact. [CITED: /Users/admin/CLAUDE.md] [ASSUMED]
- **Using formal curriculum wording as the only child-facing label:** the user explicitly decided the child sees a friendlier topic label. [CITED: /Users/admin/.claude/worktrees/agent-a8d63a79/.planning/phases/01-trust-foundation/01-CONTEXT.md]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Session and auth cookie handling | Custom JWT/cookie auth stack | Supabase Auth + `@supabase/ssr` | Official Next.js integration already covers browser/server clients and cookie refresh patterns. [CITED: https://supabase.com/docs/guides/auth/server-side/nextjs] |
| Runtime schema validation | Ad hoc object checks | `zod` | Deterministic validation for forms, seeds, templates, and future AI payloads is central to trust. [CITED: https://zod.dev/] |
| Touch-friendly UI primitives | Fully custom primitive library in Phase 1 | Source-owned components via shadcn/ui patterns + Tailwind | Faster start while retaining code ownership and customization. [CITED: https://ui.shadcn.com/docs] |
| Cross-browser tablet flow testing | Manual-only QA | Playwright | Official support includes WebKit and mobile emulation, which matters for iPad-class behavior. [CITED: https://playwright.dev/docs/intro] |
| Error collection | Homegrown server/browser logging stack | `@sentry/nextjs` with PII hardening | Official runtime coverage already spans browser/server/edge. [CITED: https://docs.sentry.io/platforms/javascript/guides/nextjs/] |

**Key insight:** Trust Foundation fails if the team spends Phase 1 inventing infrastructure. Use existing auth, validation, styling, and testing primitives so planning focuses on data boundaries and curriculum/template truth. [ASSUMED]

## Common Pitfalls

### Pitfall 1: Public rows accidentally readable because unauthenticated policies match poorly
**What goes wrong:** A table meant to be parent-scoped is exposed because policy logic assumes a user exists.
**Why it happens:** `auth.uid()` returns `null` for unauthenticated requests.
**How to avoid:** Write policies that explicitly require authenticated users, e.g. check `auth.uid() IS NOT NULL` before ownership comparisons.
**Warning signs:** Anonymous reads unexpectedly return rows in local testing. [CITED: https://supabase.com/docs/guides/database/postgres/row-level-security]

### Pitfall 2: Too much UI marked as client-side
**What goes wrong:** Bundle size grows, server-only code leaks across boundaries, and data fetching moves into the browser unnecessarily.
**Why it happens:** Teams add `"use client"` high in the tree.
**How to avoid:** Keep pages/layouts server-first and wrap only interactive card/form components.
**Warning signs:** Many imports become client-bound, browser bundles jump, or secret-bearing helpers are imported into client code. [CITED: https://nextjs.org/docs/app/getting-started/server-and-client-components]

### Pitfall 3: Free-text interests become hidden PII sprawl
**What goes wrong:** Parent-entered interests are copied into prompts, logs, analytics, and template caches without redaction.
**Why it happens:** Free text feels harmless, but can still contain identifying details.
**How to avoid:** Store raw interest text once in the profile domain, generate a redacted/normalized interest token set for prompts and observability, and log IDs not strings where possible.
**Warning signs:** Prompt payloads or error traces include exact parent-entered sentences. [CITED: /Users/admin/CLAUDE.md] [ASSUMED]

### Pitfall 4: Curriculum seeding is too broad for meaningful review
**What goes wrong:** The initial seed includes many skills, making review status nominal instead of real.
**Why it happens:** Teams optimize for coverage instead of trust.
**How to avoid:** Seed only the locked fractions micro-skill with source notes, reviewed status, prerequisite links, and child-facing label.
**Warning signs:** Curriculum table grows faster than review workflow or source-note completion. [CITED: /Users/admin/.claude/worktrees/agent-a8d63a79/.planning/phases/01-trust-foundation/01-CONTEXT.md]

## Code Examples

Verified patterns from official sources:

### Server-rendered page with client interaction boundary
```tsx
// Source: https://nextjs.org/docs/app/getting-started/server-and-client-components
import LikeButton from '@/app/ui/like-button'
import { getPost } from '@/lib/data'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const post = await getPost(id)
  return <LikeButton likes={post.likes} />
}
```

### Tailwind v4 import pattern in App Router
```css
/* Source: https://tailwindcss.com/docs/installation/framework-guides/nextjs */
@import "tailwindcss";
```

### Supabase RLS ownership policy shape
```sql
-- Source: https://supabase.com/docs/guides/database/postgres/row-level-security
create policy "parent owns child rows"
on child_profiles
for select
using ((select auth.uid()) IS NOT NULL AND (select auth.uid()) = parent_user_id);
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Next.js Pages Router default mental model | App Router recommended for new apps | Current official Next.js 16 docs | Plan routes, data fetching, and component boundaries around Server/Client Components. [CITED: https://nextjs.org/docs/app/getting-started/installation] |
| `next build` implicitly running lint | Run linter explicitly via scripts | Next.js 16 docs | Planner should include dedicated lint commands/checkpoints. [CITED: https://nextjs.org/docs/app/getting-started/installation] |
| Tailwind v3 config-heavy setup | Tailwind v4 PostCSS + `@import "tailwindcss"` flow | Current Tailwind v4 docs | Simpler Phase 1 styling setup. [CITED: https://tailwindcss.com/docs/installation/framework-guides/nextjs] |

**Deprecated/outdated:**
- `next lint` as the main lint workflow: current docs say to use ESLint CLI scripts instead. [CITED: https://nextjs.org/docs/app/getting-started/installation]

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Official Lehrplan 21 competency identifiers and exact fractions micro-skill wording can be mapped cleanly into the initial curriculum schema. | Summary / Architecture Patterns | Seed data may need redesign or educator review before implementation. |
| A2 | `react-hook-form` is the best default for the parent setup flow in this repo. | Standard Stack | Could add unnecessary abstraction if native actions/forms are sufficient. |
| A3 | `lucide-react`, `framer-motion`, `vitest`, `@testing-library/react`, and `nanoid` are appropriate supporting packages for this phase. | Standard Stack | Planner may schedule package installs that are not actually needed in Phase 1. |
| A4 | A redacted normalized interest-token representation should be added alongside raw parent-entered interests. | Common Pitfalls | Could overcomplicate Phase 1 if simple server-side exclusion is enough. |
| A5 | Curriculum and task template records should live primarily in relational tables rather than file-only seeds long term. | Architectural Responsibility Map / Architecture Patterns | Could shift implementation effort toward DB design earlier than necessary. |

## Open Questions

1. **Which exact Lehrplan 21 reference(s) should anchor the first fractions micro-skill?**
   - What we know: Phase 1 must seed reviewed Swiss math curriculum data and the official curriculum site exists. [CITED: https://www.lehrplan21.ch/]
   - What's unclear: Exact competency code/title and the minimal fractions-basic slice to use.
   - Recommendation: Add a planning checkpoint for educator/source validation before finalizing seed IDs and wording.

2. **Should Phase 1 use full parent auth immediately or allow a temporary simplified setup session?**
   - What we know: Parent owns child profiles and Supabase Auth supports email/password and passwordless flows. [CITED: https://supabase.com/docs/guides/auth]
   - What's unclear: Whether the first plan should include account verification/passwordless details or a lighter MVP entry.
   - Recommendation: Planner should make auth depth explicit in Wave 0 and avoid hidden auth-scope expansion.

3. **How much of observability belongs in Phase 1 versus Phase 3?**
   - What we know: PLAT-03 requires events, provenance, validation outcomes, and errors, but the heavier approval pipeline is Phase 3.
   - What's unclear: Minimum event taxonomy needed now.
   - Recommendation: In Phase 1, log profile creation, setup completion, child handoff, curriculum/template selection, and server errors only; defer approval-state workflow detail to Phase 3. [ASSUMED]

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js 16 runtime | ✓ | v24.14.0 | — |
| npm / npx | Package install and scripts | ✓ | 11.9.0 | — |
| Python 3 | Utility tooling (`slopcheck`) | ✓ | 3.9.6 | — |
| Vercel CLI | Hosting workflows if chosen | ✓ | 53.3.2 | Optional; web deploy can be deferred |
| Supabase CLI | Local auth/db workflows | ✗ | — | Use hosted project + SQL/Prisma workflow initially |
| Docker | Local infra emulation if desired | ✗ | — | Use hosted Supabase/Vercel during MVP planning |
| PostgreSQL local server | Self-managed local DB | ✗ | — | Use Supabase-hosted Postgres |
| Context7 CLI | Library doc lookup fallback | ✗ | — | Official docs via WebFetch used in this research |

**Missing dependencies with no fallback:**
- None for planning.

**Missing dependencies with fallback:**
- Supabase CLI — fallback to hosted project setup and SQL/Prisma-managed schema changes.
- Docker/PostgreSQL local runtime — fallback to hosted Supabase during MVP.
- Context7 CLI — fallback to official docs and WebFetch.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes | Supabase Auth parent-owned sessions; server-side auth checks. [CITED: https://supabase.com/docs/guides/auth] |
| V3 Session Management | yes | Cookie-based SSR auth with per-request server client and token refresh path. [CITED: https://supabase.com/docs/guides/auth/server-side/nextjs] |
| V4 Access Control | yes | Postgres RLS on all parent/child data tables. [CITED: https://supabase.com/docs/guides/database/postgres/row-level-security] |
| V5 Input Validation | yes | Zod validation for forms, seed data, template metadata, and API inputs. [CITED: https://zod.dev/] |
| V6 Cryptography | no | Use platform-managed auth/session crypto; never hand-roll. [ASSUMED] |

### Known Threat Patterns for Next.js + Supabase child-data stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Cross-family data exposure through weak ownership checks | Information Disclosure | RLS with parent ownership filters, server-side auth checks, and no service role in browser. [CITED: https://supabase.com/docs/guides/database/postgres/row-level-security] |
| Child PII leakage into logs or traces | Information Disclosure | Pseudonymous IDs, redacted prompt/log payloads, disable permissive PII capture in Sentry setup. [CITED: https://docs.sentry.io/platforms/javascript/guides/nextjs/] [CITED: /Users/admin/CLAUDE.md] |
| Client-side import of server-only code or secrets | Information Disclosure | Keep server-only logic in Server Components/route handlers; use `server-only` boundary if needed. [CITED: https://nextjs.org/docs/app/getting-started/server-and-client-components] |
| Unreviewed curriculum/template data served to child | Tampering | Explicit `reviewed`/approval-state gating before selection. [CITED: /Users/admin/.claude/worktrees/agent-a8d63a79/.planning/phases/01-trust-foundation/01-CONTEXT.md] [ASSUMED] |
| Over-collection of child identity data | Privacy / Information Disclosure | Minimal child schema: nickname, grade, interests only; parent enters interests in Phase 1. [CITED: /Users/admin/.claude/worktrees/agent-a8d63a79/.planning/phases/01-trust-foundation/01-CONTEXT.md] |

## Sources

### Primary (HIGH confidence)
- https://nextjs.org/docs/app/getting-started/installation - Next.js 16.2.6 install defaults, Node minimum, browser support, lint workflow
- https://nextjs.org/docs/app/getting-started/server-and-client-components - Server/Client component defaults and boundaries
- https://supabase.com/docs/guides/auth/server-side/nextjs - Next.js SSR auth package setup and cookie handling
- https://supabase.com/docs/guides/database/postgres/row-level-security - RLS behavior, `auth.uid()`, and performance notes
- https://supabase.com/docs/guides/auth - Supabase Auth methods
- https://zod.dev/ - Zod 4 summary
- https://tailwindcss.com/docs/installation/framework-guides/nextjs - Tailwind v4.3 Next.js integration
- https://ui.shadcn.com/docs - Open-code component distribution model
- https://www.prisma.io/docs/orm/overview/introduction/what-is-prisma - Prisma purpose, PostgreSQL support, workflow components
- https://docs.sentry.io/platforms/javascript/guides/nextjs/ - Runtime coverage and PII note
- https://playwright.dev/docs/intro - Browser support and mobile emulation

### Secondary (MEDIUM confidence)
- `/Users/admin/CLAUDE.md` - project stack recommendation, product constraints, privacy guidance
- `/Users/admin/.claude/worktrees/agent-a8d63a79/.planning/phases/01-trust-foundation/01-CONTEXT.md` - locked phase decisions
- npm registry via `npm view` - package current versions, modified dates, repository URLs

### Tertiary (LOW confidence)
- https://www.lehrplan21.ch/ - official curriculum site referenced, but page content could not be fetched in this session; exact competency mapping remains to validate

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM - framework/auth/validation choices are strongly documented, but package legitimacy audit could not be completed to verified standard.
- Architecture: MEDIUM - server/client and RLS boundaries are well-supported, but exact curriculum schema details depend on Lehrplan validation.
- Pitfalls: MEDIUM - major technical pitfalls are documented; child-data/privacy pitfalls around free-text interests still need implementation-specific policy decisions.

**Research date:** 2026-05-17
**Valid until:** 2026-06-16
