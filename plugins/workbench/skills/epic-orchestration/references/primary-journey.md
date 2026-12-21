## Plan the primary journey

Write the epic's **primary journey**: numbered end-to-end steps from its
acceptance criteria, from the user's first action to the goal holding. For an
epic with no user-facing flow, the steps are the ordered outcomes that complete
it. Every acceptance criterion belongs to a step; criteria outside the user
path, such as docs or migration, are steps after it. Record the journey at the
top of the ledger with each step's state, tickets and criteria. It orders
approved scope and adds none.

The journey is written when every acceptance criterion appears under exactly one
step and every step names its tickets.

Complete the thinnest end-to-end path first, then widen it, unless the operator
has set another order. Each implementation dispatch names the journey step it
moves and the tickets its delivery closes.

**Plan each delivery around a working result.** Start at a supported entry
point and trace the proposed change to an outcome a user or consumer can
observe on that revision. Check early that the necessary caller, inputs and
permissions can be available together. A ticket may span PRs when each part
delivers a demonstrated result of its own. Name the remaining work and who
will finish it before the first partial delivery. If that closing workset
is missing or no longer viable, re-plan before another split.

Separate implementation assignments can contribute to one delivery. If the
caller comes later, keep the prerequisite local, name the integration owner
and combine the work for verification before publishing. For example, a
formatter used only in tests can wait for the export command. A working CSV
export can ship while a second format remains open. Keep independent work
moving. Return scope or access decisions outside your authority for a ruling.
