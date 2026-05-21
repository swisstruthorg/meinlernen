# Phase 1 Validation Contract

**Phase:** 01-trust-foundation
**Created:** 2026-05-17
**Purpose:** Define the checker-facing validation scope for Phase 1 so Nyquist compliance can be evaluated deterministically.

## Required Automated Evidence

| Area | Evidence |
|------|----------|
| Walking skeleton handoff | `npm run test:e2e -- tests/e2e/phase1-handoff.spec.ts` |
| Platform tooling/config baseline | `npm test -- tests/integration/platform-tooling.test.ts` |
| Profile persistence handoff | `npm test -- tests/integration/profile-handoff.test.ts` |
| Provenance / validation / error capture | `npm test -- tests/integration/observability-ledger.test.ts` |
| Curriculum + template seed control plane | `npm test -- tests/integration/curriculum-template-seed.test.ts` |
| Mission-selection runtime path | `npm test -- tests/integration/mission-selection.test.ts` |
| Access-boundary enforcement | `npm test -- tests/integration/access-boundaries.test.ts` |

## Phase 1 Validation Truths

1. Parent setup accepts only nickname, grade, and interests, then hands off immediately to the child flow.
2. The child lands on a mission-home screen with one obvious `Mission starten` next step.
3. Child profiles are parent-owned records in relational storage.
4. Observability records capture setup/selection/provenance/validation/error events without unnecessary child PII.
5. Mission-home data comes only from reviewed curriculum/template records.
6. Database/runtime access boundaries are applied and verified, not merely authored as detached SQL.

## Verification Notes

- Event payload checks must assert that raw free-text interests are excluded from observability/error/provenance records.
- Access checks must prove anonymous or wrong-parent access cannot read another parent’s child rows through the actual query path used by the app.
- Curriculum/template checks must prove exactly one reviewed fractions micro-skill is seeded for Phase 1 and that at least one deterministic template is linked to it.
- Platform tooling checks must prove the stable Phase 1 script surface exists in `package.json` and that `playwright.config.ts` targets the real E2E suite with `chromium`, `webkit-tablet`, and a dev `webServer`.

## Per-Task Validation Map

| Plan | Task | Requirement IDs | Requirement / Behavior | Automated Command | Evidence File | Coverage Status | Actual Result |
|------|------|------------------|------------------------|-------------------|---------------|-----------------|---------------|
| 01-01 | Task 1 | PLAT-01 | Next.js, Tailwind, ESLint, and Playwright tooling baseline exposes stable Phase 1 script/config surface | `npm --prefix /Users/admin/Applications/meinlernen test -- tests/integration/platform-tooling.test.ts` | `/Users/admin/Applications/meinlernen/tests/integration/platform-tooling.test.ts` | green | Passed locally on 2026-05-21 |
| 01-02 | Task 1 | PLAT-01, PARENT-01 | `/setup` to `/child` handoff contract exists as executable browser evidence with required field set and one `Mission starten` CTA | `npm --prefix /Users/admin/Applications/meinlernen run test:e2e -- tests/e2e/phase1-handoff.spec.ts --project=chromium` | `/Users/admin/Applications/meinlernen/tests/e2e/phase1-handoff.spec.ts` | green | Passed locally on 2026-05-21 after restoring Playwright `globalSetup`, app-root `webServer.cwd`, and E2E `DATABASE_URL` injection; required killing stale local Next dev servers before rerun |
| 01-02 | Task 2 | PLAT-01, PARENT-01 | Setup and child route shell remain executable through the same E2E handoff contract | `npm --prefix /Users/admin/Applications/meinlernen run test:e2e -- tests/e2e/phase1-handoff.spec.ts --project=chromium` | `/Users/admin/Applications/meinlernen/tests/e2e/phase1-handoff.spec.ts` | green | Passed locally on 2026-05-21 after restoring Playwright `globalSetup`, app-root `webServer.cwd`, and E2E `DATABASE_URL` injection; required killing stale local Next dev servers before rerun |
| 01-03 | Task 1 | PROF-01, PARENT-01 | Integration coverage proves valid parent submission creates one child profile, rejects extra fields, and reads parent-scoped persisted state | `npm --prefix /Users/admin/Applications/meinlernen test -- tests/integration/profile-handoff.test.ts` | `/Users/admin/Applications/meinlernen/tests/integration/profile-handoff.test.ts` | green | Passed locally on 2026-05-21 |
| 01-03 | Task 2 | PROF-01, PARENT-01 | Real persistence-backed setup-to-child handoff works at integration level | `npm --prefix /Users/admin/Applications/meinlernen test -- tests/integration/profile-handoff.test.ts` | `/Users/admin/Applications/meinlernen/tests/integration/profile-handoff.test.ts` | green | Passed locally on 2026-05-21 |
| 01-04 | Task 1 | PLAT-02 | Integration coverage proves authorized reads succeed and anonymous/wrong-parent reads fail through the real query path | `npm --prefix /Users/admin/Applications/meinlernen test -- tests/integration/access-boundaries.test.ts` | `/Users/admin/Applications/meinlernen/tests/integration/access-boundaries.test.ts` | green | Passed locally on 2026-05-21 |
| 01-04 | Task 2 | PLAT-02 | Parent-scoped runtime/database access enforcement and denied-access telemetry hold under behavioral tests | `npm --prefix /Users/admin/Applications/meinlernen test -- tests/integration/access-boundaries.test.ts` | `/Users/admin/Applications/meinlernen/tests/integration/access-boundaries.test.ts` | green | Passed locally on 2026-05-21 |
| 01-05 | Task 1 | CURR-01, CURR-02, CURR-03, CURR-04 | Integration coverage proves exactly one reviewed fractions micro-skill and at least one linked deterministic template | `npm --prefix /Users/admin/Applications/meinlernen test -- tests/integration/curriculum-template-seed.test.ts` | `/Users/admin/Applications/meinlernen/tests/integration/curriculum-template-seed.test.ts` | green | Passed locally on 2026-05-21 |
| 01-05 | Task 2 | CURR-01, CURR-02, CURR-03, CURR-04 | Reviewed curriculum/template persistence and query surface satisfy bounded Phase 1 fractions slice | `npm --prefix /Users/admin/Applications/meinlernen test -- tests/integration/curriculum-template-seed.test.ts` | `/Users/admin/Applications/meinlernen/tests/integration/curriculum-template-seed.test.ts` | green | Passed locally on 2026-05-21 |
| 01-06 | Task 1 | PLAT-03 | Integration coverage proves setup, validation, error, and child-handoff ledger rows exclude raw free-text interests | `npm --prefix /Users/admin/Applications/meinlernen test -- tests/integration/observability-ledger.test.ts` | `/Users/admin/Applications/meinlernen/tests/integration/observability-ledger.test.ts` | green | Passed locally on 2026-05-21 |
| 01-06 | Task 2 | PLAT-03 | Privacy-safe observability event capture persists only minimized metadata | `npm --prefix /Users/admin/Applications/meinlernen test -- tests/integration/observability-ledger.test.ts` | `/Users/admin/Applications/meinlernen/tests/integration/observability-ledger.test.ts` | green | Passed locally on 2026-05-21 |
| 01-07 | Task 1 | PROF-03 | Integration coverage proves `/child` mission selection uses persisted grade and normalized interests and selects reviewed-only content | `npm --prefix /Users/admin/Applications/meinlernen test -- tests/integration/mission-selection.test.ts` | `/Users/admin/Applications/meinlernen/tests/integration/mission-selection.test.ts` | green | Passed locally on 2026-05-21 |
| 01-07 | Task 2 | PROF-03 | Runtime mission-selection path and provenance-safe metadata hold under behavioral tests | `npm --prefix /Users/admin/Applications/meinlernen test -- tests/integration/mission-selection.test.ts` | `/Users/admin/Applications/meinlernen/tests/integration/mission-selection.test.ts` | green | Passed locally on 2026-05-21 |

## Validation Audit 2026-05-21

| Metric | Count |
|--------|-------|
| Gaps found | 3 |
| Resolved | 3 |
| Escalated | 0 |

- Resolved gap: added the workflow-required per-task validation map covering plans 01-01 through 01-07 with requirement IDs, evidence commands, and actual status.
- Resolved gap: all six Phase 1 Vitest evidence commands passed locally from `/Users/admin/Applications/meinlernen` on 2026-05-21.
- Resolved gap: `npm --prefix /Users/admin/Applications/meinlernen run build` passed locally on 2026-05-21, so the earlier TypeScript build blocker is no longer present.
- Resolved gap: `npm --prefix /Users/admin/Applications/meinlernen run test:e2e -- tests/e2e/phase1-handoff.spec.ts --project=chromium` passed locally on 2026-05-21 after restoring the Playwright harness to run `globalSetup`, start the dev server from `/Users/admin/Applications/meinlernen`, and inject the E2E `DATABASE_URL`. The first rerun then hit a local stale-server conflict (`Another next dev server is already running`), and the exact evidence command passed after stopping those processes.
- Warning: the Chromium evidence is now green, but it depends on the local machine not already running a conflicting Next dev server on port 3000.
- Tablet/WebKit coverage remains configured as `webkit-tablet` and still requires a supported CI/host before treating the full browser matrix as complete.
