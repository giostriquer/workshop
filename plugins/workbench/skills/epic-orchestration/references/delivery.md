## Completion review and delivery

**Inspect the range.** Before accepting a delivery range, inspect its full diff
and proposed new files for local support tooling and its integration changes,
not only the current working tree. Return accidental inclusion to the lane to
separate from delivery while preserving the tools and evidence locally. Required
verification still runs; excluding its harness does not waive the evidence.

**The lane's completion round.** The lane uses `trim-comments`, then
`code-quality-review` over the trimmed range, plus `test-quality-review` when
production logic or tests changed and `contract-review` when observable
behavior, consumer contracts or cross-component wiring changed. Applicable
reviews run in parallel. Dispatch each reviewer with the labelled lines its
description names. The trim's dispatch carries `Commit subject:`, so the
trimmer's comment-only commit lands in RANGE.

The lane, not the owner, attempts `scope-review`, once, through that skill's
Muse-only invocation directions for the current host. It supplies the epic goal
and journey step from its dispatch, the accepted increment and exclusions, and
what it claims against what it verified. It records `REVIEWED` with its triage,
or `SKIPPED` with the category and evidence pointer, in the report's `REVIEW` scope slot, and triages
advisory findings without another Muse pass. Invocation problems never trigger
fallback, setup repair or a delivery hold.

At the verified, reviewed head the lane returns `ready-for-validation` with
`delivery: unpublished (awaiting authorization)`. No push or filing yet.

**The review record.** Retain the reviewed revision and the review record:
finding IDs, dispositions, reviewer confirmations, evidence for rejections and
correction pass number. Return findings to their owning reviewer under the
**Completion-review findings** section of `receiving-code-review`; preserve
unaffected reviews' results.

**Before authorizing publication.** Match each behavioral change to the
supported consumer, candidate revision, observed result and evidence in
`CHECKS`. Verify the outcome is useful on this revision. For app behavior,
verify the implementing lane ran the candidate, reached the changed path
and checked an adjacent workflow. Return gaps to that lane. A launch alone,
a private call around a blocked step, or a promise to test after filing
leaves that result open.

If evidence is missing, preserve the work as a local milestone. Assign the
smallest approved integration or verification that can close the gap, with
an owner and a concrete check. If it needs a decision outside your authority,
identify that decision. Do not turn a routine integration into an operator
approval. Continue independent work. Carry forward an explicit exception
only within its source and scope. A relay's interpretation cannot relax the
operator's requirement.

**The authorization.** Write it after you accepted an unpublished handback, and
name that accepted revision in it. Tell the lane to use
`workbench:epic-implementation` in both the authorization and its pointer.
A correction moves the head, so the corrected head is validated before any
authorization names it. Reference the active
contract, scope the tickets and range, and cite the verified result for each
required pre-publication check. List checks that require publication, such
as hosted CI, separately. Require the actual integration branch to be merged,
never rebased, affected checks/local gates to run, and `file-pr` to prepare and tend the PR.
State the repository, base, branch, permitted writes and current holds.
Open ready for review unless this PR was explicitly requested as a draft.
Keep an existing PR's state unless a change was authorized. A later pause
suspends only affected writes until released. Specify the jobs touched.
Assign `file-pr` step 11 to publish its bundled comparison in the PR body
when checks finish, including slow jobs awaiting a ruling. Put any additional
suite timings below the bundled comparison. The authorization covers that PR until it
merges: conflict resolutions, CI fixes and corrections push under it. Require
the delivery handback to list every commit added after the accepted revision.
For app behavior require both observed results and implementer attribution
in the PR. Include other proof the repository or operator requires. Verify
the live head and body.

**The lane's latitude.** The lane chooses a title under repository conventions
and `file-pr`. It may resolve merge conflicts within settled contracts; a new
scope, product, policy or authority choice returns for a ruling. Conflict
resolution that changes behavior requires affected validation and review before
delivery. Reuse still valid review evidence instead of restarting a satisfied
gate.

**The delivery check.** When the lane reports green CI, compare the PR head with
the accepted revision. The delivery handback lists each commit added since,
with its kind: integration merge, conflict resolution, CI fix or correction.
Read every commit that is not a clean merge of the integration branch, and
confirm the terminal CI result on that head yourself. Read the live PR body,
head and `isDraft` together. Reconcile unexpected state with the lane. A draft
cannot be recommended for merge regardless of CI. For a head that ran
Actions jobs, verify the generated comparison is
present for that head and every slowdown has a disposition. Return missing or
stale timings to the lane before reporting readiness. When no Actions jobs ran,
confirm that from the head's checks. A commit that changes
behavior gets affected validation and its owning review before the push.
Hold a published change missing required proof and assign the gap. The
accepted range needs no second full validation. Report
the PR ready for the operator's merge only after this check.

**A PR you did not authorize.** When a lane reports a PR at a head you have not
accepted, review that head's evidence now as you would an unpublished handback. Until
you report the result, the return carries a HOLD line asking the operator not
to merge that PR.

**Offers and PR text.** Present open encoding offers from `REVIEW` to the
operator with authorization; an approved offer returns to the lane as a
correction. PR text describes the change and its stakes, with ticket links in
the repository's template fields; omit lane names and process history.
