# Pitfalls Research

**Domain:** Child-facing adaptive learning app with AI-generated Swiss primary mathematics tasks, Lehrplan 21 alignment, collection mechanics, privacy, and tablet-first UX
**Project:** MeinLernen
**Researched:** 2026-05-17
**Confidence:** MEDIUM-HIGH for AI quality, architecture, privacy, and child-safety pitfalls; MEDIUM for Swiss curriculum/legal details pending direct expert/legal review; LOW-MEDIUM for gamification research because accessible sources were limited in this run.

## Critical Pitfalls

### Pitfall 1: Letting AI create the curriculum or mathematical truth

**What goes wrong:**
The product promises Lehrplan 21-aligned grade 3-6 mathematics, but tasks drift into the wrong competency, wrong grade level, wrong prerequisite sequence, or mathematically wrong answer keys. A child practices incorrect procedures, parents lose trust, and the team cannot explain why a task was served.

**Why it happens:**
Teams use prompts like “create a grade 4 Swiss math exercise about horses” because it looks fast and impressive in demos. The model then implicitly chooses the skill, numbers, answer, difficulty, and explanation. That makes the LLM the source of truth instead of a curated curriculum and deterministic answer engine.

**How to avoid:**
- Make curated curriculum tables and task templates the control plane before any AI personalization ships.
- Store skill IDs, grade bands, prerequisites, allowed task types, parameters, solution models, and accepted answer formats as app-owned data.
- Let AI personalize only approved slots: scenario, objects, names, short wording, and optional hint phrasing.
- Recompute every answer from canonical parameters and reject content if generated text changes the mathematical problem.
- Start with a narrow validated slice of Lehrplan 21 math, not broad coverage.

**Warning signs:**
- Task records contain only prompt/output text and no canonical solution model.
- Engineers cannot answer “which skill ID and prerequisite does this task practice?”
- QA finds generated answers that are plausible but wrong.
- “Grade 3” tasks require concepts from grade 5/6 or introduce unplanned notation.
- Prompt tweaks are used to fix curriculum alignment instead of changing templates/validators.

**Phase to address:**
Phase 1: curriculum data model, skill map, task templates, deterministic answer checkers. AI generation must wait until this exists.

---

### Pitfall 2: Connecting AI personalization to the child flow before validation and publication gates exist

**What goes wrong:**
Unreviewed generated content reaches children: unsafe wording, stereotypes, scary themes, impossible questions, hidden model instructions, links, off-topic stories, or age-inappropriate language. A single incident can invalidate parent trust in the whole product.

**Why it happens:**
A live generation demo feels like the core innovation, so teams wire the LLM response directly into the mission UI. They treat schema validation as enough and postpone safety, age, curriculum, and provenance gates as “later hardening.”

**How to avoid:**
- Use a content state machine: `draft -> validation_pending -> approved | failed_validation -> served | quarantined | retired`.
- Never serve drafts. Learning API may return approved units only.
- Validate every AI output through schema, math invariance, curriculum alignment, age/language, safety, prompt-injection, and provenance gates.
- Pre-generate and cache approved variants so the child does not wait on raw model calls.
- Build a quarantine path from day one: parent/system flag immediately prevents future serving.

**Warning signs:**
- Mission API calls the LLM synchronously and renders the result.
- No `publication_state` or equivalent field on learning units.
- Failed generations are deleted instead of logged with failure reasons.
- No way to retire a bad unit already in circulation.
- QA relies on manually clicking through a few examples rather than golden validation tests.

**Phase to address:**
Phase 2: static approved learning loop; Phase 3: validation pipeline; Phase 4: AI personalization only after gates pass.

---

### Pitfall 3: Overtrusting LLMs for grading, feedback, or safety decisions

**What goes wrong:**
A child gives a correct answer and is marked wrong, receives confusing feedback, or is praised for a misconception. Worse, an LLM-generated explanation confidently teaches an invalid method. Over time, the app becomes pedagogically unreliable even if the UI is polished.

**Why it happens:**
LLMs are fluent and can evaluate natural language, so teams use them as graders or tutors for convenience. But primary-school math tasks usually have deterministic answer logic, accepted formats, and misconception patterns that should be explicit.

**How to avoid:**
- Grade with deterministic solution models, not an LLM.
- Represent accepted answers, units, tolerances, simplification rules, and partial-credit cases explicitly per task type.
- Use prevalidated feedback snippets and hint templates tied to misconception tags.
- If AI rephrases feedback, validate it and keep it short; never let it introduce new math claims unchecked.
- Add unit tests for answer checkers and golden tests for common mistakes.

**Warning signs:**
- Answer submission sends the child’s raw answer to an LLM asking “is this correct?”
- Feedback is not versioned or tied to a template/misconception.
- Same answer sometimes receives different grading.
- Feedback text is longer than the task or uses concepts not yet taught.
- Support/debug logs cannot reconstruct why an answer was marked correct/incorrect.

**Phase to address:**
Phase 2: answer engine, feedback engine, attempt ledger, and automated tests before adaptivity.

---

### Pitfall 4: Treating Swiss Lehrplan 21 alignment as marketing copy instead of product infrastructure

**What goes wrong:**
The app claims Swiss curriculum alignment but internally uses generic international math categories. Parents may initially accept the claim, but educators or informed parents will find gaps, incorrect terminology, wrong cycle assumptions, or missing competence areas. Scaling to cantons/languages later becomes a rewrite.

**Why it happens:**
Lehrplan 21 content is more cumbersome than generic grade-level math taxonomies. Teams postpone exact mapping and use “grade 3 fractions” style labels, assuming they can refine later.

**How to avoid:**
- Build an explicit curriculum model: competence area, competency, skill/objective, grade/cycle interpretation, prerequisite relationship, task type, and source notes.
- Treat the official Lehrplan 21 mathematics structure as a source to verify manually; do not rely on inaccessible snippets or model memory.
- Add internal review fields: source URL/document reference, reviewer, review date, confidence, canton/language notes.
- Use “Lehrplan 21-inspired/initial slice” wording until exact mapping has been reviewed by a Swiss educator.
- Prioritize depth and correctness in a small set of skills over shallow grade 3-6 coverage.

**Warning signs:**
- Database has `grade` and `topic` fields but no competency/source references.
- Product copy says “Lehrplan 21 aligned” while content team cannot show mapping evidence.
- AI prompts include “Lehrplan 21” but templates do not.
- Terms and examples feel German-generic rather than Swiss-local.
- Roadmap expands to all grade 3-6 topics before a reviewer has validated the first slice.

**Phase to address:**
Phase 1: curriculum modeling and expert review workflow; revisit in every content expansion phase.

---

### Pitfall 5: Collectibles become the product instead of learning

**What goes wrong:**
Children continue tapping to unlock cards but rush answers, guess, or select easy missions. The app optimizes completion and reward frequency rather than mastery. Parents eventually see it as a game that happens to contain math.

**Why it happens:**
Gamification metrics are easy to improve: more animations, streaks, badges, and rewards increase short-term clicks. Collection mechanics are also the stated design direction, so teams can overcorrect into reward-driven sequencing.

**How to avoid:**
- Let curriculum/progress choose the next skill; rewards must consume learning events after the fact.
- Award collectibles for meaningful learning actions: mission completion, retry persistence, improved accuracy, practicing a target skill, or mastering a misconception.
- Avoid random loot, scarcity pressure, streak loss, competitive leaderboards, and paid reward boosts.
- Track learning-quality metrics alongside engagement: accuracy after feedback, hint use, retry success, voluntary next mission starts, and frustration exits.
- Use collections as memory/progress artifacts, not behavioral pressure.

**Warning signs:**
- Children can unlock rewards by opening screens or guessing quickly.
- Product discussions focus on “more addictive” loops rather than comprehension.
- The next mission is selected to complete a collection set instead of a prerequisite path.
- Children repeat easy tasks for rewards and avoid challenging skills.
- Parents ask whether the app is actually teaching math.

**Phase to address:**
Phase 2: reward ledger and mission completion rules; Phase 5: motivation experiments only after learning metrics exist.

---

### Pitfall 6: Designing for parents, dashboards, or schools before proving the child loop

**What goes wrong:**
The team spends months building parent reports, teacher rosters, assignments, admin screens, or billing flows while the child experience remains shallow. The MVP validates adult interest but not whether a child voluntarily completes multiple learning units.

**Why it happens:**
Adult-facing features are easier to specify, easier to demo, and resemble established edtech products. They also feel commercially safer. But the stated MVP success metric is child voluntary continuation.

**How to avoid:**
- Define the MVP around the child loop: profile, mission, answer, feedback, progress, collection, voluntary next mission.
- Keep parent v1 to setup, consent/trust, and a minimal “what was practiced” view.
- Defer teacher/classroom, full parent dashboard, assignments, and advanced reports.
- Roadmap every feature against the question: “Does this help a child complete another high-quality learning unit without pressure?”

**Warning signs:**
- Parent dashboard has more screens than child mission flow.
- Teacher roles appear in the schema before the home-child loop is validated.
- Analytics emphasize parent logins but not child mission completion/return.
- The team cannot run an end-to-end child usability test without adult intervention.

**Phase to address:**
Phase 0/1 scope control; Phase 2 child loop validation; defer adult expansion to post-MVP.

---

### Pitfall 7: Collecting too much child data for personalization, analytics, or AI prompts

**What goes wrong:**
The app stores real names, photos, free-text interests, detailed behavioral profiles, raw prompts, raw child answers, and third-party analytics identifiers. This creates avoidable privacy risk, legal review friction, parent distrust, and operational burden if deletion/export is requested.

**Why it happens:**
Personalization teams assume more data improves adaptivity. Observability tools often capture full payloads by default. AI traces may store prompts containing child context unless explicitly redacted.

**How to avoid:**
- Use parent/guardian account ownership with pseudonymous child profiles.
- Store nickname/avatar, grade, coarse interest tags, progress, and attempts; avoid full name/photo/voice/free-text personal stories in MVP.
- Do not send raw child PII or unnecessary behavioral history to AI providers.
- Configure Sentry/Langfuse/analytics with PII scrubbing and minimal retention before child testing.
- Implement deletion/export paths and data-retention rules in the first schema.
- Get Swiss/EU privacy legal review before public launch, especially around profiling/adaptivity, subprocessors, and cross-border transfers.

**Warning signs:**
- Profile setup asks for full legal name, birthdate, photo, school, canton, and free-text hobbies without clear need.
- LLM traces include raw child prompts or identifiable profile data.
- Service role keys or broad database reads are used in client code.
- No data deletion story exists.
- Analytics vendors receive child-level event streams similar to marketing tracking.

**Phase to address:**
Phase 1: privacy-first data model, RLS, consent/setup, observability redaction; legal review before beta/public launch.

---

### Pitfall 8: Tablet-first UX is treated as responsive CSS only

**What goes wrong:**
The app technically fits on an iPad but feels hard for children: small tap targets, too much reading, keyboard-heavy answers, desktop navigation, tiny error states, hidden scroll, or fragile drag/drop. Children abandon not because math is too hard but because interaction is tiring.

**Why it happens:**
Teams build on desktop and shrink layouts later. Adult developers underestimate motor, reading, attention, and frustration differences across grades 3-6.

**How to avoid:**
- Design and test first at tablet sizes, including iPad Safari/WebKit.
- Use large touch targets, simple navigation, short prompts, visible progress, low typing burden, and interaction types suited to math.
- Provide hints, “I don’t know,” retry, and gentle recovery paths.
- Keep stories short; visual context should support the math, not become a reading test.
- Include Playwright tablet viewport tests plus real child usability sessions.

**Warning signs:**
- Most screenshots and QA are desktop Chrome.
- Children need parent help to find the next action.
- Long AI-generated story text precedes every math question.
- Numeric input is awkward on tablet or causes keyboard layout issues.
- Children repeatedly exit mid-mission after wrong answers or hints.

**Phase to address:**
Phase 2: child mission player and usability testing; revisit whenever new interaction types are added.

---

### Pitfall 9: Adaptivity becomes opaque, unfair, or pedagogically noisy

**What goes wrong:**
The app jumps difficulty too quickly, keeps children stuck in remediation loops, or personalizes based on noisy signals. Children feel punished for mistakes or bored by repeated easy tasks. Parents cannot understand progress.

**Why it happens:**
“Adaptive learning” is treated as an algorithmic feature rather than a set of conservative pedagogical rules. Early data is sparse, and mistakes/hints/time-on-task are interpreted too aggressively.

**How to avoid:**
- Start with transparent rule-based adaptivity: easier/similar/harder next mission based on recent accuracy, hint use, retries, and prerequisites.
- Separate confidence from mastery; do not infer stable ability from one mission.
- Add mastery summaries that can be explained internally and shown simply to parents.
- Provide escape paths: review, easier example, alternate context, or return later.
- Log adaptation decisions with reasons.

**Warning signs:**
- The system cannot explain why it chose the next mission.
- One bad session drops a child multiple levels.
- Children repeatedly receive the same failed skill without a different explanation.
- Progress percentages change dramatically from a handful of answers.
- Reward mechanics influence adaptive sequencing.

**Phase to address:**
Phase 4/5: after attempt/progress events are stable; use conservative rules before ML.

---

### Pitfall 10: No quality-incident operations for generated educational content

**What goes wrong:**
A wrong or unsafe task is reported, but the team cannot identify affected children, stop serving the unit, reproduce the generation, or fix the correct layer. Incidents turn into manual firefighting.

**Why it happens:**
MVPs often focus on creating content, not operating it. Audit trails, versioning, and review queues seem like back-office features until the first serious content issue occurs.

**How to avoid:**
- Store provenance for every generated unit: template version, prompt version, model, input constraints, validator version, validation report, approval state, and served sessions.
- Add a content flag/quarantine action before public beta.
- Keep generation failures; categorize reasons to improve templates and validators.
- Build an internal incident checklist: quarantine, assess affected attempts, correct template/validator/prompt, regenerate, revalidate, and communicate if needed.

**Warning signs:**
- Bad content can only be removed by deleting rows manually.
- Prompt/model versions are not stored.
- Generated text is overwritten in place without history.
- Parent feedback cannot be linked to a unit version.
- No one owns content quality operations.

**Phase to address:**
Phase 3: validation/audit; Phase 6: quality operations dashboard before broader launch.

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Prompt-only curriculum generation | Fast demo content | Wrong alignment, untestable scope, educator distrust | Never for child-facing content |
| Serving generated content without approval state | Faster AI demo | Unsafe/incorrect content can leak to children | Never after internal prototype |
| One `progress` row overwritten per child | Simple implementation | Cannot debug mastery, rewards, or incidents | Acceptable only with append-only attempt events also stored |
| Generic `topic` labels instead of curriculum skill IDs | Faster seed data | Rework when Lehrplan mapping is validated | Only for throwaway prototype, not MVP schema |
| Raw observability payloads | Easier debugging | Child privacy exposure in logs/vendors | Never for real child testing |
| Rewards hard-coded in UI | Fast collection demo | Inconsistent unlocks, hard to audit or reverse | Only for visual prototype; MVP needs reward ledger |
| Desktop-first component library defaults | Faster UI assembly | Child tablet UX feels adult and clumsy | Parent/admin screens only, not mission player |
| Live LLM call per task screen | Simple architecture | Latency, cost, failure, unvalidated output | Never in child flow unless returning already-approved content |
| Broad grade 3-6 coverage before deep validation | Impressive marketing | Shallow quality, many hidden gaps | Avoid; ship narrow validated slice |

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| LLM provider | Sending child profile, raw interests, attempts, and free text directly to the model | Send only minimal structured context: grade band, allowed interest tag, skill ID, template constraints; redact and log safely |
| Vercel AI SDK / structured output | Assuming schema output means content is safe | Treat schema as the first gate only; still run math, curriculum, language, safety, injection, and provenance checks |
| Supabase | Relying on app code authorization while exposing broad client queries | Enable RLS before launch; parent can access only owned child profiles; service role server-only |
| Prisma + Supabase | Forgetting RLS/service-role boundaries when using ORM | Keep server-only DB access explicit; test policies separately; do not bypass privacy boundaries accidentally |
| Sentry | Capturing request bodies, profile fields, or child answers | Configure PII scrubbing, sampling, and allowlisted metadata before child testing |
| Langfuse/LLM tracing | Storing full prompts containing child context | Trace prompt/template/model versions and redacted variables; avoid raw child identifiers |
| Analytics | Installing marketing analytics in child flow | Use minimal aggregate product metrics; no ad tracking, retargeting, or social pixels |
| Stripe | Putting subscription prompts or upsells in child experience | Keep billing entirely in parent/guardian area |
| PWA/offline | Caching stale or retired learning units | Do not add offline-first until necessary; if added, include content version invalidation and sync conflict handling |

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Generating tasks synchronously when a child starts a mission | Slow starts, timeouts, child abandons | Pre-generate approved unit cache; return fallback approved unit | Breaks even with dozens of concurrent children or model latency spikes |
| Validating only at serve time | Mission start latency and inconsistent failures | Validate on generation; serve approved content only | Breaks when content volume grows beyond manual checks |
| No AI cost controls | Unexpected bills, throttling | Cache by skill/interest/template, rate limit, batch generation jobs | Breaks during beta if children replay missions often |
| Event table without summaries | Slow home/progress screens | Append events plus materialized progress summaries | Breaks around thousands of attempts per child cohort |
| Large animated reward assets | Stutter on tablet Safari | Optimize assets, respect reduced motion, test WebKit/iPad | Breaks immediately on older tablets |
| Long missions | Drop-offs, fatigue, parent interruption | 5-10 minute missions with resumable state | Breaks in first child usability tests |
| Broad curriculum expansion | QA backlog exceeds team capacity | Expand only after validator coverage and review workflow are stable | Breaks once moving beyond first few template families |

## Security and Privacy Mistakes

Domain-specific issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Client-side AI provider calls | API key leakage, uncontrolled child data transfer | Server-only AI adapters, redaction, rate limits, logging |
| Service role key in browser or edge-exposed client bundle | Cross-family child data exposure | Server-only secrets; RLS; automated secret scanning |
| Raw child PII in logs/traces | Privacy breach and vendor exposure | PII scrubbing, pseudonymous IDs, short retention |
| No deletion/export model | Legal/trust failure when parent requests deletion | Data retention/deletion design in Phase 1 schema |
| Open child-to-AI chat | Unsafe content, personal disclosure, moderation burden | No open chat in MVP; constrained tasks/hints only |
| Social/leaderboard features | Child privacy, comparison pressure, moderation burden | Personal progress and collections only |
| Cross-border processors ignored | Swiss/EU compliance risk | Processor inventory, DPAs, legal review, regional settings where possible |
| Adaptive profiling treated as harmless | Potential high-risk processing and trust issue | DPIA-style review, transparency, data minimization, explainable rules |
| Content injection through AI output | Unsafe links/instructions displayed to child | Reject links, code, model instructions, and meta-prompt language |
| Parent account takeover not considered | Unauthorized access to child profiles | Strong auth defaults, email verification, session controls, monitoring |

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Long story wrappers for every problem | Reading load masks math ability | One short contextual sentence plus clear math prompt |
| Too many choices on child home | Decision fatigue and parent help needed | One recommended mission, one collection entry, one continue action |
| Shame-based error feedback | Avoidance, frustration, lower confidence | Gentle feedback, second tries, hints, “not yet” language |
| Tiny adult controls | Mis-taps on tablet | Large touch targets and child-specific input components |
| Keyboard-heavy math input | Friction on iPad | Number pads, manipulatives, multiple choice, drag/drop where appropriate |
| Reward animation after every answer | Distracts from thinking | Celebrate mission milestones and meaningful progress |
| Parent setup done without child participation | Child feels assigned homework | Parent sets boundaries; child chooses avatar/interests |
| No stuck path | Child quits when blocked | Hint, example, easier follow-up, skip-with-explanation |
| Same interest theme repeated endlessly | Personalization becomes stale | Rotate within approved interest tags; allow child to update interests |
| Progress shown as grades/percentages only | Pressure and comparison | Use skill growth, collection completion, and “what I practiced” summaries |

## “Looks Done But Isn't” Checklist

Things that appear complete but are missing critical pieces.

- [ ] **AI task generation:** Often missing deterministic math invariance checks — verify generated text preserves canonical numbers, operation, and answer.
- [ ] **Lehrplan alignment:** Often missing source-backed competency mapping — verify every task has skill ID, grade/cycle interpretation, and review status.
- [ ] **Child profile:** Often collects too much personal data — verify every field has an MVP purpose and deletion path.
- [ ] **Rewards:** Often unlock from shallow actions — verify every collectible maps to a learning event and does not drive sequencing.
- [ ] **Feedback:** Often sounds friendly but teaches too much or the wrong concept — verify age, length, and prerequisite fit.
- [ ] **Tablet UI:** Often passes responsive checks but fails child use — verify with iPad/WebKit and real child sessions.
- [ ] **Validation pipeline:** Often has schema validation only — verify math, curriculum, language, safety, injection, and provenance gates.
- [ ] **Privacy:** Often says “no PII” while logs contain prompts/profile data — verify Sentry/Langfuse/analytics payloads.
- [ ] **Progress:** Often shows completion but not mastery evidence — verify attempts, hints, retries, misconceptions, and mastery reasons are stored.
- [ ] **Incident handling:** Often can delete bad content but not audit it — verify quarantine, affected-session lookup, and version provenance.
- [ ] **Adaptivity:** Often claims personalization but uses one score — verify rule explanations and conservative thresholds.
- [ ] **Parent trust view:** Often becomes a dashboard project — verify it stays minimal and supports child-loop validation.

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Wrong math or answer key served | HIGH | Quarantine unit; identify affected children/sessions; correct template/checker; regenerate; revalidate; decide whether parent communication is needed |
| Unsafe/generated inappropriate text | HIGH | Retire unit and related prompt version; inspect logs; add safety rule; sample adjacent content; pause generation for affected template family |
| Curriculum mapping found inaccurate | MEDIUM-HIGH | Mark affected skills unverified; update mapping; migrate task links; re-review published units; adjust product copy if needed |
| Child privacy data overcollection | HIGH | Stop collection; delete unnecessary fields/logs if possible; update privacy notice; reconfigure vendors; legal review |
| Rewards causing guessing | MEDIUM | Change reward rules to require effort/mastery signals; adjust mission sequencing; analyze accuracy before/after reward changes |
| Tablet UX failing child tests | MEDIUM | Reduce text and choices; rebuild mission components; retest with iPad/WebKit; prioritize input friction fixes |
| Adaptivity too aggressive | MEDIUM | Freeze to simpler rules; add minimum evidence thresholds; restore child to appropriate skill band; log decision reasons |
| No provenance for historical generated content | HIGH | Stop serving untraceable units; rebuild approved library from templates; add provenance fields before re-enabling generation |
| AI cost/latency spike | MEDIUM | Disable live generation path; serve seed library; batch pre-generation; add cache and rate limits |

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| AI creates curriculum/math truth | Phase 1: curriculum and template foundation | Every task has skill ID, template ID, canonical solution, tests |
| AI served before validation | Phase 3 before Phase 4 | Drafts cannot be returned by Learning API; approval state enforced in tests |
| LLM as grader | Phase 2: static learning loop | Answer checker unit tests cover correct, incorrect, partial, and edge cases |
| Weak Lehrplan 21 alignment | Phase 1 and each content expansion | Expert/manual review status exists for each skill slice |
| Collectibles overtake learning | Phase 2 rewards, Phase 5 experiments | Rewards derive only from learning events; guessing does not optimize unlocks |
| Adult dashboards before child loop | Phase 0/1 scope control | MVP success metric is child mission continuation, not parent report usage |
| Too much child data | Phase 1 privacy model | Data inventory, RLS tests, redacted logs, deletion/export path |
| Not tablet-first | Phase 2 mission UI | Playwright iPad/WebKit tests plus child usability observations |
| Opaque adaptivity | Phase 5 adaptive sequencing | Next-mission decisions logged with reason and minimum evidence thresholds |
| No quality operations | Phase 3 audit, Phase 6 ops | Quarantine/retire workflow and affected-session lookup tested |

## Recommended Roadmap Guardrails

1. **Do not connect AI to child-visible content until the static loop and validation gates are complete.** The MVP can start with hand-authored approved units and still validate the child loop.
2. **Treat curriculum, validation, and privacy as Phase 1 infrastructure, not later polish.** These are the trust boundaries for a child-facing AI learning product.
3. **Use a narrow content slice to prove quality.** A small number of excellent, audited grade 3-6 math missions is more valuable than broad unverified coverage.
4. **Measure voluntary continuation together with learning quality.** Mission completion alone is insufficient; track accuracy, retry success, hint patterns, frustration exits, and next-mission starts.
5. **Keep the child experience free of adult commercial pressure.** Billing, subscription, parent reports, and future school administration must stay outside the core child mission flow.

## Sources

- Project context: `/Users/admin/.planning/PROJECT.md` — HIGH confidence for MVP scope, Swiss market, child-centered success metric, hybrid generation, and quality boundaries.
- Stack research: `/Users/admin/.planning/research/STACK.md` — HIGH confidence for recommended technical controls: Next.js/Supabase, server-only AI, Zod validation, RLS, audit logs, privacy minimization.
- Feature research: `/Users/admin/.planning/research/FEATURES.md` — MEDIUM confidence for table stakes, differentiators, anti-features, and competitor norms.
- Architecture research: `/Users/admin/.planning/research/ARCHITECTURE.md` — MEDIUM confidence for modular monolith, content state machine, validation gates, event ledger, and anti-patterns.
- OWASP Top 10 for LLM Applications: https://owasp.org/www-project-top-10-for-large-language-model-applications/ — HIGH confidence for prompt injection, insecure output handling, sensitive information disclosure, and overreliance risks.
- NIST AI Risk Management Framework: https://www.nist.gov/itl/ai-risk-management-framework — HIGH confidence for structured AI risk management and trustworthy AI design/evaluation framing.
- UNICEF Policy Guidance on AI for Children: https://www.unicef.org/globalinsight/reports/policy-guidance-ai-children — MEDIUM confidence; source page access was blocked in one fetch attempt but remains the relevant authoritative child-rights AI guidance to review in a safety phase.
- Swiss FDPIC / Federal Act on Data Protection overview: https://www.edoeb.admin.ch/edoeb/en/home/datenschutz/grundlagen/ndsg.html — MEDIUM-HIGH confidence for Swiss privacy principles: information duties, high-risk processing/DPIA, subprocessors, cross-border transfers, security, and enforcement.
- Designing for Children’s Rights: https://d4cr.org/ — MEDIUM confidence for child-centered design principles: best interests, safety, wellbeing, flourishing, ethical defaults, and age-appropriate guidance.
- Common Sense Education article page attempted: https://www.commonsense.org/education/articles/4-best-practices-for-designing-educational-games — LOW-MEDIUM confidence; accessible extraction exposed only limited visible themes around problem-solving, curiosity, reflection, and minds-on learning.
- Lehrplan 21 official site: https://www.lehrplan21.ch/ — LOW-MEDIUM confidence in this research run because direct fetch returned 403; exact mathematics competency mapping requires manual official review during Phase 1.

---
*Pitfalls research for: MeinLernen child-centered adaptive Swiss primary math learning app*
*Researched: 2026-05-17*
