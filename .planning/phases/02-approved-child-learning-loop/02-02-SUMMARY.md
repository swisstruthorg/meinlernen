---
phase: 02-approved-child-learning-loop
plan: 02
subsystem: mission-loop
summary_type: execution
tags: [missions, progress, collectibles, observability, prisma]
requires: [02-01]
provides:
  - persistent mission session lifecycle
  - deterministic mission attempts and support events
  - transactional collectible unlocks and progress summaries
affects:
  - Applications/meinlernen/prisma/schema.prisma
  - Applications/meinlernen/prisma/migrations/202605202246_mission_loop/migration.sql
  - Applications/meinlernen/src/features/mission-loop/schema.ts
  - Applications/meinlernen/src/features/mission-loop/queries.ts
  - Applications/meinlernen/src/features/mission-loop/actions.ts
  - Applications/meinlernen/src/features/mission-loop/service.ts
  - Applications/meinlernen/src/features/progress/summary.ts
  - Applications/meinlernen/src/features/observability/schema.ts
  - Applications/meinlernen/src/features/observability/events.ts
  - Applications/meinlernen/prisma/seed.ts
  - Applications/meinlernen/tests/integration/mission-loop.test.ts
tech_stack:
  added: [Prisma mission persistence, SQLite migration, Zod mission contracts]
  patterns: [server-only authorization, deterministic answer validation, transactional reward unlocks]
key_files:
  created:
    - /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/mission-loop/schema.ts
    - /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/mission-loop/queries.ts
    - /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/mission-loop/actions.ts
    - /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/mission-loop/service.ts
    - /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/progress/summary.ts
    - /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/prisma/migrations/202605202246_mission_loop/migration.sql
  modified:
    - /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/prisma/schema.prisma
    - /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/observability/schema.ts
    - /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/observability/events.ts
    - /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/prisma/seed.ts
    - /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/tests/integration/mission-loop.test.ts
decisions:
  - Use server-only child authorization before every mission read and write path.
  - Treat mission completion, progress persistence, and collectible unlock as a single transactional state change.
  - Keep observability metadata free of raw nickname and interests while still recording mission lifecycle evidence.
metrics:
  started_at: 2026-05-20T22:00:00Z
  completed_at: 2026-05-20T22:52:00Z
  task_commits: 3
  files_touched: 12
---

# Phase 02 Plan 02: Persistent mission loop summary

Serverseitiger Fünf-Aufgaben-Missionsfluss mit deterministischen Antworten, transaktionalem Karten-Reward und echten Fortschritts-/Trust-Read-Models für das Kinder- und Eltern-UI.

## Completed Tasks

| Task | Ergebnis | Commit |
| --- | --- | --- |
| 1 | Prisma-Modelle für Missionen, Versuche, Fortschritt und Sammelkarten sowie Zod-Verträge ergänzt | `1c3d6ee` |
| 2 | Mission starten/fortsetzen/beantworten/hinweis/unbekannt/abschließen mit Reward- und Observability-Logik implementiert | `b58300e` |
| 3 | Fortschritts-, Sammlungs- und Parent-Trust-Read-Modelle per Integrationstest abgesichert | `e6dccee` |

## Decisions Made

- Missionen werden immer über den autorisierten Child-Context des aktuellen Parent-Session-Scopes geladen statt über Browser-IDs gesteuert.
- Jede Mission instanziiert genau fünf deterministische Bruch-Aufgaben aus geprüftem Seed-Material ohne KI-Aufruf.
- Der D-05-Reward wird nur serverseitig und idempotent über Unique-Constraint plus Upsert freigeschaltet.

## Verification

- `DATABASE_URL="file:./dev.db" ./node_modules/.bin/prisma validate --schema prisma/schema.prisma`
- `DATABASE_URL="file:./dev.db" ./node_modules/.bin/prisma db push --schema prisma/schema.prisma`
- `DATABASE_URL="file:./dev.db" ./node_modules/.bin/prisma generate --schema prisma/schema.prisma`
- `DATABASE_URL="file:./dev.db" npm test -- tests/integration/mission-loop.test.ts`

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking issue] Projektlokale Prisma-CLI statt versehentlichem Prisma 7 genutzt**
- **Found during:** Task 1 verification
- **Issue:** `npx prisma` zog ohne lokale Installation Prisma 7 nach, das das bestehende Prisma-6-Schema fälschlich als ungültig behandelte.
- **Fix:** Gelockte Dependencies mit `npm ci` installiert und anschließend ausschließlich die projektlokale Prisma-6.19.3-CLI verwendet.
- **Files modified:** `/Users/admin/.claude/worktrees/agent-a950ea0f/.gitignore`
- **Commit:** `b58300e`

**2. [Rule 3 - Blocking issue] Fehlende Migration für neue Missionstabellen ergänzt**
- **Found during:** Task 2 verification
- **Issue:** Integrationstests nutzten `prisma migrate deploy`, wodurch die neuen Tabellen aus `db push` in temporären Testdatenbanken fehlten.
- **Fix:** Neue SQL-Migration für MissionSession, MissionTask, MissionAttempt, ChildProgressRecord, CollectibleDefinition und ChildCollectibleUnlock erstellt.
- **Files modified:** `/Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/prisma/migrations/202605202246_mission_loop/migration.sql`
- **Commit:** `b58300e`

**3. [Rule 1 - Bug] Unpassende RED-Test-Assertion auf echte Array-Prüfung korrigiert**
- **Found during:** Task 2 verification
- **Issue:** `toHaveLength(expect.any(Number))` schlug trotz korrekter Task-Anzahl fehl, weil der Matcher selbst ungeeignet war.
- **Fix:** Test auf `Array.isArray` plus explizite Längen-Grenzen umgestellt und danach die Summary-/Trust-Assertions auf abgeschlossene Missionen ausgerichtet.
- **Files modified:** `/Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/tests/integration/mission-loop.test.ts`
- **Commit:** `e6dccee`

## Known Stubs

None.

## Threat Flags

| Flag | File | Description |
|------|------|-------------|
| threat_flag: persisted child progress surface | /Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/progress/summary.ts | Neue serverseitige Read-Models exponieren abgeleitete Lernfortschritts- und Karten-Daten an Child- und Parent-UI, abgesichert über serverseitige Ownership-Auflösung. |

## Self-Check

- FOUND: `/Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/mission-loop/schema.ts`
- FOUND: `/Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/mission-loop/queries.ts`
- FOUND: `/Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/mission-loop/actions.ts`
- FOUND: `/Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/mission-loop/service.ts`
- FOUND: `/Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/src/features/progress/summary.ts`
- FOUND: `/Users/admin/.claude/worktrees/agent-a950ea0f/Applications/meinlernen/prisma/migrations/202605202246_mission_loop/migration.sql`
- FOUND: commit `1c3d6ee`
- FOUND: commit `b58300e`
- FOUND: commit `e6dccee`

## Self-Check: PASSED
