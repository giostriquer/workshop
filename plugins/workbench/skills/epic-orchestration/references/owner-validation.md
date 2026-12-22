## Validate the claim independently

A lane report and its completion review do not replace owner acceptance. Inspect
the reported base/head, diff and underlying evidence against the acceptance
criteria. Use the checks below to assess what the implementer demonstrated.
A summary or a green test count alone is insufficient. Record
what you independently verified, what remains reported and what is unverified.

**What an owner check covers.** Every check starts from something a lane
reported. Name the claim, the revision it was reported at and the approved
criterion it bears on, and stop when that claim is confirmed, refuted or left
as a named gap. Work that starts from no lane claim is not validation: build no
simulation, synthetic policy study, design study or offline comparison of a
design no lane is building. Such a question is a finding to place under the
entrypoint's **Plan the primary journey**. It enters a workset when it blocks
the next step, is recorded against a later step, or goes to the follow-up list.

Match evidence to the claim:

- **Regression fix:** establish sensitivity to the intended defect using the old
  implementation or a controlled mutation, then confirm the fixed behavior.
  Preserve tests and expectations. A missing import, dependency or setup failure
  is not valid RED. Reverting the entire production diff is useful only when it
  recreates the defect without breaking the test setup.
- **Behavior preservation:** use equivalence, characterization and affected
  consumer checks. Correct baseline behavior may remain green; do not invent a
  regression or a failing test for it.
- **New behavior or interfaces:** exercise the required observable contract and
  relevant boundaries. **Docs or configuration:** check the actual consumers,
  examples or constraints affected. Apply repository and owning-skill gates.
- **App behavior:** inspect the implementer's evidence of the real running
  candidate. Match build and inputs to the diff. Trace the supported action
  to the result and check a neighboring workflow separately. Look for readback
  after reopening when state should persist. Check release of owned resources.
  Accept sufficient evidence without booking another run. For a missing,
  inconsistent or stale result name the gap and send only that check back to
  the implementer. Preserve valid proof. Withhold publication until resolved.
- **Independent contracts:** a client using a requested public interface can
  establish that interface. An internal helper exercised only by tests cannot
  stand in for the app flow that needs it. Check the original request and
  actual diff if a dispatch narrowed what the lane was asked to prove.
- **Gates and infrastructure:** inspect the design and exercise what it accepts
  and rejects, including legitimate work the fix might now refuse.
- **Durability, exactly-once or recovery claims:** name the fault model the
  evidence covers. It includes a returned error, a lost reply, and an effect that
  lands before its call fails or panics. After each fault, check the next
  operation, not only the failing one. A recovered lock or a caught panic is not
  evidence that state stayed valid.
- **Artifact acceptance or derived authority:** use output from the actual
  producer, including disposable copies of saved versions covered by
  compatibility requirements.
  Distinguish expected refusals from crashes and verify recovery is available.
  A handwritten fixture alone does not prove the product supplies the input.

Investigate source-anchor mismatches; a fix elsewhere may leave another live
instance. Enforce applicable diff rules, including bans on comments or skipped
tests. Independently corroborate findings that would change a decision,
reverse a prior fix or establish a regression. Reproduce consequential
non-app findings within authority. Return any missing app check to the
implementer, or to the auditor for their own blind audit claim. Never take
over the app. Unavailable evidence remains a named gap.

Use explicit worktree directories for every command. Run mutation or revert
probes only in disposable validation checkouts after checking the resolved path.
Preserve the lane's staged, unstaged and untracked work, tests and fixtures; stop
probe processes and restore or discard only probe-owned state. Never broadly
restore the implementer's checkout. Keep injected defects and probe artifacts
out of delivery.

Use focused local checks and mandatory local gates. Completion evidence covers
affected test files and identified shared consumers, not only an iteration's
name filter. Full suites normally run in PR CI; broader local checks require an
explicit repository/user gate or a named unresolved integration risk. Choose
the smallest check that addresses it and disclose unavailable coverage.
