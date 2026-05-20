# Requirements: MeinLernen

**Defined:** 2026-05-17
**Core Value:** A child voluntarily keeps learning because math practice feels personally relevant, playful, and safely aligned with the Swiss curriculum.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Platform Foundation

- [ ] **PLAT-01**: Child can use MeinLernen as a tablet-first web app with touch-friendly navigation and mission controls.
- [ ] **PLAT-02**: System stores core learning data in a relational backend with access boundaries for parent-owned child profiles.
- [ ] **PLAT-03**: System records learning events, generated-content provenance, validation outcomes, and errors without storing unnecessary child PII.

### Child Profile

- [x] **PROF-01**: Parent can create a pseudonymous child profile with nickname, grade level, and coarse interests.
- [ ] **PROF-02**: Child can return to their profile and continue with saved progress.
- [ ] **PROF-03**: System uses grade level and interests to select appropriate missions without exposing raw child identity to AI prompts.

### Curriculum and Templates

- [ ] **CURR-01**: System includes a curated Mathematics skill map for Swiss grades 3–6 with source notes and review status.
- [ ] **CURR-02**: System can represent prerequisites, difficulty bands, grade suitability, and competency references for each math skill.
- [ ] **CURR-03**: System includes deterministic task templates with parameters, solution logic, accepted answer formats, hints, and validation metadata.
- [ ] **CURR-04**: System can seed a narrow reviewed curriculum slice before broad grade 3–6 expansion.

### Learning Missions

- [ ] **MISS-01**: Child can start a short mission containing 5–8 math tasks for a selected or recommended skill.
- [ ] **MISS-02**: Child can solve tasks using tablet-friendly input components appropriate for primary-school math.
- [ ] **MISS-03**: Child receives immediate deterministic feedback after each answer.
- [ ] **MISS-04**: Child can request an age-appropriate hint or choose “I don’t know” without being punished.
- [ ] **MISS-05**: Child can complete a mission and see a clear success state tied to what they practiced.
- [ ] **MISS-06**: Child can resume an interrupted mission without losing completed attempts.

### Progress and Rewards

- [ ] **PROG-01**: System records attempts, correctness, hint use, retries, mission completion, and voluntary next-mission starts.
- [ ] **PROG-02**: Child can see simple progress for practiced skills and recent missions.
- [ ] **PROG-03**: Child unlocks collectible rewards after meaningful learning events.
- [ ] **PROG-04**: Child can view a collection shelf of earned cards, stickers, badges, or equivalent collectibles.
- [ ] **PROG-05**: Rewards do not determine curriculum sequencing; learning progress determines recommendations.

### Content Quality and Validation

- [ ] **QUAL-01**: Generated or authored content has explicit draft, approved, failed, quarantined, retired, and served states.
- [ ] **QUAL-02**: Child-facing APIs only serve approved learning units.
- [ ] **QUAL-03**: System validates task content for schema correctness, mathematical correctness, curriculum fit, age/language appropriateness, safety, prompt-injection risk, and provenance before approval.
- [ ] **QUAL-04**: System can quarantine or retire content after a quality incident and prevent future serving.
- [ ] **QUAL-05**: System provides audit records for template version, prompt version, model/provider, validator version, and approval status.

### AI Personalization

- [ ] **AI-01**: System can generate personalized mission wrappers and task wording from approved templates using structured server-side AI calls.
- [ ] **AI-02**: AI personalization can only fill allowed template slots and cannot define curriculum, grading, answer keys, or progression.
- [ ] **AI-03**: System redacts or avoids raw child PII in AI prompts, traces, logs, and analytics.
- [ ] **AI-04**: System falls back to approved seed content if AI generation or validation fails.
- [ ] **AI-05**: Personalized variants are cached only after validation and approval.

### Adaptivity

- [ ] **ADAPT-01**: System recommends an easier, similar, or harder next mission using transparent rule-based logic from recent learning evidence.
- [ ] **ADAPT-02**: System logs the reason for each mission recommendation.
- [ ] **ADAPT-03**: System avoids adapting from insufficient evidence and can continue with grade-appropriate default missions.

### Parent Trust

- [x] **PARENT-01**: Parent can complete minimal setup required for child use.
- [ ] **PARENT-02**: Parent can see a minimal trust summary showing what the child practiced and that content is curriculum-aligned, checked, ad-free, and child-safe.
- [ ] **PARENT-03**: Parent can request deletion/export of child profile data or equivalent privacy controls appropriate for MVP.

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Parent Experience

- **PARENT-04**: Parent receives a weekly email summary of practice, strengths, and suggested support.
- **PARENT-05**: Parent can use a detailed dashboard with mastery trends and topic-level recommendations.

### Curriculum Expansion

- **CURR-05**: System covers all relevant Mathematics competencies for Swiss grades 3–6 after educator review.
- **CURR-06**: System supports additional subjects such as Deutsch or NMG.
- **CURR-07**: System supports French and Italian localization paths after the German MVP.

### Platform Expansion

- **PLAT-04**: System supports offline-first PWA usage with safe synchronization and retired-content invalidation.
- **PLAT-05**: System supports native iOS/Android apps.
- **PLAT-06**: System supports paid parent subscriptions through hosted checkout and billing portal.

### School Features

- **SCHOOL-01**: Teacher can create classes and assign missions.
- **SCHOOL-02**: Teacher can view class progress and skill coverage.
- **SCHOOL-03**: School administrator can manage rosters, consent, and reporting.

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Open-ended AI tutor/chatbot | Too difficult to validate safely for children in v1. |
| LLM-based grading | Mathematical correctness must be deterministic and testable. |
| Teacher/classroom administration | Adds roster, assignment, privacy, and sales complexity before child-loop validation. |
| Native mobile app | Tablet-first web/PWA is enough to validate v1 retention. |
| Multi-subject launch | Mathematics quality system must work before expanding subjects. |
| Full game world/RPG | High cost and risk of overshadowing learning. |
| Competitive leaderboards/social features | Privacy and comparison-pressure risks for children. |
| Full parent dashboard | Parent features stay minimal until child engagement is validated. |
| Live unapproved generation in child flow | Generated content must pass validation and publication gates before serving. |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| PLAT-01 | Phase 1 | Pending |
| PLAT-02 | Phase 1 | Pending |
| PLAT-03 | Phase 1 | Pending |
| PROF-01 | Phase 1 | Complete |
| PROF-02 | Phase 2 | Pending |
| PROF-03 | Phase 1 | Pending |
| CURR-01 | Phase 1 | Pending |
| CURR-02 | Phase 1 | Pending |
| CURR-03 | Phase 1 | Pending |
| CURR-04 | Phase 1 | Pending |
| MISS-01 | Phase 2 | Pending |
| MISS-02 | Phase 2 | Pending |
| MISS-03 | Phase 2 | Pending |
| MISS-04 | Phase 2 | Pending |
| MISS-05 | Phase 2 | Pending |
| MISS-06 | Phase 2 | Pending |
| PROG-01 | Phase 2 | Pending |
| PROG-02 | Phase 2 | Pending |
| PROG-03 | Phase 2 | Pending |
| PROG-04 | Phase 2 | Pending |
| PROG-05 | Phase 2 | Pending |
| QUAL-01 | Phase 3 | Pending |
| QUAL-02 | Phase 3 | Pending |
| QUAL-03 | Phase 3 | Pending |
| QUAL-04 | Phase 3 | Pending |
| QUAL-05 | Phase 3 | Pending |
| AI-01 | Phase 3 | Pending |
| AI-02 | Phase 3 | Pending |
| AI-03 | Phase 3 | Pending |
| AI-04 | Phase 3 | Pending |
| AI-05 | Phase 3 | Pending |
| ADAPT-01 | Phase 4 | Pending |
| ADAPT-02 | Phase 4 | Pending |
| ADAPT-03 | Phase 4 | Pending |
| PARENT-01 | Phase 1 | Complete |
| PARENT-02 | Phase 2 | Pending |
| PARENT-03 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 37 total
- Mapped to phases: 37
- Unmapped: 0

---
*Requirements defined: 2026-05-17*
*Last updated: 2026-05-17 after roadmap creation*
