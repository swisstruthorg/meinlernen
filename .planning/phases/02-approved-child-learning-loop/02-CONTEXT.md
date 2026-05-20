# Phase 2: Approved Child Learning Loop - Context

**Gathered:** 2026-05-20T15:21:00Z
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 2 delivers the first approved child learning loop: a child returns to their profile, starts or resumes a reviewed mission immediately, answers 5–8 deterministic math tasks with supportive feedback, sees simple progress plus collectible rewards, and leaves behind a minimal parent trust summary without expanding into a full parent dashboard.

</domain>

<decisions>
## Implementation Decisions

### Mission Flow
- **D-01:** After the child taps “Mission starten”, the app should open task 1 immediately rather than showing an extra intro step.
- **D-02:** If a child leaves a mission mid-way, they should return to the current in-progress mission and continue from the next unfinished task with completed attempts preserved.

### Answer Feedback
- **D-03:** Each task should give instant deterministic feedback after an answer is submitted.
- **D-04:** Hints and “I don’t know” should support the child without penalty; both are allowed, should be logged, and should keep the mission moving without shame or score loss.

### Rewards and Progress
- **D-05:** A meaningful learning event in Phase 2 should unlock a collectible card.
- **D-06:** The child mission home should show a simple recent progress summary plus a preview of the collection shelf rather than moving rewards to a separate screen.

### Parent Trust
- **D-07:** The minimal parent trust summary should show what was practiced plus fixed trust facts: reviewed, curriculum-aligned, deterministic, ad-free, and child-safe.
- **D-08:** The parent trust summary should live in a small parent-only section linked from the current flow, not as a full dashboard and not inside the child mission UI itself.

### Claude's Discretion
- No areas were left to Claude's discretion in this discussion.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope and product constraints
- `.planning/ROADMAP.md` — Defines Phase 2 goal, mapped requirements, success criteria, and MVP mode.
- `.planning/REQUIREMENTS.md` — Defines the Phase 2 requirement set: PROF-02, MISS-01/02/03/04/05/06, PROG-01/02/03/04/05, and PARENT-02.
- `.planning/PROJECT.md` — Defines the child-centered MVP boundary, Swiss primary school context, tablet-first interaction, hybrid personalization model, and minimal-parent scope.
- `.planning/STATE.md` — Defines current project state, active blockers, and Phase 1 carry-forward notes relevant to Phase 2 planning.

### Prior phase decisions
- `.planning/phases/01-trust-foundation/01-CONTEXT.md` — Locks the guided mission-home entry pattern, reviewed-only curriculum slice, and child-first home screen emphasis that Phase 2 must build on.

### Existing implementation anchors
- `Applications/meinlernen/app/child/page.tsx` — Current child mission-home entry route and copy structure.
- `Applications/meinlernen/src/components/mission-home-card.tsx` — Existing large-touch mission card pattern established in Phase 1.
- `Applications/meinlernen/src/features/child/page-data.ts` — Current server-side child page assembly and mission selection handoff.
- `Applications/meinlernen/src/features/mission-selection/selectors.ts` — Reviewed-only mission selection and normalized interest handling.
- `Applications/meinlernen/src/features/profiles/actions.ts` — Existing profile creation and redirect flow into `/child`.
- `Applications/meinlernen/src/features/observability/events.ts` — Existing privacy-safe event recording patterns to extend for mission attempts, hints, resume, completion, and rewards.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `Applications/meinlernen/src/components/mission-home-card.tsx` — Reusable child-facing large touch card pattern for mission start and possibly progress/reward preview blocks.
- `Applications/meinlernen/app/child/page.tsx` — Reusable child-shell route structure and copy framing for the mission home screen.
- `Applications/meinlernen/src/features/child/page-data.ts` — Existing server-only aggregation entry point for child page data that can be extended with mission progress and reward summary data.
- `Applications/meinlernen/src/features/mission-selection/selectors.ts` — Existing reviewed-only mission selection flow that should remain the gatekeeper for which mission enters the loop.
- `Applications/meinlernen/src/features/observability/events.ts` — Existing redacted observability helpers that can be extended for attempt, hint, resume, reward, and parent-trust events.

### Established Patterns
- Child entry is guided, not exploratory: Phase 1 established one obvious next step on the child home.
- Mission selection is server-side and reviewed-only: client code should not decide curriculum or template eligibility.
- Parent ownership is server-resolved: browser-supplied owner identity should remain out of Phase 2 flows.
- Observability metadata is centrally redacted before persistence: Phase 2 telemetry must follow the same privacy-safe pattern.

### Integration Points
- New mission-loop code should connect to the existing `/child` route and mission home rather than introducing a separate top-level child experience.
- Resume/progress/reward state should attach to the existing child profile and reviewed mission selection pipeline.
- Parent trust output should be implemented as a compact parent-only section adjacent to the established flow, without turning into a broad dashboard feature.

</code_context>

<specifics>
## Specific Ideas

- Preserve the Phase 1 “one obvious next step” feel by sending the child straight into task 1.
- The mission loop should feel supportive rather than punitive: instant result, hints allowed, and “I don’t know” allowed without shame.
- The reward mechanic should feel like collecting, not just abstract scoring.
- The mission home should become the lightweight hub for resume state, recent progress, and collection preview.
- Parent trust should stay compact and factual, with reassurance around reviewed/deterministic/child-safe content rather than detailed operational analytics.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 2-Approved Child Learning Loop*
*Context gathered: 2026-05-20T15:21:00Z*
