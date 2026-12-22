# file-pr

The completion record also carries the optional Muse `scope-review` report or
`SKIPPED` reason. If it was never attempted, follow its host invocation directions
once; any invocation problem skips. Filing does not rerun an earlier attempt,
require Muse clearance,
or hold for Muse availability. Required review gates remain unchanged.

[Canonical skill](../../plugins/workbench/skills/file-pr/SKILL.md)

## What it does

`file-pr` turns a finished branch into a pull request, then tends it until it
is **green and mergeable**, or reports precisely why it stopped.

The title names the affected feature or shared subsystem and this PR's main
contribution. Its operation, mechanism, or failure condition distinguishes it
from other work on the same problem. The description connects the observed
problem to the implementation, why it helps, and what remains unresolved or
unverified. Both follow the final diff and its supported scope.
For a flag or default switch, it also reads the implementation being activated.
The body explains the resulting workflow even when earlier PRs added that code.
It uses ASD-STE100 Simplified Technical English as a guiding style, without
claiming formal compliance. Short sentences retain domain terms and necessary
technical detail.
If the repo ships a PR template, the body fills it in with headings, order,
checkboxes and hidden `<!-- markers -->` intact. The skill adds two
conditional sections, `## Architecture` and `## Screenshots`, and a
`## CI run time` section marked pending when Actions checks are expected.

It never merges, enables auto-merge, closes or re-targets the PR, force-pushes,
or rewrites published history. Without publishing authority or access, it
finishes local preparation and names the delivery step still needed.

## When to reach for it

Before the first push intended for a PR, when opening it and before updates,
including review corrections when CI is green. It checks that verification
and review cover the scope and revision being filed. A missing caller holds
publication. Explaining why a screenshot is unavailable cannot replace proof
that the changed path works.

For app changes the implementer runs the changed and adjacent workflows on
the candidate. A coordinator's recording alone leaves publication blocked,
even for a draft. Joined changes use the integrating developer's run.
The verification record comes from `verification-before-completion` and shows
three things: each changed behavior exercised through its user or consumer
boundary, on an artifact that contains this revision's change, with any
pre-fix comparison run in a disposable checkout and the active worktree left
unmodified. The applicable stages are comment trimming, code-quality review, test-quality
review for changed logic or tests, and `contract-review` for changed observable
behavior, consumer contracts or cross-component wiring.

A missing gate holds filing and returns to the completion workflow. Each stage
keeps its verdict and pass record; completed stages are not restarted. A late
comment-only trim preserves prior review coverage. Explicit user waivers and
repository process take precedence; non-behavioral prose/comments/config do not
require a new review. A draft PR is still a filed PR.

When another agent will open or push to the PR (a subagent, fork, workflow agent or epic
lane), the dispatch names `file-pr`, plus the agreed PR plan entry when there
is a plan, so that agent loads it.

| The problem | The skill |
| --- | --- |
| A finished branch should become a PR and be tended to green | `file-pr` |
| A branch with an open PR needs another push | `file-pr` before pushing |
| A branch or PR already exists and its checks are red | `fix-ci` |
| The PR is open and review feedback arrived | `receiving-code-review` |
| You are not sure the work is complete | `verification-before-completion` |
| The change should be merged directly | a plain merge or push |

## The three phases

At entry and before each push, it refreshes the PR's state and actual target
repository and branch. Before filing, it uses the intended target. A PR that
already merged ends tending; authorized remaining changes go on a new branch.

**Prepare.** Summarize from `git diff <base>...HEAD` and the commits. If the
diff goes beyond the agreed PR plan, or spans unrelated concerns the plan does
not put together, stop and propose a split instead of filing. Always pull the
latest base: fetch it from the remote and merge any commits the branch lacks,
even without conflicts. Preserve uncommitted work and resolve conflicts under
the accepted requirements; a failed fetch or unresolved merge blocks delivery.
Discover the repo's PR gates (CI workflows, hooks, build scripts, contributor
docs) and reuse current evidence covering the synchronized candidate. Run fresh
checks when integration or corrections invalidate coverage, or a repository gate
requires them at delivery; a no-op sync does not repeat validation. Neither
does a clean merge whose incoming target paths, listed with renames expanded,
include no path the branch changes, no path an affected check reads (its
package or directory, what that imports or builds from, and the dependency,
build and tool configuration it loads) and no path that imports, builds from
or tests one the branch changes, directly or through other modules. A path
that cannot be placed, or whose dependencies cannot be bounded, counts as read,
and the report records the compared range. Missing
completion evidence returns to completion. Full suites run in PR CI. Find the ticket link. Search for the PR
template case-insensitively in `.github/`, the repo root and `docs/`, and
record the result; the Summary / Ticket / Caveats fallback is allowed only
after an empty search. Draft the body and title using the PR text contract,
within enforced title or branch patterns.

**File.** Before every push, including CI and review fixes, pull the latest remote
feature head and fetch and merge the current target. A first push skips only the
nonexistent-head pull. Refresh scope, diff, title and body, run affected checks,
and refresh any review coverage invalidated by integration. Immediately before
pushing, refresh and fetch the target again and verify its tip is in HEAD. If it
changed or advanced beyond HEAD, integrate again, and validate again unless the
clean-merge rule above keeps the check evidence. Push per the
repo's conventions, then open or update the PR, with one
`--attach` per screenshot. The PR URL is reported as soon as it exists.

**See it through.** CI runs through `fix-ci`'s loop. A separate watcher (Sonnet 5.6 on
Claude Code or gpt-6.2-sol on Codex) returns at the first failed check or job,
including checks not listed as required, or at the first merge conflict. The
parent then collects logs and diagnoses the failure, or synchronizes the target
to resolve the conflict. A `passed` verdict needs a PR GitHub reports mergeable.
The skill resolves conflicts that appear while tending. Every push integrates the latest
target, even without conflicts. It refreshes the title and body when
the diff changes. When the checks finish, a bundled script writes the
`## CI run time` section: each job of the PR against the median of its last
three successful runs on the base branch. A job that became slower holds the
end state until its cause and decision are written. It stops at green and
mergeable with that section complete, when a CI cause exhausts its two fix
attempts, or when a genuine blocker prevents delivery, and reports why.

**Which state will the PR open in?**

A new PR opens ready for review unless you specifically requested a draft for
that target. An update preserves the existing state and auto-merge setting.
Changing draft status needs its own authorization. The agent checks the head
and draft flag together after the write and reports any mismatch. A pause
suspends the affected writes, even when the earlier authorization is valid.

## Common questions

**What makes a useful title?** It tells a reader what this particular PR changes
and where, even when other PRs address the same symptom. Retaining uploaded files
until a worker finishes, adding a manual retry, and logging rejected responses
are different contributions; calling each "fix imports" hides the difference.
Name the main contribution and put supporting edits in the description.

**Which surface belongs in the title?** Use the repository's product terminology
for the affected workflow or shared subsystem, tracing callers when needed.
The containing application or directory alone does not determine the surface.
If the repository enforces a broader scope, name the feature in the subject.

**How should the description read?** Explain the observed problem, what changed,
why that change addresses it, and what remains unresolved or unverified, within
the existing template. A ticket's desired resolution can exceed the contribution
of one PR. Partial repairs, diagnostics, workarounds, and recovery controls are
named for what they deliver. Refresh title and body when the final change moves.

**What belongs in a UI cutover or default-switch body?** Describe who gets the
change and compare the old and new workflows. Explain compatibility and breaking
changes, side effects, rollout and rollback, and known caveats. Cover affected
saved sessions, routes, automation, and embedded consumers. State required user
actions and compatibility gaps. A small selector diff can activate a large
behavior change, so read the selected implementation and its callers.

**Where does that impact assessment go?** Use the template's existing risk,
rollout, and compatibility fields. If those fields are absent, use bold labels,
lists, or a comparison table inside its change-description fields. Keep the
original headings and markers. Put material caveats beside the claims they limit.
When failures or unverified critical workflows remain, a brief **Known limits**
paragraph or list in the change description explains their effect on use or
release. Detailed run results stay in Verification. A long Verification section
does not substitute for explaining the impact.

**Does keeping the old implementation make rollback safe?** Establish the
actual recovery path. A source constant requires a rebuild and deployment; it
is not a runtime toggle. State whether saved data and external effects can be
restored, and whether rollback was tested. Name missing evidence. Do not infer
compatibility or reversibility from passing tests or retained source alone.

**How should evidence and visuals help?** Use a small workflow comparison,
logic sketch, or responsibility tree when it clarifies the explanation. Follow
the Architecture and Screenshots rules for those sections. In an existing
testing field, pair recorded results for the same before/after scenario. Include
the command or action and its result. State missing baselines and runtime checks.
An illustration is not proof, and a passing rerun does not erase an earlier
failure. For app changes name the implementing role, build, method and both
observed results in the body. Use an existing summary field when there is no
testing field. Keep private paths and detailed logs in the delivery report.

**Does every PR need a long body?** No. Detail follows the behavior and risk.
A wording correction can be one sentence. A capability-wide change must explain
its consequences. Use precise terms, active voice, and short, complete sentences.
Keep one idea per sentence and one topic per paragraph. Use lists or tables for
complex material, without removing essential detail or claiming STE compliance.

**My PR has `Summary` / `Ticket` / `Caveats` headings, but my repo has a
template.** The fallback replaced the template, which the skill forbids. Every
original heading must survive in order; the only additions are the two
conditional sections, the CI run time section and anything governing
instructions require, such as an attribution footer.

**When does the body get an Architecture section?** When a Mermaid diagram
materially clarifies calls, dependencies or data flow between modules that the
change alters or depends on; several touched files alone are not a reason. It
reuses a template's Architecture section in place, otherwise sits after the
change-description sections and before verification, checklist or footer
sections.

**When does it get Screenshots?** When the diff changes rendered UI. A frontend
diff touching only tests, types, data fetching or build config gets none. Captures
come from the real running branch, before and after when existing UI changed, and
never land in the repo. The section follows `## Architecture`, or takes its
place. If the app cannot run, there is no section and the report says why.

**Why does the body reference images before upload?** `gh` rewrites a reference
such as `![alt](./after.png)` to the uploaded asset in place, keeping the
section where it belongs. Re-attach failed uploads with `gh pr edit --attach`.

**What is the `## CI run time` section?** One table, in one form, that shows
whether this PR made CI slower. `scripts/ci-run-time.mjs` in the skill's folder
writes it from GitHub: each GitHub Actions job of the PR head, the median of
the same job in its last three successful runs on the base branch, and the
change. A job is over the limit when it changes by more than 10% and more than
20 seconds; `--percent`, `--seconds` and `--base-runs` take another rule. Bold
marks a slower job: one over the limit that also took longer than every one of
those base runs. When instructions require investigating every increase
over both median limits, use `--median-only`. This includes increases inside
the base range. The table holds the jobs over the limit, the new jobs and the jobs you name with
`--job` (those that build or test what the diff changes); the other jobs are
folded below it. The section goes last in the body, above any footer or
bot-managed block. When checks are expected, the published description shows
which head is pending from the moment the PR opens or receives a new push. As
soon as checks finish, the author publishes the bundled output and reads the
description back from GitHub to confirm the head and the comparison.

**A job is marked slower. What happens?** Its line ends with `_cause and
decision not written yet_`, and the script names the steps that grew most. A
reviewer can see the measured times while the author investigates or waits for
your decision. Merge readiness stays blocked until the author updates that
line in the description. There are three
ways to complete it. Remove the cost and push. Show that the growth is in a
step the diff cannot reach, such as a dependency install or a tool setup, with
that step's time here and on the base. Or report the numbers as a decision for
you and write your answer. By default, a job inside the base range needs no
disposition. With `--median-only`, a high base sample alone cannot clear it.

**Why a script and not a hand-made table?** Agents that measured CI time by
hand each chose their own jobs, baseline and layout, so reviewers could not
compare two PRs. The script fixes the baseline, the limit and the form.

**What if the repository has no CI, or GitHub refuses the read?** Once checks
settle, exit 3 means no Actions jobs ran. The author removes the pending field
or clears its contents if the template supplies the heading, and reports
"no GitHub Actions jobs". When the read fails, the section holds
the one line `Not available: <reason>` and the report names the gap.

**Does landing rerun checks?** It reuses current evidence unless integration or
corrections invalidate coverage, or the repository requires fresh delivery checks.
When checks need to run, static checks precede affected tests. Commits that
bypassed hooks still need evidence for the required checks, and known in-scope
failures are fixed before filing.
([decision](../decisions/file-pr.md))

**It stopped and proposed a split.** The diff went beyond the agreed PR plan (a
PR the plan never named, or changes outside this PR's entry), or held changes
with different motivations, none needed by another, that the plan did not put
in this PR. Decide the split, or fold the work into the plan, and it files. A
large diff serving one concern files normally.

**What goes in the why?** The problem that prompted the change and how it
surfaced: a bug report, a failing check, a reproduction, a measurement, the
ticket. A problem first seen in the session is stated as that evidence;
reviewers never see the session.

**It stopped and handed me a conflict.** It resolves mechanical conflicts and
semantic collisions whose result is settled by an existing governing contract
or decision, then runs affected validation and review. A conflict that needs a
new scope, product, policy or authority decision comes back to you. So does a
red check that leaves an intended-behavior question unresolved.

**Does every repair include the latest target?** Yes. It reads the PR's current
target, including a retargeted PR or a target in another remote repository,
before every push. Pulling the feature branch alone is insufficient. A failed
target fetch leaves the push pending.

**What if the target keeps advancing?** It continues merging the latest target,
with no synchronization retry cap. Remote feature-head push rejections also
return to synchronization. It still requires the latest fetched target in HEAD
and passing affected checks before pushing. Failed fetches and unresolved
merges or decisions leave delivery pending.

**Does every new target commit rerun my checks?** No. A clean merge keeps the
existing check evidence when `git diff --name-only --no-renames <evidence
tip>..<fetched target tip>` lists no path your branch changes, no path an
affected check reads, and no path that imports, builds from or tests one your
branch changes. The evidence tip is the target tip in the revision the checks
ran on. Anything else, including a path it cannot place, reruns the affected
checks. The report names the compared range for reused evidence.

**How long will it keep fixing CI?** Two fix attempts per failing CI cause.
Synchronization rounds neither consume nor reset those attempts.

**It found no ticket.** It proceeds and says so, asking only when there are
several candidates or the template requires one.

**Does it work outside GitHub?** No. It assumes `gh`.

## It's working if

- Every original template heading survives in order, and the report names the
  template path, or "none: fallback" after a real search.
- **Negative signal:** screenshots on an API-only PR, or a UI PR whose report
  says nothing about them.
- The title identifies the affected surface and this PR's contribution,
  distinguishing it from other changes to the same symptom. The description
  connects problem, change, and supported effect, including remaining limits.
  Both stay current with the diff.
- A cutover body explains exposure, before/after workflows, compatibility,
  side effects, recovery, and material limits. Unknowns are explicit.
- **Negative signal:** a capability-wide default switch described only as a flag
  flip, a rollback claim based only on retained legacy code, or caveats buried
  under test counts and screenshots.
- **Negative signal:** a PR mixing unrelated concerns, or more PRs than the
  agreed plan, filed without a split proposal; a delegated agent opening a PR
  without loading `file-pr`.
- The PR URL arrives before the tending report.
- The report, in the session's required handback format or verdict-first, gives
  the observed head, draft state, CI result and mergeability or terminal state,
  gate results, fixes, attempts and re-syncs.
- A PR whose head ran CI jobs has one `## CI run time` section, last in the
  body above any footer, for the current head, with every line complete.
- **Negative signal:** a hand-made timing table, a section left from an older
  head, or "green and mergeable" reported while a line still reads `_cause and
  decision not written yet_`.
- **Negative signal:** a force-push, a rebased published commit, a skipped check,
  or the skill merging the PR.

## Where it fits

`file-pr` is one of three landing options, with a direct merge and a plain push.
Verification, comment trimming and applicable independent reviews come before
it. It checks that their evidence covers the scope and revision being filed and
returns missing stages to completion. After it,
`receiving-code-review` governs acting on reviewer feedback.

## Writing the PR

When the title or body is drafted or revised, the author reads the [PR writing contract](../../plugins/workbench/skills/file-pr/references/pr-writing.md). It includes template preservation, the conditional architecture and screenshot guidance, and the CI run time section. Recovery reloads those rules before continuing the text; the completion and publication gates remain in the main skill.
