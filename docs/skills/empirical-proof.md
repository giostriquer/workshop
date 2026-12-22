# empirical-proof

[Canonical skill](../../plugins/workbench/skills/empirical-proof/SKILL.md)

## What it does

`empirical-proof` checks a finished change through the way its user or consumer
experiences it. It covers web, desktop, and mobile apps, CLIs and TUIs, APIs,
MCP tools, libraries, and generated artifacts. The skill guides what to test
and how to choose a route; it does not prescribe a harness, a health endpoint,
a scenario count, or a team for every proof.

For application changes the implementer controls the whole run, including
native dialogs, in-scope repairs, retesting and shutdown. They show the changed
path and a nearby workflow on the actual build. If computer control fails, they
can use another supported driver under the same permissions. A simulated picker
cannot establish a real file selection. A reviewer can assess the result
without taking over the instance.

## When to reach for it

It runs by default when completing a behavioral change or refactor, as part
of `verification-before-completion`. You can also ask for it directly.
An explicit decline or superseding repo process changes the required checks;
the report still names unverified behavior. Broad QA remains a separate ask.

| Need | Route |
| --- | --- |
| Check one finished change through its real consumer | `empirical-proof` |
| Explore a running app for unknown bugs | Ordinary session work |
| Broad QA over a release or feature area | `qa-sweep` |
| Investigate a premise, ticket, or hunch | `claim-check` |
| Support a completion claim with fresh evidence | `verification-before-completion` |

## What a useful proof looks like

The session identifies the expected outcome, exercises the changed path, and
selects relevant failure cases and nearby regressions. It checks the result,
including persisted data or integration effects where those matter. For a
refactor, it checks the behavior that must remain unchanged. The report says
what the chosen route establishes and what it leaves outside the claim.

For a compatibility or regression claim, it states the assumption that makes
the change safe and runs a small check that could disprove it. Relevant consumers
can include persisted data, a wire format, another language, a feature flag, or
a downstream reader with no direct symbol reference. Dependency versions,
local patches, and lifecycle timing matter when that assumption depends on them.

| Surface | Typical direction |
| --- | --- |
| Web | Browser flow, rendered layout, responsive and keyboard states |
| Desktop | Actual changed app, windows/menus, focus, lifecycle and saved state |
| Mobile | Available simulator/emulator/device, relevant navigation and platform states |
| CLI / TUI | Changed executable, exit/output, interactive terminal and emitted files |
| API / MCP | Real requests or connected tool calls, errors, schema and side effects |
| Library / generator | Real consumer of the public interface or generated output |

The route needs to match the claim. An API request can prove backend behavior;
it cannot show whether a desktop dialog clips. A healthy process can still be
an old build. A saved screenshot supports a visual claim only after the model
has inspected it.

Readiness means the intended journey is usable, including required initialization,
migrations, and data. A health response can arrive before setup finishes. The
session can reuse a suitable instance; this does not require an empty database
or a reset. A missing prerequisite calls for authorized setup and a retry of the
same journey. If it remains missing, the affected check stays incomplete.

Evidence can be a native tool exchange, terminal output, inspected screenshot,
log, recording, or result readback. Useful evidence identifies the build,
inputs, expected outcome, and observed outcome. Save it in the scope's scratch
folder when it needs to survive a handoff; a separate recording or transcript
file is not necessary for every tool call.

The report leads with what was verified, what failed, or what could not be
checked. It names the unrun cases and any temporary resources left running.
A failed result stays visible when an authorized repair and new check follow.

When first-run setup is part of the change, check it from a clean start.
For a handoff, reopen the evidence after teardown so the next person can
still inspect it.

## Common questions

For performance claims, evidence includes workload and configurations, completed
correct work and failures, repetitions and spread, and the limiter or uncertainty.
Microbenchmarks do not establish the end-to-end improvement. A requested
ballpark may remain one validated run. When installed,
[benchmark-checklist](benchmark-checklist.md) supplies the full procedure;
Workbench does not require Toolkit or a larger experiment to report a gap.

**Does this work for native apps?**
Yes. Use available native app/computer tools or existing project automation.
Mobile checks can use a simulator, emulator, or device. State which platform
and build were exercised; a web preview does not prove native integration.

**What differs between Codex, Claude Code, and Muse?**
The shared approach is the same. Use the tools actually exposed and connected
in the session. Codex's browser/computer surfaces depend on its host. Claude
Code's Chrome integration and native computer use have separate availability
and setup; built-in computer use needs an interactive session and is not
available in `claude -p`. On Muse, a listed tool or skill does not by
itself establish a connected provider; prove the surface answers first. The
skill does not assume any host has every tool.

**Do I need to create a temporary harness?**
Usually an existing project workflow, native tool, real client, or terminal
invocation is enough. Choose the simplest route that exercises the behavior.
For a requested browser video, `toolkit:web-demo-video` supplies the recorder.

**What if a dependency or UI tool is unavailable?**
Try reasonable documented setup within existing task authority, including
starting a real local dependency. Report the gap and continue independent checks.
The affected behavior's verification remains incomplete; a disclosure alone
does not make it complete. State the attempts, concrete blocker, and remaining
check. Do not use an unauthorized account or restart a user-owned session to
satisfy the gate.
An environment or verifier failure is not automatically an app defect. A fake
service can support a narrower test, but not a claim about the real integration.

**Can a container or local stack prove installation on another target?**
It proves the behavior exercised there. The report lists setup supplied only
by the stand-in, such as a preinstalled library, account, or initialized data.
Those target setup steps remain unverified until run on the real target.
Missing data does not justify dropping a required journey step to get a pass.

**Are passing tests enough?**
Yes, when they exercise the relevant real consumer boundary on the changed
artifact. For a bug fix, the check must also be able to fail on the defect: it
uses the reported trigger, or it was seen failing before the fix (a later
pre-fix run uses a disposable checkout). A public-interface library test can
suffice; a mocked component test does not prove the running UI. Reuse valid
evidence instead of repeating a run merely because this skill was loaded.
Evidence changes when the relevant revision, inputs, dependencies,
configuration, or runtime state changes.

**Does the default require a video, a team, or a new harness?**
No. Use the smallest meaningful check. A native tool exchange or command output
can suffice. Full suites stay in PR CI unless otherwise required; broad QA and
permanent verification infrastructure are separate scope decisions.

**Does it repair bugs?**
A verification-only request ends at findings. Existing repair authority lets
the session fix the defect and check the repaired build without hiding the
original failure.

## How to tell it worked

- The chosen route exercises the changed behavior on the changed artifact.
- Checks fit the surface and risk; their observations support the claims.
- Required setup is usable; safety assumptions and stand-in setup gaps are explicit.
- Missing platforms, tools, states, and cases remain visible.
- User-owned sessions and data are preserved; temporary resources and evidence
  have a clear disposition.
