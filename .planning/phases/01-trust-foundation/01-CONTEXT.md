# Phase 1: Trust Foundation - Context

**Gathered:** 2026-05-17T16:38:14Z
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 1 establishes the safe foundation for MeinLernen: a parent-led but child-handoff setup flow, a tablet-first child entry experience, privacy-safe core data boundaries, and a narrow reviewed curriculum/template control plane that defines what children can practice.

</domain>

<decisions>
## Implementation Decisions

### Profile Setup
- **D-01:** Minimal setup is a parent-plus-child handoff flow: the parent completes setup and the child takes over for the child-facing experience immediately after.
- **D-02:** The first child profile includes only nickname, grade, and interests.
- **D-03:** Interests are captured as free text in Phase 1.
- **D-04:** Free-text interests must be parent-entered only in Phase 1.

### Curriculum Slice
- **D-05:** The first reviewed curriculum slice focuses on fractions basics.
- **D-06:** The initial fractions rollout should be only one micro-skill, not a broader cluster or full grade-band rollout.
- **D-07:** Curriculum records must include source reference plus explicit reviewed status before they are considered usable.
- **D-08:** The first curriculum slice should be shown to children with a child-friendly topic label rather than only internal or formal Lehrplan wording.

### Tablet Entry
- **D-09:** After setup, the child should land on a mission home screen.
- **D-10:** The first child home screen should use big touch cards as the dominant interaction pattern.
- **D-11:** The home screen should emphasize starting practice over rewards or parent reassurance cues.
- **D-12:** The first child entry experience should be guided, with one obvious next step rather than exploratory navigation.

### Claude's Discretion
- No areas were left to Claude's discretion in this discussion.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope and requirements
- `.planning/ROADMAP.md` — Defines Phase 1 goal, mapped requirements, and success criteria.
- `.planning/REQUIREMENTS.md` — Defines the underlying v1 requirement set, especially PLAT-01/02/03, PROF-01/03, CURR-01/02/03/04, and PARENT-01.
- `.planning/PROJECT.md` — Defines product boundaries: child-centered MVP, Swiss primary context, tablet-first interaction, and hybrid curriculum-plus-AI quality constraints.
- `.planning/STATE.md` — Current project state and roadmap focus for beginning Phase 1.

### External specs
- No external specs were referenced during discussion. Requirements are currently anchored in the planning documents above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- No existing app source files were found in `src/`, `app/`, `pages/`, `components/`, `lib/`, `prisma/`, or `tests/` — planning should assume a greenfield Phase 1 implementation.

### Established Patterns
- No code-level patterns are established yet; downstream agents should derive initial conventions from the project stack and product constraints rather than matching an existing codebase.

### Integration Points
- New code will establish the initial application structure, data model, curriculum seed path, and Phase 1 setup/entry flow from scratch.

</code_context>

<specifics>
## Specific Ideas

- Parent handles consent/setup, then the child takes over for the child-facing experience.
- The first curriculum slice should feel child-friendly, including a simple visible topic label rather than formal curriculum language.
- The earliest child experience should feel mission-ready immediately: a guided mission home with large touch targets and a clear “start practice” emphasis.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 1-Trust Foundation*
*Context gathered: 2026-05-17T16:38:14Z*
