# Roadmap: MeinLernen

**Created:** 2026-05-17
**Mode:** mvp
**Granularity:** coarse
**Core Value:** A child voluntarily keeps learning because math practice feels personally relevant, playful, and safely aligned with the Swiss curriculum.

## Phases

- [ ] **Phase 1: Trust Foundation** - Establish tablet-first app foundation, pseudonymous profiles, privacy-safe data capture, and the curated curriculum/template control plane.
- [ ] **Phase 2: Approved Child Learning Loop** - Let a child complete static approved math missions with feedback, progress, rewards, and minimal parent trust visibility.
- [ ] **Phase 3: Content Quality and AI Personalization** - Add validation, publication, audit controls, and constrained AI-personalized approved variants.
- [ ] **Phase 4: Adaptive MVP Readiness** - Add conservative next-mission recommendations, parent privacy controls, and MVP success signals for voluntary continued learning.

## Phase Details

### Phase 1: Trust Foundation
**Goal**: MeinLernen has a safe app, profile, data, curriculum, and template foundation that controls what children can practice.
**Mode:** mvp
**Depends on**: Nothing
**Requirements**: PLAT-01, PLAT-02, PLAT-03, PROF-01, PROF-03, CURR-01, CURR-02, CURR-03, CURR-04, PARENT-01
**Success Criteria** (what must be TRUE):
  1. Parent can complete minimal setup and create a pseudonymous child profile with nickname, grade level, and coarse interests.
  2. Child can enter a tablet-first web experience with touch-friendly navigation and mission-ready controls.
  3. System stores child profiles, learning data, and observability events with parent-owned access boundaries and minimized child PII.
  4. System contains a narrow reviewed Swiss grades 3–6 mathematics curriculum slice with prerequisites, difficulty bands, competency references, and source/review notes.
  5. System contains deterministic task templates with parameters, solution logic, accepted answers, hints, and validation metadata.
**Plans:** 7 plans
Plans:
- [ ] 01-01-PLAN.md — Create the Phase 1 tooling scaffold only for Next.js, Tailwind, ESLint, and Playwright.
- [ ] 01-02-PLAN.md — Build the walking-skeleton setup and child route shell with a failing parent-to-child handoff E2E contract.
- [x] 01-03-PLAN.md — Implement relational child-profile persistence and the real setup-to-child DB handoff path.
- [ ] 01-04-PLAN.md — Apply and verify parent-owned child-profile access boundaries on the real runtime/database query path.
- [ ] 01-05-PLAN.md — Seed the reviewed fractions micro-skill and deterministic template control plane.
- [ ] 01-06-PLAN.md — Implement the privacy-safe PLAT-03 observability ledger for setup, validation, provenance-ready metadata, and errors.
- [ ] 01-07-PLAN.md — Implement the concrete PROF-03 mission-selection path on `/child` using persisted grade and normalized interests.
**UI hint**: yes

### Phase 2: Approved Child Learning Loop
**Goal**: A child can complete approved math missions, receive deterministic feedback, resume progress, and collect rewards without AI variability.
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: PROF-02, MISS-01, MISS-02, MISS-03, MISS-04, MISS-05, MISS-06, PROG-01, PROG-02, PROG-03, PROG-04, PROG-05, PARENT-02
**Success Criteria** (what must be TRUE):
  1. Child can return to their profile, start or resume a short 5–8 task mission, and finish without losing completed attempts.
  2. Child can solve primary-school math tasks using tablet-friendly input components and receives immediate deterministic feedback after each answer.
  3. Child can request an age-appropriate hint or choose “I don’t know” without penalty and still complete the mission.
  4. Child can see recent mission/skill progress and unlock/view collectibles after meaningful learning events.
  5. Parent can see a minimal trust summary of what was practiced and that the experience is curriculum-aligned, checked, ad-free, and child-safe.
**Plans**: TBD
**UI hint**: yes

### Phase 3: Content Quality and AI Personalization
**Goal**: MeinLernen can safely create, validate, approve, audit, cache, and serve personalized learning variants without letting AI control math truth.
**Mode:** mvp
**Depends on**: Phase 2
**Requirements**: QUAL-01, QUAL-02, QUAL-03, QUAL-04, QUAL-05, AI-01, AI-02, AI-03, AI-04, AI-05
**Success Criteria** (what must be TRUE):
  1. Child-facing learning APIs only serve approved learning units and never serve draft, failed, quarantined, or retired content.
  2. System validates content for schema, mathematical correctness, curriculum fit, age/language appropriateness, safety, prompt-injection risk, and provenance before approval.
  3. System can quarantine or retire content after a quality incident and prevent that content from being served again.
  4. System generates personalized mission wrappers and task wording only inside allowed template slots, with raw child PII excluded from prompts, traces, logs, and analytics.
  5. System caches personalized variants only after validation and approval, and falls back to approved seed content when generation or validation fails.
**Plans**: TBD

### Phase 4: Adaptive MVP Readiness
**Goal**: MeinLernen can recommend safe next missions, explain those recommendations, protect child data, and measure whether children voluntarily continue learning.
**Mode:** mvp
**Depends on**: Phase 3
**Requirements**: ADAPT-01, ADAPT-02, ADAPT-03, PARENT-03
**Success Criteria** (what must be TRUE):
  1. System recommends an easier, similar, or harder next mission using transparent rule-based logic from recent learning evidence.
  2. System logs the reason for each recommendation and uses grade-appropriate defaults when evidence is insufficient.
  3. Parent can request deletion/export of child profile data or equivalent MVP-appropriate privacy controls.
  4. System can report voluntary next-mission starts alongside attempts, correctness, hint use, retries, and mission completion as MVP success signals.
**Plans**: TBD

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Trust Foundation | 3/7 | In Progress | - |
| 2. Approved Child Learning Loop | 0/0 | Not started | - |
| 3. Content Quality and AI Personalization | 0/0 | Not started | - |
| 4. Adaptive MVP Readiness | 0/0 | Not started | - |

## Coverage

| Requirement | Phase |
|-------------|-------|
| PLAT-01 | Phase 1 |
| PLAT-02 | Phase 1 |
| PLAT-03 | Phase 1 |
| PROF-01 | Phase 1 |
| PROF-02 | Phase 2 |
| PROF-03 | Phase 1 |
| CURR-01 | Phase 1 |
| CURR-02 | Phase 1 |
| CURR-03 | Phase 1 |
| CURR-04 | Phase 1 |
| MISS-01 | Phase 2 |
| MISS-02 | Phase 2 |
| MISS-03 | Phase 2 |
| MISS-04 | Phase 2 |
| MISS-05 | Phase 2 |
| MISS-06 | Phase 2 |
| PROG-01 | Phase 2 |
| PROG-02 | Phase 2 |
| PROG-03 | Phase 2 |
| PROG-04 | Phase 2 |
| PROG-05 | Phase 2 |
| QUAL-01 | Phase 3 |
| QUAL-02 | Phase 3 |
| QUAL-03 | Phase 3 |
| QUAL-04 | Phase 3 |
| QUAL-05 | Phase 3 |
| AI-01 | Phase 3 |
| AI-02 | Phase 3 |
| AI-03 | Phase 3 |
| AI-04 | Phase 3 |
| AI-05 | Phase 3 |
| ADAPT-01 | Phase 4 |
| ADAPT-02 | Phase 4 |
| ADAPT-03 | Phase 4 |
| PARENT-01 | Phase 1 |
| PARENT-02 | Phase 2 |
| PARENT-03 | Phase 4 |

**Coverage:** 37/37 v1 requirements mapped exactly once.
