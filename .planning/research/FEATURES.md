# Feature Research

**Domain:** Child-centered adaptive learning app for Swiss primary-school mathematics (tablet-first web/PWA)
**Project:** MeinLernen
**Researched:** 2026-05-17
**Confidence:** MEDIUM

## Feature Landscape

MeinLernen should not try to become a full school platform in v1. The feature center of gravity should be the child's repeated learning loop: open app, recognize self, choose or receive a mission, solve a short sequence of high-quality math tasks, get immediate feedback, collect something meaningful, and see progress. Parent and teacher features should exist only where they unblock setup, safety, or trust.

Competitive products cluster around four norms: skill/grade-organized practice, adaptive or personalized pathways, playful motivation, and adult progress visibility. Khan Academy Kids emphasizes a personalized path, playful characters, books/videos/activities, and no ads/subscriptions for ages 2-8. Prodigy wraps standards-aligned adaptive math practice in fantasy quests, battles, spells, and rewards. DreamBox positions real-time adaptive learning, embedded formative assessment, and growth pathways as the core. SplashLearn combines standards-linked math games, personalized learning, fun rewards, and actionable reports. For MeinLernen, the table stakes are therefore not “AI generation” itself; they are safe, age-appropriate, curriculum-aligned practice with enough play and progress to make a child continue voluntarily.

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Child profile with grade, display name/avatar, interests, and saved progress | Adaptive learning products need a persistent learner model; the app's core promise depends on knowing grade level and interests | MEDIUM | v1 should support one or more child profiles but avoid complex family management. Required before personalization, progress, and collections work. |
| Tablet-first child UI | Primary-school learners expect large touch targets, simple navigation, visual instructions, and low typing burden | MEDIUM | Design for iPad landscape/portrait first. Use reading-light interaction, manipulatives, multiple choice, drag/drop, number input, and short screens. |
| Grade 3-6 mathematics scope | Parents need to know the app matches the child's school level; children need appropriately difficult tasks | HIGH | Narrow to mathematics only. Build a curated competency map instead of asking AI to invent curriculum structure. |
| Lehrplan 21-aligned skill/competency map | Swiss positioning requires curriculum trust, not generic math worksheets | HIGH | Treat this as product infrastructure. Map grades/cycles to math competencies, task types, prerequisite relationships, and difficulty bands. Official details should be validated during content design. |
| Short learning missions | Kids are unlikely to tolerate long worksheet sessions; leading products use bite-sized activities or game encounters | MEDIUM | Target 5-10 minute units with 5-8 tasks. Each mission should have a clear goal, success state, and collectible outcome. |
| Immediate answer feedback | Adaptive math apps generally provide rapid feedback so learners can correct misconceptions before practicing wrong patterns | MEDIUM | Feedback must explain why, not just mark wrong. Keep text short and age-appropriate. Include second tries where pedagogically useful. |
| Basic adaptivity within a mission | Products like DreamBox and Prodigy make adaptivity table stakes; static one-size-fits-all practice feels inferior | HIGH | v1 adaptivity can be rule-based: easier/harder variants, retry remediation, mastery score updates. Do not require full ML initially. |
| Safe hybrid task generation | AI personalization is only useful if task correctness, grade level, and answer keys are controlled | HIGH | Generate wording/scenarios/variants from structured task templates. Validate answer, constraints, language, unsafe content, and curriculum tag before showing to child. |
| Interest-based contextualization | Project's core value is “math feels personally relevant”; this is expected for MeinLernen even if not universal in competitors | HIGH | Let interests change examples and story wrappers, not the underlying competency. Example: fractions with horses, football, airplanes, dinosaurs, space. |
| Collectible rewards | The brief explicitly prefers collection mechanics; comparable kids apps use rewards, characters, badges, or game items | MEDIUM | Use cards, stickers, badges, or themed collection pages. Rewards should celebrate effort/mastery, not encourage gambling-like loops. |
| Visible child progress | Children need to see “I am getting better”; parents need confidence the child is not just playing | MEDIUM | Child-facing progress should be simple: missions completed, skills practiced, collection unlocked. Parent view can be minimal. |
| Minimal parent setup | Parents are needed for grade/interests/profile consent/trust, but v1 should keep the child experience primary | LOW | Setup should take under 2 minutes: child name/nickname, grade, interests, optional canton/language variant later. Avoid dashboard sprawl. |
| Age-appropriate language and reading load | Grades 3-6 vary widely in reading ability; math friction should not become reading friction | MEDIUM | Use short German-first prompts with simple wording. Avoid idioms, sarcasm, and long AI-generated story text. |
| Error recovery and “I don't know” path | Children need a way forward when stuck, or they abandon the app | MEDIUM | Add hint, show example, easier follow-up, or skip-with-explanation. Avoid dead ends and shame language. |
| Session continuity | Learners expect to return and continue where they left off | LOW | Persist current mission, completed missions, mastery state, and collection state. |
| No ads / no manipulative monetization in child flow | Kids learning products are expected to be safe and trustworthy; Khan Academy Kids explicitly markets no ads/subscriptions | LOW | Even if business model changes later, v1 child screens should contain no ads, upsells, social pressure, or dark patterns. |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required in every learning app, but valuable for this MVP.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Swiss-first Lehrplan 21 math coverage | Most polished adaptive math products are US/UK/global standards-first; Swiss alignment is a local trust advantage | HIGH | Make the curriculum map explicit in internal content tooling and parent copy. Validate with Swiss educators before scaling. |
| AI-personalized mission wrapper constrained by curated competencies | Differentiates from static worksheets and from game-only products by making practice feel personally relevant without sacrificing correctness | HIGH | AI should personalize scenario, names, theme, and wording while templates and validators control math. |
| Child-owned profile and collection identity | Reinforces “this app belongs to me,” not “my parent assigned homework” | MEDIUM | Avatar, collection shelf, favorite themes, and mission history should be child-facing. Keep parent controls light. |
| Collectible knowledge cards tied to skills and interests | More focused than generic XP/coins; supports repeated practice without building a full game world | MEDIUM | Cards can combine reward, progress, and memory cue: “Fraction Pilot,” “Dino Division,” “Horse Stable Geometry.” |
| Quality gate visible as product trust | Parents need confidence AI is safe; making quality part of the product story can differentiate | MEDIUM | Expose simple messages like “Aligned to Swiss primary math” and internally log validation status. Do not show technical validator details to children. |
| Adaptive “next best mission” from mastery plus interests | Gives personalization beyond superficial theme choice | HIGH | Recommend next mission based on grade, skill prerequisites, recent performance, and selected interests. Start with rules, not ML. |
| Child engagement metric as primary success signal | Most education products optimize adult reporting; MeinLernen can optimize voluntary child continuation | MEDIUM | Track mission completion, return sessions, voluntary next mission starts, hint use, and frustration signals. |
| Hybrid generated variants for replay | Lets a child practice the same competency with fresh contexts rather than repeated identical items | HIGH | Requires deterministic answer generation and validation. Best added after first template library works. |
| Swiss German/French/Italian localization path | Local market fit beyond generic German content | HIGH | For MVP, choose one language variant first. Architect content strings and curriculum labels for later localization. |
| Parent-minimal onboarding with child co-selection of interests | Reduces setup burden while increasing child investment | LOW | Parent selects grade; child picks interests/avatar. This reinforces child-centered ownership. |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Full parent dashboard in v1 | Parents like reports and competitors often offer adult analytics | Pulls effort away from the child learning loop; risks building a reporting product before proving children continue voluntarily | Minimal parent summary: grade, recent missions, broad progress, safety/trust notes. |
| Teacher/classroom administration | School adoption sounds attractive and many competitors have teacher tools | Requires rosters, assignments, privacy processes, classroom workflows, support, and sales motion; not needed to validate home child engagement | Defer to v2. Keep data model compatible with future educator accounts but do not build classroom features. |
| Broad subject expansion | More subjects make the product sound more valuable | Quality control and curriculum mapping multiply quickly; AI safety risk increases; weakens math MVP | Mathematics grades 3-6 only until retention and quality are proven. |
| Fully open-ended AI tutor/chatbot | Impressive demo and “AI” positioning | Hard to guarantee correctness, age appropriateness, curriculum alignment, and safe conversation boundaries for children | Template-bound AI generation plus constrained hints/explanations. |
| Full game world/RPG | Prodigy-style engagement is attractive | Expensive to build, can overshadow learning, and delays validation of the adaptive content loop | Lightweight missions plus collectible cards/stickers. |
| Competitive leaderboards/social features | May increase engagement superficially | Can create pressure, privacy risk, comparison anxiety, and fairness issues for children | Personal progress streaks, collection completion, and mastery celebrations. |
| Streaks with loss aversion | Common in habit apps | Can create guilt and parent-child conflict; not ideal for child-centered safe learning | Gentle “welcome back” continuity and weekly learning celebrations without punishment. |
| AI-generated curriculum structure | Reduces manual content work | The curriculum is the control plane; letting AI invent it causes drift, gaps, and untestable alignment claims | Human-curated Lehrplan 21 competency map; AI only generates constrained variants. |
| Unlimited generated tasks per skill | Sounds scalable | More content increases validation burden; low-quality repetition harms trust | Curated template families with capped, validated variants and performance monitoring. |
| Heavy text story mode | Makes personalization visible | Reading load can block math learning, especially for younger or multilingual children | Short scenario framing plus visual context; keep math interaction central. |
| Parent pressure mechanics | Parents may ask for reminders, goals, and enforcement | Contradicts success metric: voluntary child continuation without parent pressure | Child-chosen missions, collectibles, and intrinsic progress cues. |
| Native iOS/Android app in v1 | App-store presence seems credible | Slower iteration and extra release complexity before core loop is validated | Tablet-first responsive web/PWA. |
| Monetization inside child flow | Business pressure | Damages trust and distracts from learning | Keep payments/account decisions parent-only and outside v1 child loop. |

## Feature Dependencies

```
Curated Lehrplan 21 Math Skill Map
    ├──requires──> Grade 3-6 Scope Definition
    ├──enables──> Task Template Library
    │                 ├──enables──> Safe Hybrid AI Generation
    │                 │                 └──requires──> Content Validation Pipeline
    │                 └──enables──> Immediate Feedback + Answer Explanations
    └──enables──> Mastery / Progress Model
                      └──enables──> Adaptive Next Mission

Child Profile
    ├──requires──> Minimal Parent Setup
    ├──enables──> Interest-Based Contextualization
    ├──enables──> Persistent Progress
    └──enables──> Collection State

Learning Mission Loop
    ├──requires──> Tablet-First Child UI
    ├──requires──> Task Template Library
    ├──requires──> Immediate Feedback
    └──enhanced-by──> Collectible Rewards

Collectible Rewards
    ├──requires──> Completed Mission Events
    └──enhances──> Voluntary Continuation Metric

Open-ended AI Chatbot ──conflicts──> Strict Content Quality Boundary
Full Parent Dashboard ──conflicts──> Child-Centered v1 Focus
Full RPG World ──conflicts──> Fast MVP Validation
```

### Dependency Notes

- **Skill map before generation:** The curated curriculum map is the foundation. Without it, AI-generated tasks cannot be reliably aligned, sequenced, or measured.
- **Task templates before AI personalization:** Templates define mathematical structure, answer logic, allowed parameters, and validation rules. AI should only vary safe surface context.
- **Child profile before personalization:** Interest-based missions, adaptive level, progress, and collections all depend on a persistent learner profile.
- **Feedback before adaptivity:** Adaptive next steps require signals from correctness, attempts, hint use, and completion, so feedback and event logging must be present first.
- **Rewards after mission completion events:** Collectibles should be triggered by real learning actions, not arbitrary app opens.
- **Minimal parent setup before child autonomy:** Parents establish grade and trust boundaries, then the child should take over the experience.
- **Open-ended chatbot conflicts with strict quality:** It expands the safety surface beyond what v1 can validate. Use constrained hints and template-based explanations instead.

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to validate the concept.

- [ ] **Minimal parent setup** — create child profile with grade 3-6 and initial interests in under 2 minutes.
- [ ] **Child profile and home screen** — child sees their avatar/name, current mission, collection, and progress.
- [ ] **Curated Lehrplan 21-inspired math skill map for a narrow initial slice** — enough competencies for grades 3-6 pilot missions, not full national coverage on day one.
- [ ] **Task template library for selected math competencies** — deterministic answer logic, difficulty bands, validation rules, and feedback snippets.
- [ ] **Hybrid AI personalization for mission wrappers** — interests personalize context and wording while math remains template-controlled.
- [ ] **Content validation pipeline** — block wrong answer keys, invalid parameters, unsafe language, wrong grade level, or off-skill content before display.
- [ ] **Tablet-first mission player** — 5-10 minute missions with touch-friendly interactions, immediate feedback, hints, and completion state.
- [ ] **Collectible reward loop** — unlock cards/stickers/badges tied to completed missions and practiced skills.
- [ ] **Persistent progress and mastery basics** — track completed missions, attempts, hint use, skill exposure, and simple mastery levels.
- [ ] **Adaptive next mission rule** — recommend an easier, similar, or harder next mission based on recent performance and grade/skill prerequisites.
- [ ] **Minimal parent trust view** — show what the child practiced and reassure about curriculum alignment and no ads/open chat.

### Add After Validation (v1.x)

Features to add once core is working.

- [ ] **Expanded competency coverage** — add more Lehrplan 21 math areas once the initial generation/validation process proves reliable.
- [ ] **More interaction types** — number line, fraction bars, geometry manipulatives, drag/drop sorting; add based on observed learning friction.
- [ ] **Deeper adaptive remediation** — targeted micro-lessons and prerequisite refreshers when a child repeatedly struggles.
- [ ] **Richer collection sets** — themed albums, limited non-pressure events, and skill-linked collection goals.
- [ ] **Parent weekly summary** — only after child engagement is validated; keep it short and actionable.
- [ ] **A/B testing for motivation mechanics** — compare cards, badges, mission themes, and completion celebrations against voluntary continuation.
- [ ] **Localization variants** — Swiss German-standard German wording first, then French/Italian if market validation supports it.

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] **Teacher/classroom mode** — defer until home-child loop works and privacy/roster requirements are understood.
- [ ] **Native mobile apps** — build after PWA retention justifies app-store investment.
- [ ] **Multi-subject expansion** — add Deutsch/NMG only after math quality systems are mature.
- [ ] **Advanced parent dashboard** — defer until parents have clear, validated reporting needs.
- [ ] **Collaborative or social learning** — high privacy and moderation burden; not needed for initial validation.
- [ ] **Open-ended AI tutor** — revisit only with strong guardrails, content moderation, and evaluation infrastructure.

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Child profile with grade/interests/progress | HIGH | MEDIUM | P1 |
| Tablet-first child UI | HIGH | MEDIUM | P1 |
| Curated math skill map | HIGH | HIGH | P1 |
| Task template library | HIGH | HIGH | P1 |
| Immediate feedback and hints | HIGH | MEDIUM | P1 |
| Safe hybrid AI personalization | HIGH | HIGH | P1 |
| Content validation pipeline | HIGH | HIGH | P1 |
| Short mission loop | HIGH | MEDIUM | P1 |
| Collectible rewards | HIGH | MEDIUM | P1 |
| Persistent progress/mastery basics | HIGH | MEDIUM | P1 |
| Adaptive next mission rules | MEDIUM | HIGH | P1 |
| Minimal parent setup | HIGH | LOW | P1 |
| Minimal parent trust view | MEDIUM | LOW | P1 |
| Expanded competency coverage | HIGH | HIGH | P2 |
| Rich manipulatives | MEDIUM | MEDIUM | P2 |
| Remediation micro-lessons | MEDIUM | HIGH | P2 |
| Weekly parent summary | MEDIUM | MEDIUM | P2 |
| Localization beyond initial language | MEDIUM | HIGH | P2 |
| Teacher/classroom admin | LOW for v1 | HIGH | P3 |
| Full game world/RPG | MEDIUM | HIGH | P3 |
| Native mobile app | MEDIUM | HIGH | P3 |
| Multi-subject coverage | MEDIUM | HIGH | P3 |
| Open-ended AI tutor | MEDIUM | HIGH | P3 / Avoid for v1 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible after validation
- P3: Nice to have or future consideration

## Competitor Feature Analysis

| Feature | Khan Academy Kids | Prodigy Math | DreamBox Math | SplashLearn | Our Approach |
|---------|-------------------|--------------|---------------|-------------|--------------|
| Personalized/adaptive path | Personalized path that grows with child | Adaptive learning games | Real-time intelligent adaptive learning and growth pathway | Personalized learning | Rule-based adaptive missions from profile, mastery, and prerequisites; evolve later. |
| Curriculum/standards alignment | Head Start and Common Core for early learning | Standards-aligned math practice | K-8 math curriculum and embedded assessment | Standards-linked games | Swiss-first Lehrplan 21 math map for grades 3-6. |
| Engagement model | Characters, games, books, videos, creative activities | Fantasy quests, battles, spells, rewards | Student-driven motivating experience | Games and fun rewards | Lightweight missions plus collectible skill/interest cards; avoid full game world. |
| Parent/teacher role | Teacher tools; parent resources | Parent insights and teacher progress tools | Educator reports | Parent/teacher access and actionable reports | Minimal parent setup/trust only in v1; no teacher/admin workflows. |
| AI personalization | Not identified from source page | Not identified from source page | Not identified from source page | Not identified from source page | Differentiator: AI personalizes context, but only inside validated templates. |
| Child-safe trust | No ads/no subscriptions stated | Educational access/free math content stated | School/educator positioning | Parent/teacher positioning | No ads, no child upsells, no open chat, visible quality constraints. |

## Research Confidence and Validation Needs

| Area | Confidence | Notes |
|------|------------|-------|
| Competitor feature norms | MEDIUM | Verified through official product pages where accessible. WebSearch returned limited visible snippets, so official WebFetch summaries are the main evidence. |
| Table stakes for adaptive math apps | MEDIUM | Supported by multiple product pages: adaptivity, standards/curriculum alignment, feedback/progress, rewards. Exact implementation norms vary. |
| Swiss Lehrplan 21 feature implications | LOW-MEDIUM | Project context clearly requires it, but official Lehrplan 21 pages were not accessible through WebFetch in this run. Needs direct curriculum review during content design. |
| AI generation feature recommendations | MEDIUM | Based on project constraints and safety reasoning; not directly benchmarked against many competitor AI products. Requires architecture/content validation research. |
| Child engagement/anti-feature recommendations | MEDIUM | Strong product reasoning and common child safety concerns; should be validated with child usability tests and parent interviews. |

## Sources

- Khan Academy Kids official page: https://www.khanacademy.org/kids — personalized path, ages 2-8, curriculum areas, playful activities, no ads/subscriptions, teacher progress tools. Confidence: HIGH for extracted facts.
- Prodigy Math official page: https://www.prodigygame.com/main-en/ — standards-aligned adaptive math games, quests/battles/spells/rewards, teacher and parent progress roles. Confidence: HIGH for extracted facts.
- DreamBox Math official page: https://discoveryeducation.com/solutions/math/dreambox-math — K-8 math, real-time adaptive learning, embedded assessment, growth pathways, reporting. Confidence: HIGH for extracted facts.
- SplashLearn math games official page: https://www.splashlearn.com/math-games — preschool-grade 5 math games, standards-linked activities, personalized learning, fun rewards, reports. Confidence: MEDIUM-HIGH for extracted facts.
- Duolingo Math official page attempted: https://www.duolingo.com/math — page content was not extractable beyond generic “Duolingo” in this environment, so not used as evidence. Confidence: LOW.
- Lehrplan 21 official site attempted: https://www.lehrplan21.ch/ — WebFetch returned 403; use direct/manual official curriculum review before finalizing competency map. Confidence for project need comes from PROJECT.md, not source extraction.

---
*Feature research for: child-centered adaptive Swiss primary math learning app*
*Researched: 2026-05-17*
