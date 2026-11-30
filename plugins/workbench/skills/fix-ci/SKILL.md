---
name: fix-ci
description: Use when the current branch's CI is failing ("CI is failing, take a look"), after a push to see the checks through to green, or when a red check needs diagnosing and fixing.
---

# Fix CI

## Trigger

Use when the current branch's CI is red and should be fixed, or right after a push
when the checks should be seen through to green. This is the invocable form of the
recurring one-liner "CI is failing, take a look."

## Who waits, and where

The wait runs in the bundled `scripts/watch-ci.mjs` command, inside one
separate `ci-watcher` agent. The agent invokes that file; neither agent
generates polling code. Node 18+ and authenticated `gh` are prerequisites. A
missing runner or runtime is a reported gap, not a reason to synthesize a
replacement.

Every watcher dispatch carries this block. All seven slots are REQUIRED:

```
Runner: <absolute path of scripts/watch-ci.mjs in this loaded skill's directory>
Repo: <OWNER/REPO whose checks are watched>
PR: <number>    (branch-only CI: Branch: <name>)
SHA: <full 40-character pinned head>
State file: <session scratch dir>/ci-watch-<SHA>.json    (step 5 rerun: ci-watch-<SHA>-rerun-<run id>-<attempt>.json)
Deadline: <Unix seconds>
Expected checks: <required check names, or "not known">
```

- **Runner.** If the path no longer exists at dispatch (a plugin update
  replaced that version's folder), pass the installed version's path from the
  host's plugin record (`claude plugin list --json`, `codex plugin list
  --json` or `agy plugin list --json`), never another version found by search.
- **Deadline.** Size it with one read of the last successful runs:
  `gh run list --repo <repo> --event pull_request --status success --limit 50
  --json workflowName,startedAt,updatedAt` (branch-only CI: `--branch <branch>`
  in place of `--event pull_request`). Take the longest `updatedAt` minus
  `startedAt` among each workflow's newest run, add half again, cap the window
  at sixty minutes, and add it to now; a longer CI continues under `Resume`.
  With no successful run to read, use ten minutes.
- A step 5 rerun adds `Rerun: <run id>, failed attempt <n>` and takes its own
  state file, named as above: the first watch's file holds a verdict. A resume carries
  `Resume: <returned state file>` in place of `State file`, with a new
  `Deadline`.

Dispatch `ci-watcher` by name with no model (on Codex, paste the agent file,
`agents/ci-watcher.md` two directories above this `SKILL.md`, and use its Dispatch
line, per `using-workbench`'s *Workbench agents on Codex*). Never watch inside
the parent's own turns. If the host cannot dispatch the agent, report the
monitoring gap. Require the agent's protocol-2 invocation and result; an older
runner or saved state is a reported version gap, never a reason to remove the
protocol option or infer mergeability. The parent owns diagnosis and repairs; the watcher gathers CI
evidence and returns the runner's verdict.

Host notes, of which only the first is Claude Code behavior:

- **Claude Code only.** On persistent hosts supporting background-subagent
  completion notifications, dispatch in the background. The watcher starts the
  runner with background Bash, yields without a final handback, and resumes when its
  command completes. The parent ends its turn after dispatch and is re-invoked
  by the watcher's final handback. An interim yield notice is not completion:
  yield again until terminal evidence arrives. This requires a persistent host
  session. In a one-shot CLI that exits on the initial result, dispatch the
  watcher in the foreground and wait for its return; the watcher uses foreground
  Bash too. Neither builds Monitor, `sleep`, `pgrep` or
  repeated output-read loops. Hosts without that lifecycle use the watcher's
  bounded foreground fallback with the actual tool ceiling.
- **Codex.** After `spawn_agent`, call `wait_agent` with `timeout_ms: 600000`
  and repeat until the watcher's final answer. Lower the value only after the
  host returns an error that names a limit, and then use that limit. Do not
  end the turn meanwhile:
  a finished child does not wake the parent. Run no `gh` read or `sleep`
  between waits, and do not ask the watcher for progress updates. A
  follow-up to a returned watcher follows `using-workbench`'s *Workbench
  agents on Codex*: a new pinned head and nothing else. The step 5 rerun's
  watcher and a `Resume` dispatch are therefore fresh spawns, since their head
  is not new, and the fix, the commit and the push stay in this session.
- **Other hosts.** The parent dispatches the watcher and waits for its return
  through the host's mechanism; it does not poll `gh` itself.

**One watcher per pinned head.** Reading the state and watching it are one
dispatch, not two. Never dispatch a second watcher on a head whose watcher is
still running or has returned red; the checks it listed as pending are not
watched further, since they rerun on the next head. A re-watch after a push is
a new head and therefore a new watcher. The step 5 rerun is the one same-head
re-watch: step 5 dispatches one watcher for the head, naming the rerun's run
id and the attempt that failed, and that watcher waits for the new attempt,
then watches every check on the head. No other second watcher on a red head.
A `Resume` dispatch (step 2) continues a saved watch that ended `pending` or
`blocked` by failed reads; it is the same watch, not a second one.
The runner additionally shares ownership across filenames for the same target,
including its GitHub host. A resume with a changed `GH_HOST` is blocked.
A `watching` response names the original owner's state file: await that owner's
handback, or report an unavailable owner rather than polling it. A `resumable`
response uses that state file and its original deadline. Reused terminal results
are dated saved evidence; they do not establish current merge readiness. A
reused `pending` or read-error `blocked` result names the state file a `Resume`
dispatch continues. Different expected-check sets are a reported gap. Keep the
default per-user registry across dispatches so this safeguard applies.
The rule covers polling and watching; a single `gh pr checks` or `gh run view`
read, such as the pre-push snapshot in step 8 or the attempt read in step 5,
is not polling and the parent runs it itself.

## Workflow

1. **Resolve the target.** `git branch --show-current`, then `gh pr view --json
   number,url,state,headRefName,baseRefName`. If the branch has a PR, resolve its
   target repository and branch, and work its checks. The target remote may
   differ from the feature branch's remote. If it has no PR
   but CI runs on push (e.g. a direct-to-main workflow), work the branch's runs
   instead: `gh run list --branch <branch> --commit <sha> --limit 5`. Pin the
   target SHA with `git rev-parse HEAD`, compare it with the remote PR/run head,
   and identify the required checks. No branch, no CI, or unavailable access
   gets a precise report; missing checks are not green.
2. **Dispatch one designated watcher to execute the bundled command.** Pass the
   filled dispatch block with the target from step 1. The same command
   handles PR checks and branch-only runs; the watcher does not compose CLI loops.
   - Merged or closed (`gh pr view --json state,mergedAt,closedAt`) → the
     watcher reports `merged` or `closed` at once and the loop ends: a closed
     PR has nothing to fix, and a merged head's remaining checks belong to the
     base branch.
   - Merge conflicts on the open PR at the pinned SHA (`mergeable:
     CONFLICTING`) → return `conflicted` at once, ahead of any check result.
     GitHub starts no `pull_request` workflows on a conflicted PR, so waiting
     only runs out the window, and green checks cannot make it mergeable. The
     verdict lists the failed and pending checks the PR rollup shows. The
     parent first takes the branch's faults among those failures through steps
     3–7; nothing is rerun, since every check runs again on the resolved head.
     Then step 8 resolves the conflict. Resolving a conflict is
     synchronization and uses no fix attempt.
   - Any failed check or job on the pinned SHA → return `failed` immediately,
     including checks not listed as required and jobs whose workflow is still
     running. Use the observed snapshot and available links; the watcher ends
     its turn before fetching logs or classifying merge requirements. The parent
     owns those next steps. A required-only filter must not hide the failure.
   - `passed` means all reported checks settled without failure and, for a PR,
     GitHub reports it mergeable; unknown mergeability keeps the watch pending.
     Report green only when the caller's known required checks also passed on
     the target SHA.
     Unspecified required coverage is a reported gap, not proof of merge readiness.
   - Pending → the bundled command polls the PR state and its checks every
     thirty seconds (including child jobs for branch-only CI),
     within its bounded window. Completed job details are cached only while fresh
     metadata matches their SHA, run and attempt; running jobs are still read.
     Rate limiting pauses reads within the same deadline. **The watcher returns at the first failed check or
     job, a merge conflict, or the moment the PR merges or closes**, naming the check or the
     state and listing the checks still pending. Neither the watcher nor the parent waits for the
     remaining checks: any check still running when the fix is pushed reruns
     on the new head anyway, so waiting buys nothing and a failure visible in
     the first minute is acted on in the first minute.
   - `pending` at the deadline → dispatch a `Resume` for the same head with
     the returned state file and a new `Deadline` sized the same way. The
     runner keeps the saved target and expected checks. A resumed watch that returns `pending` again with the same
     pending checks, none newly settled, is a stalled run: report it with the
     check links instead of resuming again.
   - `blocked` whose reason is a failed read (expired `gh` auth, network) →
     restore access, confirm it with one `gh auth status`, then dispatch a
     `Resume` the same way. If the resumed watch blocks on reads again, report
     it with its reason: a further `Resume` would only return it with
     `reused: true` and `deadlineIgnored`. A `blocked` naming cancelled checks or
     no passing check is a verdict: report it.
   - Old-head, missing, cancelled, or superseded checks → report that state,
     not green. A new push requires a newly pinned target SHA.
3. **Red → the parent collects evidence.** GitHub Actions: `gh run view <run-id>
   --log-failed` and read the failing step's actual output. External checks: surface
   the link; if the cause isn't reachable from the repo, report rather than guess.
4. **Diagnose in repo context.** The branch's own recent commits are the prime
   suspects: check `git log` and the diff against the base branch before suspecting
   infrastructure.
5. **Rerun or repair?** Classify the failure by what its log and the branch's
   diff (`git diff --name-only <base>...HEAD`) show:

   | The log shows | The diff | Then |
   |---|---|---|
   | No failed test: the runner died, or checkout, install, a download or a service the job calls failed | anything | Infrastructure failure: rerun |
   | A failed or timed-out test | adds or changes that test, or code it runs | The branch's fault: continue to step 6 |
   | A failed or timed-out test | touches neither | Another owner's broken test: rerun, and report it |

   A flaky test, one that passes on some runs and fails on others, is a broken
   test and never an infrastructure failure. Passing locally, on an earlier
   head or on a rerun does not clear it: for the branch's own test, steps 6–7
   find what differs between runs (timing, ordering, shared state, clock,
   randomness) and fix that. A test whose code you cannot place outside the
   diff is the branch's.

   To rerun: read the attempt (`gh run view <run-id> --json attempt`), `gh run rerun
   <run-id> --failed` once, and dispatch the head's rerun watcher with the run id and
   that attempt.
6. **Reproduce locally when feasible.** Read the failing workflow command and
   run the relevant focused case before the fix and again after it. Keep mandatory
   local gates. Full suites run in PR CI by default; a wider local run needs an
   explicit repo/user requirement or a named unresolved integration risk.
7. **Fix in-session.** Address the cause of the red check; do not bundle
   unrelated changes into the fix. After completed review, a bounded CI repair
   proceeds through step 8's synchronization and focused verification to push and
   re-watch, without another review or mutation round for the repair alone.
   Integration changes that invalidate prior review coverage receive affected
   review. Preserve any open reviewer findings; a CI repair
   does not close them. If the cause requires new scope or a different design,
   report that decision before expanding the repair. Existing user and repository
   requirements still apply.
8. **Synchronize before every repair push.** Preserve unrelated dirty work and
   commit only the fix's files; use the repo's push conventions and push skill if
   it ships one. Refresh the associated PR's state, head and actual target
   repository and branch. If it merged or closed, end this loop and preserve
   unpushed work for the appropriate follow-up. Pull the remote feature head
   without rebasing. For an open PR, fetch its current target and merge every
   missing commit, even without conflicts. A previous sync, pulling only the
   feature branch, or GitHub reporting mergeable does not satisfy this step.
   Branch-only CI pulls its upstream without inventing a PR target.

   Resolve mechanical conflicts in-session. Resolve semantic collisions using
   governing requirements or decisions when they determine the result, finish
   the merge, and continue. Stop for a new scope, product, policy or authority
   decision only when the existing contract cannot settle it. A failed fetch or
   unresolved merge blocks the push; complete resolvable conflicts rather than
   handing them back automatically. Refresh the combined diff and PR text, run
   affected focused checks and local gates, and refresh invalidated review
   coverage. Never rebase published commits or force-push.

   Immediately before pushing to an open PR, refresh its target and fetch it
   again. Verify the fetched target tip is an ancestor of HEAD; if the target
   changed or has missing commits, integrate it and repeat affected checks.
   The checks' evidence stands without a rerun when that merge is clean and
   the incoming paths (`git diff --name-only --no-renames <evidence tip>..<fetched
   target tip>`, the evidence tip being the target tip in the revision the
   evidence ran on) pass three checks: none is a path the branch changes; none
   is read by an affected check (its package or directory, what that imports
   or builds from, and the dependency, build and tool configuration it loads);
   and none imports, builds from or tests a path the branch changes, directly
   or through other modules. A path you cannot place, or whose dependencies
   you cannot bound, counts as read. Record the compared range with the reused
   evidence.
   **Synchronization has no retry cap**: continue integrating and validating
   concurrent target or head updates. A remote-head push rejection returns to
   synchronization and validation, never a force-push. These rounds neither
   consume nor reset the two fix attempts per failing CI cause. Push only after
   the latest fetched target is included and affected checks pass.

   Before that final target refresh, the parent runs one `gh pr checks` read of
   the old head (a single read, not a watcher dispatch): a further
   check that failed while the fix was being written is diagnosed from its log
   and folded into the same push when its cause is in scope; otherwise it is
   named in the report. Carry
   existing authority forward and honor no-commit/no-push instructions. If delivery
   is unavailable, finish the authorized local repair and name the remaining step.
9. **Re-watch** (step 2, a new watcher for the new head). Hard cap: **two fix attempts per failing cause**; a
   step 5 rerun is not one of them. Acting at the first failure means a later check on
   the new head can surface a different cause; that is a new cause with its own
   two attempts, not a third attempt on the first. The same check failing after
   its second fix ends the loop: stop and report the diagnosis and recommended
   next step instead of thrashing.

## Output

- Final CI verdict (green / conflicted / still red / pending / superseded / blocked), target
  SHA, expected checks, watcher model, and PR/run link. Name the immediate next step.
- Per attempt: what failed, the root cause, and what changed (files + commit).
- Per rerun: the job and its step 5 row. For another owner's broken test, add
  the test's name, its failure and the run link, as a defect that still needs
  an owner.
- If not fixed: the diagnosis, the failing-log excerpt or check link, and the
  recommended next step.

## Boundaries

- Never force-push, amend, or rewrite published history; fixes land as ordinary
  commits on the current branch.
- Fix only the cause of the red check. Unrelated failures and pre-existing dirty-tree
  changes are reported, never swept into the fix commit.
- Never delete, skip, or weaken a failing test or check to get to green: a red check
  that encodes an intended-behavior question is reported as a decision for the user,
  not worked around.
- Two fix attempts per cause maximum; a repeating failure is a finding, not an
  invitation to iterate blindly.
- The fix stays in the implementing session. The designated `ci-watcher` agent
  always owns watching; it never fixes, reruns workflows, commits, or pushes.
- When a step goes off this workflow's path (GitHub refuses `gh run rerun --failed`
  until the whole run completes, a watcher verdict the parent cannot trust, a race
  the loop cannot see), the main session decides the next step and tells the user
  plainly what happened and what it chose.
