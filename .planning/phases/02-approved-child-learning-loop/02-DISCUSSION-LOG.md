# Phase 2: Approved Child Learning Loop - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-20T15:21:00Z
**Phase:** 2-approved-child-learning-loop
**Areas discussed:** Mission flow, Answer feedback, Rewards/progress, Parent trust

---

## Mission flow

| Option | Description | Selected |
|--------|-------------|----------|
| Straight into task | Opens task 1 immediately with a small progress indicator, preserving Phase 1’s one-obvious-next-step pattern. | ✓ |
| Brief mission intro | Shows a short friendly intro screen before task 1, adding more ceremony but one extra step. | |
| Choose task order | Lets the child pick where to start, more exploratory but weaker for the guided MVP flow. | |

**User's choice:** Straight into task
**Notes:** Preserve the guided child-first flow established in Phase 1.

| Option | Description | Selected |
|--------|-------------|----------|
| Resume current mission | Return to the next unfinished task with prior completed attempts preserved. | ✓ |
| Resume or restart | Offer a choice between continuing and starting over, giving control but adding one decision. | |
| Always restart | Start the mission from the beginning every time, simplest technically but loses progress continuity. | |

**User's choice:** Resume current mission
**Notes:** Progress continuity is required; interrupted work should not be lost.

---

## Answer feedback

| Option | Description | Selected |
|--------|-------------|----------|
| Instant result | Immediately show correct / try again with a short child-friendly explanation, keeping momentum high. | ✓ |
| Result after submit | Show only whether it was right or wrong after a confirm step, with less in-task guidance. | |
| Hint before result | Offer a hint before telling them whether the answer was wrong, gentler but slower. | |

**User's choice:** Instant result
**Notes:** Feedback should be immediate and deterministic.

| Option | Description | Selected |
|--------|-------------|----------|
| Support without penalty | Both are allowed, logged, and keep the mission moving without shame or score loss. | ✓ |
| Hint then retry | Hints unlock another try; “I don’t know” shows solution and marks the task incomplete. | |
| Limit hints | Allow only one hint per task, adding challenge but more pressure. | |

**User's choice:** Support without penalty
**Notes:** The loop should stay supportive rather than punitive.

---

## Rewards/progress

| Option | Description | Selected |
|--------|-------------|----------|
| Collectible card | Unlock a visible card/sticker tied to the practiced topic, simple and motivating without complex game systems. | ✓ |
| Badge only | A small achievement badge, simpler but less playful as a collection mechanic. | |
| Progress sparkle | Mostly visual celebration with no persistent collectible, fastest but weaker for return motivation. | |

**User's choice:** Collectible card
**Notes:** The reward should feel collectible, not just abstract progress.

| Option | Description | Selected |
|--------|-------------|----------|
| Mission home summary | Show a simple recent progress summary plus collection shelf preview on the child mission home screen. | ✓ |
| Separate rewards page | Keep the mission home focused and put rewards in a dedicated second screen. | |
| End-of-mission only | Show progress and rewards only after completion, keeping the home screen very minimal. | |

**User's choice:** Mission home summary
**Notes:** The mission home becomes the lightweight hub for resume state, recent progress, and collection preview.

---

## Parent trust

| Option | Description | Selected |
|--------|-------------|----------|
| Practice + safety facts | Show practiced topic, completion/progress, and fixed trust facts: reviewed, curriculum-aligned, deterministic, ad-free, child-safe. | ✓ |
| Detailed attempt log | Show each answer/hint/retry to the parent, more transparent but close to a dashboard. | |
| Safety facts only | Show only reviewed/curriculum/ad-free/child-safe reassurance, with little learning detail. | |

**User's choice:** Practice + safety facts
**Notes:** Parent trust should be factual and minimal, not a detailed dashboard.

| Option | Description | Selected |
|--------|-------------|----------|
| Small parent section | A compact parent-only section linked from the current flow, not a full dashboard and not mixed into the child mission UI. | ✓ |
| On setup screen | Keep it attached to setup/history only, simpler but less visible after use begins. | |
| Inside child home | Show it on the child mission home screen too, easiest to find but risks diluting the child-first experience. | |

**User's choice:** Small parent section
**Notes:** Parent trust should stay separate from the child mission UI.

---

## Claude's Discretion

None.

## Deferred Ideas

None.
