# MeinLernen

## What This Is

MeinLernen is a tablet-first learning app for Swiss primary school children, starting with Mathematics for grades 3–6. It turns curriculum-aligned math practice into personalized, interest-based learning missions where children collect rewards and progress through playful learning experiences.

The initial product is not just a marketing demo: it is a child-centered MVP where a child has a profile, receives hybrid-generated learning units, solves tasks, gets feedback, and sees collectible progress. Parents exist mainly for setup in v1; the core experience belongs to the child.

## Core Value

A child voluntarily keeps learning because math practice feels personally relevant, playful, and safely aligned with the Swiss curriculum.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Child can use a tablet-first web app optimized for primary school interaction.
- [ ] Child can have a profile with grade level, interests, and persistent learning progress.
- [ ] Child can practice Mathematics for Swiss grades 3–6.
- [ ] Child can receive learning units based on a curated Lehrplan 21 math structure.
- [ ] Child can experience tasks wrapped in their interests through AI-personalized stories, examples, and wording.
- [ ] Child can solve playful learning missions with immediate feedback.
- [ ] Child can collect badges, cards, or other rewards that motivate continued use.
- [ ] Generated content must be mathematically correct, Lehrplan-aligned, and age-appropriate.
- [ ] MVP success is measured by whether a child voluntarily completes multiple learning units without parent pressure.

### Out of Scope

- Native mobile app — v1 is tablet-first web/PWA; native apps can come later.
- Full parent dashboard — parents are minimal in v1 beyond setup; the child learning loop is the priority.
- Teacher/classroom administration — v1 targets the child experience, not school operations.
- Broad subject coverage — v1 focuses on Mathematics for grades 3–6, not Deutsch, NMG, or multiple subjects.
- Pure static demo — v1 must include real child profile, learning flow, progress, and collection mechanics.

## Context

The project is inspired by a landing-page prototype for “MeinLernen — Wenn Ihr Kind plötzlich gerne lernt.” The prototype positions the product for the Swiss market, emphasizes Lehrplan 21 alignment, and shows examples where math tasks are wrapped in a child’s interests such as passenger airplanes, horses, football, dinosaurs, or space.

The user wants the first buildable version to be a real learning-app MVP, not just a polished landing page. The primary user for v1 is the child. Parents may create or configure the child profile, but the product should be evaluated by whether the child wants to continue learning.

The learning experience should be playful through collection mechanics rather than primarily XP, levels, or a linear story. The task generation model should be hybrid: a curated curriculum and competency structure controls what is practiced, while AI personalizes presentation, examples, scenarios, and variants to the child’s current interests.

Quality control is a hard product boundary. AI-generated tasks cannot drift into wrong answers, wrong grade level, unsafe content, or non-child-appropriate language. The MVP should therefore treat generation, validation, and content safety as core architecture, not later polish.

## Constraints

- **Market**: Swiss primary school context — content and wording should fit Swiss families and the Lehrplan 21 environment.
- **Scope**: Mathematics grades 3–6 only — keeps v1 focused while still covering meaningful primary-school use cases.
- **Platform**: Tablet-first web app — interaction, layout, and controls should prioritize iPad/tablet usage over desktop-first design.
- **Generation**: Hybrid AI plus curated curriculum — AI may personalize but must not define the competency structure unchecked.
- **Quality**: Correctness, Lehrplan alignment, and child-appropriate content are non-negotiable boundaries.
- **Success**: The MVP works if a child voluntarily continues through multiple learning units without parent pressure.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Build a learning-app MVP first | The goal is to validate the actual child learning loop, not just marketing interest | — Pending |
| Prioritize children as v1 users | Engagement and voluntary continued use are the core validation signal | — Pending |
| Focus on Mathematics grades 3–6 | Narrow enough to build quality controls, broad enough for meaningful Swiss primary use | — Pending |
| Use hybrid content generation | Curated Lehrplan structure protects correctness while AI provides personalization | — Pending |
| Use collection mechanics for play | Collecting rewards fits repeated practice without requiring a full game world in v1 | — Pending |
| Keep parents minimal in v1 | Parent dashboards and reports can distract from proving the child learning experience | — Pending |
| Build tablet-first web experience | Swiss children are likely to use learning apps on tablets; native apps can wait | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-05-17 after initialization*
