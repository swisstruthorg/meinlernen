---
phase: 01-trust-foundation
plan: 03
subsystem: persistence
tags: [nextjs, prisma, sqlite, zod, vitest, playwright, child-profile]

requires:
  - phase: 01-trust-foundation
    provides: 01-02 setup and child route shell plus RED handoff contract
provides:
  - Persistence-backed parent setup to child mission-home handoff
  - Prisma parent-owned child profile schema and migration
  - Zod validation for the exact nickname, grade, and interests contract
  - Server-side parent session ownership resolution for profile write and read paths
  - Integration and Chromium E2E proof of the real write/read redirect flow
affects: [01-04, observability, access-boundaries, mission-selection, child-profile]

tech-stack:
  added: [prisma, @prisma/client, zod, vitest, server-only]
  patterns:
    - Server actions accept only form fields and resolve parent ownership server-side
    - Child mission home reads persisted profile data through parent-scoped query helpers
    - Local/test persistence uses SQLite via Prisma until an external Supabase/Postgres database is available

key-files:
  created:
    - /Users/admin/Applications/meinlernen/prisma/schema.prisma
    - /Users/admin/Applications/meinlernen/prisma/migrations/202605200617_profile_handoff/migration.sql
    - /Users/admin/Applications/meinlernen/src/lib/prisma.ts
    - /Users/admin/Applications/meinlernen/src/features/auth/session.ts
    - /Users/admin/Applications/meinlernen/src/features/profiles/schema.ts
    - /Users/admin/Applications/meinlernen/src/features/profiles/actions.ts
    - /Users/admin/Applications/meinlernen/src/features/profiles/queries.ts
    - /Users/admin/Applications/meinlernen/tests/integration/profile-handoff.test.ts
    - /Users/admin/Applications/meinlernen/vitest.config.ts
  modified:
    - /Users/admin/Applications/meinlernen/app/setup/page.tsx
    - /Users/admin/Applications/meinlernen/app/child/page.tsx
    - /Users/admin/Applications/meinlernen/src/components/child-profile-form.tsx
    - /Users/admin/Applications/meinlernen/src/components/mission-home-card.tsx
    - /Users/admin/Applications/meinlernen/tests/e2e/phase1-handoff.spec.ts
    - /Users/admin/Applications/meinlernen/package.json
    - /Users/admin/Applications/meinlernen/package-lock.json
    - /Users/admin/Applications/meinlernen/playwright.config.ts
    - /Users/admin/Applications/meinlernen/next.config.ts
    - /Users/admin/Applications/meinlernen/.env.example

key-decisions:
  - "Use SQLite-backed Prisma locally for 01-03 because no external Supabase/Postgres database is available in this execution environment."
  - "Pin Prisma to 6.19.3 for this slice because Prisma 7 removed schema-file datasource URLs and would require a broader config/adapter migration outside 01-03 scope."
  - "Resolve parent ownership with a server-side session accessor and never accept browser-supplied owner IDs."
  - "Force Playwright to start a fresh app server and allow 127.0.0.1 dev origin to avoid stale-server and HMR-origin false failures."

patterns-established:
  - "Profile input schema is strict and limited to nickname, grade, and interests."
  - "Server action maps known form fields explicitly so Next.js internal action metadata is not persisted or validated as user data."
  - "Integration tests create isolated temporary SQLite databases and run Prisma migrations per test."

requirements-completed: [PROF-01, PARENT-01]

duration: 17 min
completed: 2026-05-20
---

# Phase 01 Plan 03: Profile Persistence Handoff Summary

**Prisma-backed child profile write/read flow from parent setup to child mission home with server-side parent ownership**

## Performance

- **Duration:** 17 min
- **Started:** 2026-05-20T06:17:33Z
- **Completed:** 2026-05-20T06:34:50Z
- **Tasks:** 2 completed
- **Files modified:** 20

## Accomplishments

- Added a minimal Prisma schema and migration for parent accounts and parent-owned child profiles.
- Added Zod validation for the exact D-02 field contract: nickname, grade, and interests only.
- Implemented `createChildProfile` as a server action that resolves parent ownership server-side, persists the submitted profile, and redirects to `/child`.
- Implemented `getLatestChildProfileForParent` so `/child` reads persisted profile state for the owning parent.
- Wired `/setup` and `/child` through the real persistence-backed flow and updated mission-home copy to show the saved child profile.
- Added integration tests and updated the Playwright handoff spec so the RED contract now passes through real persistence.

## Task Commits

Each task was committed atomically:

1. **Task 1: Write failing integration tests for profile persistence and the real setup-to-child handoff** - `d45a595` (test)
2. **Task 2: Implement relational child-profile persistence and the real child handoff read path** - `ea586fe` (feat)

**Plan metadata:** pending final docs commit

## Files Created/Modified

- `/Users/admin/Applications/meinlernen/prisma/schema.prisma` - Prisma `ParentAccount` and `ChildProfile` models.
- `/Users/admin/Applications/meinlernen/prisma/migrations/202605200617_profile_handoff/migration.sql` - SQLite migration for the profile handoff schema.
- `/Users/admin/Applications/meinlernen/src/lib/prisma.ts` - Shared Prisma client helper.
- `/Users/admin/Applications/meinlernen/src/features/auth/session.ts` - Minimal server-side parent session accessor.
- `/Users/admin/Applications/meinlernen/src/features/profiles/schema.ts` - Strict Zod profile input schema.
- `/Users/admin/Applications/meinlernen/src/features/profiles/actions.ts` - Server action for profile creation and redirect.
- `/Users/admin/Applications/meinlernen/src/features/profiles/queries.ts` - Parent-scoped latest profile read helper.
- `/Users/admin/Applications/meinlernen/app/setup/page.tsx` - Setup route wired to the server action.
- `/Users/admin/Applications/meinlernen/app/child/page.tsx` - Child route wired to persisted profile reads.
- `/Users/admin/Applications/meinlernen/src/components/child-profile-form.tsx` - Form submits to the server action.
- `/Users/admin/Applications/meinlernen/src/components/mission-home-card.tsx` - Mission card can render persisted child profile context.
- `/Users/admin/Applications/meinlernen/tests/integration/profile-handoff.test.ts` - Integration proof for validation, ownership, persistence, and read scoping.
- `/Users/admin/Applications/meinlernen/tests/e2e/phase1-handoff.spec.ts` - E2E proof for setup-to-child persistence-backed handoff.
- `/Users/admin/Applications/meinlernen/vitest.config.ts` - Node integration test configuration with path alias.
- `/Users/admin/Applications/meinlernen/package.json` and `/Users/admin/Applications/meinlernen/package-lock.json` - Added required test/persistence scripts and dependencies.
- `/Users/admin/Applications/meinlernen/next.config.ts` - Preserved `turbopack.root` and allowed the local dev origin used by Playwright.
- `/Users/admin/Applications/meinlernen/playwright.config.ts` - Forces fresh dev server for reliable focused runs.
- `/Users/admin/Applications/meinlernen/.env.example` - Documents the local SQLite `DATABASE_URL` fallback.

## Decisions Made

- Use SQLite via Prisma for local/test persistence because no external DB is available in this environment.
- Use a minimal server-side session cookie accessor for parent ownership, keeping browser-submitted ownership data out of the contract.
- Pin Prisma to 6.19.3 for this slice after Prisma 7 rejected datasource URLs in `schema.prisma`; adopting Prisma 7’s new config/adapter model would be a broader migration than this plan requires.
- Keep the exact parent input contract as nickname, grade, and interests; Next.js server-action metadata is explicitly filtered before validation.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Added local SQLite test database fallback**
- **Found during:** Task 2
- **Issue:** No external DB was available for a real persistence-backed handoff.
- **Fix:** Added Prisma SQLite schema/migration and documented `DATABASE_URL="file:./dev.db"` in `.env.example`.
- **Files modified:** `/Users/admin/Applications/meinlernen/prisma/schema.prisma`, `/Users/admin/Applications/meinlernen/prisma/migrations/202605200617_profile_handoff/migration.sql`, `/Users/admin/Applications/meinlernen/.env.example`
- **Verification:** `npm test -- tests/integration/profile-handoff.test.ts` and focused Chromium Playwright run passed.
- **Committed in:** `ea586fe`

**2. [Rule 3 - Blocking] Pinned Prisma to 6.19.3 after Prisma 7 datasource config break**
- **Found during:** Task 2
- **Issue:** Prisma 7 rejected `url = env("DATABASE_URL")` in `schema.prisma`, requiring a new `prisma.config.ts`/adapter setup not scoped to 01-03.
- **Fix:** Installed `prisma@6.19.3` and `@prisma/client@6.19.3`, which support the planned schema-file datasource URL for this local SQLite slice.
- **Files modified:** `/Users/admin/Applications/meinlernen/package.json`, `/Users/admin/Applications/meinlernen/package-lock.json`
- **Verification:** `npx prisma generate` and `DATABASE_URL="file:./dev.db" npx prisma migrate deploy` completed successfully.
- **Committed in:** `ea586fe`

**3. [Rule 1 - Bug] Filtered Next.js server-action metadata before strict validation**
- **Found during:** Task 2 E2E verification
- **Issue:** Next.js adds `$ACTION_ID_*` fields to server-action form submissions, which caused the strict Zod schema to reject a valid browser submit.
- **Fix:** `createChildProfile` now constructs a raw input object from only `nickname`, `grade`, and `interests` before parsing.
- **Files modified:** `/Users/admin/Applications/meinlernen/src/features/profiles/actions.ts`, `/Users/admin/Applications/meinlernen/tests/integration/profile-handoff.test.ts`
- **Verification:** Integration and E2E tests passed.
- **Committed in:** `ea586fe`

**4. [Rule 3 - Blocking] Forced fresh Playwright dev server and allowed local dev origin**
- **Found during:** Task 2 E2E verification
- **Issue:** Playwright reused a stale server that returned 404s, and Next.js warned about blocked HMR requests from `127.0.0.1`.
- **Fix:** Set Playwright `reuseExistingServer: false` and added `allowedDevOrigins: ["127.0.0.1"]` while preserving `turbopack.root`.
- **Files modified:** `/Users/admin/Applications/meinlernen/playwright.config.ts`, `/Users/admin/Applications/meinlernen/next.config.ts`
- **Verification:** Focused Chromium Playwright run passed without the prior 404/stale-server failure.
- **Committed in:** `ea586fe`

---

**Total deviations:** 4 auto-fixed (3 blocking, 1 bug)
**Impact on plan:** All fixes were required to complete the planned persistence-backed handoff without expanding the user-facing profile contract.

## Issues Encountered

- Prisma 7 introduced a datasource configuration change incompatible with the planned minimal SQLite schema-file setup; resolved by pinning Prisma 6.19.3 for this slice.
- `server-only` imports throw under Vitest; the implemented app-critical server-only boundaries remain structural through server action/page usage, while tests validate behavior through mocked Next APIs.
- Local Playwright WebKit remains unavailable on this macOS 13 host from prior plan context, so the executable E2E evidence is Chromium-focused.

## Verification

- `cd /Users/admin/Applications/meinlernen && npx prisma generate` passed.
- `cd /Users/admin/Applications/meinlernen && DATABASE_URL="file:./dev.db" npx prisma migrate deploy` passed.
- `cd /Users/admin/Applications/meinlernen && npm exec -- tsc --noEmit` passed.
- `cd /Users/admin/Applications/meinlernen && npm test -- tests/integration/profile-handoff.test.ts` passed: 4 tests.
- `cd /Users/admin/Applications/meinlernen && DATABASE_URL="file:./dev.db" npm run test:e2e -- tests/e2e/phase1-handoff.spec.ts --project=chromium --reporter=list --workers=1 --timeout=15000` passed: 2 tests.

## Known Stubs

- `/Users/admin/Applications/meinlernen/src/lib/supabase/client.ts` still throws `Supabase browser client is not configured yet.` This is a pre-existing boundary stub from 01-02 and is not used by the 01-03 Prisma-backed local persistence flow.
- `/Users/admin/Applications/meinlernen/src/lib/supabase/server.ts` still throws `Supabase server client is not configured yet.` This remains a pre-existing future Supabase boundary while 01-03 uses the minimal local Prisma/SQLite path.

## Threat Flags

| Flag | File | Description |
|------|------|-------------|
| threat_flag: local-session-cookie | `/Users/admin/Applications/meinlernen/src/features/auth/session.ts` | Minimal local parent session accessor provides server-side ownership for 01-03 but is not full production authentication. Later access-boundary work must replace or harden this with Supabase Auth/RLS. |
| threat_flag: sqlite-local-db | `/Users/admin/Applications/meinlernen/prisma/schema.prisma` | Local SQLite persistence proves the handoff path but does not provide Supabase/Postgres RLS. Later access-boundary plan must apply real DB policies. |

## User Setup Required

None for local 01-03 verification. The app uses `DATABASE_URL="file:./dev.db"` for the local/test fallback until an external Supabase/Postgres database is provisioned.

## Next Phase Readiness

Plan 01-04 can build observability/provenance on top of a working profile handoff. The next access-boundary plan must replace the local session fallback with production-grade Supabase parent auth/RLS before launch.

## Self-Check: PASSED

- Found key files created under `/Users/admin/Applications/meinlernen`.
- Found task commits `d45a595` and `ea586fe` in git history.
- Verification commands listed above passed.

---
*Phase: 01-trust-foundation*
*Completed: 2026-05-20*
