# Project Research Summary

**Project:** MeinLernen
**Domain:** Tablet-first child-centered adaptive learning web/PWA for Swiss primary mathematics grades 3–6
**Researched:** 2026-05-17
**Confidence:** MEDIUM-HIGH

## Executive Summary

MeinLernen is a child-centered adaptive mathematics learning product for Swiss primary-school children in grades 3–6. The research is consistent across stack, features, architecture, and pitfalls: successful products in this space are not built around unconstrained AI, broad dashboards, or full game worlds first. They are built around a reliable repeated child learning loop: recognize the child, choose a short mission, solve high-quality curriculum-aligned tasks, receive immediate feedback, update progress, and unlock meaningful collectibles.

The recommended approach is a Next.js 16 + TypeScript + Supabase Postgres modular monolith with a curated Lehrplan 21-inspired curriculum map, deterministic task templates and answer checkers, and AI used only as a constrained personalization layer. AI may adapt wording, scenarios, names, objects, and short hints inside schema-validated slots, but the app-owned curriculum, templates, validators, and answer engine must define mathematical truth. Generated content should move through a content state machine and validation pipeline before it can ever be served to a child.

The key risks are content correctness, overstated Lehrplan 21 alignment, child privacy, unsafe AI output, and building adult dashboards before validating voluntary child continuation. Mitigate these by shipping a narrow reviewed curriculum slice first, enforcing deterministic validation and publication gates, using pseudonymous child profiles and RLS from phase 1, keeping parent features minimal, and measuring engagement together with learning-quality signals such as accuracy after feedback, hint use, retry success, frustration exits, and voluntary next-mission starts.

## Key Findings

### Recommended Stack

Build as a tablet-first PWA using a single full-stack TypeScript application, hosted initially on Vercel with Supabase Postgres/Auth/Storage. Use relational data as the source of truth for curriculum, child profiles, task templates, attempts, progress, rewards, validation reports, and generated-content provenance. Keep all AI calls server-side behind structured schemas, deterministic validators, redaction, tracing, and rate limits.

**Core technologies:**
- Next.js 16 + App Router: full-stack React foundation for tablet web/PWA, route handlers, Server Components, and fast MVP deployment.
- React 19 + TypeScript: safe interactive child UI and typed contracts for task schemas, answer formats, curriculum IDs, and AI outputs.
- Supabase Postgres/Auth/RLS: relational source of truth, parent-owned child profiles, and database-level child-data isolation.
- Prisma: type-safe server-side data access and migrations, while preserving RLS and server-only service-role boundaries.
- Tailwind CSS 4 + shadcn/ui: fast responsive UI foundation; shadcn is most useful for parent/setup/admin screens and should be customized for child mission UI.
- Vercel AI SDK v6 + Zod 4: provider-neutral structured generation and runtime validation of all AI outputs.
- Anthropic/OpenAI providers: useful for wording/story personalization, not for curriculum design, grading, or unvalidated tutoring.
- Langfuse + Sentry: LLM tracing, prompt/version observability, errors, and incidents with aggressive PII scrubbing.
- Playwright + Vitest: tablet E2E tests plus deterministic unit/golden tests for validators, answer checkers, progress, and rewards.
- Stripe Checkout/Customer Portal: future parent-only commercial layer; no payment prompts in the child flow.

Critical version requirements: Next.js 16 requires Node.js 20.9+; TypeScript should be latest stable; Zod 4 and AI SDK v6 are the recommended structured-output stack. PWA/service-worker tooling should be verified for Next.js 16 compatibility before offline features are planned.

### Expected Features

The v1 product should focus on the child learning loop, not a broad school platform. The minimum viable experience is: parent creates a pseudonymous child profile with grade and interests, child enters a tablet-first home, receives a short mission, solves 5–8 high-quality math tasks with immediate feedback and hints, completes the mission, sees progress, and unlocks a collectible tied to the practiced skill.

**Must have (table stakes):**
- Minimal parent setup and child profile — grade, nickname/avatar, coarse interests, saved progress, and consent/trust boundaries.
- Tablet-first child UI — large touch targets, low typing burden, short prompts, simple navigation, and iPad/WebKit testing.
- Narrow grade 3–6 mathematics scope — start with a small validated slice, not broad shallow coverage.
- Curated Lehrplan 21-inspired skill/competency map — source-backed product infrastructure, not prompt text.
- Task template library — deterministic parameters, solution logic, accepted answers, hints, and validation metadata.
- Short learning missions — 5–10 minute units with 5–8 tasks, success state, and resumable progress.
- Immediate feedback and hints — gentle, short, age-appropriate, and tied to deterministic answer checking.
- Safe hybrid AI personalization — personalize context and wording only inside allowed template slots.
- Content validation pipeline — schema, math, curriculum, age/language, safety, injection, and provenance gates.
- Persistent progress/mastery basics — attempts, hint use, retries, completion, skill exposure, and simple mastery.
- Collectible rewards — cards/stickers/badges derived from meaningful learning events.
- Adaptive next-mission rule — conservative rule-based easier/similar/harder sequencing from recent evidence.
- Minimal parent trust view — what was practiced, no ads/open chat, and curriculum-quality reassurance.

**Should have (competitive):**
- Swiss-first Lehrplan 21 positioning — validated curriculum mapping creates local trust versus generic math apps.
- AI-personalized mission wrappers — fresh child-interest contexts without losing mathematical control.
- Child-owned identity and collection shelf — reinforces that the app belongs to the child.
- Skill-linked collectible knowledge cards — reward, progress artifact, and memory cue in one mechanic.
- Quality gate as trust story — parents should understand that AI content is constrained and checked.
- Mastery plus interests for next-best mission — personalization beyond superficial theme selection.
- Localization path — architect for Swiss German-standard German first, then French/Italian later.

**Defer (v2+):**
- Teacher/classroom administration — roster, assignment, privacy, and sales complexity before child-loop validation.
- Native iOS/Android apps — validate retention with tablet web/PWA first.
- Multi-subject expansion — math quality systems must mature before Deutsch/NMG or other subjects.
- Full parent dashboard — build only after validated parent reporting needs.
- Full game world/RPG — costly and risks overshadowing learning.
- Competitive/social features and leaderboards — privacy and comparison-pressure risks.
- Open-ended AI tutor/chatbot — unsafe and difficult to validate for children in v1.
- Offline-first mode — defer until field validation proves it is necessary.

### Architecture Approach

Use a modular monolith with strict domain boundaries: curriculum, content, generation, validation, learning orchestration, answers, progress, rewards, profile/privacy, and observability. The core architecture pattern is “curated core, generated shell”: canonical templates and solution models control math; AI personalizes only presentation. Generated content must pass through a state machine and quality gates before it reaches the approved learning unit store.

**Major components:**
1. Tablet-first Web/PWA Client — child home, mission player, solver UI, feedback, and collection interactions.
2. Profile Service — parent-owned child profiles, grade, interests, language variant, accessibility preferences, and data minimization.
3. Curriculum Mapper — curated Lehrplan 21 math structure, grade/cycle interpretation, skills, prerequisites, difficulty bands, and source notes.
4. Template Bank — canonical task families, parameters, solution logic, accepted answer formats, hints, and validation metadata.
5. Learning Orchestrator — selects next skill, mission, difficulty, and personalization context from profile and progress.
6. AI Personalizer — server-side structured rewriting of approved slots only, with minimal child context.
7. Validation Pipeline — blocks drafts unless schema, math, curriculum, age/language, safety, injection, and provenance gates pass.
8. Learning Unit Store — separates draft, approved, failed, quarantined, retired, and served content states.
9. Answer/Feedback Engine — deterministic grading and prevalidated feedback/hint selection.
10. Progress Service — append-only attempt/learning events plus materialized mastery/progress summaries.
11. Rewards Service — append-only reward ledger consuming learning events without driving sequencing.
12. Audit/Telemetry — generation provenance, validation reports, quality incidents, attempts, engagement, and redacted observability.

Key patterns to follow: content state machine; safety and quality gates before publish; event-sourced learning ledger with materialized summaries; server-only AI adapters; approved fallback content rather than live generation in the child flow; quarantine/retire workflow for quality incidents.

### Critical Pitfalls

1. **Letting AI create curriculum or mathematical truth** — avoid by building curated curriculum tables, task templates, skill IDs, solution models, and deterministic answer checkers before AI personalization.
2. **Serving AI content before validation and publication gates exist** — avoid with draft/approved/failed/quarantined/retired states and a Learning API that can return approved units only.
3. **Using LLMs for grading, feedback, or safety as the primary authority** — avoid with deterministic solution models, explicit accepted-answer rules, prevalidated hints, and unit/golden tests.
4. **Treating Lehrplan 21 alignment as marketing copy** — avoid by manually verifying official competency structure, storing source references, reviewer status, confidence, and canton/language notes.
5. **Collectibles becoming the product instead of learning** — avoid by letting curriculum/progress choose sequencing and rewards consume meaningful learning events after the fact.
6. **Building parent dashboards or school admin before proving the child loop** — avoid by keeping v1 parent scope to setup, consent/trust, and a minimal practice summary.
7. **Collecting too much child data** — avoid with pseudonymous profiles, coarse interest tags, no child free-text PII, RLS, deletion/export paths, and redacted Sentry/Langfuse/analytics.
8. **Treating tablet-first as responsive CSS only** — avoid with iPad/WebKit-first design, low reading load, large controls, child-specific input components, and real child usability tests.
9. **Opaque or noisy adaptivity** — avoid with conservative rule-based decisions, minimum evidence thresholds, logged reasons, and escape paths.
10. **No quality-incident operations** — avoid with provenance, quarantine, affected-session lookup, and prompt/template/validator versioning before broader launch.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Trust Foundation — Curriculum, Data Model, Privacy, and Templates
**Rationale:** Everything else depends on the app-owned control plane. AI, adaptivity, progress, and rewards are unsafe or meaningless without curated skills, templates, answer models, child profiles, and privacy boundaries.
**Delivers:** Next.js/Supabase foundation; parent-owned pseudonymous child profiles; RLS; data retention/deletion model; narrow reviewed Lehrplan 21-inspired math slice; skill/prerequisite schema; template model; deterministic solution metadata; basic seed content; observability redaction defaults.
**Addresses:** child profile, minimal parent setup, grade 3–6 scope, curated skill map, task template library, privacy-safe personalization inputs.
**Avoids:** AI inventing curriculum/math truth, weak Lehrplan 21 claims, child data overcollection, adult-dashboard scope creep.

### Phase 2: Static Approved Child Learning Loop
**Rationale:** Validate the child experience with hand-authored approved units before introducing AI variability. This phase proves whether children can voluntarily complete missions and enjoy the collection loop.
**Delivers:** Tablet-first child home; mission player; solver components; deterministic answer checking; immediate feedback; hints and “I don’t know” path; attempt/event ledger; progress summary; simple reward ledger and collection shelf; minimal parent trust view; Playwright iPad/WebKit flow tests.
**Addresses:** tablet-first UI, short missions, immediate feedback, session continuity, visible progress, collectible rewards, minimal parent trust.
**Avoids:** LLM-as-grader, collectibles driving learning order, tablet UX failure, parent-dashboard-first MVP.

### Phase 3: Validation, Publication, and Audit Pipeline
**Rationale:** Validation gates must exist before any generated content can be served. This phase turns content quality into infrastructure and creates the operational controls needed for child-facing AI.
**Delivers:** Content state machine; schema/math/curriculum/age-language/safety/injection/provenance gates; validation reports; approved-only Learning API enforcement; failed-generation logging; quarantine/retire workflow; golden tests for validators; audit fields for prompt/template/model/validator versions.
**Addresses:** content validation pipeline, quality gate as trust story, safe hybrid generation prerequisite.
**Avoids:** serving AI drafts, schema-only safety, untraceable content incidents, inability to retire bad units.

### Phase 4: Constrained AI Personalization and Approved Variant Cache
**Rationale:** Add the differentiator only after templates, static loop, and validation gates are stable. AI should improve relevance and replay freshness, not define learning.
**Delivers:** Vercel AI SDK + Zod structured generation; server-only provider adapter; prompt/model versioning; redacted Langfuse traces; AI-personalized mission wrappers and task wording within approved slots; pre-generated approved variant cache by skill/interest/template; fallback to seed units on generation failure.
**Addresses:** interest-based contextualization, AI-personalized mission wrappers, hybrid generated variants for replay, quality-visible trust.
**Avoids:** live LLM calls in child flow, unsafe/off-skill output, raw child PII in prompts/traces, AI cost/latency spikes.

### Phase 5: Conservative Adaptivity and Learning-Quality Metrics
**Rationale:** Adaptivity needs stable attempt/progress events and enough observed behavior. Start with transparent rules, not ML.
**Delivers:** rule-based next-best mission; easier/similar/harder decisions; prerequisite-aware sequencing; adaptation reason logging; mastery confidence thresholds; frustration and retry signals; learning-quality dashboard metrics; optional deeper remediation design.
**Addresses:** adaptive next mission, persistent mastery basics, child engagement as success signal, deeper adaptive remediation later.
**Avoids:** opaque/noisy adaptivity, one-session overreaction, reward-driven sequencing, parent confusion about progress.

### Phase 6: Content Expansion, Review Operations, and Market Readiness
**Rationale:** Broader grade 3–6 coverage should scale only after the pipeline works for a narrow slice. This phase prepares for beta/public launch quality, legal/privacy review, and localization choices.
**Delivers:** expanded reviewed competency coverage; internal review queue; content incident checklist; educator review workflow; parent weekly summary if validated; privacy/legal review; processor inventory/DPAs; localization architecture and first language-variant decisions; Sentry/Langfuse sampling and retention policies.
**Addresses:** expanded competency coverage, parent weekly summary, localization variants, quality operations, legal/privacy readiness.
**Avoids:** broad shallow curriculum, compliance surprises, unreviewed expansion, support firefighting.

### Phase Ordering Rationale

- Curriculum and templates must precede generation because the app must own skill alignment, difficulty, and mathematical truth.
- Static approved learning must precede AI because the child loop, answer engine, progress, and rewards need validation without model variability.
- Validation and audit must precede AI personalization because generated content is untrusted until gated and publishable.
- Adaptivity should follow progress/event instrumentation because next-mission decisions require reliable evidence.
- Content expansion should follow pipeline proof because every new skill family multiplies validation, review, and incident surface area.
- Parent, teacher, native app, broad analytics, and monetization work should remain outside the child loop until voluntary continuation and learning quality are proven.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 1:** Official Lehrplan 21 mathematics competency extraction, grade/cycle interpretation, Swiss terminology, and educator review process require manual source/expert validation.
- **Phase 3:** Child-safety, age-appropriate language, prompt-injection, and generated educational content validation should review OWASP LLM guidance, NIST AI RMF, UNICEF AI-for-children guidance, and concrete policy tests.
- **Phase 4:** Provider/model selection, structured-output failure handling, redaction strategy, AI cost/latency modeling, and Langfuse retention need implementation-specific research.
- **Phase 5:** Pedagogically conservative mastery/adaptivity rules and frustration metrics need learning-design validation and usability evidence.
- **Phase 6:** Swiss/EU privacy/legal review, subprocessors, cross-border data transfer, DPIA-style assessment, and localization/canton considerations need expert input.

Phases with standard patterns (skip research-phase unless requirements change):
- **Phase 1 technical app foundation:** Next.js + TypeScript + Supabase + Tailwind + Prisma is well documented; research is only needed for curriculum/legal specifics.
- **Phase 2 static CRUD/session/progress/reward implementation:** Standard web-app and testing patterns; prioritize design/usability over technical research.
- **Phase 3 deterministic validator and state-machine implementation:** The exact gates need design, but the engineering pattern is clear.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Based on official docs for Next.js, React, Supabase, Zod, Vercel AI SDK, Sentry, Playwright, Stripe, and established 2026 web-app patterns. AI provider choice and legal/privacy details remain medium confidence. |
| Features | MEDIUM | Competitor norms were verified from official pages where accessible; recommendations are coherent but child engagement and Swiss market assumptions need usability tests and parent interviews. |
| Architecture | MEDIUM-HIGH | Domain boundaries, modular monolith, content state machine, validation gates, deterministic answer engine, and event ledger align strongly with stack/features/pitfalls. Some child-safety and curriculum specifics need phase research. |
| Pitfalls | MEDIUM-HIGH | AI correctness, validation, privacy, architecture, and UX pitfalls are strongly supported. Swiss legal/curriculum details and gamification evidence need expert/manual validation. |

**Overall confidence:** MEDIUM-HIGH

### Gaps to Address

- **Official Lehrplan 21 mapping:** Direct web extraction was blocked in research. Phase 1 must manually verify exact mathematics competency structure, cycles, grade interpretation, terminology, and source references.
- **Swiss/EU child privacy and AI compliance:** Get legal review before public beta, especially for profiling/adaptivity, AI subprocessors, cross-border transfers, retention, deletion/export, and transparency obligations.
- **Language/localization choice:** Decide whether v1 launches in Swiss-standard German only, and design content fields for later French/Italian without committing to multi-language launch scope.
- **Pedagogical review:** Validate task templates, feedback language, difficulty bands, and mastery rules with Swiss educators or qualified math-learning reviewers.
- **Child usability evidence:** Test the tablet mission player with real children in grades 3–6; desktop responsiveness is insufficient evidence.
- **AI model/provider choice:** Keep provider abstraction until structured-output reliability, latency, cost, safety behavior, and data-processing terms are tested.
- **Offline/PWA scope:** Defer offline-first until field evidence demands it; if planned, research cache invalidation for retired content and queued attempt sync.
- **Gamification balance:** Validate collectible mechanics against learning-quality metrics to prevent guessing, reward chasing, or pressure loops.

## Sources

### Primary (HIGH confidence)
- `/Users/admin/.planning/research/STACK.md` — recommended Next.js/Supabase/TypeScript stack, AI validation tooling, privacy/security controls, testing, and deployment guidance.
- `/Users/admin/.planning/research/ARCHITECTURE.md` — modular monolith, domain boundaries, curated-core/generated-shell pattern, content state machine, validation gates, event ledger, data flows, and build order.
- `/Users/admin/.planning/research/PITFALLS.md` — critical AI, curriculum, privacy, UX, gamification, adaptivity, and incident-operation pitfalls mapped to phases.
- Next.js official docs — App Router, Next.js 16.2.6, Node.js 20.9+ requirement, TypeScript/Tailwind defaults, supported browsers.
- React 19 official release notes — Actions, Server Components support, async form patterns, SSR/hydration improvements.
- Supabase docs — Postgres Row Level Security, Auth, service-role cautions, `auth.uid()` policies.
- Zod docs — Zod 4 TypeScript-first runtime schema validation.
- Vercel AI SDK docs — v6 structured generation and provider abstraction.
- OWASP Top 10 for LLM Applications — prompt injection, insecure output handling, sensitive information disclosure, and overreliance risks.
- NIST AI Risk Management Framework — structured trustworthy-AI risk framing.

### Secondary (MEDIUM confidence)
- `/Users/admin/.planning/research/FEATURES.md` — table stakes, differentiators, anti-features, feature dependencies, MVP definition, competitor comparison, and prioritization.
- Khan Academy Kids official page — personalized path, playful child-safe activities, no ads/subscriptions, teacher progress features.
- Prodigy Math official page — standards-aligned adaptive math games, quests/rewards, parent/teacher progress roles.
- DreamBox Math official page — K–8 adaptive math, embedded assessment, growth pathways, reporting.
- SplashLearn official page — standards-linked math games, personalized learning, rewards, reports.
- Stripe docs — hosted Checkout, subscriptions, security/PCI-scope reduction, webhook verification.
- Sentry, Playwright, Langfuse docs — observability, E2E testing, LLM tracing and prompt/eval workflows.
- Swiss FDPIC/FADP overview — privacy principles, high-risk processing, processors, cross-border transfer, security, and enforcement considerations.

### Tertiary (LOW confidence / needs validation)
- Lehrplan 21 official site — source access was blocked during research; exact math competency mapping must be reviewed manually.
- UNICEF Policy Guidance on AI for Children — authoritative and relevant but direct source access was blocked in one research run; should be reviewed in safety planning.
- Designing for Children’s Rights and limited educational-game design sources — useful design principles, but gamification choices need product-specific child testing.

---
*Research completed: 2026-05-17*
*Ready for roadmap: yes*
