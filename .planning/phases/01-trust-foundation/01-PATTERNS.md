# Phase 1: Trust Foundation - Pattern Map

**Mapped:** 2026-05-17
**Files analyzed:** 11
**Analogs found:** 0 / 11

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `app/layout.tsx` | component | request-response | none | no-analog |
| `app/setup/page.tsx` | component | request-response | none | no-analog |
| `app/child/page.tsx` | component | request-response | none | no-analog |
| `src/components/child-profile-form.tsx` | component | CRUD | none | no-analog |
| `src/components/mission-home-card.tsx` | component | request-response | none | no-analog |
| `src/lib/supabase/server.ts` | utility | request-response | none | no-analog |
| `src/lib/supabase/client.ts` | utility | request-response | none | no-analog |
| `src/features/profiles/schema.ts` | model | transform | none | no-analog |
| `src/features/profiles/actions.ts` | service | CRUD | none | no-analog |
| `src/features/curriculum/seed-fractions.ts` | utility | batch | none | no-analog |
| `prisma/schema.prisma` | config | CRUD | none | no-analog |

## Pattern Assignments

Because `/Users/admin/.planning/phases/01-trust-foundation/01-CONTEXT.md` explicitly states the app is greenfield and no existing `src/`, `app/`, `components/`, `lib/`, `prisma/`, or `tests/` files were found, there are no repository-local code analogs to copy for Phase 1. Planner should use the concrete fallback patterns below from `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` and `/Users/admin/.planning/phases/01-trust-foundation/01-UI-SPEC.md`.

### `app/layout.tsx` (component, request-response)

**Analog:** none in repo

**Fallback pattern source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 190-208

**Structure to copy:**
- Place root layout under `app/`.
- Keep route groups separated from child flow.
- Keep shared providers at layout boundary only.

### `app/setup/page.tsx` (component, request-response)

**Analog:** none in repo

**Fallback pattern source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 210-223

**Server-first page pattern** (lines 210-223):
```tsx
// Source: https://nextjs.org/docs/app/getting-started/server-and-client-components
import MissionHomeCard from '@/components/mission-home-card'
import { getChildHomeData } from '@/lib/home-data'

export default async function ChildHomePage() {
  const data = await getChildHomeData()
  return <MissionHomeCard child={data.child} skill={data.skill} />
}
```

**Apply to implementation:**
- Keep `page.tsx` server-rendered.
- Delegate the interactive setup form to a small client component.
- Fetch/setup server-owned data at the page boundary rather than inside the browser.

**UI contract source:** `/Users/admin/.planning/phases/01-trust-foundation/01-UI-SPEC.md` lines 123-129

### `app/child/page.tsx` (component, request-response)

**Analog:** none in repo

**Fallback pattern source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 210-223

**Server-rendered shell + client boundary:**
```tsx
// Source: https://nextjs.org/docs/app/getting-started/server-and-client-components
import MissionHomeCard from '@/components/mission-home-card'
import { getChildHomeData } from '@/lib/home-data'

export default async function ChildHomePage() {
  const data = await getChildHomeData()
  return <MissionHomeCard child={data.child} skill={data.skill} />
}
```

**UI contract source:** `/Users/admin/.planning/phases/01-trust-foundation/01-UI-SPEC.md` lines 131-147

**Behavior to copy from contract:**
- Redirect here immediately after setup.
- One obvious primary action.
- Big touch-card dominant interaction.
- Start-practice emphasis over rewards.

### `src/components/child-profile-form.tsx` (component, CRUD)

**Analog:** none in repo

**Fallback pattern source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 66-68, 210-223

**Pattern to copy:**
- Client component for touch input only.
- Submit to a server action or route handler.
- Validate with Zod before persistence.

**Validation source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 167-170, 394-395

**UI contract source:** `/Users/admin/.planning/phases/01-trust-foundation/01-UI-SPEC.md` lines 123-129, 143-147

**Concrete constraints:**
- Parent-only entry for free-text interests.
- Collect only nickname, grade, interests.
- Inline German validation errors.
- Preserve CTA position during loading.

### `src/components/mission-home-card.tsx` (component, request-response)

**Analog:** none in repo

**Fallback pattern source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 210-223

**Pattern to copy:**
- Small client component nested under a server-rendered page.
- Accept already-fetched child and skill data as props.
- Keep interaction focused on the primary next step.

**UI contract source:** `/Users/admin/.planning/phases/01-trust-foundation/01-UI-SPEC.md` lines 131-147

**Concrete constraints:**
- Large touch target cards.
- Primary CTA copy: `Mission starten`.
- Avoid branchy navigation.

### `src/lib/supabase/server.ts` (utility, request-response)

**Analog:** none in repo

**Fallback pattern source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 225-233

**Dual client boundary pattern** (lines 225-233):
```ts
// Source: https://supabase.com/docs/guides/auth/server-side/nextjs
// browser client for Client Components
// server client per request for Server Components, Actions, and Route Handlers
```

**Apply to implementation:**
- Create a per-request server client.
- Use cookie-backed SSR auth.
- Keep service credentials out of browser code.

### `src/lib/supabase/client.ts` (utility, request-response)

**Analog:** none in repo

**Fallback pattern source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 225-233

**Pattern to copy:**
- Separate browser client from server client.
- Only expose browser-safe auth/session behavior.
- Never leak service-role configuration.

### `src/features/profiles/schema.ts` (model, transform)

**Analog:** none in repo

**Fallback pattern source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 43-45, 261-262, 394-395

**Pattern to copy:**
- Define a Zod schema for nickname, grade, interests.
- Keep identity minimal and pseudonymous.
- Treat free-text interests as input requiring validation and later redaction/minimization at downstream boundaries.

### `src/features/profiles/actions.ts` (service, CRUD)

**Analog:** none in repo

**Fallback pattern source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 164-187

**Data flow pattern** (lines 164-187):
```text
Setup form (Client Component: nickname, grade, interests)
  |
  v
Next.js Server Action / Route Handler
  |-- validate with Zod
  |-- create/update parent-owned child profile
  |-- write audit/event record
  v
Supabase Postgres
```

**Apply to implementation:**
- Validate input first.
- Persist parent-owned child profile second.
- Emit minimal audit/event record third.
- Redirect to child mission home after success.

### `src/features/curriculum/seed-fractions.ts` (utility, batch)

**Analog:** none in repo

**Fallback pattern source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 235-248

**Seed pattern** (lines 235-248):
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

**Apply to implementation:**
- Seed only one reviewed fractions micro-skill.
- Include child-facing label.
- Include source reference and reviewed status.
- Avoid broad rollout in Phase 1.

### `prisma/schema.prisma` (config, CRUD)

**Analog:** none in repo

**Fallback pattern source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 62-73, 172-177

**Tables/entities to model:**
- parent user ownership
- child profile
- curriculum skill
- prerequisite edges
- task template / template version
- observability event

**Apply to implementation:**
- Model ownership and reviewed-content gates explicitly.
- Keep curriculum and templates as controlled relational data.
- Ensure planner adds matching RLS work, not just ORM schema work.

## Shared Patterns

### Server-first route composition
**Source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 210-223
**Apply to:** `app/layout.tsx`, `app/setup/page.tsx`, `app/child/page.tsx`
```tsx
// Source: https://nextjs.org/docs/app/getting-started/server-and-client-components
import MissionHomeCard from '@/components/mission-home-card'
import { getChildHomeData } from '@/lib/home-data'

export default async function ChildHomePage() {
  const data = await getChildHomeData()
  return <MissionHomeCard child={data.child} skill={data.skill} />
}
```

### Supabase auth client split
**Source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 225-233
**Apply to:** `src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`, any server action or route handler
```ts
// Source: https://supabase.com/docs/guides/auth/server-side/nextjs
// browser client for Client Components
// server client per request for Server Components, Actions, and Route Handlers
```

### Zod-first validation boundary
**Source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 167-170, 261-262, 394-395
**Apply to:** profile form submission, seed loaders, template metadata, API inputs
```text
Next.js Server Action / Route Handler
  |-- validate with Zod
  |-- create/update parent-owned child profile
```

### Reviewed curriculum seed gate
**Source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 235-248
**Apply to:** curriculum seed files, selectors, any child-visible content loader
```ts
const skillSeed = {
  slug: 'fractions-basics-half-quarter',
  childLabel: 'Bruchteile entdecken',
  gradeBand: ['3', '4'],
  reviewStatus: 'reviewed',
  sourceReference: 'Lehrplan 21 mathematics reference',
}
```

### RLS ownership guard
**Source:** `/Users/admin/.planning/phases/01-trust-foundation/01-RESEARCH.md` lines 317-324, 270-274
**Apply to:** child profile tables and any parent/child data table
```sql
create policy "parent owns child rows"
on child_profiles
for select
using ((select auth.uid()) IS NOT NULL AND (select auth.uid()) = parent_user_id);
```

### Child-safe UI contract
**Source:** `/Users/admin/.planning/phases/01-trust-foundation/01-UI-SPEC.md` lines 98-147
**Apply to:** setup flow, handoff flow, mission home
**Copy/use directly:**
- Primary CTA: `Mission starten`
- One visible primary CTA per step
- Big touch cards with large spacing
- Inline German validation feedback
- Child-facing copy short and concrete

## No Analog Found

Files with no close match in the codebase (planner should use RESEARCH.md and UI-SPEC.md patterns instead):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `app/layout.tsx` | component | request-response | No existing Next.js app or layout files in repo |
| `app/setup/page.tsx` | component | request-response | No existing parent setup route or App Router pages |
| `app/child/page.tsx` | component | request-response | No existing child mission home route |
| `src/components/child-profile-form.tsx` | component | CRUD | No existing React form components |
| `src/components/mission-home-card.tsx` | component | request-response | No existing mission-card UI components |
| `src/lib/supabase/server.ts` | utility | request-response | No existing Supabase or SSR auth helpers |
| `src/lib/supabase/client.ts` | utility | request-response | No existing browser auth helpers |
| `src/features/profiles/schema.ts` | model | transform | No existing Zod/domain schema files |
| `src/features/profiles/actions.ts` | service | CRUD | No existing Next.js server actions or route handlers |
| `src/features/curriculum/seed-fractions.ts` | utility | batch | No existing curriculum seed pipeline for MeinLernen |
| `prisma/schema.prisma` | config | CRUD | No existing Prisma schema in repo |

## Metadata

**Analog search scope:** `/Users/admin/.claude/worktrees/agent-aa91287c`, `/Users/admin/.planning/phases/01-trust-foundation`
**Files scanned:** 80+
**Pattern extraction date:** 2026-05-17
**Notes:** Repository-local code analogs are unavailable because the current repo contains no MeinLernen application source. Planner should treat this as a greenfield phase and copy structural patterns from the cited research/UI artifacts until real app conventions exist.
