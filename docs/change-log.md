# Release Notes

Release notes for the shipped plugins (`workbench` and `toolkit`) newest
first, one section per released version. Strictly plugin releases: repo-only
work (structure, docs, tooling) lives in `docs/decisions/` and the git log,
not here. **Bounded:** at most 15 release sections: adding one past the cap
deletes the oldest (git history keeps everything). Sections from before the
2026-08-11 plugin split (`reviewers`, pre-split `toolkit`) were dropped in the
2026-08-12 reformat.

## workbench 0.77.0: 2026-12-22

- **Accept from the lane's saved evidence.** The coordinator reads the diff and the saved output of the lane's tests, probes and mutation runs. It runs none of them and creates no checkout of its own. A gap goes back to the lane as one named check. ([decision](decisions/epic-orchestration.md#the-owner-accepts-on-the-lanes-evidence-2026-12-22))
- **Save every check's output.** Implementation lanes save the command, revision and output of each check in the scope folder and cite the path in the handback. A bare count returns as a gap. ([decision](decisions/epic-implementation.md#check-access-early-and-own-the-run-2026-12-22))
- **Send no bare acceptance.** An acceptance that changes nothing for a lane goes in the ledger and travels with that lane's next dispatch. Closeouts still ask for the one-line acknowledgment. ([decision](decisions/epic-orchestration.md#the-owner-accepts-on-the-lanes-evidence-2026-12-22))

## workbench 0.76.0: 2026-12-22

- **Check the route before building.** Standalone developers and epic lanes check the real caller, inputs, access and runtime first. Changes that only work together stay local until the developer connecting them can demonstrate the combined result. ([decision](decisions/epic-implementation.md#check-access-early-and-own-the-run-2026-12-22))
- **Keep the app run with the implementer.** The developer launches the app, handles native dialogs, verifies the change and a neighboring workflow, repairs and retests, and closes the instance. Coordinators review evidence and return specific gaps. ([decision](decisions/empirical-proof.md#keep-application-verification-with-the-implementer-2026-12-22))
- **Check the implementer's proof before pushing.** A coordinator's recording alone leaves an app change unpublished. Both observed results belong in the PR body, including when the template has no testing section. ([decision](decisions/file-pr.md#require-implementer-evidence-for-app-behavior-2026-12-22))
- **Limit routine coordination to affected work.** Honor direct operator decisions within scope. Skip duplicate notices, reserve full lane checks for key transitions and status requests, and distinguish delivered journeys from local results and blockers. ([decision](decisions/epic-orchestration.md#review-the-evidence-and-coordinate-by-exception-2026-12-22))

## workbench 0.75.0: 2026-12-21

- **Prove each delivery before publishing.** Plan a useful result for each PR. The owner checks the supported caller, revision and observed outcome. When integration is missing, assign the next step and keep independent work moving. ([decision](decisions/epic-orchestration.md#prove-each-delivery-through-its-consumer-2026-12-21))
- **Report blocked work accurately.** Implementation lanes keep unfinished changes local and identify the missing check. Scope review distinguishes useful groundwork from a working delivery. ([lane decision](decisions/epic-implementation.md#separate-local-progress-from-a-verified-delivery-2026-12-21), [review decision](decisions/scope-review.md#judge-the-proposed-delivery-separately-from-local-progress-2026-12-21))
- **Check the first push for a planned PR.** Recheck evidence affected by later changes and verify the published proof even when no CI jobs run. ([decision](decisions/file-pr.md#verify-the-publishable-change-before-the-first-push-2026-12-21))
- **Honor strict CI timing rules.** Use `--median-only` to flag every increase above both limits, including one within the base range. The default comparison stays the same. ([decision](decisions/file-pr.md#support-a-stricter-median-rule-2026-12-21))

## workbench 0.74.0: 2026-12-21

- **Pin Opus 5.6 and Sonnet 5.6 on Claude Code.** The review, trim and spec agents run on `claude-opus-5-6` and `ci-watcher` on `claude-sonnet-5-6`, all at `xhigh` as before. This needs Claude Code 2.1.354 or later, and Opus 5.6 is unavailable under zero data retention unless Anthropic approves it. The fleet rows and the `claude` CLI recipe name the new versions, and the rows keep their illustrative grades. ([decision](decisions/model-reference.md#claude-pins-move-to-opus-56-and-sonnet-56-2026-12-21))

## workbench 0.73.0: 2026-12-21

- **Keep the epic owner's work tied to its lanes.** Each owner check names the lane claim it tests, and a design no lane is building gets no owner study. Reconciling is a read and one ledger entry per lane, with no snapshot files or polling. Another owner's question gets a short answer, and a shared design has one owner and one review round. An approval is spent only when its action takes effect, so a failed start is retried under it. ([decision](decisions/epic-orchestration.md#owner-work-stays-tied-to-lane-claims-2026-12-21))

## workbench 0.72.0: 2026-12-15

- **Let Claude Code and Codex select `epic-orchestration` automatically.** Ask either host to coordinate a multi-ticket epic in plain language. Direct invocation still works, and other sessions still implement the work. ([decision](decisions/epic-orchestration.md#discover-the-epic-owner-by-role-2026-12-15))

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
