# test-quality-review

[Canonical skill](../../plugins/workbench/skills/test-quality-review/SKILL.md)

## What it does

This skill reviews implemented test code for **trustworthiness**: whether each test protects the behavior it claims to protect. It reads the tests with the production code they exercise, because **"a test that compiles, runs green, and asserts almost nothing passes every other review gate."**

It is **dispatched, never self-served**: the `test-quality-reviewer` agent runs it as a separate Opus 5.6 agent at `xhigh` effort on Claude Code or `gpt-6.2-sol` at `xhigh` reasoning effort on Codex, spawned without your session's history (on Antigravity, the parent's model; the host's default model elsewhere). A change review returns `PASS` or `ISSUES_FOUND`; other requests get prioritized findings or a testing recommendation. The implementer owns fixes and permanent tooling changes.

## When to reach for it

It runs when a full change to production logic or tests is implemented, verified, and ready for delivery, in its own test-scoped prompt. Edits and intermediate checkpoints do not trigger it. Reach for it directly to audit existing tests or get a testing recommendation: give it the question or target, plus the base branch when known.

| The problem | The skill |
| --- | --- |
| A finished diff changes logic or tests | `test-quality-review` |
| Do the tests in this folder catch regressions? | `test-quality-review`, with the folder and question |
| What testing posture should this project adopt? | `test-quality-review`, with the project's risks |
| How should I write the tests in the first place? | [test-driven-development](test-driven-development.md) |

## The rubric

**Checklist.** Trivially-passing setup, weak or absent assertions, tautological or saturated mocks, wrong-path testing, missing edge cases (including the largest value a caller can pass), fault fixtures that never land an effect (no fault applies the effect and then fails, times out or panics), brittle coupling, non-determinism, and test-code complexity. Mutation runs cannot find an untested caller extreme or a fault the fixtures never inject, because mutants change code, not faults or inputs. A finding names a concrete way the test fails to protect its claimed behavior.

**Scope.** Mutate changed production behavior and the functions behind changed
test cases, including protection lost through a removed assertion. A pure move
keeps only changed wiring in scope. Pre-existing gaps remain strategy notes;
test files and their helpers are not mutation-tool targets.

**Execution.** The reviewer uses qualified framework runners where available,
or a focused command fallback with coverage limits disclosed. Setup and runs
stay in one disposable copy, with supported isolated runtime data and config
roots verified before writes. Source isolation alone does not protect app data.
The [canonical rubric](../../plugins/workbench/skills/test-quality-review/SKILL.md)
owns exact tool recipes, estimates, budgets, and reuse requirements.

**Limits.** Initial rounds have a thirty-minute ceiling including setup;
follow-ups have fifteen and cover the correction delta. Campaigns run one at a
time on the host, in arrival order: the reviewer launches each one through the
bundled slot helper, which queues it and waits, up to fifteen minutes outside
the budget, for campaigns ahead of it, including ones another session started
without the helper. A listing that executes no mutant, such as
`cargo mutants --list`, takes no slot. A session runs at most two test-quality
reviewers at once; every session on the host shares the one slot, so reviewers
from other sessions lengthen a wait and never count toward the two. The reviewer
waits for the helper's own exit, never for a line in a log. The review's
disposable copy gets a new, absence-checked path, and follow-up rounds reuse it
while it exists. A reviewer that passes removes its copy; on any other verdict
the report's `Disposable copy:` line gives the path, and the session removes it
when the review ends without another round.

**Containment.** Every run of mutated code, by a tool or by hand, goes through
the same helper. On macOS the kernel then refuses any signal to a process outside
the run's sandbox, so code that kills or recovers processes is mutated like any
other. Unmutated tests need no containment. A server that already runs outside,
such as Docker or tmux, is not contained: tests that use one need a private server
started inside the run. The helper does not contain signals on other systems and
says so (`contained: none`); mutate process-handling code there in a container or
VM. It limits signals only, not files or network.

**Reuse.** Completed scope is not rerun under another runner. Unsupported syntax,
slow tests, and parsed behavior tools cannot mutate use the rubric's bounded
fallbacks. Hand-applied defects need an inspected production diff and unchanged
test expectations before a failure counts.

| Result | What it means for the review |
| --- | --- |
| Behavioral survivor or newly lost protection | Issue with the assertion needed to catch it |
| Equivalent mutant or irrelevant wording change | Observation |
| Partial run or uncertain timeout | Scope and reason disclosed in strategy notes; no waiver or extension |
| The slot never came within the wait limit | Uncovered scope is `partial`; when nothing ran at all, `blocked: host busy` with the minutes waited, which asks for no code change and a later round carries |
| Required run blocked after bounded setup | `ISSUES_FOUND`, with attempts, remaining work and the command; the next review round runs it, not the implementer |
| Code this host cannot build | `blocked` with the platform and a capable host's command. A session already authorised to use such a host runs it there and returns the run id for a follow-up round to judge; otherwise it stays open until the user supplies a host or waives the run |
| The dispatch banned or narrowed scope and cited no user instruction or repository rule | The reviewer runs it contained and quotes the ban as `ban not applied`; nothing is held. Wait or budget numbers in a dispatch are not applied |
| The dispatch named a build lock, queue or memory floor | Followed; scope it kept from running is `partial` with the limit quoted, or `blocked: host busy` when nothing ran |
| macOS could not contain the run | `blocked: signals not contained` with the reason; the command never runs without the helper |
| Run waived by the user or a superseding repository rule | Explicit waiver, not a passing run |
| Unresolved writes outside the review's isolated state | Preservation gap and `ISSUES_FOUND` |

Known loop or hit-limit evidence can support timeout detection; unexplained
deadlines are not assertion kills. Saved results require unchanged relevant
inputs and explicit fresh/reused counts. A restart does not renew the budget.

**Judgment.** Mutation score and coverage are evidence, not pass thresholds.
Property-style checks matter where examples cannot cover the risk. The report
names concrete defects, protected behavior, runner limits and preservation.

## Common questions

**The diff is a pure move. Does the review mutate the moved code?**
No. The tests that exercised it before the move still characterize it; only the changed wiring and edited lines are in scope.

**My project has no mutation tool or config. Will the review set it up?**
Yes, in isolation, with a focused config and a passing, nonempty baseline. For Rust the run is `cargo mutest run` inside the reviewer's clone: mutest-rs builds the crate once with every mutation compiled in and edits no source file. Permanent changes go back to the implementer; an install restriction or unresolved environment failure is reported as a blocker.

**Which Rust mutation tool runs?**
One per crate, never two over the same scope. A crate with a `Cargo.toml` runs mutest-rs. It falls to `cargo mutants --in-place` only when mutest-rs cannot run it: its install failed or was refused, the crate does not build or pass its baseline under mutest-rs's pinned nightly compiler, or a test longer than 60 seconds reaches the scope. The Mutation run line gives that reason. A crate with no `Cargo.toml` that Bazel builds takes the bundled Bazel runner. Undetected mutations, timeouts or lines that got no mutation never send a completed mutest-rs run on to another tool.

**Do I need to install mutest-rs?**
It helps. mutest-rs has no published release, so without a `cargo mutest` on PATH the reviewer clones a pinned commit and builds it into an isolated tool prefix, which takes a few minutes and a nightly toolchain that rustup downloads. Where that build is refused or fails, the review uses cargo-mutants and says so.

**mutest-rs reported no mutation for my changed lines. Are they covered?**
Not by that alone. mutest-rs mutates only code that a selected test reaches within three calls, skips functions that contain an `unsafe` block, and has no operator for a bare literal or constant. The reviewer checks the filter path, the test targets and the call depth, then applies defects by hand to the lines that still got none.

**My Rust crate builds with Bazel and has no `Cargo.toml`. Can the review still mutate it?**
Yes. When no `Cargo.toml` exists for the changed crate up to the repository root and Bazel files are present, the reviewer uses the skill's bundled Bazel runner: cargo-mutants only lists the mutants, from a scratch copy with a stand-in manifest, and Bazel tests each one in the reviewer's clone, which gets its file restored and checked after every mutant. Each mutant is a Bazel rebuild, so the run keeps to changed lines, at most ten mutants and the lane's budget; what that leaves out is `partial`. A crate with a `Cargo.toml` keeps the Cargo tools, mutest-rs first, even when Bazel also builds it.

**A test file changed but the production file did not. What gets mutated?**
The functions the changed test cases call, selected by name or line range, not the whole file. A changed or removed assertion that loses protection creates an Issue even when production is unchanged. Gaps that predate both the production and test diff stay under Strategy notes.

**What does a follow-up round rerun?**
The delta: the lines the correction changed and the lines behind each finding it claims to close, plus scope a prior round left `blocked`, a busy host included, in the previous round's copy brought to the new revision, within 15 minutes. Another platform's code is the exception: it stays blocked until a capable host's results arrive or you waive the run.

**Who owns follow-ups and when do they stop?**
The reviewer owns its findings and pass record; the session's side of the loop is in [receiving-code-review](receiving-code-review.md). Return the verified batch of fixes or evidence-based rejections to the same reviewer for confirmation. Follow-ups run automatically while findings close or narrow. Delivery holds on no progress, a rejection repeated without new evidence, or two consecutive passes that each add a blocker without reducing the open count. The owning authority decides the next step; a hold is never PASS. Once all blockers are confirmed closed, a later commit alone does not reopen review: after a pass the reviewer sees a later delta only when it changes production logic or tests, and answers any other delta in one line.

**What does the dispatch contain?**
For a change review, five labelled lines and nothing else: `Worktree`, `Base or range`, `Revision`, `Accepted scope` and `Scope folder`. For an audit or a strategy question, the question and its target. The rubric sets the mutation scope, wait limit and budgets.

**Can it use Bun through Stryker's command runner?**
Yes, as the fallback when no framework runner works in the copy, with `coverageAnalysis: "off"` and an explicit command that selects the relevant test files and propagates failures; a bare full-suite command does not qualify. The report shows `NoCoverage: unavailable`. It is never a second pass over a scope a framework runner already completed.

**Some mutants timed out, or the lane's budget ended with scope uncovered. Who decides what happens?**
The reviewer records the evidence within the existing budget. Keep timeouts separate from assertion kills: a known hit-limit or loop reason establishes timeout detection; an unexplained deadline remains inconclusive even on an exclusive host. Record uncertain or uncovered scope as `partial` with the reason and command under Strategy notes. Timeouts and partial scope do not hold delivery, trigger a repeat campaign, or require a waiver; concrete test gaps remain Issues.

**Does every mutant need its own committed test?**
No. One strengthened assertion or table case can kill several. Injected defects, mutant copies, and probe tests stay out of the deliverable.

**Why does the Codex spawn name the effort and fork no history?**
A spawn that names a model but no effort runs at that model's default effort, and a forked history hands the reviewer the author's reasoning about the tests. The `test-quality-reviewer` agent file's Dispatch line names the spawn's model, effort and `fork_turns: "none"`, and since Codex registers no plugin agents, the spawn message pastes that file's body ahead of the dispatch lines. On Claude Code the agent file pins the model and effort, so pass no model. Which model and effort, and why, is `model-reference`'s test-quality review exception.

**Can one prompt ask for code and test quality together?**
No. The reviewer answers `## Verdict: REFUSED - out-of-scope dispatch`; each stage is a separate dispatch.

Read execution or workspace blockers separately from test weaknesses.
A budget-limited partial run can accompany a sound review. A required run
that never started remains blocked. Cleanup follows the governing permissions.
If cleanup must wait, the reviewer retains the path and reports the gap.

## It's working if

- Every PR that changed logic or tests had this review, run by a context that did not write the tests.
- The report has a `Mutation run` line with scope, its estimate, real counts and the lane's elapsed time against its budget, or an explicit `partial`, `blocked`, `waived`, or `not applicable` record.
- The `Workspace preservation` line verifies the author's checkout and isolated runtime destinations, with no unresolved external writes.
- Every round's report opens with its verdict line and fills the `Disposable copy` line, and no copy outlives the review.
- Issues name concrete mutants and the assertions that kill them.

It's misapplied if the author's session ran it, missing tools produced a qualitative PASS, a pure move's bodies were mutated, a whole file was swept because one of its tests changed, a test file was mutated, a completed campaign was rerun under another runner, two campaigns ran at once, a follow-up round rebuilt the copy and reran the initial scope, a copy was cloned into a folder another reviewer held, a custom harness was built for unparsed files, the lane ran past its budget, another platform's code was recorded as `waived`, an implementer ran the campaign a review left blocked, host load alone was reported as a code defect, a dispatch's limit turned a required run into a silent PASS, a wait hung on a log line, or a mutation decision was sent to the caller or an epic owner.

## Where it fits

It returns an independent verdict on test trustworthiness, with its own findings, follow-ups, mutation evidence, and pass record. [using-workbench](using-workbench.md) and [file-pr](file-pr.md) coordinate delivery stages. A gap outside a follow-up's focus goes under Strategy notes unless it proves the change unsafe or incorrect as shipped.

## Mutation procedure

Before running or assessing mutations, the reviewer reads the [mutation procedure](../../plugins/workbench/skills/test-quality-review/references/mutation-testing.md), including after compaction. It retains tool selection, disposable-copy safety, time bounds, fallback conditions and reporting. Missing or partial execution stays visible; it does not become a passing score.
