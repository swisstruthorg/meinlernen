---
status: resolved
trigger: "Applications/meinlernen build fails with module resolution errors for existing @/src/* files; investigate tsconfig/Next alias resolution and fix the blocker."
created: "2026-05-20"
updated: "2026-05-20"
---

# Debug Session: meinlernen-build-module-resol

## Symptoms

- Expected behavior: `npm --prefix /Users/admin/Applications/meinlernen run build` should complete successfully.
- Actual behavior: `next build` fails with `Module not found` for existing `@/src/*` imports.
- Error messages: Build reports missing modules for `@/src/components/child-profile-form`, `@/src/components/mission-home-card`, `@/src/features/child/page-data`, and `@/src/features/profiles/actions` even though those files exist under `/Users/admin/Applications/meinlernen/src`.
- Timeline: Treat as newly visible after the Wave 1 merge.
- Reproduction: Run `npm --prefix /Users/admin/Applications/meinlernen run build` from `/Users/admin`.
- Scope: Build-only. The Phase 2 RED Vitest failures for missing `mission-loop/service` and `progress/summary` are expected and should not be fixed in this debug session.

## Current Focus

- hypothesis: Missing TypeScript path alias configuration caused Turbopack to treat `@/src/*` as an unmapped package-style import.
- test: Re-run `npm --prefix /Users/admin/Applications/meinlernen run build` after adding the alias and fixing build-only type blockers surfaced by the successful resolver pass.
- expecting: `next build` completes successfully without implementing Phase 2 RED features.
- next_action: complete
- reasoning_checkpoint:
- tdd_checkpoint:

## Evidence

- timestamp: 2026-05-20T00:00:00Z
  observation: `/Users/admin/Applications/meinlernen/tsconfig.json` had no `baseUrl` or `paths` entries, while app code imported internal modules through `@/src/*`.
  command: `Read /Users/admin/Applications/meinlernen/tsconfig.json`
- timestamp: 2026-05-20T00:00:00Z
  observation: The unresolved import target files exist under `/Users/admin/Applications/meinlernen/src`, confirming this was alias resolution rather than missing files.
  command: `node -e fs.existsSync(...)`
- timestamp: 2026-05-20T00:00:00Z
  observation: After adding `baseUrl: "."` and `paths: { "@/*": ["./*"] }`, the build passed compilation and moved to TypeScript checking, proving module resolution was fixed.
  command: `npm --prefix /Users/admin/Applications/meinlernen run build`
- timestamp: 2026-05-20T00:00:00Z
  observation: TypeScript then failed on literal type widening in `src/features/curriculum/queries.ts`; returning literal values matching the query filters fixed the build-only type error.
  command: `npm --prefix /Users/admin/Applications/meinlernen run build`
- timestamp: 2026-05-20T00:00:00Z
  observation: TypeScript then failed because `Object.fromEntries` widened safe metadata values to `unknown`; building the result through a typed accumulator fixed the build-only type error.
  command: `npm --prefix /Users/admin/Applications/meinlernen run build`
- timestamp: 2026-05-20T00:00:00Z
  observation: Final verification succeeded. `next build` compiled, type checked, generated static pages, and completed successfully.
  command: `npm --prefix /Users/admin/Applications/meinlernen run build`

## Eliminated

- Missing source files: the four import targets exist under `/Users/admin/Applications/meinlernen/src`.
- Phase 2 RED feature gaps: no `mission-loop/service` or `progress/summary` implementation was added.

## Resolution

- root_cause: The app used `@/src/*` imports without a matching TypeScript/Next path alias, so Turbopack could not resolve existing internal files.
- fix: Added `baseUrl` and `@/*` path mapping to `/Users/admin/Applications/meinlernen/tsconfig.json`, then fixed two build-only TypeScript narrowing issues surfaced after module resolution was unblocked.
- verification: `npm --prefix /Users/admin/Applications/meinlernen run build` completed successfully.
- files_changed:
  - `/Users/admin/Applications/meinlernen/tsconfig.json`
  - `/Users/admin/Applications/meinlernen/src/features/curriculum/queries.ts`
  - `/Users/admin/Applications/meinlernen/src/features/observability/redaction.ts`
