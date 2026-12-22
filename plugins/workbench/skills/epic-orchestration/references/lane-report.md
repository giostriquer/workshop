# Lane report template

Use `not applicable (<reason>)` for checks that do not apply. In particular,
behavior-preserving work may have passing characterization evidence without
regression RED; a claimed regression fix still needs defect-sensitivity evidence.
Keep applicable checks that were not run distinct from checks that do not apply.
Every check cites a saved record of its command, revision and output. The owner
accepts from those records without rerunning them.
For app changes `CHECKS` names the implementing driver, running build, method,
changed and adjacent results, relevant readback, evidence and shutdown.
Preserve the same fields in custom templates. For a local prerequisite name
the implementing lane that will run the combined result.
For a missing result, identify the first blocked step and assign the next
action in `NEXT STEP`. Keep local progress separate from delivery readiness.
The `scope` slot records the lane's one `scope-review` attempt at the completion
round; before that round it reads `not run (<why>)`.
The `delivery` slot in `CHECKS` reads `unpublished (awaiting authorization)`
until a delivery authorization has arrived. If a blocker intervenes, record
the authorized action and where it stopped. Before the completion round,
use `not run (<why>)` for outstanding reviews and their closure. Report
the observed head, draft
state, CI, merge state and each commit since acceptance with its
kind: integration merge, conflict resolution, CI fix or correction.

```
## <LANE> REPORT
STATUS: ready-for-validation | blocked | need-follow-up | need-guidance
WORKTREE + BRANCH + RANGE: <path> · <branch> · <base>..<head>
PER TICKET: <ID> · <change in one sentence> · red: <defect-sensitivity evidence, or not applicable + reason> · green: <results>
CHECKS: <consumer @ tested revision · supported action → changed path → expected and observed result, evidence, gaps or reason inapplicable> · <for app changes: implementer, build, method, adjacent check and result, shutdown> · <suite> <n>/<n> @ <revision> (<saved output>) · typecheck · lint · format · delivery: unpublished (awaiting authorization) | unpublished (authorized, held at <step>) | PR <link> <head> <draft or ready>, CI <state>, merge <state>, added since accepted <sha>: <each commit + kind, or none>
REVIEW: trim: DONE (<its comment-only commit, inside RANGE per trim-comments' Who runs it>) | NOTHING_TO_TRIM | BLOCKED | not run (<why>), encoding offers: <each, or none> · code: <n blocking / n advisory, one-line disposition each> | not run (<why>) · tests: PASS | ISSUES_FOUND (<n>, one-line disposition each) | not required | not run (<why>) · behavior/contracts: PASS | ISSUES_FOUND | BLOCKED (<findings and disposition>) | not required | not run (<why>) · scope: REVIEWED (<triage>) | SKIPPED (<category and evidence pointer>) | not run (<why>) · Mutation run: <line>
REVIEW CLOSURE (per discipline): not run (<why>) | <code | tests | behavior/contracts> · <reviewed revision> · <reviewer-confirmed finding IDs/dispositions + evidence> · follow-up passes: <n> · hold: <none, or the convergence condition that stopped this review>
FORKS/DEVIATIONS: <numbered, or "none">
DEBT + FOLLOW-UPS: <numbered: what, anchor, why not now, or "none">
NEXT STEP (unless ready-for-validation): <needed action or decision> · owner: <orchestrator | operator, with the exact ask> · <recommendation>
```
