## Accept on the lane's evidence

A lane report and its completion review do not replace owner acceptance, and
owner acceptance is a reading, not a second run. The implementer ran the
checks and the reviewers it dispatched ran theirs. Read the reported base/head,
the diff and the saved output of those runs against the acceptance criteria.
A summary or a green test count alone is insufficient: open the command, the
revision it ran on and its output. Record what the evidence shows, what
remains only reported and what is unverified.

**What an owner check covers.** Every check starts from something a lane
reported. Name the claim, the revision it was reported at and the approved
criterion it bears on, and stop when the lane's evidence confirms it, refutes
it or leaves a named gap. Work that starts from no lane claim is not
validation: build no simulation, synthetic policy study, design study or
offline comparison of a design no lane is building. Such a question is a
finding to place under the entrypoint's **Plan the primary journey**. It enters
a workset when it blocks the next step, is recorded against a later step, or
goes to the follow-up list.

**What you run.** Reads only: the diff and log of the reported range, files at
that revision, the lane's saved output, and tracker, PR and CI state. You run
no test, build, mutation or revert probe and you create no checkout to accept a
claim. Leave the lane's worktree and its staged, unstaged and untracked files
as they are.

**What you return.** When evidence is missing, stale, from another revision or
inconsistent with the diff, name the claim and the one check that would settle
it. Send that to the lane that owns the claim, or to the auditor for a blind
audit claim. Preserve the evidence that is valid and withhold publication
until the gap closes. Evidence nobody can produce remains a named gap.

Match evidence to the claim:

- **Regression fix:** the record shows the test failing against the old
  implementation or a controlled mutation, run by the lane or its test
  reviewer in a disposable copy, then passing on the fix. Tests and
  expectations are preserved. A missing import, dependency or setup failure
  is not valid RED. A revert of the entire production diff counts only when
  it recreates the defect without breaking the test setup.
- **Behavior preservation:** equivalence, characterization and affected
  consumer checks. Correct baseline behavior may remain green; do not ask for
  an invented regression or a failing test for it.
- **New behavior or interfaces:** the lane's run exercises the required
  observable contract and relevant boundaries. **Docs or configuration:** it
  checks the actual consumers, examples or constraints affected. Repository
  and owning-skill gates appear in the record.
- **App behavior:** inspect the implementer's evidence of the real running
  candidate. Match build and inputs to the diff. Trace the supported action
  to the result and check a neighboring workflow separately. Look for readback
  after reopening when state should persist. Check release of owned resources.
  Accept sufficient evidence without booking another run.
- **Independent contracts:** a client using a requested public interface can
  establish that interface. An internal helper exercised only by tests cannot
  stand in for the app flow that needs it. Check the original request and
  actual diff if a dispatch narrowed what the lane was asked to prove.
- **Gates and infrastructure:** read the design, and look for runs of what it
  accepts and rejects, including legitimate work the fix might now refuse.
- **Durability, exactly-once or recovery claims:** name the fault model the
  evidence covers. It includes a returned error, a lost reply, and an effect that
  lands before its call fails or panics. After each fault, the record shows the
  next operation, not only the failing one. A recovered lock or a caught panic
  is not evidence that state stayed valid.
- **Artifact acceptance or derived authority:** the evidence uses output from
  the actual producer, including disposable copies of saved versions covered
  by compatibility requirements. It distinguishes expected refusals from
  crashes and shows recovery is available. A handwritten fixture alone does
  not prove the product supplies the input.

Investigate source-anchor mismatches by reading; a fix elsewhere may leave
another live instance. Enforce applicable diff rules, including bans on
comments or skipped tests. Before acting on a finding that would change a
decision, reverse a prior fix or establish a regression, read its cited source
and raw output yourself.

Completion evidence covers affected test files, identified shared consumers
and mandatory local gates, not only an iteration's name filter. Full suites
normally run in PR CI. Ask the lane for a broader local run only under an
explicit repository or user gate or a named unresolved integration risk, and
ask for the smallest check that addresses it.
