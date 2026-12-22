---
name: verification-before-completion
description: Use while finishing a change or before reporting it complete, fixed, ready, or passing, including when tests pass but the user-visible result has not been checked.
---

# Verification Before Completion

**No completion claims without fresh verification evidence.** Apply this
before declaring readiness for independent review, committing, pushing,
opening a PR, accepting delegated work or moving on. It covers implied
success too, including “Done!” or “Great!” before verification.

## The Gate Function

1. Identify the outcome and the boundary or artifact that demonstrates it.
2. Run the complete relevant check or reuse fresh evidence. Messages and
   unrelated edits leave evidence valid. Rerun affected checks when the
   revision, inputs, dependencies, configuration or runtime state they
   depend on changes.
3. Read the full output, exit code and failure count.
4. Compare the observed result with the claim. Continue authorized repairs
   after failures and verify each fix.
5. Report only what the evidence supports, including any failure or gap.
   Confidence, fatigue and deadlines cannot waive a check.

Run focused checks and required local gates. Full suites normally run in PR
CI. Expand locally for an explicit requirement or a specific unresolved risk.

## Match proof to the deliverable

For a feature or fix, exercise the affected behavior through its actual user or
consumer boundary on an artifact containing the change. For a bug fix, that
check must be able to fail on the defect: it uses the reported trigger, or it
was seen failing before the fix (a later pre-fix run follows Seen failing before
the fix). A pass on input not shown to reach the defect leaves the fix
unverified. For a refactor, compare the preserved behavior at the affected
boundary. Check results and relevant side effects. A public-interface test
can verify a library. A mock cannot verify the running app. Use `empirical-proof`
to check artifact identity and the observation method. In an implementation
lane, put the consumer, tested revision, observation and any gaps in `CHECKS`
once. A stale client proves only what that older build did.

For app behavior, require the implementer's own run of the changed path
and an adjacent workflow on the candidate. Verify the driver, build, actual
results and relevant side effects. A reviewer can corroborate that evidence
without replaying it. Someone else's run cannot replace it.

Reuse evidence that already meets this bar. No extra run, recording, agent team,
full suite, or permanent harness is required merely to invoke the skill.
Claims limited to a test or build need that check's evidence, not an unrelated
app launch. Research and document edits use source or artifact inspection and
relevant checks; inspect a render for visual claims, and exercise behavioral
agent instructions through consuming-agent scenarios.

If required proof is unavailable, try reasonable documented setup within task
authority, continue independent checks, and report **verification incomplete**:
what was checked, what was attempted, the concrete blocker, and what remains.
Disclosing an unchecked app does not complete behavioral verification. Do not
invent integration evidence or use unauthorized accounts to get a pass.
An explicit user decline or superseding repo process changes the required
checks; name that instruction and the unverified behavior, never report a
waived check as passed. Preserve user-owned sessions and data.

## Common Failures

| Claim | Requires | Not Sufficient |
|-------|----------|----------------|
| Tests pass | Applicable test output: 0 failures | Stale result, "should pass", broader claim than coverage |
| Linter clean | Linter output: 0 errors | Partial check, extrapolation |
| Build succeeds | Build command: exit 0 | Linter passing, logs look good |
| Bug fixed | Original symptom checked through the affected consumer boundary on the changed artifact, using the reported trigger or a check seen failing before the fix: passes | Code changed, a green test that bypasses the failing path, a pass on input not shown to reach the defect |
| App or UI state ("the button appears", "the crash is fixed in the app") | Implementer observed the changed and adjacent paths on the running build and inspected images for visual claims | Tests, fixtures, mock screens, an old installed build, or an unchecked-app disclosure treated as completion |
| Regression test works | Red-green cycle verified | Test passes once |
| Agent completed | Inspect VCS diff and corroborate acceptance evidence | Agent reports "success" |
| Requirements met | Line-by-line checklist | Tests passing |
| Measured performance improvement or option comparison | Revision, workload/configurations, completed correct work and error counts, repeated comparable runs with spread, and an observed limiter or explicit uncertainty | One fast run, scheduling time reported as completion, fast errors, unequal tuning, or a micro result promoted to end-to-end |

For performance claims, report only the comparison the evidence supports.
Unchecked work or correctness and confounded comparisons are inconclusive.
An unknown cause limits causal and adoption claims. A requested one-run
ballpark may report a validated observation labeled as one run. This floor
does not require Toolkit, profiling, or a benchmark campaign for unrelated work.

## Examples

**Tests:** `34/34 focused tests passed` supports a focused result. It says
nothing about the rest of the suite. A clean lint run cannot establish a build.

**Seen failing before the fix (regression tests and boundary checks):**
```
✅ In a disposable checkout: preserve test → remove only fix → inspect diff against pristine source → intended assertion fails → restore fix → passes
✅ Boundary check: same check and input on a pre-fix build from a disposable checkout → symptom appears → changed build → passes
   Never mutate an active/dirty worktree for this comparison
❌ "I've written a regression test" (without red-green verification)
❌ "Fixed and verified" from a pass on input never seen to reach the defect
```

**App or UI state:**
```
✅ "I implemented and ran build abc1234. Admins saw Export and guests still saw Preview only. I inspected both screenshots."
✅ "Verification incomplete: the unit test passes, but the changed app cannot launch without the test service. Startup was attempted; the Export flow remains unchecked."
❌ "Admins now get the Export button" (from a unit test and a mock screen)
```

**Requirements and delegated work:** reread the plan and check off each
criterion against the diff and acceptance evidence. Report gaps explicitly.
An agent's success message alone establishes no result.
