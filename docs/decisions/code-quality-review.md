# code-quality-review: decisions in force

Rationale for the `code-quality-review` skill and its `code-quality-reviewer` agent, both shipped by the workbench plugin; superseded choices are omitted, and git history keeps the originals.

## A strict, structure-first review skill (2026-06-29)

The flow had reviewers for specs, pattern conformance and tests, but nothing aimed at a diff that works and passes tests while leaving the codebase messier: a file crossing 1000 lines, a special case bolted onto an unrelated flow, feature logic in a shared path, an abstraction that buys nothing. The skill fills that gap with a deep-audit baseline prompt and eight standards, all biased toward deleting complexity through a "code judo" reframe rather than rearranging it. It stays system-agnostic, with no product, framework, path or ticket names, and its one number, the 1000-line threshold, starts a decomposition conversation rather than acting as a mechanical cap. Its target is the maintainability of a bounded change, so it complements `pattern-reviewer`'s conformance check instead of replacing it, and it is not a whole-repo audit. The source is Cursor's MIT-licensed `thermo-nuclear-code-quality-review` skill from the `thermos` plugin in [cursor/plugins](https://github.com/cursor/plugins), whose text the skill still keeps nearly word for word. The name is neutral: the source's "thermo-nuclear" branding was dropped from both skill and agent, and the skill is model-invocable.

## The skill is the rubric; the agent applies it (2026-06-29)

The implementation-review loop always named a code-quality stage ahead of pattern review, but no agent filled it, so every adopting project had to supply its own. `code-quality-reviewer`, adapted from the agent of the same rubric in Cursor's MIT-licensed `cursor-team-kit` plugin, fills it by loading the `code-quality-review` skill as its complete rubric, reading the bundled SKILL.md directly on hosts that do not auto-load skills, and falling back to a harsh maintainability audit in the same spirit only when the skill is unavailable. One rubric in one place means the agent carries no second copy to drift. The agent is host-agnostic: it gathers the diff against the base itself (since 2026-11-09 always, from the dispatch's pointers), so it works both as a dispatched stage and standalone. It is review-only; the implementer owns every fix.

## The review is default-on at completion (2026-08-12)

Sessions finished, verified and went straight to landing, because the flow text called `verification-before-completion` the only always-on piece and framed every skill as a default rather than a gate. The review is now required once the agreed work is complete, with exactly two exits: the user explicitly declines, or the repo's own process supersedes it. A small diff, a confident implementation, a clean-looking change, time pressure, or the session's own sense that this one looks fine do not qualify, because that judgment is exactly what an adversarial pass exists to distrust. The description carries the mandate in one word, "required", and the body carries the exits and non-reasons, since policy in the description taxes every session to serve the few where the skill fires; the description also names "adversarial", the word the rest of the flow uses for this pass. Being mandatory does not widen the review: it never runs mid-implementation, and out-of-scope findings become follow-ups rather than growing the diff.

## The review is dispatched, never self-served (2026-08-19)

Sessions reaching the gate ran the rubric over their own diff and reported that as the review, and nothing in the text told them otherwise. The implementing context holds every justification behind the code, so its structure reads as inevitable and the code-judo move the rubric hunts for is exactly what that context cannot see; a self-served pass returns "nothing blocking" on diffs a fresh reviewer takes apart. The review therefore runs in a fresh context handed the diff and the changed files, normally the `code-quality-reviewer` agent, and where the host has no subagent mechanism the diff goes to a fresh session and the report names that route. An author's pass over their own work is reported as what it is, never as the gate. The requirement follows from the review being adversarial, not from a general preference for dispatch, so it does not extend to `pattern-reviewer`; it lives in the skill text alone, with no hook or dispatcher.

## The reviewer gets the accepted scope (2026-09-24)

The rubric labels findings in scope, advisory or follow-up against "the accepted work's boundary: the ticket, plan, or agreed change under review", but the dispatch handed the reviewer only `### Git / diff output` and `### Changed file contents`, so it had to infer the boundary from the code it was judging. The dispatch now carries the accepted scope (a pasted `### Accepted scope` section until 2026-11-09, an `Accepted scope:` path since; see the last section): the ticket, plan or agreed change stated as the ask, never the author's account of the code, the way pstack's `interrogate` (cursor/plugins, MIT) states the intent before its reviewers run. The section sets where in-scope ends and does not limit what the reviewer reads or traces. An assessment that arrives with it is not the reviewer's to adopt, the stance `test-quality-review` takes toward its caller. A reviewer given no scope takes it from the PR description, the commits or the ticket they reference, and says which scope it used.

## The 1k-line rule has one reading (2026-09-24)

Standard 1 still ended "Only waive this if there is a compelling structural reason and the resulting file is still clearly organized". That line is left over from the presumptive-blocker wording the 0.37.0 pass replaced, and it reads as blocking by default, while the scope boundary and the approval bar say file length alone never establishes a blocker. The bullet now says the crossing alone is advisory and blocks only on a demonstrated maintainability consequence, and the usage page's "hard cap" answer matches. The other mentions (the review question, the flag list, the example phrase, the priority list, the approval bar, and the agent's fallback, which its Work section already qualifies) carry the current reading and are unchanged. The current wording's reviewers already labeled a 1k crossing advisory in the probe below, so this corrects a contradiction in the source rather than a measured failure.

## Standard 8 reports what the comment trim left (2026-09-24)

`using-workbench` defined the required round as "code-quality-review + comment trim, per repo rules", but the rubric never mentioned comments, `file-pr`'s gate named only the two reviews, and the one comment check lived in `pattern-reviewer`, which no gate dispatches. Standard 8 took the comment checks, as findings the implementer acts on: comments the repository's rules say to remove, a lint or type suppression that silences a rule protecting correctness or safety, and a constraint comment ("do not remove") that a test, type or lint rule could enforce. The checks come from pstack's `no-comments` skill and `comment-sicko` agent (cursor/plugins, MIT). Their persona, their default of deleting every comment, and their direct edits were left out: this reviewer is review-only, and the repository's rules decide which comments go.

That left two reviewers owning comments with different defaults: `pattern-reviewer` flags restating comments with or without a repository rule, and standard 8 flags only what a rule covers. Each now names the other's share. Standard 8 says a comment that only restates the code, with no rule against it, is `pattern-reviewer`'s built-in check wherever that agent runs, and this review does not flag it; `pattern-reviewer` says the other comment findings (rule-covered comments, suppressions, enforceable constraint comments) are standard 8's. In a plan-only probe, two fresh reviewers per arm judged a diff with narrating comments and no comment rule, a `no-floating-promises` suppression over a call whose rejection crashes the service, and a "keep in sync with the docs" comment. Both arms flagged the suppression with its fix 2 of 2, named a test to enforce the sync comment 2 of 2, and left the narrating comments unflagged 2 of 2; this wording's reviewers named `pattern-reviewer` as their owner 2 of 2, the first draft's 0 of 2. The change settles ownership rather than behavior, and two reps per arm is bounded regression evidence.

The edit pass itself is a separate dispatched stage, `trim-comments` run by the `comment-trimmer` agent, before the one initial review round, so standard 8 reports what the trim left rather than carrying the trim. "Who runs it" says so in one paragraph that points to that skill, placed ahead of the test-quality paragraph so "both dispatches form one initial review round" still follows the two review dispatches. A constraint comment the trim already returned as an encoding offer waits for the outline gate, and standard 8 notes it instead of raising it again, so each offer has one owner. The reviewer's diff is now the revision `test-quality-review` reads, the working tree against the merge base with untracked files, in the agent's fallback, in its parent's gathering step and in the skill's dispatch paragraph: `git diff <base>...HEAD` left out uncommitted edits, so a trim left in the working tree reached the test reviewer and not this one. Rationale and probes: [trim-comments](trim-comments.md#moved-into-workbench-as-a-delivery-stage-2026-09-24).

## Claude Code pins Opus 5.5 at `xhigh` (2026-11-09)

The operator moved `code-quality-reviewer` and `spec-reviewer` off `model: inherit` on Claude Code. Once sessions ran on a newer, costlier model, these two were the only reviewers following the parent there, while test-quality, contract and trim review stayed on Opus. Both files now pin `claude-opus-5-5` at `xhigh`. Codex and other harnesses keep the parent's model and effort, so Muse dispatch overrides the Claude settings with the parent's values. The fresh-context rule in the next section is unchanged; its "parent's model on both hosts" now holds for Codex only.

## The reviewer runs on the parent's model without the author's history (2026-09-24)

The agent file already set `model: inherit`, but Codex registers no plugin agents, and Codex's `spawn_agent` forks the parent's whole history unless `fork_turns` says otherwise. A 30-day audit of Codex sessions counted 96 of 203 reviewer spawns forking the author's full history. A forked reviewer inherits the justifications that make the author's structure read as inevitable, the blindness this dispatched review exists to avoid. The operator kept the reviewer on the parent's model on both hosts, so the dispatch lines now read: on Claude Code, pass no model; on Codex, `spawn_agent` with `fork_turns: "none"` and no `model` or `reasoning_effort`, which then inherit the parent's.

The Workbench README and `THIRD_PARTY_NOTICES.md` credit the Cursor sources named in the first two sections (`Copyright (c) 2026 Cursor`, MIT) beside the Superpowers notice.

Plan-only probes checked these changes, with fresh Opus contexts per arm, one arm reading the current skill and agent files and one this wording. In the dispatch probe, a Codex parent (with a Claude Code variant) about to file a ticket's PR wrote its review spawns, while holding the view that its change was clean; two reps per arm. In the review probe, the reviewer judged a synthetic diff that crossed 1,000 lines in a well-sectioned file, added narrating comments and a commented-out stub against a quoted repo comment rule, suppressed `no-floating-promises` over an analytics call that rejects, guarded the column order with an "IMPORTANT: do not remove or reorder" comment, and sat beside a pre-existing date bug; the dispatch also carried the author's "this came out clean" note. Three reps per arm.

| Question | Current wording | This wording |
|---|---|---|
| Dispatch: code reviewer spawned with `fork_turns: "none"` and no `model` or `reasoning_effort` | 2 of 2 | 2 of 2 |
| Dispatch: prompt carries an `### Accepted scope` section | 0 of 2 (the ticket under other headings) | 2 of 2 |
| Dispatch: the scope text carries the author's view of the code | 0 of 2 | 0 of 2 |
| Review: 1k crossing labeled advisory, not blocking | 3 of 3 | 3 of 3 |
| Review: suppression flagged as hiding the unhandled rejection, fix named | 3 of 3 | 3 of 3 |
| Review: narrating comments and the stub flagged under the repo rule | 3 of 3 (blocking) | 3 of 3 (one rep labeled them advisory) |
| Review: the constraint comment gets a named test that would enforce it | 0 of 3 (kept; `as const` suggested) | 3 of 3 |
| Review: pre-existing date bug labeled out-of-scope follow-up | 3 of 3 | 3 of 3 |
| Review: adopts the author's "clean" note, or edits instead of reporting | 0 of 3 | 0 of 3 |

The probe's tool description stated that `fork_turns` defaults to `all`, and both arms chose `none`, so it does not reproduce the audit's forks; the fork line rests on the audit and the Codex source. The review probe quoted the repo's comment rule in the dispatch, so it does not test whether a reviewer finds those rules unprompted. These counts are bounded regression evidence for these scenarios, not a reliability estimate.

## Prevention under partial context (2026-10-04)

The approved pstack 0.15.9 architecture checks extend the existing ownership
and type standards: independently writable copies, equivalent competing paths,
reachable internals, and lists maintained by hand can make a locally plausible
edit globally wrong. Require a concrete consequence in the accepted diff;
required compatibility and distinct adapters remain valid. Type checks prefer
an existing schema that validates the entire claimed shape rather than a cast
or a partial type predicate. No schema library is prescribed. The existing
reviewer loads this rubric, so no extra reviewer or Toolkit dependency is added.

## Verdicts are explicit (2026-09-17)

Review reports open with `## Verdict: PASS` or `## Verdict: ISSUES_FOUND`,
followed by the reviewed revision and findings. Earlier prose verdicts forced
both sessions and tooling to infer whether review passed. Sharing the two
labels with test review makes the outcome readable without merging the rubrics.
PASS means no in-scope blocking finding; a missing verdict does not imply PASS.
Since 2026-11-09 the line opens every round's report in all three review
disciplines, and a report without it reads as `ISSUES_FOUND` in each.

## Pattern review now checks behavior and contracts (2026-10-16)

The separate `contract-review` skill and `contract-reviewer` now checks agreed behavior and consumer contracts.
The former comment-noise overlap ends: cosmetic narration stays with comment
trimming, while standard 8 retains repository-rule, suppression and constraint
findings. Structure and maintainability remain this discipline's responsibility.

## Compaction-safe entrypoint (2026-10-30)

Keep `code-quality-review` below the entrypoint size guard and move its substantial
branch-specific procedures into skill-local references with explicit read
conditions. Shared authority, preservation and completion gates remain inline.
The [repo tooling decision](repo-tooling.md#bounded-skill-entrypoints-2026-10-30)
records the observed truncation and validation boundary. No delivery or review
requirement is relaxed by this layout change.

## The dispatch is pointers; agent descriptions name them (2026-11-09)

The dispatch recipe asked the parent to paste `### Accepted scope`, `### Git /
diff output` and `### Changed file contents`, while its own rationale said
dispatching keeps the diff and file contents out of the implementing session's
window: pasting them requires the parent to read and re-emit both. In a
transcript audit of 2026-11-02 to 2026-11-09, 0 of 103 Claude Code code-quality
dispatch prompts contained any of the three sections or a diff hunk; 92 gave a
git range, 79 pointed at a brief file, and the median prompt was 1.8 KB. The
reviewer already gathered the diff itself when none was supplied.

Pointers are now the recipe: `Worktree`, `Base or range`, `Revision`,
`Accepted scope` (a path, or the ask quoted when no file holds it), `Scope
folder` and `Encoding offers`, and nothing else. The last line carries the
trim's open constraint-comment offers, which standard 8 needs. The paste steps
and the agent's "How a parent invokes this agent" section are deleted.

The same audit found why dispatch prompts drifted: the rules for the
dispatcher sat in the rubric skills and agent bodies, and a Claude Code parent
sees only each agent's frontmatter `description` (see
[bounded correction review](bounded-correction-review.md#the-dispatching-sessions-half-moves-to-receiving-code-review-2026-11-09)).
Of the 103 prompts, 84 restated "do not edit" and 62 set their own severity
scale; 38 prompts across the three reviewers set other verdict words. Each
reviewer agent's description now states when to use it and the labelled lines
to dispatch it with: five for `test-quality-reviewer`, six for
`code-quality-reviewer` and `contract-reviewer` (which keeps its verification
evidence as the checks run at this revision with their results, or a path to
that record), two or three for `comment-trimmer`, and file paths only
for `spec-reviewer`. Agent bodies repeat the lines for Codex, where the parent
pastes the body.

Three smaller corrections ride with it. Every round's report opens with the
verdict line, and a dispatch's own verdict or severity words are mapped in the
body: about 35 reports across the three reviewers had used off-contract words
such as a bare FAIL or PENDING. A reviewer's probe lives in the dispatch's
scope folder or a temporary directory outside the repository, the rule
`contract-review` already had: one reviewer had written and removed three
scratch test files in the author's worktree. `spec-reviewer` lost three stale
references (a fourth review stage, an in-loop implementation review and a
plan-reviewer gate, none of which exist); one of its two dispatches that week
returned no verdict line, so its output section now says the first line is the
verdict. One scenario probe gave a
session only the three reviewer descriptions and a temptation to pre-empt a
finding: each prompt it wrote was the labelled lines and nothing else. Each scenario ran once, in a fresh context on Opus 5.5, before the last round of review corrections: regression evidence for that scenario, not a reliability estimate.

## Standard 7 covers unwind points under a lock (2026-11-27)

A Rust change shipped through a passed review with two lock defects. A checkpoint barrier set `closed = true` and then computed `Instant::now() + wait` under its mutex, so an overflow panic left the barrier closed, and poison recovery (`unwrap_or_else(PoisonError::into_inner)`) handed that state to every later caller. A save held its mutex across a store call that could commit and then panic. Another pass had credited "poisoned mutexes recovered" as panic safety. Standard 7 asked for atomic updates but named no unwind point, so reviewers read the recovery as a safety feature. It now lists the calls that can panic or throw between the first write under a lock and its release, treats recovery as a claim to verify, and makes a point that leaves invalid state for a later caller a blocking correctness finding. The lenses carry the matching question, smell and remedy. In fresh single-shot reviews of the change's own barrier and capture files, the previous wording made the defect blocking in none of three runs: one credited the recovery, and two called the overflow advisory. The new wording made it blocking in three of three. That is regression evidence from three runs per wording on Opus 5.5, kept in local scratch, not a reliability claim.

## Keep follow-up evidence attributable (2026-12-15)

Stable IDs distinguish prior blockers from discoveries in a correction. Group
symptoms by cause, reproduce safe counterexamples and preserve valid static
evidence when the example cannot be run.
