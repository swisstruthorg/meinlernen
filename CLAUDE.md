<!-- GSD:project-start source:PROJECT.md -->
## Project

**MeinLernen**

MeinLernen is a tablet-first learning app for Swiss primary school children, starting with Mathematics for grades 3–6. It turns curriculum-aligned math practice into personalized, interest-based learning missions where children collect rewards and progress through playful learning experiences.

The initial product is not just a marketing demo: it is a child-centered MVP where a child has a profile, receives hybrid-generated learning units, solves tasks, gets feedback, and sees collectible progress. Parents exist mainly for setup in v1; the core experience belongs to the child.

**Core Value:** A child voluntarily keeps learning because math practice feels personally relevant, playful, and safely aligned with the Swiss curriculum.

### Constraints

- **Market**: Swiss primary school context — content and wording should fit Swiss families and the Lehrplan 21 environment.
- **Scope**: Mathematics grades 3–6 only — keeps v1 focused while still covering meaningful primary-school use cases.
- **Platform**: Tablet-first web app — interaction, layout, and controls should prioritize iPad/tablet usage over desktop-first design.
- **Generation**: Hybrid AI plus curated curriculum — AI may personalize but must not define the competency structure unchecked.
- **Quality**: Correctness, Lehrplan alignment, and child-appropriate content are non-negotiable boundaries.
- **Success**: The MVP works if a child voluntarily continues through multiple learning units without parent pressure.
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## Executive Recommendation
## Recommended Stack
### Core Technologies
| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| Next.js | 16.2.6 | Full-stack React framework, App Router, PWA-capable web app | Official docs mark App Router as the recommended path for new apps; gives Server Components, Server Actions, caching, route handlers, and a single deployable product surface for tablet web. Avoids premature native complexity. | HIGH |
| React | 19.x via Next.js ecosystem | Interactive child UI | React 19 stabilizes Actions, async form patterns, Server Components support, and better SSR/hydration. Next.js App Router includes React canary support with stable React 19 changes. | HIGH |
| TypeScript | 5.1+ minimum; use latest stable | Type safety across UI, validation, data access, AI schemas | Essential because generated-content contracts, task answer schemas, curriculum IDs, and progress state need compile-time guardrails. Next.js requires TS 5.1+ for built-in support. | HIGH |
| Node.js | 20.9+ minimum; prefer current LTS | Runtime for Next.js server-side logic | Next.js 16 requires Node 20.9+. Keep to LTS for provider/library compatibility and predictable hosting. | HIGH |
| Supabase | Current hosted Supabase | Auth, Postgres, Storage, Edge/DB utilities | Best MVP default for a small team needing Postgres, auth, file storage, migrations, and Row Level Security without building platform plumbing. RLS is database-level defense-in-depth for child data. | HIGH |
| PostgreSQL | 18.x if self-managed; Supabase-managed version if hosted | Relational source of truth | Curriculum hierarchy, child progress, attempts, rewards, generation audits, and parent-child permissions are relational. Postgres 18 was released 2025-09-25; Supabase may run a managed version, so pin to Supabase availability if hosted. | HIGH |
| Prisma ORM | Current Prisma ORM | Type-safe database access and migrations | Strong default when the app owns a relational schema and wants type-safe queries/migrations. Use with Supabase Postgres, but keep authorization in RLS and server code, not only in Prisma. | MEDIUM |
| Tailwind CSS | 4.3 | Styling system | Fast, zero-runtime utility styling fits tablet-first responsive UI and pairs well with Next.js defaults. Current docs show v4.3 and the v4 workflow. | HIGH |
| shadcn/ui | Current CLI/components | Accessible component starting point | Use as source-owned components, not as a black-box library. Good for parent/setup/admin screens, forms, dialogs, and design-system foundations; customize heavily for child UI. | HIGH |
| Vercel | Current platform | Hosting for Next.js app | Lowest-friction deployment for Next.js, preview environments, edge/serverless route handlers. Good for MVP speed. Use EU region/data-processing settings where possible. | MEDIUM |
| Supabase Storage | Current | Store reward/card images, generated/static assets, imports | Keeps storage tied to auth/RLS patterns. Prefer curated/generated assets over uploading child personal photos in MVP. | MEDIUM |
### AI and Content Quality Stack
| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| Vercel AI SDK | v6 docs current | Provider abstraction and structured generation | AI SDK Core supports schema-based structured outputs with Zod/JSON Schema, streaming, tool calling, and error handling. Useful for strict generation contracts and provider portability. | HIGH |
| Zod | 4 stable | Runtime schema validation | Use for all AI outputs, task definitions, API input validation, and curriculum import validation. Zod 4 is stable and TypeScript-first. | HIGH |
| Anthropic Claude API | Current production model family | Personalized wording/stories, explanations, age-appropriate language | Strong for language quality and instruction following. Use only server-side and behind constrained prompts/schemas. Validate outputs; never let model define correctness unchecked. | MEDIUM |
| OpenAI API | Current production model family | Alternative/backup for structured output, moderation, eval workflows | Keep as optional second provider where structured outputs or moderation workflows are useful. Do not bind the product architecture to one model provider. | MEDIUM |
| Langfuse | Current | LLM tracing, prompt management, evals | Open-source/self-hostable LLM engineering platform for tracing, prompt versions, datasets, evaluations, feedback, cost/latency. Recommended once generation leaves prototype. | HIGH |
| Anthropic Evaluation Tool | Current Claude Console feature | Prompt/test-case evaluation | Useful early for prompt iteration and scenario test sets. Not a substitute for product-side deterministic math validation. | MEDIUM |
| Custom deterministic validators | App-owned | Math correctness, grade bounds, Lehrplan alignment, answer checking | Non-negotiable. For MVP, generated tasks must include structured answer/checker metadata and pass app-owned validation before display. | HIGH |
### Data and Domain Model
| Technology / Pattern | Version | Purpose | Why Recommended | Confidence |
|----------------------|---------|---------|-----------------|------------|
| Curated curriculum tables | App-owned | Lehrplan 21 hierarchy and math skill graph | AI must not invent the competency structure. Model domain → competency → skill → objective → task template. | HIGH |
| Task templates + variants | App-owned | Safe generation surface | Store deterministic templates and constraints; AI fills scenario/wording within allowed variables. This keeps correctness auditable. | HIGH |
| Attempt/event tables | App-owned | Progress and adaptivity | Every answer, hint, retry, and completion should be logged as structured events for mastery estimation and collection rewards. | HIGH |
| Pseudonymous child profiles | App-owned | Child personalization | Store nickname/avatar/interests/grade/progress, not unnecessary real identity. Parent account owns child profiles. | HIGH |
| RLS policies | Supabase/Postgres | Data access isolation | Enforce parent can only access own child profiles; service role only server-side; no direct client broad reads. | HIGH |
| Audit tables for generated content | App-owned | Traceability and safety review | Store prompt version, model, curriculum ID, raw output, validation result, and displayed task. Required for debugging incorrect or unsafe content. | HIGH |
### Supporting Libraries
| Library | Version | Purpose | When to Use | Confidence |
|---------|---------|---------|-------------|------------|
| @supabase/supabase-js | Current | Browser/server Supabase client | Auth sessions, typed DB access where direct Supabase client is appropriate. Never expose service role to browser. | HIGH |
| @supabase/ssr | Current | Supabase auth with Next.js SSR | Use for cookie/session handling in App Router Server Components and route handlers. | HIGH |
| Prisma Client | Current | DB access from server code | Use in server-only routes/actions for application queries, migrations, and type-safe relational operations. | MEDIUM |
| zod | 4.x | Validation schemas | Use at every boundary: forms, API, AI outputs, imports, generated tasks. | HIGH |
| react-hook-form | Current | Parent/setup/admin forms | Use for profile setup, parent onboarding, preference forms. For child task input, often custom controls are better. | MEDIUM |
| @hookform/resolvers | Current | Zod integration for forms | Use when forms map to Zod schemas. | MEDIUM |
| lucide-react | Current | Icons | Use for general UI icons; avoid icon-only controls for children without labels. | MEDIUM |
| framer-motion / motion | Current | Child-friendly microinteractions | Use sparingly for reward reveals, transitions, collection mechanics. Respect reduced-motion settings. | MEDIUM |
| next-pwa or custom manifest/service worker | Current; verify before implementation | Installable PWA behavior | Use only after confirming Next.js 16 compatibility. MVP can start with manifest + responsive web, then add offline caching carefully. | LOW |
| date-fns | Current | Date/time utilities | Use for retention windows, streak-like display if needed, and parent-visible dates. | MEDIUM |
| nanoid | Current | Non-guessable IDs for public-safe references | Use for invite/setup tokens or short non-sensitive IDs. | MEDIUM |
| Sentry @sentry/nextjs | Current wizard | Error monitoring and tracing | Use from first private beta. Configure PII scrubbing aggressively because users are children. | HIGH |
| Playwright | Current | End-to-end browser tests | Use for tablet viewport flows: onboarding, mission, answer feedback, rewards, PWA basics. Supports Chromium/WebKit/Firefox and mobile emulation. | HIGH |
| Vitest | Current | Unit tests | Use for validators, answer checkers, mastery logic, reward unlock logic. | MEDIUM |
| Testing Library | Current | React component tests | Use for accessible UI and interaction tests where E2E is too heavy. | MEDIUM |
| Biome or ESLint + Prettier | Current | Lint/format | Next.js supports ESLint or Biome. Choose ESLint if leaning on Next-specific and accessibility rules; Biome if speed/simplicity matters. | HIGH |
### Payments / Commercial Stack
| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| Stripe Checkout | Current | Parent subscription/payment | Use hosted Checkout, not custom card forms. Stripe supports one-time and subscription payments, many local payment methods, and reduces PCI scope. | HIGH |
| Stripe Customer Portal | Current | Parent self-service billing | Use instead of building billing admin UI in MVP. | MEDIUM |
## Installation
# Create the app with official Next.js defaults
# Core validation/forms/data/AI
# UI and motion
# Observability and payments
# Dev/test dependencies
# Initialize supporting tools
- Tailwind CSS is included in the recommended `create-next-app --yes` defaults for Next.js 16. If manually installing, follow Tailwind v4 setup.
- Add shadcn/ui via its CLI after the app is created; commit components into the codebase and customize them.
- Pin exact versions in `package-lock.json` after project creation.
## Alternatives Considered
| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Next.js App Router | Remix / React Router framework mode | Use if the team strongly prefers web-standard loaders/actions and does not need Vercel/Next ecosystem advantages. For this MVP, Next.js has better mainstream full-stack momentum. |
| Next.js web/PWA | Native iOS/Android with React Native/Flutter | Use later if App Store distribution, offline-first native device features, or school-managed tablets require it. MVP should validate learning loop first. |
| Supabase Postgres | Firebase/Firestore | Use Firebase if real-time sync and mobile-first offline are the dominant needs. For curriculum/progress/reporting, relational Postgres is cleaner and safer. |
| Prisma + SQL/RLS | Drizzle ORM | Use Drizzle if the team wants lighter SQL-first ORM control. Prisma is more common and ergonomic for greenfield MVPs. |
| Vercel hosting | Fly.io / Render / self-hosted Docker | Use if strict data residency, long-running workers, or cost profile makes Vercel unsuitable. Vercel is fastest for Next.js MVP. |
| Vercel AI SDK | Direct provider SDKs only | Use direct SDKs if using only one provider and needing provider-specific features. AI SDK is better for portability and structured generation ergonomics. |
| Langfuse | Braintrust / Helicone / provider dashboards | Use Braintrust for eval-heavy workflows or Helicone for lightweight proxy observability. Langfuse is strong because it is open-source/self-hostable and covers tracing + prompts + evals. |
| Stripe Checkout | Paddle / Lemon Squeezy | Use merchant-of-record services if VAT/tax/admin burden is the top constraint. Stripe is the standard direct payment stack, but tax/accounting obligations remain. |
## What NOT to Use
| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Pure AI-generated math tasks with no deterministic validation | High risk of wrong answers, wrong grade level, unsafe wording, and loss of trust. | Curated templates + schema output + deterministic validators + audit logs. |
| Direct child chat with a general LLM in MVP | Raises safety, moderation, privacy, and unpredictable-content risks. | Constrained mission/task generation where AI personalizes wording only. |
| Client-side AI provider calls | Exposes API keys and sends child context from browser without server controls. | Server-only route handlers/actions with logging, redaction, rate limits, and validation. |
| No-code app builders for core learning loop | Hard to enforce correctness, RLS, detailed event model, and custom tablet interactions. | Custom Next.js/Supabase app. |
| MongoDB as primary store | Curriculum hierarchy, attempts, mastery, guardianship, and reporting need relational integrity. | PostgreSQL. |
| Firebase-only architecture | Quick auth/data sync but less natural for relational curriculum/progress queries and SQL reporting. | Supabase Postgres; add real-time only if needed. |
| Heavy game engine (Unity/WebGL) for MVP | Adds asset/performance complexity before learning-loop validation. | Web UI with lightweight animations and collection mechanics. |
| LMS standards-first stack (SCORM/xAPI as core) | Overkill for child consumer MVP and can distort product around reporting standards. | App-owned event model; map/export later if school integrations appear. |
| Custom payment forms | Increases PCI/security burden. | Stripe hosted Checkout and Customer Portal. |
| Storing child real names, photos, voice, or open-ended personal stories by default | Increases child privacy risk and compliance burden without MVP necessity. | Pseudonymous profile, coarse interests, avatars, minimal data retention. |
| Sending raw child free text to LLMs | Privacy and safety risk; harder to moderate and audit. | Controlled interest tags/options and server-side redaction. |
| Analytics tools that track children like marketing users | Behavioral profiling risk and trust issue. | Minimal product analytics, self-hosted/privacy-conscious tracking, aggregate metrics, no ad tracking. |
## Stack Patterns by Variant
- Use Vercel + Supabase hosted + Stripe Checkout + Sentry + Langfuse Cloud or hosted.
- Because the team should spend effort on curriculum quality, child UX, and validation rather than infrastructure.
- Keep the same app architecture but move to EU-region Supabase/Vercel settings where available, consider self-hosted Supabase/Postgres and self-hosted Langfuse in EU/Switzerland, and negotiate DPAs.
- Because the architecture should support stricter deployment without rewriting the app.
- Add organization/classroom models, role-based access, reporting exports, and possibly xAPI/LTI integration.
- Do not build these into v1; they will slow child-loop validation.
- Add PWA service worker, offline task packs, local attempt queue, and sync conflict handling.
- Do not start offline-first unless field validation proves it is necessary; it complicates correctness updates and progress sync.
- Pre-generate validated task variants asynchronously and cache by skill/interest/grade.
- Use live generation only for hints or rare personalization. The child should not wait on a model call for every screen.
## Privacy and Security Considerations
| Area | Recommendation | Rationale | Confidence |
|------|----------------|-----------|------------|
| Account model | Parent/guardian account owns one or more child profiles | Children in grades 3–6 should not manage legal/account settings. Keeps billing, consent, and deletion with adult. | HIGH |
| Child identity | Use nickname/avatar and optional interest tags; avoid full name/photo by default | Data minimization lowers privacy risk and improves trust. | HIGH |
| Database access | Enable RLS on all exposed tables before launch | Supabase RLS acts as automatic row filtering and prevents cross-family data leaks if app code has bugs. | HIGH |
| Service role | Server-only, never browser | Supabase service keys bypass RLS; leakage would expose child data. | HIGH |
| AI prompts | Redact/minimize child context; pass grade, skill, allowed interests, and constraints only | AI does not need real identity to personalize a dinosaur or football story. | HIGH |
| Logging | No raw child PII in application logs, Sentry, or Langfuse traces | Observability vendors become privacy surface area. Store IDs/pseudonyms and redact prompt variables where possible. | HIGH |
| Analytics | Use privacy-preserving aggregate product metrics | MVP success can be measured by completions/return sessions without ad-tech tracking. | HIGH |
| Consent/legal | Get Swiss/EU privacy legal review before public launch | Children's data, profiling/adaptivity, AI processing, and cross-border processors need explicit review. | MEDIUM |
| Retention | Define deletion/export from phase 1 | Parent must be able to delete child profile and associated generated/attempt data. | HIGH |
| Safety | No open child chat; constrained generated content only | Reduces exposure to unsafe/unbounded model behavior. | HIGH |
## Version Compatibility
| Package / Platform | Compatible With | Notes |
|--------------------|-----------------|-------|
| Next.js 16.2.6 | Node.js 20.9+, modern browsers Chrome/Edge/Firefox 111+, Safari 16.4+ | Official Next.js installation docs list these requirements and mark App Router recommended. |
| Next.js App Router | React 19 stable changes plus React canary support | App Router uses React canary releases built in; still declare `react` and `react-dom` in package.json. |
| Tailwind CSS 4.3 | Next.js 16 defaults or v4 manual setup | Next.js create-app defaults include Tailwind; Tailwind v4 uses newer import/plugin workflow. |
| Supabase RLS | Supabase Auth roles and Postgres policies | Policies can use `auth.uid()`/JWT claims; performance requires indexes and explicit filters. |
| Prisma | PostgreSQL/Supabase | Verify current Prisma/Supabase pooling guidance at implementation; migrations should be CI-controlled. |
| Vercel AI SDK v6 | Zod/Valibot/JSON Schema, multiple providers | Structured output failures must be handled; do not assume valid output without schema validation. |
| Sentry Next.js SDK | Next.js client/server/edge runtimes | Wizard creates runtime-specific config files; configure PII scrubbing and sampling. |
| Playwright | Chromium, WebKit, Firefox; mobile emulation | Include iPad/tablet viewport tests, especially Safari/WebKit. |
## Phase 1 Stack Slice
## Sources
- Next.js Docs — current docs showed Next.js 16.2.6, App Router recommendation, Node 20.9+ requirement, TypeScript/Tailwind/ESLint defaults, Turbopack default, and supported browsers: https://nextjs.org/docs and https://nextjs.org/docs/app/getting-started/installation
- React 19 official release post — stable React 19 facts, Actions, Server Components support, form improvements: https://react.dev/blog/2024/12/05/react-19
- Supabase RLS docs — Postgres Row Level Security, `auth.uid()`, role policies, service role cautions: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase Auth docs — email/password, passwordless, OAuth, mobile login capabilities: https://supabase.com/docs
- PostgreSQL official release — PostgreSQL 18 release date and minor version signal: https://www.postgresql.org/about/news/postgresql-18-released-3142/
- Prisma docs — type-safe database access, migrations, Postgres support: https://www.prisma.io/docs
- Tailwind CSS docs — v4.3 signal and zero-runtime utility workflow: https://tailwindcss.com/docs/installation/using-vite
- shadcn/ui docs — open-code component model and CLI distribution: https://ui.shadcn.com/docs
- Zod docs — Zod 4 stable, TypeScript-first schema validation: https://zod.dev/
- Vercel AI SDK docs — v6 structured output generation with `Output.object`, schemas, streaming, tool calling: https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data
- Anthropic Evaluation Tool docs — prompt test cases, comparison, grading, versioning: https://platform.claude.com/docs/en/docs/test-and-evaluate/eval-tool
- Langfuse docs — open-source LLM observability, prompt management, evals, datasets, tracing: https://langfuse.com/docs/
- Sentry Next.js docs — `@sentry/nextjs` wizard, client/server/edge config, tracing/replay/logs: https://docs.sentry.io/platforms/javascript/guides/nextjs/
- Playwright docs — modern web E2E testing, Chromium/WebKit/Firefox, mobile emulation, CI: https://playwright.dev/docs/intro
- Stripe Checkout docs — hosted checkout, subscriptions, local payment methods: https://docs.stripe.com/payments/checkout
- Stripe security guide — hosted collection, PCI scope reduction, HTTPS/TLS, webhook signature verification: https://docs.stripe.com/security/guide
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
