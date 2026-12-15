# claim-check: decisions in force

This is the rationale for the `claim-check` skill, shipped by the workbench plugin; superseded choices are omitted, and git history keeps the originals.

## The verdict buckets are listed in the spec (2026-11-09)

The report template said `Verdict: <bucket>` and the rules named `confirmed`,
`refuted`, `obsolete`, `mis-scoped` and `inconclusive` in passing, but the only
list was the usage page, which agents do not load. That page also disagreed
with the spec: it merged `refuted` and `obsolete` into one row and listed
`confirmed-but-blocked` as a verdict, where the spec treats it as a readiness
state of a `confirmed` premise. One report that week opened with "falsified" and
no bucket line. The Output section now carries the five buckets as a table under
the Verdict part, with `refuted` (never held) kept apart from `obsolete` (held,
and already addressed in full), and a partly addressed premise placed under
`mis-scoped` because its corrected framing is the part that remains.
`confirmed-but-blocked` is stated as a `confirmed` verdict whose Readiness call
opens `blocked`. The usage page follows the spec. A static review found the gap;
no rate of wrong buckets was measured.

## Search beyond symbol consumers and test the safety assumption (2026-10-12)

A compatibility or safety premise often rests on a small assumption that a
call-site scan cannot settle: stored bytes remain readable, an installed
dependency has no side effect, or teardown happens after its consumer finishes.
Name that assumption as a checkable claim and follow relevant wire/storage,
cross-language, pinned dependency, and timing boundaries. The smallest probe
that runs the real affected code and fails if the assumption is false supplies
more useful evidence than a catalogue of hypothetical risks. Report the
assumption with its evidence or remaining limit inside the existing verdict.

This adapts Lauren Tan's MIT-licensed pstack
[blast-radius](https://github.com/cursor/plugins/blob/1b6d44ff26d4e242f4e8f68c391e6d2f7ca16def/pstack/skills/blast-radius/SKILL.md)
into the existing investigation owner. It adds no separate skill, automatic
multi-model review, broad test requirement, repair authority, or new report
section. The current evidence ladder, prior-work search, adversarial recheck,
and separation of investigation from repair remain intact. Baseline source
review found omitted search directions, not a demonstrated rate of agent
failure; bounded scenario evidence does not establish general reliability.

A fresh consumer probe inspected and executed a Python writer followed by a
JavaScript reader. The writer emitted a renamed field, the reader required
the original serialized name, and the public path failed with the expected
missing-field diagnostic. The response refuted the safety premise, named the
cross-language consumer and prior-work search limits, and implemented no fix.
This proves the controlled fixture path and the bounded guidance application,
not real-project migration coverage.

## Investigate a premise before acting on it (2026-06-15)

Operators kept hand-rolling one drifting request: check a ticket, hunch, or question against the current repo before acting. The skill captures that intent: every claim is a hypothesis, assumed neither true nor false, and "the premise still holds" is as good an outcome as "already handled." Fuzzy input becomes atomic claims first, asking the operator only when competing interpretations would change the investigation. Subagent briefs stay neutral and return evidence, prior work is always swept, and confirmed and obsolete conclusions both get an adversarial recheck. It is a skill because the main session must drive the fan-out.

## Provenance, repros, and depth (2026-06-16)

First real-ticket runs added four moves. It checks where the premise's evidence came from, since a tidy claim can rest on the wrong source of truth. A falsifiable code claim gets a throwaway repro as part of the search, never a fix: authorized repair waits for the verdict, and a standalone check ends at the report. Disagreeing subagents are settled by reading the disputed lines, not averaging, and depth is sized to the claim's blast radius.

## Grounded verdicts and an earned `inconclusive` (2026-06-16)

Two confident verdicts collapsed under operator pushback. So a claim earns `confirmed` or `refuted` only from the top of an evidence ladder (a repro that ran, source read firsthand, or the generating artifact), and a verdict is only as strong as its weakest load-bearing claim, each of which must pass a contest test. `inconclusive` is earned only after a deep search hits a real wall, and names the wall and the input that would breach it.

## A three-part, verdict-first report (2026-06-16)

The model filled every template slot, burying the verdict, so the fix deleted slots rather than reweighting them. The report is Verdict, Prior/parallel work, and Readiness, in plain text, without blockquote or echoed source. Readiness stays separate so a true premise can still be blocked, `mis-scoped` carries a corrected framing, and prior work keeps only what bears on the verdict, plus what was searched.

## Pause when the premise's source is unreachable (2026-06-19)

A session that could not open its ticket reconstructed the premise from memory and judged a resource it never saw. The skill now requires firsthand access to the premise's source and the artifact it concerns; when either is unreachable and the operator cannot supply it, that claim pauses, the report names the resource and what would unblock it, and independent claims proceed. Substituting a slug, ticket ID, memory, or inference is named and prohibited. The pause is a precondition failure, not `inconclusive`.

## Readiness shaped for scanning (2026-07-03)

A lived run rendered readiness, which implementers return to, as one dense paragraph. Only form failed, so the fix is a positive recipe, not a prohibition: a one-line call (actionable, blocked on what, or not actionable and what unblocks it, plus where to start), then labeled bullets per candidate direction with its trade-off and per gotcha, dependency, or unknown.

## Bulleted verdict evidence and a prior-work status (2026-07-07)

The next run wove repro cases, a root-cause chain, and a caveat into one verdict paragraph, hiding the comparison. The verdict now gives a headline and rationale, then labeled bullets per repro case, the `file:line` chain, and each caveat. Prior/parallel work opens with one status word (`clean`, `in-flight`, `related`, or `blocked`), because operators glance at it to learn whether anyone already owns the work.

## Account for cleared consumers (2026-12-15)

A list of risks alone leaves it unclear which consumers were checked. Cite
the test or search that cleared each material candidate.
