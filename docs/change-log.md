# Release Notes

Release notes for the shipped plugins (`workbench` and `toolkit`) newest
first, one section per released version. Strictly plugin releases: repo-only
work (structure, docs, tooling) lives in `docs/decisions/` and the git log,
not here. **Bounded:** at most 15 release sections: adding one past the cap
deletes the oldest (git history keeps everything). Sections from before the
2026-08-11 plugin split (`reviewers`, pre-split `toolkit`) were dropped in the
2026-08-12 reformat.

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

## workbench 0.66.0: 2026-11-11

- **Mutation-test Rust that Bazel builds with no Cargo manifest.** `test-quality-review` bundles `scripts/rust-mutants-runner.mjs`: cargo-mutants only lists the mutants, from a scratch copy of the crate under a stand-in `Cargo.toml`, and Bazel tests each one in the review's copy, which gets the file restored and its digest checked after every mutant. Only a crate with no `Cargo.toml` up to the repository root, in a repository with Bazel files, takes this route; every crate with a Cargo manifest keeps `cargo mutants --in-place`, even when Bazel also builds it. The run keeps to changed lines (`--base`, or `--in-diff` where the copy has no git), at most 10 mutants and a budget the runner enforces, and the Mutation run line reports `CAUGHT`, `MISSED`, `TIMEOUT`, `UNVIABLE` and the inconclusive outcomes. ([decision](decisions/mutation-scope-and-budget.md#rust-built-by-bazel-with-no-cargo-manifest-2026-11-11))
- **Queue the Bazel runner and clean up after it.** The slot helper counts the runner as a campaign and its `--list` as a listing. The reviewer shuts the copy's Bazel server down when the lane ends, and whoever removes the copy first runs `bazelisk clean --expunge` in it, since Bazel keeps that build tree outside the copy; `receiving-code-review` says so for the session's removal. `test-driven-development` names the runner among the sweeps that belong to the review. ([decision](decisions/mutation-scope-and-budget.md#rust-built-by-bazel-with-no-cargo-manifest-2026-11-11))

## workbench 0.65.1: 2026-11-10

- **Pin test-quality review and the comment trim to Opus 5.5 on Claude Code.** `test-quality-reviewer` and `comment-trimmer` name `claude-opus-5-5` in place of the `opus` alias, so all five Opus agents carry the same exact model and a new Opus release reaches none of them until the pin is edited. Effort stays `xhigh`, dispatch is still by name with no model override, and the Codex `gpt-6.1-sol` pin is unchanged. ([decision](decisions/model-reference.md#test-quality-review-and-comment-trim-pin-opus-55-2026-11-10))

## workbench 0.65.0: 2026-11-10

- **Hold every lane PR until the owner has accepted the work.** `epic-orchestration` fixes the delivery order: the lane's completion round ends in a `ready-for-validation` handback with its branch unpushed and no PR, the owner validates that head, and a separate delivery authorization names the accepted revision. A brief, amendment or correction never carries that authorization, and a corrected head is validated before it is authorized. ([decision](decisions/epic-orchestration.md#a-lane-publishes-nothing-before-owner-acceptance-2026-11-10))
- **Check only what was added after acceptance.** At green CI the owner reads each commit added since the accepted revision that is not a clean integration merge and confirms terminal CI, without a second full validation. A PR already open at a head the owner never accepted is validated at once, with a hold line asking the operator not to merge. ([decision](decisions/epic-orchestration.md#a-lane-publishes-nothing-before-owner-acceptance-2026-11-10))
- **Keep the hold on the lane side too.** `epic-implementation` pushes or opens a PR only under a delivery authorization, and answers a dispatch step that orders either before one has arrived with the unpublished handback. The report's `CHECKS` field gains a `delivery` slot: `unpublished (awaiting authorization)`, or the PR, CI and merge state with each commit added since acceptance and its kind. ([decision](decisions/epic-implementation.md#publication-waits-for-acceptance-2026-11-10))
