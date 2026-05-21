---
phase: 1
slug: 01-trust-foundation
status: verified
threats_open: 0
asvs_level: 1
created: 2026-05-20
---

# Phase 1 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| package manager → repository | Third-party package definitions enter the codebase. | Dependency metadata and package code |
| config files → future routes/tests | Tooling decisions constrain later runtime and verification behavior. | Build, lint, and E2E configuration |
| browser → Next.js route/server action | Parent-entered setup data crosses from an untrusted browser into app logic. | Nickname, grade, interests |
| server page → client component | Interactive setup and mission-entry state moves into browser-safe components. | Browser-safe UI state |
| server action → database | Parent-owned child data is written to relational storage. | Pseudonymous child profile data |
| database ownership rows → child mission home | Parent-child ownership determines whether child data may be revealed. | Child profile and mission-home state |
| domain events → observability ledger | Domain outcomes become persisted telemetry. | Internal IDs, status, safe metadata |
| reviewed content definitions → database rows | Reviewed curriculum/template records enter persisted storage. | Curriculum and template metadata |
| persisted child profile → mission selector | Saved child attributes influence mission choice. | Grade and normalized interest factors |
| mission selector → observability ledger | Selection factors become telemetry. | Internal IDs and normalized factors |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-01-01 | Tampering | npm installs | accept | Dependency set is limited in `Applications/meinlernen/package.json`; package-verification-at-first-install evidence was not machine-verifiable after execution and is documented as accepted process risk AR-01. | closed |
| T-01-02 | Tampering | Tooling configuration | accept | The final repo includes later route/domain work, so config-only slice-boundary evidence is not machine-verifiable after execution; documented as accepted process risk AR-02. | closed |
| T-01-03 | Denial of Service | Test/build scripts | mitigate | `Applications/meinlernen/package.json` defines explicit `lint`, `build`, and `test:e2e` scripts. | closed |
| T-01-04 | Spoofing | `/setup` route entry | mitigate | `src/features/auth/session.ts` and `src/features/profiles/actions.ts` resolve parent ownership server-side instead of trusting browser ownership fields. | closed |
| T-01-05 | Tampering | Parent setup payload | mitigate | `src/features/profiles/schema.ts`, `src/components/child-profile-form.tsx`, and `tests/integration/profile-handoff.test.ts` enforce nickname, grade, and interests only. | closed |
| T-01-06 | Information Disclosure | `/child` shell | accept | Initial shell had no persisted child data; later access-boundary work superseded it through parent-scoped reads. | closed |
| T-01-07 | Spoofing | `createChildProfile` | mitigate | `src/features/profiles/actions.ts` maps only allowed fields and binds writes to server-side parent session context. | closed |
| T-01-08 | Tampering | Profile submission payload | mitigate | Strict Zod validation and integration tests reject extra profile fields. | closed |
| T-01-09 | Information Disclosure | Child-profile read path and observability payloads | mitigate | `src/features/access/queries.ts` scopes reads by parent ownership; `src/features/observability/redaction.ts` minimizes telemetry metadata. | closed |
| T-01-10 | Repudiation | Setup completion and failure history | mitigate | `prisma/schema.prisma` and `src/features/observability/events.ts` persist timestamped setup, validation, provenance, and error rows tied to internal IDs. | closed |
| T-01-11 | Spoofing | Authorized child read path | mitigate | `src/features/access/queries.ts` binds authorized reads to server-side parent identity. | closed |
| T-01-12 | Information Disclosure | Child-profile query path | mitigate | Ownership is enforced in Prisma query shape and covered by `tests/integration/access-boundaries.test.ts`. | closed |
| T-01-13 | Repudiation | Access denials | mitigate | `src/features/access/policies.ts`, `src/features/access/queries.ts`, and integration tests persist safe denial reason codes/internal IDs only. | closed |
| T-01-14 | Tampering | Curriculum seed data | mitigate | Typed reviewed fractions seed files and `tests/integration/curriculum-template-seed.test.ts` verify exact reviewed fields. | closed |
| T-01-15 | Tampering / Information Disclosure | Template linkage and mission-selection inputs | mitigate | Reviewed-only template linkage and interest normalization are verified through curriculum, template, and mission-selection tests. | closed |
| T-01-16 | Information Disclosure / Tampering | Reviewed content scope and mission selector | mitigate | Mission selection consumes reviewed curriculum/template rows only and keeps reviewed content non-child-specific. | closed |
| T-01-17 | Repudiation | Seed and mission-selection provenance | mitigate | Curriculum source/review metadata and mission-selection provenance events are persisted with internal IDs and normalized factors. | closed |

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-01 | T-01-01 | Supply-chain package-verification-at-first-install evidence was process-local and not machine-verifiable after execution. The dependency set is bounded and recorded, and the residual issue is accepted as a process-evidence gap for Phase 1. | User-approved via `/gsd:secure-phase 1` gate | 2026-05-20 |
| AR-02 | T-01-02 | The config-only slice boundary was a phase-execution/process control that cannot be proven from the final repository after later planned slices added routes and domain files. The residual issue is accepted as a process-evidence gap for Phase 1. | User-approved via `/gsd:secure-phase 1` gate | 2026-05-20 |

Accepted risks do not resurface in future audit runs.

---

## Unregistered Threat Flags

| Flag | Source | Status | Notes |
|------|--------|--------|-------|
| local-session-cookie | `src/features/auth/session.ts` | informational | Maps to authored spoofing threats T-01-04, T-01-07, and T-01-11. Server-side binding exists, but the identity source remains a local-cookie fallback for Phase 1. |
| sqlite-local-db | `prisma/schema.prisma` | tracked | SQLite is the local/test fallback. It is not part of the authored threat register but should be revisited before production Supabase/Postgres/RLS launch. |
| observability-ledger retention/export policy gap | `src/features/observability/events.ts` | tracked | The ledger is privacy-minimized, but retention/export policy was not in the authored threat register and should be addressed in a later privacy/compliance phase. |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-05-20 | 17 | 17 | 0 | gsd-security-auditor |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-05-20
