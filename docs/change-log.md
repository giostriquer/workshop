# Release Notes

Release notes for the shipped plugins (`workbench` and `toolkit`) newest
first, one section per released version. Strictly plugin releases: repo-only
work (structure, docs, tooling) lives in `docs/decisions/` and the git log,
not here. **Bounded:** at most 15 release sections: adding one past the cap
deletes the oldest (git history keeps everything). Sections from before the
2026-08-11 plugin split (`reviewers`, pre-split `toolkit`) were dropped in the
2026-08-12 reformat.

## workbench 0.71.0: 2026-12-15

- **Use Astra 6.3 in the fleet table and CLI example.** Each illustrative capability grade is half a point above Fable 5.2. Cost stays at 4 and existing Sol dispatches stay pinned. ([decision](decisions/model-reference.md#astra-63-2026-12-15))
- **Open authorized new PRs ready for review.** Draft instructions apply only to the specified PR. Updates preserve existing draft and auto-merge choices and check the live head and draft state. ([decision](decisions/file-pr.md#choose-pr-state-before-publishing-2026-12-15))
- **Carry scoped pauses through delivery.** Record the affected action, owner and latest release instruction so independent work can continue. Verify the delivered head, PR state and published CI times before recommending merge. ([decision](decisions/epic-orchestration.md#carry-publication-scope-through-delivery-2026-12-15))
- **Show what the implementation lane tested.** The handoff identifies the consumer, revision, observation, result, retained evidence and remaining gaps. ([decision](decisions/epic-implementation.md#show-the-proof-in-the-handback-2026-12-15))
- **Keep verification evidence usable.** Shorter completion checks cover clean setup when claimed and confirm that shared evidence still opens after cleanup. ([decision](decisions/empirical-proof.md#keep-the-observation-usable-2026-12-15))
- **Tie CI results to the observed run and attempt.** The watcher rejects mismatched reruns. A confirmed approval hold preserves the raw verdict and any independent failures. ([decision](decisions/fix-ci.md#keep-approval-evidence-separate-from-failures-2026-12-15))
- **Explain skipped scope reviews.** Record the reason and supporting evidence after one advisory attempt. A skip leaves the review unverified and allows delivery to continue. ([decision](decisions/scope-review.md#distinguish-unavailable-opinions-2026-12-15))
- **Keep review findings traceable.** Follow existing blocker IDs through corrections and record newly discovered defects separately. ([decision](decisions/code-quality-review.md#keep-follow-up-evidence-attributable-2026-12-15))
- **Separate mutation coverage from test defects.** Report incomplete or unavailable runs explicitly. Runner-specific counts now sit beside the tool instructions. ([decision](decisions/test-shape-and-mutation-review.md#separate-run-limits-from-test-defects-2026-12-15))
- **Show which consumers passed a claim check.** Cite the test or search that cleared each material candidate. ([decision](decisions/claim-check.md#account-for-cleared-consumers-2026-12-15))
- **Keep proposals and debugging focused.** For bounded work, pair the inferred goal with the proposed edit. Test the premise before another fix. The waiting helper now accepts the one-argument examples. ([decision](decisions/workbench-system.md#test-the-premise-and-simplify-bounded-proposals-2026-12-15))
- **Check state ownership before adding locks.** Trace competing writers and retries after a lost acknowledgment. ([decision](decisions/workbench-system.md#check-ownership-before-serialization-2026-12-15))
- **Avoid duplicate guidance in self-audits.** Identify the action a proposed rule would change and check why existing guidance was missed. ([decision](decisions/self-audit.md#require-a-changed-action-2026-12-15))

## toolkit 0.24.1: 2026-12-15

- **Run one decision interview per request.** Grilling answers factual questions directly and waits for a candidate selection after an architecture survey. Dependent questions wait for their prerequisites. ([decision](decisions/mattpocock-skills.md#one-interview-per-request-2026-12-15))

## workbench 0.70.3: 2026-12-03

- **Correct the Antigravity notes in the `workbench` README.** The README said Antigravity does not load the review agents. It now says the six agents register as subagents through `agents.json` from `.antigravity-plugin/agents/`, as they have since 0.70.0, and names `agy plugin install`.

## workbench 0.70.2: 2026-12-03

- **Run the comment trimmer and the test-quality reviewer on the parent's model on Antigravity.** The Antigravity definitions of `comment-trimmer` and `test-quality-reviewer` pin `inherit` instead of `pro`. On an account without the model behind `pro`, every dispatch of either agent failed at start with a 404, whatever model the dispatch passed. Both agents' Dispatch lines, `model-reference` and `test-quality-review` now name the `inherit` route. ([decision](decisions/plugin-surfaces.md#comment-trim-and-test-quality-agents-inherit-on-antigravity-2026-12-03))

## workbench 0.70.1: 2026-12-02

- **Add Gemini 4 Neon and updated illustrative fleet grades to `model-reference`.** `model-reference` adds `gemini-4-neon` alongside updated operator-supplied illustrative grades for `gpt-6.2-astra`, `gpt-6.2-sol`, and `gemini-4-neon`, and both `model-reference` and `using-workbench` exclude Neon from CI watching alongside Astra, Fable, and Haiku. ([decision](decisions/model-reference.md#gemini-4-neon-fleet-grades-and-programmatic-cross-harness-cli-reference-2026-12-02))
- **Add harness-agnostic programmatic CLI invocation recipes to `model-reference`.** `model-reference` adds a cross-harness invocation section and linked `references/harness-cli.md` covering `agy` (always with `--dangerously-skip-permissions`), `muse`, `codex`, and `claude` across scoped/read-only and autonomous headless modes while keeping the stay-in-your-harness invariant intact. ([decision](decisions/model-reference.md#gemini-4-neon-fleet-grades-and-programmatic-cross-harness-cli-reference-2026-12-02))

## workbench 0.70.0: 2026-11-30

- **Ship native Antigravity subagents alongside canonical agent definitions.** `workbench` adds `agents.json` and six Antigravity mirrors under `.antigravity-plugin/agents/` using valid Antigravity model tiers (`flash`, `pro`, `inherit`) and bodies kept byte-identical to `agents/*.md`, so `agy plugin install` loads all 25 skills and all six agents cleanly. `using-workbench`, `fix-ci`, and each canonical agent's Dispatch line now name Antigravity native dispatch directly. ([decision](decisions/plugin-surfaces.md#antigravity-a-root-manifest-cli-install-and-native-agent-mirrors-2026-11-29))
- **Protect Antigravity session transcripts in `workspace-cleanup`.** `workspace-cleanup` excludes `~/.gemini/antigravity-cli/brain`, `~/.gemini/antigravity-cli/conversations`, and `~/.gemini/antigravity-cli/history.jsonl` from cleanup listings alongside Claude Code, Codex, and Muse transcripts. ([decision](decisions/adopt-global-rules.md#antigravity-ships-as-a-host-target-and-transcript-exclusion-2026-11-29))

## toolkit 0.24.0: 2026-11-30

- **Add Google Antigravity as an `adopt-global-rules` host target.** `adopt-global-rules` now detects `~/.gemini/config`, installs managed global instructions and shared rules into `~/.gemini/config/AGENTS.md` from `globals/ANTIGRAVITY.md`, and checks `~/.gemini/config/mcp_config.json` for conditional rule prerequisites. ([decision](decisions/adopt-global-rules.md#antigravity-ships-as-a-host-target-and-transcript-exclusion-2026-11-29))
- **Protect Antigravity session transcripts in the `session-transcripts` core rule.** The core rule adds `~/.gemini/antigravity-cli/brain`, `~/.gemini/antigravity-cli/conversations`, and `~/.gemini/antigravity-cli/history.jsonl` to the excluded session-history paths across all hosts. ([decision](decisions/adopt-global-rules.md#antigravity-ships-as-a-host-target-and-transcript-exclusion-2026-11-29))

## workbench 0.69.0: 2026-11-27

- **Check unwind points under a lock.** `code-quality-review` standard 7 lists each call that can panic or throw between the first write under a lock and its release. Recovering a poisoned lock or catching the error is a claim to verify, never evidence of safety, and a point that leaves invalid state for a later caller is a blocking correctness finding. The review lenses carry the matching question, smell and remedy. ([decision](decisions/code-quality-review.md#standard-7-covers-unwind-points-under-a-lock-2026-11-27))
- **Record a request before a call whose effect can land unseen.** `contract-review` step 3 checks that the exact request is recorded before a call to a durable store, the network or a child process, and settled on every exit, including a panic the caller recovers from. ([decision](decisions/pattern-reviewer-comment-noise.md#the-contract-review-follows-a-call-whose-effect-can-land-without-an-answer-2026-11-27))
- **Ask for landed-effect faults and caller extremes.** `test-quality-review` flags fault fixtures that never land an effect: a panic skips the code that handles a returned error, so it needs its own fault and a test of the next operation. Missing edge cases include the largest value a caller can pass, and the mutation reference says a mutation run cannot find either gap. ([decision](decisions/test-shape-and-mutation-review.md#caller-extremes-and-landed-effect-faults-are-found-by-reading-2026-11-27))
- **Name the fault model of a durability claim.** `epic-orchestration` owner validation adds a claim type for durability, exactly-once and recovery claims. The owner includes an effect that lands before its call fails or panics, checks the next operation after each fault, and does not count a recovered lock or a caught panic as evidence. ([decision](decisions/epic-orchestration.md#durability-claims-name-their-fault-model-2026-11-27))

## workbench 0.68.2: 2026-11-25

- **Publish CI times as soon as checks finish.** `file-pr` marks the current head pending when Actions checks are expected. Once they finish, it publishes the bundled comparison in the PR description and reads it back from GitHub. Reviewers can see the numbers while a slowdown decision is pending. ([decision](decisions/file-pr.md#one-ci-run-time-section-in-every-pr-body-2026-11-24))
- **Verify the timing report before recommending merge.** The epic owner checks the live PR description for the delivered head and returns missing or stale comparisons to the lane. ([decision](decisions/epic-orchestration.md#a-lane-publishes-nothing-before-owner-acceptance-2026-11-10))

## workbench 0.68.1: 2026-11-24

- **Name the lane skill in every handoff.** Both the saved dispatch and its paste-ready message tell implementation lanes to use `workbench:epic-implementation`, from the initial assignment through corrections and delivery. ([decision](decisions/epic-orchestration.md#dispatches-are-files-and-paste-blocks-are-pointers-2026-09-11))
- **Send lane questions through the orchestrator.** Implementation lanes return open questions and approval requests in a `need-guidance` report. When only the operator can act, the orchestrator relays the exact request. ([decision](decisions/epic-implementation.md#questions-through-the-orchestrator-2026-10-28))

## workbench 0.68.0: 2026-11-24

- **Write one CI run time section in every PR body.** `file-pr` gains step 11: when the head's checks have finished, and again after every push, the bundled `scripts/ci-run-time.mjs` compares each GitHub Actions job of the PR with the median of its last three successful runs on the base branch and writes `## CI run time`, last in the body above any footer. The table holds the jobs over the limit (more than 10% and more than 20 seconds), the new jobs and the jobs named with `--job`; every job is in a folded block. ([decision](decisions/file-pr.md#one-ci-run-time-section-in-every-pr-body-2026-11-24))
- **Hold the end state for a slower job.** A job over the limit that is also slower than every base run is bold, and its line ends with `_cause and decision not written yet_`, with the steps that grew most under it. The PR is green and mergeable only when that line states the cost removed, the step evidence that it is not from this change, or the user's decision. A job that a base run already matched is marked inside the range and needs no action. With no GitHub Actions job the script exits 3 and the body gets no section; when the read fails the section holds `Not available: <reason>`. ([decision](decisions/file-pr.md#one-ci-run-time-section-in-every-pr-body-2026-11-24))

## workbench 0.67.1: 2026-11-17

- **Use Sol 6.2 for pinned Codex workflows.** CI watching, test-quality review, comment trimming and contract review request `gpt-6.2-sol` at `xhigh` with fresh context. The fleet reference lists Sol 6.2 and Astra 6.2 as ungraded. ([decision](decisions/model-reference.md#sol-and-astra-62-2026-11-17))

## workbench 0.67.0: 2026-11-13

- **Run mutest-rs first for Rust.** `test-quality-review` picks one Rust mutation tool per crate from a table. A crate with a `Cargo.toml` runs mutest-rs, which builds once with every mutation compiled in and edits no source file. cargo-mutants runs only when mutest-rs cannot: its install failed or was refused, the crate does not build or pass its baseline under mutest-rs's pinned nightly, or a test longer than 60 seconds reaches the scope. A crate with no manifest that Bazel builds keeps the bundled runner. A completed run never passes its scope to another tool. ([decision](decisions/mutation-scope-and-budget.md#mutest-rs-first-for-rust-2026-11-13))
- **Read a mutest-rs run from its output, not its exit status.** `cargo mutest` exits 0 after a compile error, a failing baseline and undetected mutations alike, so the reference counts a run complete only when the summary line printed and `evaluation.json` exists. Lines that get no mutation (code no selected test reaches within three calls, a function with an `unsafe` block, a bare literal) take hand-applied defects. The Mutation run line reports detected / timed out / crashed / undetected / total per target. ([decision](decisions/mutation-scope-and-budget.md#mutest-rs-first-for-rust-2026-11-13))
- **Queue mutest-rs campaigns.** The slot helper counts `cargo mutest` as a campaign, its mutation listing included, since that type-checks the crate; only `--version` and `--help` take no slot. ([decision](decisions/mutation-scope-and-budget.md#mutest-rs-first-for-rust-2026-11-13))

## workbench 0.66.2: 2026-11-13

- **Stop rerunning flaky tests to green.** `fix-ci` step 5 is now "Rerun or repair?", a table read from the failing log and the branch's diff. Only a failure with no failed test (runner, checkout, install, download, a service the job calls) is rerun as infrastructure. A failed test the branch adds or changes, or whose code it changes, is the branch's fault and is repaired, whatever it does locally or on a rerun. A failed test outside the diff is rerun once and reported by name, with its failure and run link, as a defect that still needs an owner. A rerun is no longer counted beside the two fix attempts. ([decision](decisions/fix-ci.md#a-flaky-test-is-a-fault-not-a-rerun-2026-11-13))

## workbench 0.66.1: 2026-11-11

- **Give the Bazel mutation runner a help.** `rust-mutants-runner.mjs --help` or `-h` prints the usage, every option, the verdicts and the exit codes, and exits 0; the same flags after `--` still go to Bazel. A wrong or missing option exits 1 and says to run with `--help`. The slot helper runs the runner's `--help` at once, as a listing. ([decision](decisions/mutation-scope-and-budget.md#rust-built-by-bazel-with-no-cargo-manifest-2026-11-11))
- **Test the runner's budget guard exactly.** The rule that no mutant starts which the slowest one so far would carry past `--budget` now counts whole milliseconds on a clock its tests replace, so a guard that rounds a mutant's time, moves the boundary by a millisecond or mixes seconds with milliseconds fails a test; the real-time test could not tell a rounded guard apart. That test also no longer assumes mutants take equal time, which failed it on a heavily loaded machine. ([decision](decisions/mutation-scope-and-budget.md#rust-built-by-bazel-with-no-cargo-manifest-2026-11-11))
