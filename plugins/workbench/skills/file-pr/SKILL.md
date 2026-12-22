---
name: file-pr
description: Use before a first push for a PR, opening a PR, pushing to a branch with an open PR, or delegating any of those actions.
---

# File PR

## Completion evidence before filing

This skill handles landing. Verification and review belong to completion and
should already be recorded before filing. Check the evidence covers this scope
and revision. First the verification record that `verification-before-completion`
requires, with all three of:

- each changed behavior exercised through its user or consumer boundary
  (`empirical-proof` gives the route for the surface);
- on an artifact identified as containing this revision's change;
- any pre-fix comparison, such as a regression test seen failing before the
  fix, run in a disposable checkout, with the active worktree left unmodified.

Check the proposed PR against the requested outcome. For a behavioral
change, follow a supported action through the changed path to an observable
result on this candidate. Each part of a split needs a useful result of its
own. A requested public API can be exercised by a client. A test-only call
to an internal helper cannot prove the app uses it.

For app behavior, require the implementer's own run of the changed path and
an adjacent workflow on the candidate before any delivery push, including a
draft. Verify who drove it, the build, method and both observed results.
For joined work, use the implementing integrator's combined run. A coordinator's
recording cannot substitute. Return missing checks to the implementer. Include
a concise account of the run in the PR body and verify it on the live head.

When the route depends on a future caller or activation, keep the work local
and identify the missing integration. Resume at the first blocked step.
Stating a limitation, omitting a screenshot or planning a later demo leaves
required proof open. Hosted CI can follow publication as usual.

Then check the applicable independently dispatched stages:

1. The `trim-comments` skill, run by the `comment-trimmer` agent as that skill
   describes. It goes first, so the review sees the trimmed diff.
2. The `code-quality-review` skill, dispatched as that skill describes.
3. When the diff changes production logic or tests: the `test-quality-review` skill,
   run by the `test-quality-reviewer` agent, dispatched by name with no model and
   the lines its description names (on Codex, paste the agent file and use its
   Dispatch line, per `using-workbench`'s *Workbench agents on Codex*).
4. When observable behavior, consumer contracts or cross-component wiring changed:
   the `contract-review` skill, dispatched to `contract-reviewer` with the six
   lines its description names. Follow the agent's Dispatch line. The applicable
   reviews run in parallel after trimming.

Also retain the optional `scope-review` outcome from the completion round: a Muse
report or `SKIPPED` with its reason. If never attempted, follow its invocation
directions for the current host once; any invocation problem skips without
fallback or holding filing. Do not repeat
an earlier attempt or require Muse confirmation of findings. This optional
opinion is outside the required-stage gate below.

Resume at the missing check or review. Use `verification-before-completion`
for proof gaps and return findings to the reviewer who owns them. Retain each
stage's scope, revision, verdict, confirmed dispositions and the trim's encoding
offers. Repeat only invalidated work. A later comment trim preserves coverage
as `trim-comments` describes.

Honor explicit user waivers and superseding repository rules. Otherwise skip a
new review only for a nonbehavioral docs, comments or config diff, or when the
whole scope already has reviewer-confirmed closure. Hold filing on a missing
gate and report the gap through the governing workflow.

| Temptation | Required action |
|---|---|
| Tiny fix, refactor, generated change or version bump | Review code and behavior-changing configuration. Apply each stage's trigger, even on a one-line diff. |
| Green CI or a careful self-review | Get independent review. Passing tests and the author's own assessment cannot close it. |
| Urgency, a waiting reviewer, a direct PR request or a draft | Complete the gates before filing. Only an explicit waiver changes them. |
| Earlier review or a cosmetic trim | Check scope and closure on the revision being filed. Trim still runs when required. |

## When to use

Use this skill before publishing a branch for a PR, filing it, or updating
an existing PR, including review corrections with green CI.
Missing authorization and missing access are different gaps.
Finish local reviewable preparation, then report the exact delivery step needing
permission or access; do not ask again for authority already given.

**Delegated delivery.** Every dispatch that will open or push to a PR, to a
subagent, fork, workflow agent or epic lane, names `file-pr` as the skill the agent
loads before delivery, plus the agreed PR plan entry when a plan exists.

## PR text contract

Before drafting or revising a title or body, read
[PR writing](references/pr-writing.md), including the repository-template rules
and the conditional architecture, screenshot and CI run time sections. Read it again after
compaction when continuing PR text work. Lead with the evidenced problem and
resulting behavior; distinguish verified effects from intent and remaining gaps.
Preserve the repository template and only check boxes supported by evidence.
Writing or preparing text does not grant publication or comment authority.

## Steps

### Prepare

At entry and before each push, refresh the associated PR's state, head branch,
and actual target repository and branch, including merged PRs. If it merged, end
that PR's tending loop and report its merge revision. Preserve local work; carry
any authorized remaining changes onto a new branch from the current base for a
new PR. If none remain, delivery is
finished. Changes awaiting delivery authority retain an owner and pending action.
Reusing the merged head branch requires an explicit instruction.

1. **Detect branch and base.** `git branch --show-current`; an existing PR's
   current target is the base. Before filing, use the intended target from the
   user or repository; default to `main` only when neither specifies one. Resolve
   the remote for that target repository, which can differ from the feature
   branch's remote. Summarize what changed from `git diff
   <base>...HEAD` and the commit list rather than session memory; the why follows
   the [PR writing contract](references/pr-writing.md).
   **Stop and propose a split, instead of filing,** when the diff goes beyond the
   agreed PR plan (a PR the plan does not name, or changes outside this PR's
   entry), or spans unrelated concerns (groups of changes with different
   motivations, none needed by another) that the plan does not assign to this PR.
   List each concern with its files and the PR it becomes, and file once the
   split is decided. A diff whose changes all serve one concern files normally,
   whatever its size.
2. **Synchronize the target before validation and every push.** Fetch the current
   target from its remote and **merge it into the working branch** whenever it has
   commits the branch lacks, even when there are no conflicts. This applies to
   the initial filing and every later push, including CI repairs and review fixes.
   Fetching alone or pulling only the feature branch does not satisfy this step.
   Preserve uncommitted work before syncing. Resolve mechanical conflicts
   (imports, adjacent edits, formatting) in-session and continue the merge. For a
   **semantic collision**, where both sides changed the same logic with different
   intent, resolve it when an existing governing contract or decision determines
   the result. Stop and report when resolution needs a new scope, product, policy
   or authority decision. A failed fetch or unresolved merge blocks the push;
   a resolvable conflict is work to complete. Run affected validation and any
   review whose prior coverage the integration changes invalidate before delivery.
   Never rebase published commits and never force-push.
3. **Confirm focused checks and required local gates.** Discover the repo's gates
   from its CI workflows, hooks, build/package scripts, and contributor docs.
   Reuse current evidence that covers the synchronized candidate and relevant
   environment; a no-op sync does not invalidate it. Neither does a clean merge
   whose incoming paths pass three checks. The paths are `git diff --name-only
   --no-renames <evidence tip>..<fetched target tip>`, where the evidence tip is
   the target tip contained in the revision the evidence ran on. None is a path
   the branch changes; none is read by an affected check (its package or
   directory, what that imports or builds from, and the dependency, build and
   tool configuration it loads); and none imports, builds from or tests a path
   the branch changes, directly or through other modules. A path you cannot
   place, or whose dependencies you cannot bound, counts as read. Record the
   compared range with the reused evidence. Run
   fresh checks when integration or corrections invalidate coverage, or the
   repo explicitly requires them at delivery. Missing completion evidence returns to completion as above.
   When checks need to run, run fast static checks (format, lint, type-check)
   separately before affected tests. Full suites normally run in PR CI; a wider
   local run needs an explicit local gate or a specific unresolved integration
   risk, not merely an existing CI job. If commits bypassed hooks (`--no-verify`),
   confirm their required checks have evidence too. **Fix in-scope failures before
   filing** and disclose baseline issues. Record commands and results, including
   which evidence was reused.
4. **Identify the ticket.** Scan the branch name, commit messages, and any existing
   description for a ClickUp / Linear / Jira id or URL. Exactly one candidate →
   carry its full **link** (never synthesize a URL from a bare id). Multiple
   candidates → ask. None → proceed without and note the absence in the report,
   asking only if the repo's template has a required ticket field.
5. **Find the repo's PR template** (match filenames **case-insensitively**):
   `.github/pull_request_template.md` / `.github/PULL_REQUEST_TEMPLATE.md`, any file
   under `.github/PULL_REQUEST_TEMPLATE/`, and the same names in the repo root and
   under `docs/`. Multiple templates → pick the one matching the branch's intent and
   record why. **Record the search outcome** as found (path) or none-found-after-search
   before building anything; the fallback is allowed only after a recorded empty
   search.
6. **Build the body using the PR text contract.** If a template was found,
   fill it **verbatim** with the same headings, order,
   every checkbox, comment markers preserved; map content into the fields it already
   has, the why into its motivation or description field; tick `[x]` only what was
   actually verified; leave unfillable fields blank
   rather than fabricating. Before finalizing, check your headings against the
   template's: every original heading remains in order and is not renamed. The
   conditional `## Architecture` and `## Screenshots` sections and step 11's
   `## CI run time` are the only extra sections this skill requires; apply the [PR writing rules](references/pr-writing.md) to both template
   and fallback bodies. Preserve
   other additions required by governing instructions. Required host attribution
   may follow the body without a new section. If there is no template, use the
   minimal fallback:

   > ## Summary
   > `<evidenced problem or need, final change and supported effect, with any material limit>`
   >
   > ## Ticket
   > `<ticket link(s), or omit the section if none>`
   >
   > ## Caveats / follow-ups
   > `<anything the reviewer should know; "none" if none>`
   >
   > ## CI run time
   > Pending checks for `<head>`.

   Include that timing field when GitHub Actions checks are expected, in either
   body format. On a new head replace the previous head's times. Preserve a
   current comparison when editing the same head.
7. **Draft the title using the PR text contract.** If the repo enforces PR-title
   or branch-name patterns (a title linter, commit-lint, a branch rule), discover the pattern from
   the linter / CI config and conform: don't guess a prefix that gets the PR
   rejected.

### File

8. **Resolve publication state, then push and file.** Check the latest
   authorization and any hold for this target before each write. Confirm
   completion evidence still covers the synchronized candidate before the
   first push, filing and subsequent pushes. Hold publication when required
   evidence is missing, even under an earlier grant. A pause holds
   the named action until its owner releases it. Continue independent work.

   - **New PR:** open ready for review. Use `--draft` only under an explicit
     draft instruction for this PR. Pending CI alone never calls for a draft.
   - **Existing PR:** read its head and `isDraft`. Update in place and preserve
     its state unless a transition is expressly authorized. Leave operator
     auto-merge settings alone in either state.

   Pull the latest remote feature head using a merge,
   then perform step 2's target sync; a first push skips only the nonexistent-head
   pull. Refresh the scope check, diff, title and body for the combined result,
   and run affected validation and any invalidated review. Immediately before
   pushing, refresh the PR's target (or the intended target before filing) and
   fetch it again. Verify the fetched target tip is an ancestor of HEAD
   (for example, `git merge-base --is-ancestor
   <fetched-target> HEAD`). If the target changed or has missing commits, repeat
   synchronization until the latest fetched target is included, and repeat the
   affected checks unless step 3 keeps their evidence.
   Resolve remote-head push rejection by syncing and validating again, never by
   force. **Synchronization has no retry cap**: continue through concurrent
   target or head updates. These rounds neither consume nor reset `fix-ci`'s
   per-cause fix attempts. Push per the repo's conventions
   (use its push skill if it ships one). Update an associated open PR in
   place or create with `gh pr create --base <base> --head <branch>`, title,
   body, the chosen state and one `--attach` per required screenshot.
   Report the URL immediately. Read back
   `gh pr view <number> --json headRefOid,isDraft,body` after filing or updating.
   Verify the head, state and required evidence even when no checks run.
   Reconcile a moved head before using
   its checks. Report unexpected state without overriding another person's edit.

### See it through

9. **Watch to a verdict.** Use `fix-ci` and its designated `ci-watcher` for
   the pinned head, with required coverage stated. The watcher returns at the
   first failure (including optional jobs), conflict, merge or close. The
   parent diagnoses failures and runs the bounded repair loop. Report a
   confirmed approval hold with its owner. Handle `conflicted` in step 10.
10. **If conflicts appear while tending**, including a `conflicted` watcher
    verdict, use steps 2 and 8 to integrate the
    target, resolve them, validate, and push. Every push still integrates the
    latest target even when GitHub reports the PR as mergeable.
11. **Publish CI run time.** As soon as the head's checks finish, run
    `node "<skill dir>/scripts/ci-run-time.mjs" --pr <number>`, adding one
    `--job <name text>` per job that builds or tests a path the diff changes.
    Add `--median-only` when the governing rule requires investigating every
    increase over both limits, even inside the base range.
    The command prints Markdown. Edit the live PR description with that output
    before investigating slow jobs or waiting for a ruling. Read back
    `gh pr view <number> --json headRefOid,isDraft,body` and verify the
    comparison matches the current head and the PR state was preserved. Complete each slowdown line in place
    under [PR writing](references/pr-writing.md#ci-run-time-in-the-pr-body).
    Repeat for each pushed head. On exit 3 with settled checks, clear the
    pending text and record “no GitHub Actions jobs” in the handback.
12. **Report the verified state.** Require passing CI, a mergeable head and
    either verified timing or confirmed absence of Actions jobs. Report a
    draft as a draft even on green CI. Never call it ready to merge. Stop
    on an actual blocker or an exhausted two-attempt repair budget, naming
    the pending action. Keep syncing through concurrent branch movement.

## Output

Use the session's required handback format and include all information below
in its existing fields. If no format is required, use a verdict-first report.

- PR URL, observed head, draft or ready state, CI and mergeability or terminal state.
- Validation provenance: the discovered gate commands and each result, by kind
  (format / lint / type-check / tests). Include required proof in the PR body
  even without a testing field. Use the template for additional detail.
- Ticket link, template used (path, or "none: fallback"), fixes applied (files +
  commits), attempts and re-syncs used.
- Screenshots: attached (how they were captured), not applicable (no rendered
  change in the diff), or skipped because the app could not be run.
- CI run time: each slowdown under the governing rule with its evidence
  and disposition, any unresolved cause, or why the section is absent.
- If stopped early: the diagnosis and the recommended next step.

## Boundaries

- Never merge, enable or disable auto-merge, close or retarget the PR.
- Never force-pushes, rebases published commits, or rewrites history: conflict
  resolution is merge-based.
- Never deletes, skips, or weakens a failing check to get to green; a red check that
  encodes an intended-behavior question is reported as a decision for the user.
- Keep substantive PR text focused on the change. Include attribution required
  by governing host/user/repository instructions; do not invent extra footers.
- `fix-ci` allows two fix attempts per failing CI cause. Synchronization has no
  retry cap and neither consumes nor resets those attempts. Always integrate
  the latest fetched target and validate before pushing.
- Semantic merge collisions follow step 2's boundary; unresolved decisions end
  the loop with a plain report.
