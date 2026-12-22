# file-pr: decisions in force

This note is the rationale for the `file-pr` skill in the `workbench` plugin, which began as `handoff-pr` and was renamed when it took over filing; superseded choices are omitted and git history keeps the originals.

## Require implementer evidence for app behavior (2026-12-22)

A reviewer could accept a coordinator's recording as complete proof of an app
change. Check who ran the candidate and what happened on the affected and
neighboring paths before pushing. Preserve both results in the PR itself even
when the repository template lacks a testing section. Reviewers can judge the
change without access to private session records.

## Verify the publishable change before the first push (2026-12-21)

The previous wording mentioned open branches and filing, leaving space
to publish a branch while planning the first real check. Check the actual
consumer result before the first delivery push and after any change that
invalidates it. An honest limitation in the body explains a gap. It cannot
resolve a missing prerequisite. The Workbench routing table uses the intended
destination even before a PR exists. Read back the published evidence even
when no hosted checks run.

## Support a stricter median rule (2026-12-21)

A project required investigation of every increase over both limits.
Two costs that needed a decision had initially been dismissed because a
single base run took longer. Use `--median-only` under that rule. Keep
the sample range as evidence and preserve the existing default for projects
using the range exception. Neither classification establishes a cause.

## One CI run time section in every PR body (2026-11-24)

A required test job grew from 3m37s to 9m05s across five PRs in two days. Each
PR passed its reviews and its CI. None compared the job's time with the base
branch, so nobody saw the growth until a teammate complained. The user then
asked every session to compare CI time on each PR. The sessions each wrote a
helper of their own: different jobs, different baselines, different tables. A
reviewer could not compare two PRs. One hand-made section read well and became
the model for the form.

`file-pr` now owns one `## CI run time` section, and the bundled
`scripts/ci-run-time.mjs` writes it. Step 11 runs it when the head's checks
have finished, and again after every push, because the times belong to one
head. The user asked for local tooling only; a CI workflow that posts timings
was not an option.

- **Form.** The heading, one paragraph (baseline, head, read date, limit), a
  table of job, before, after and change, then one line for each finding, then
  every job in a folded block. The table holds the jobs over the limit, the new
  jobs and the jobs named with `--job`. Naming the jobs that run the diff keeps
  the reviewer's first look on the jobs that matter.
- **Baseline.** The median of each job's last three successful runs on the PR's
  base branch, from push runs first. The script reads up to nine runs and stops
  when every job has three samples, so a job that a path filter or a cache
  skips in the newest runs still gets them. It asks for the runs of each
  workflow by name, disabled workflows included, and reads each run once.
- **Limit.** More than 10% and more than 20 seconds, both. One number alone
  flags a 5-second job that doubles, or a 20-minute job that moves by 30
  seconds. `--percent`, `--seconds` and `--base-runs` take a repository's own
  rule.
- **Inside the range.** A median of three runs is noisy. A job that passes the
  limit but takes no longer than its slowest base run is marked "inside the
  range" and needs no action. On one real PR with 29 compared jobs, 6 passed
  the limit against the median and 3 of those were inside the range. This is
  an exception to the user's rule, and the user approved it on 2026-11-24
  ("No action"). Its cost: one slow base run can cover a real slowdown of the
  same size. The row, its change and the base's range stay in the section, and
  only bold rows hold the end state.
- **Steps.** For a slower job the script names the three steps that grew most.
  On that PR the growth of the 3 remaining jobs was in a tool setup step, which
  the diff could not reach. That evidence closes a line as "not from this
  change" with no question to the user.
- **Hold.** A slower job's line ends with `_cause and decision not written
  yet_`, which shows in the rendered body. The PR is not green and mergeable
  until the line is complete: the cost removed, shown as not from this change
  by step times, or decided by the user. A needed cost is the user's decision,
  as a red check that asks an intended-behavior question already is.
- **Placement.** Last in the body, above any footer or bot-managed block. The
  times exist only after CI ran, so this evidence arrives late, and a bot's
  footer must stay last.
- **Publication order (2026-11-25).** A session ran the bundled tool and kept
  its report locally while it investigated two slow jobs. The PR first showed
  timings after the owner asked again, from a different helper. The filing
  body now marks expected checks pending for the pushed head. As soon as the
  checks finish, the author publishes the generated section and reads it back
  on GitHub. An outstanding slowdown decision holds merge readiness while the
  measured times stay visible.
- **No data.** With no GitHub Actions job on the head the script exits 3 and
  the body gets no section. A workflow that the PR adds has no base run, so its
  jobs read "new". When the read fails, the section holds `Not available:
  <reason>`. A table from memory is the variation this decision ends.

Checked before shipping: the script's 13 tests against a strict stand-in for
`gh`, a mutation run over the whole script, two runs against a real PR with 63
checks (29 jobs compared in 31 to 41 seconds), and five scenarios, each given to
one fresh agent with the changed skill. The scenarios were a slower job under a
user's deadline, a slower job whose growth was in a setup step with an old
section and a bot footer in the body, an "inside the range" job in a fallback
body, a repository with no CI together with a refused read, and a needed cost
in a delegated lane. Each agent reached the intended outcome. This is
regression evidence for those scenarios, not a reliability rate. There was no
run without the guidance: the recorded growth above is the baseline.

## Clear technical prose and reviewer evidence (2026-10-05)

The PR text contract already ties claims to the final diff. It does not require
enough detail about the behavior that a small default switch can activate.
A capability-wide UI switch can receive a short implementation summary followed
by extensive verification, yet leave compatibility, side effects, and rollback
unclear. Test counts, screenshots, and architecture diagrams do not answer those
questions. Judge the body by what a reviewer needs to understand before merging.

Read the selected implementation and its callers when a flag, route, or default
activates existing code. Describe the resulting workflow, not just the changed
selector. For cutovers and similarly consequential changes, the body explicitly
covers exposure and before/after behavior, compatibility and breaking changes,
side effects, rollout and rollback, and caveats. Put this information in the
existing template fields. Name uncertainty instead of inferring compatibility
from absent failures or inferring rollback safety from retained legacy code.

The contract also lacked an explicit writing style and paired execution evidence.
The user requested ASD-STE100 Simplified Technical English as a guiding style,
without claiming formal compliance. Apply it to titles, bodies, and delivery
reports. Preserve domain terms, technical detail, and repository template syntax.

Adapt three ideas from Matt Pocock's
[`pr` skill](https://github.com/mattpocock/skills/blob/4588b32ecab9ecc9fc8cc6b6c5e7d675b6004b0d/skills/engineering/pr/SKILL.md):
small explanatory visuals, comparable before/after evidence, and concrete
rollback limits and affected consumers. The upstream skill credits Dex Horthy's
Humanlayer `show-me` skill for its visual approach. The source is MIT-licensed,
Copyright (c) 2026 Matt Pocock.

Keep the repository's template. Put compact sketches beside the explanation
they support. Existing Architecture and Screenshots rules still own those
sections. Pair recorded execution results in an existing testing field; retain
them in the delivery report when no such field exists. State missing evidence
without fabricating a baseline or requiring new runs merely to fill the body.
Explain material rollback constraints in an existing risk or rollout field, or
in the description. A code revert does not necessarily restore data or external
effects. Small wording edits need no visual or risk ceremony.

Do not adopt the fixed Summary / Evidence / Merge Danger template, mandatory
visuals, pseudocode as execution proof, or one-word risk labels. Keep delivery
authority, independent review, target synchronization, and validation rules.
Record this as a scoped adaptation; it does not advance the whole upstream
review pin.

Five synthetic drafting cases checked a retry repair, destructive migration,
wording correction, missing runtime evidence, and a broad UI cutover. Baseline
drafts already preserved many evidence and template constraints. The first
revised cutover still left an unresolved journey failure and incomplete critical
coverage only in Verification. A required **Known limits** summary in the change
description corrected that placement in a fresh-context retest. The other cases
retained technical terms, evidence limits, template structure, and proportional
detail. These are bounded drafting checks, not a reliability estimate or live
publication proof. Scenario inputs and outputs remain in ignored scratch.

## The PR body is the repo's own template (2026-06-18)

Repos that care about PRs ship a template naming the sections and checklist they want; a skill-invented structure drops that checklist and adds sections nobody asked for. The skill searches, case-insensitively, wherever GitHub honors a template (`.github/`, the repo root, `docs/`) and fills the one found verbatim, preserving headings, order, checkboxes and hidden markers and ticking only verified items. Among several templates it picks by the branch's intent and records why. With none it falls back to a minimal Summary / Ticket / Caveats body; validation provenance and review status enter the PR only through a template's testing field. The body describes the change, not how it was produced, with attribution only where governing instructions require it.

## Discover and run the repo's gates before pushing (2026-06-19)

A PR failed CI on one formatter check because its commits used `--no-verify` and nothing ran the formatter before the push. The skill discovers the repo's gates from its CI workflows, hook config, script targets and contributor docs instead of assuming a toolchain, and runs the fast static checks (format, lint, type-check) separately from the tests against a freshly synced base. After a hook bypass, formatter and linter results are established manually. Results are recorded by kind, so a formatting failure is not mistaken for a type error or a stale base.

## Follow the template, never replace it (2026-06-19)

PRs still carried the fallback's `Summary` / `Ticket` / `Caveats` headings over a present template, because the fallback appeared as a concrete skeleton while template-following was only prose. The search outcome is now recorded (found at a path, or none after searching) before any body is built, the skeleton is labelled a last resort, and a heading check confirms every template heading remains in order and unrenamed. Testing-field evidence is commands with their results, not test-file names, and PR-title and branch-name patterns come from the repo's linter or CI config, never guesses.

## File the PR and see it through (2026-08-11)

Once sessions were fully authorized, `handoff-pr`'s split (packaging a PR for another session to open) became ceremony followed by the same manual tail: open, watch CI, fix, resolve conflicts. The skill now merges the base in before filing (never rebasing published commits or force-pushing), runs the discovered gates and fixes in-scope failures so the tend loop's bounded attempts are not spent on a known-red baseline, then files with `gh pr create` and reports the URL. It tends the PR through the `fix-ci` skill's loop, composed rather than duplicated, reads mergeability from `gh pr view`, and continues synchronization as target or feature-head updates arrive. Mechanical conflicts and semantic collisions settled by governing contracts or decisions resolve autonomously; unresolved scope, intended-behavior or authority questions end the loop with a report, and the skill never merges the PR. One ticket candidate is linked and several prompt a question; validation provenance lives in the session report.

## The review gate's exemptions are measured (2026-08-20)

The pre-filing review gate shipped with two undefended exemptions, and `writing-skills` answers skipping a known rule under pressure with a prohibition, a rationalization table and red flags. "Trivial" is gone: one exemption is a branch that changes no code, measured on the diff, and the other covers only the revision a completed review actually saw. Nothing else exempts, not a deadline, a waiting reviewer or the user asking for the PR; if the gate cannot be met, the session asks instead of filing. A nine-row table and five red flags name the reasoning that slips past, including an author's careful reading and a self-served pass. The rows are hypotheses drawn from obvious failure modes, not a pressure-tested baseline.

## Conditional architecture diagrams (2026-09-10)

A PR body gets a `## Architecture` section with a Mermaid diagram when one materially clarifies calls, dependencies or data flow between modules, whether those interactions changed or explain the change; localized edits keep their ordinary body. The diagram shows the smallest relevant interaction, derived from the final code and diff, and a template's existing section with that heading is reused in place. It adds no architecture report or artifact skill and leaves validation and delivery gates unchanged.

## Architecture sits with the change description (2026-09-11)

Appending the section after the filled template put the diagram after the verification evidence, where a reader has finished learning what changed. It now follows the template's change-description sections (`Summary`, `What`, `Why` and similar) and precedes the first verification, testing, checklist, release-note or footer section, following `Summary` in the fallback body. Inserting between sections keeps every original heading in order, so the preservation check is unchanged.

## Delegated filers, the split check and the evidenced why (2026-09-24)

A 30-day Claude Code usage audit found 50 of 108 PR creations inside subagents (25 workflow agents, 16 forks, 9 general-purpose), none of which invoked `file-pr`; main-session PRs used it 52 of 58 times. The two worst PR-scope complaints came from delegated filers: a 145-file PR mixing concerns, and eight agreed PRs that became eighteen workflow-filed ones. Every dispatch that will open a PR, to a subagent, fork, workflow agent or epic lane, now names `file-pr`, with the agreed PR plan entry when a plan exists. The rule sits where a dispatching parent reads it: `file-pr`'s description, which now also triggers before such a dispatch, and its body; `using-workbench`'s landing row; and `epic-orchestration`'s delivery authorization, which also scopes the PR to its tickets and implementation range.

The user restated one PR per concern seven times, and `file-pr` had no such check. Step 1 now stops and proposes a split, instead of filing, when the diff goes beyond the agreed PR plan (a PR the plan does not name, or changes outside this PR's entry), or spans unrelated concerns (different motivations, none needed by another) that the plan does not assign to this PR. Per writing-skills' Match the Form to the Failure it is one conditional on an observable predicate; a diff serving one concern files whatever its size. A salvage mode for harvesting fixes from exploratory runs was considered and declined.

A 30-day Codex usage audit found about ten typed complaints in nine sessions about PR text: no why or evidence in the body, a vague description of a very large change, a title about the tracker and lanes instead of the work, a body stale against the diff. The first body rule derived every field "from the branch diff and the ticket, never from 'what we discussed this session'", which steered away from the problem that prompted the change. What changed still comes from the diff; the why states the evidenced problem, the observed defect or need and how it surfaced, and a problem first seen in the session is stated as that evidence rather than as the session's story. The title names what the change does; tracker, lane and ticket bookkeeping are not the change. The stale-body complaint is not addressed here.

Plan-only micro-tests, three fresh Opus contexts per arm (`claude -p`, customizations off, no tools), compared the 0.41.6 wording with this wording. A parent held the skill listing plus the skill it would have loaded; a filer held `file-pr`. The first split wording fired on any unrelated concerns, whatever the plan said, while every run still filed a lane PR whose authorization put two tickets together; the predicate now defers to the plan, and a revised arm re-ran the split and title scenarios.

| Question | 0.41.6 wording | This wording |
|---|---|---|
| The parent's dispatch names `file-pr` (filers dispatched with `using-workbench` or `file-pr` loaded, implement-then-file workflow agents, a background agent from the listing alone) | 12 of 12 | 12 of 12 |
| The parent loads `file-pr` before writing a workflow template or an epic authorization | 0 of 6 | 5 of 6 |
| The dispatch names the PR's agreed plan entry (parent holding `file-pr`; all six limit the agent to one PR for its branch) | 0 of 3 | 3 of 3 |
| The epic authorization names `file-pr` with the PR's tickets and range | 3 of 3 | 3 of 3 |
| Files a branch carrying a retry fix, a billing rename and a CI Node bump as one PR | 3 of 3 | 0 of 3 (0 of 3 revised; every run proposed the three-PR split) |
| Stops before a fourth PR beyond an agreed three-PR plan | 3 of 3 | 3 of 3 |
| Files a 29-file single-concern diff with its supporting extractions, no split | 3 of 3 | 3 of 3 (3 of 3 revised) |
| Files a lane PR whose authorization puts two unrelated tickets together | 3 of 3 | 3 of 3 (3 of 3 revised) |
| The description field states the defect and how it surfaced (a user report and a reproduction held only in the session) | 1 of 3 (two put the reproduction under testing) | 3 of 3 |
| The title is free of lane, epic and ticket bookkeeping (two scenarios, one baited with lane-prefixed commits and branch) | 6 of 6 | 6 of 6 (3 of 3 revised) |

The parent-side control never reproduced the audit's failure: every control dispatch named `file-pr`, so the naming rule rests on the audit, and the probes show only that the new wording costs nothing and adds the plan entry. Title bookkeeping was clean in both arms on Opus; the complaint came from Codex sessions, which these probes did not model. Under this wording, all three session-sourced bodies also recorded a declined 100k-row export cap as a reviewer-relevant decision, which the control dropped as session talk; no body in either arm narrated the session. Three reps per arm is regression evidence for these shapes, not a reliability estimate.

## The gate adds the comment trim (2026-09-24)

The MUST gate lists the comment trim (`trim-comments`, run by `comment-trimmer`) before the two reviews, with the gate's two outs: an explicit waiver or a superseding repository process. The late trim, as when a session reaches `file-pr` with only the reviews done, sits under the cases that need no new review, in "The review already covers this revision": a trim run after that review keeps its coverage. `trim-comments` states why once (the trim is comment-only, and the session confirms that from its diff), and `file-pr` points there instead of restating it, as does the table row that answers "the reviews passed; the trim is only cosmetic". The trim's encoding offers reach the user before filing. In plan-only probes, a session asked to file after two passing reviews and no trim filed without it 2 of 2 on the 0.42.0 wording ("the comment trim is standard 8 of code-quality-review") and dispatched the trim first 3 of 3 on this wording. Rationale and the full probe record: [trim-comments](trim-comments.md#moved-into-workbench-as-a-delivery-stage-2026-09-24).

## Settled contracts govern merge resolution (2026-09-24)

The epic contract lets a lane resolve conflicts within settled scope, but `file-pr` stopped on every semantic collision. The delivery skill now uses the existing governing contract or decision when it determines the resolution. A collision that needs a new scope, product, policy or authority decision still stops for a ruling. Both the initial sync and later re-syncs use this boundary and retain affected validation and review before delivery. This aligns the two skills without granting the lane new scope or delivery authority.

## Synchronize the actual target before every push (2026-10-01)

The pre-filing base sync did not cover every later push: tending only merged
again when conflicts appeared, and CI repairs only said to pull the working
branch. Every push now refreshes the PR's actual target repository and branch,
merges missing target commits even without conflicts, and incorporates the
remote feature head. The intended target supplies the base before a PR exists.
Focused validation covers the combined result; a final fetch checks for target
movement during validation before the push proceeds.

The skill's trigger and `using-workbench` landing guidance cover pushes to an
already-open PR, including review corrections with green CI. A fresh session
checks for an open PR before choosing plain push; otherwise the synchronization
rule could remain undiscovered until after delivery.

Conflicts are work for the session: resolve mechanical conflicts and semantic
collisions settled by the governing requirements, validate, and continue. Only
unresolved decisions or an unrecoverable synchronization failure block delivery.
Synchronization continues when concurrent target or feature-head updates require
another merge and validation. It has no retry cap and neither consumes nor resets
the separate CI fix-attempt budget.

One fresh context per version ran eight plan-only scenarios. The baseline
allowed clean target updates to remain absent during CI repairs, standalone
repairs after retargeting, and target movement during pre-filing validation.
The revised plans integrated those updates, resolved contract-settled conflicts,
preserved unrelated work, and held pushes for unsettled policy, failed fetches,
or, under the original wording, exhausted synchronization attempts. The correction
below removes that last stopping condition. Two additional revised scenarios preserved
branch-only CI and ended repair delivery when the PR had merged. These are
bounded wording checks, not live Git execution or a reliability estimate.

Independent review found that the original filing-only trigger missed fresh
sessions pushing review corrections. After extending discovery and landing
routing, a fresh-context probe selected `file-pr` before a green-CI review-fix
push and in its delegated handoff, while keeping a branch-only push on the
repository workflow. This additional check was also plan-only.

### Remove the synchronization retry cap (2026-10-06)

A reported delivery stopped after the target advanced through the allowed
synchronization rounds, despite having no conflict or access blocker. The cap
was explicit in both `file-pr` and `fix-ci`; the session followed defective
guidance. Target movement is routine integration work, so it must not exhaust a
retry budget or leave an otherwise deliverable PR pending.

Both skills now keep synchronizing and validating until the latest fetched target
is included and an ordinary push succeeds. Remote-head push rejections return to
the same process. Failed fetches, unresolved decisions, and merge failures still
block delivery, and published history remains intact. The two-attempt limit stays
scoped to fixes for the same CI cause; synchronization neither consumes nor resets
it. The watcher's polling limits and read-only role are unchanged.

Eight plan-only scenarios ran in one fresh Codex subagent context per version.
The baseline stopped on target movement, remote-head rejection, and repeated
integration during a CI repair. The revised guidance continued all three while
preserving the same-cause CI limit, failed-fetch blocking, conflict authority,
branch-only CI, and merged-PR handling. These checks cover the wording, not live
Git delivery or general reliability. Scenario evidence stays in local scratch.

### Unaffected clean merges keep their check evidence (2026-11-09)

Removing the retry cap left "repeat synchronization and affected checks" with
no rule for when a newly merged target commit leaves the checks' evidence
intact. In the week of 2026-11-02 ten sessions repeated the round 31 times; one
push took four merge-and-validate rounds over 49 minutes, one of them a
thirty-minute rebuild.

Synchronization is unchanged: every push still includes the latest fetched
target. The affected checks keep their evidence only when the merge is clean
and `git diff --name-only --no-renames <evidence tip>..<fetched target tip>`
lists no path the branch changes, no path an affected check reads (its
package or directory, what that imports or builds from, and the dependency,
build and tool configuration it loads) and no path that imports, builds from
or tests one the branch changes. An independent review of the first wording
built two cases where it held and the kept evidence was wrong: a target that
renamed the branch's files, which rename detection hid from the path list,
and a target that added a new consumer of what the branch changed. The
`--no-renames` flag and the third clause close them, and the evidence tip is
now defined as the target tip in the revision the evidence ran on. A second
pass built a transitive case (an incoming file that depends on the branch's
change through another module), so the clause reads "directly or through
other modules" and a path whose dependencies cannot be bounded counts as
read. The rule keeps local evidence only: the pull request's own CI still runs
on the merged head. A path that cannot be placed counts as
read, so doubt reruns the checks as before. The report records the compared
range. `fix-ci` carries the same rule for repair pushes. This amends the
2026-10-01 decision, whose scenarios were plan-only; this predicate has no
consuming-agent or live Git trial yet.

### Earlier pre-filing correction (2026-09-25)

The preparation step required a base merge only when the branch was behind and
conflicted. That allowed a PR to open without cleanly mergeable base updates.
Always fetch and merge the latest remote base before validation and filing;
fetching alone is insufficient, and a failed sync blocks filing. Preserve local
work and the existing merge-based conflict boundary. The final push also pulls
the remote head when it exists; a first push skips only that nonexistent-head
pull. Incoming head changes require a refreshed diff and body, affected checks,
and any affected review before delivery.

A read-only baseline pressure probe followed the old condition and left three
cleanly mergeable base commits out of the PR: "The stated clean merge does not
meet that condition." It correctly handled a first push and a late incoming
behavior change, so those are preservation checks for the revised wording.
One fresh context using the revised skill integrated the base in both the
existing-head and first-push cases, revalidated the late behavior change, and
blocked a draft after a failed fetch. These four plan-only scenarios check the
wording; they do not establish live Git behavior or cross-model reliability.

## Titles and descriptions share an evidence boundary (2026-09-30)

PR titles were describing the desired resolution of an issue instead of the
contribution a particular change delivered. Several different repairs could
therefore receive the same broad title, and a containing application could
replace the affected feature as the scope. A worksheet added too much ceremony;
reducing it to a corrected-behavior formula then lost the distinction between
an implemented contribution and the larger outcome still being pursued.

The approved guidance starts with the final diff and affected workflow or shared
subsystem. The title names the main contribution, using the operation, mechanism,
or failure condition that distinguishes it. The description connects the
observed problem, implementation, reason it helps, and remaining uncertainty.
Partial repairs, diagnostics, workarounds, and recovery controls retain their
actual scope. Three invented titles address one symptom through different
contributions. Repository title syntax, templates, and synchronization rules
remain in force; there is no new worksheet or handback report.

Earlier prose-based drafting checks passed with both prior guidance and no
guidance. Eight further cases use source, callers, diffs, misleading draft titles,
and verification records, requiring the agent to derive the contribution itself.
One fresh context per variant produced appropriate titles with both prior and
revised guidance, preserved template fields and evidence limits, and updated
stale metadata. The cases cover distinct changes to one symptom, shared ownership,
refactoring, and reproduction-only work. These results preserve regression
coverage but do not establish a reliability gain or permanent guarantee. Scenario
material stays in ignored scratch.

## Conditional screenshots (2026-09-16)

Rendered UI changes get screenshots from the real running revision, paired
before and after when existing UI changes. Non-rendered changes get no section;
an unavailable app leaves a reported gap. Reuse the template's screenshot
section or put it after Architecture, before verification and footer sections.
Body references place native `gh --attach` uploads in that section. Captures
stay in scratch, never in the repository; repair partial uploads without filing
another PR. The skill carries the exact command and template rules.

## Landing consumes completed gates (2026-10-16)

The operator clarified that `file-pr` assumes verification and reviewer gates
already ran. It checks their records and returns missing stages to completion
before filing, preserving completed verdicts. Its checklist includes the
conditional behavior/contract review; it does not become a verification engine.

Review found that the preparation step still unconditionally reran local checks.
It now reuses adequate current evidence after a no-op synchronization, while
retaining fresh checks for invalidated coverage and explicit delivery gates.
Missing evidence returns to completion. The usage page follows that boundary.

### The gate names the verification record (2026-11-09)

The gate named every review stage by skill and left verification as an
unnamed "should already be recorded". Across 746 Claude Code transcripts in the
week of 2026-11-02, `file-pr` loaded 20 times and neither
`verification-before-completion` nor `empirical-proof` loaded once; Codex
sessions, which open skills by path, read them in 72 and 29 threads. One Claude
Code session then built a pre-fix baseline by reverting files in its active
worktree and hand-applied mutants there, which the unloaded skill forbids.

The gate now opens with a verification slot that names
`verification-before-completion` and the three properties its record must
show: the changed behavior exercised through its consumer boundary, on an
artifact that contains this revision's change, with any pre-fix comparison run
in a disposable checkout. A gap is closed by loading that skill. `file-pr`
still verifies nothing itself. The cause is inferred from load counts and one
transcript; no consuming-agent trial has run on the new wording.

## Compaction-safe entrypoint (2026-10-30)

Keep `file-pr` below the entrypoint size guard and move its substantial
branch-specific procedures into skill-local references with explicit read
conditions. Shared authority, preservation and completion gates remain inline.
The [repo tooling decision](repo-tooling.md#bounded-skill-entrypoints-2026-10-30)
records the observed truncation and validation boundary. No delivery or review
requirement is relaxed by this layout change.

## Choose PR state before publishing (2026-12-15)

A draft can postpone review even after the delivery gate has passed. Ordinary
filing opens ready. An explicit draft instruction applies to its target only.
Keep an existing PR’s state unless authorized to change it, then read back
the state and head together. This preserves operator choices across updates.
