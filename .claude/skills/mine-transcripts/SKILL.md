---
name: mine-transcripts
description: Use when a question needs numbers from this machine's Claude Code or Codex history across many sessions, such as how the reviewers did since a release ("compare test-quality-reviewer timing before and after 0.41.3"), skill usage over the last N days, how often the user corrected or interrupted the agent, or what subagents and workflows cost. Not for a retrospective on one session, which is self-audit.
---

# Mine Transcripts

## Overview

Committed scripts that answer cross-session questions over `~/.claude/projects` and
`~/.codex/sessions` in about a minute. The JSONL schemas, rubric-version detection and
round segmentation are solved here and reproduce past audit numbers. Run a command before
writing any parser; extend `mine.py` when no command fits.

## Quick reference

Run from the repo root, always through the interpreter:

| Question | Command |
| --- | --- |
| reviewer time before vs after a release | `python3 .claude/skills/mine-transcripts/scripts/mine.py reviewers --split-at 0.41.3` |
| reviewer time per version | `... mine.py reviewers --kinds tq` |
| skill invocations per week | `... mine.py skills` |
| user corrections and interrupts | `... mine.py friction` |
| subagent and workflow spend | `... mine.py spend` |

Every command takes `--days N` (default 30) or `--since YYYY-MM-DD [--until YYYY-MM-DD]`
(local dates, inclusive) and `--host claude|codex|all`. `--help` lists the rest.

## Reading friction

Keep the weekly totals for comparison. Use the `likely-operator` row for
candidate corrections. `relay` identifies handoffs, reports and posts by
their opening envelope. `uncertain` covers missing provenance, long pastes,
quotes and fenced examples. Anyone can paste a relay. Inspect flagged text
locally before attributing intent. A keyword hit alone proves no correction.

## Reading the reviewer table

- One table each for `tq` (test-quality-reviewer), `cq` (code-quality-reviewer),
  `ct` (contract-reviewer) and `ci` (ci-watcher); `--kinds` picks among them. A
  `not tabulated` line names any other confirmed reviewer role in the window, so a
  reviewer without a table is visible; `spend` has its time.
- One row per version bucket and host. Never pool hosts: a Claude round is a
  SendMessage continuation, a Codex round is a turn.
- `wall` is first to last event; `active` sums the rounds, so idle waits between
  rounds drop out. A Claude round ends at its report: a `SubagentHandback` call, or
  in later rounds a `SendMessage` to the dispatcher. A background task that wakes
  the agent after that report adds nothing to `active` or `wall`, unless the
  wake-up reports again. A wake-up before the report is a wait inside the round
  and counts. `init` is the first round; `fu` the later ones. A fresh dispatch
  counts as a follow-up when its prompt's opening (Claude) or its task name (Codex)
  names a later pass, such as `follow-up pass 1`, `round 2`, `re-review` or a
  correction delta.
- `identity` separates **confirmed** roles (registered agent metadata or a readable
  `You are the <name>. Your contract:` header) from **candidates** inferred from task
  names or definition/rubric reads. Timing buckets stay separate; `--rows` includes
  `identity_source`. Unknown roles are counted without a guessed reviewer type.
  Encrypted Codex dispatches may have no readable contract: reading a rubric alone
  does not make an implementation or audit helper a reviewer. Manually verify
  candidates before drawing routing or performance conclusions.
- Session/round durations are not mutation-lane times. Judge mutation budgets from
  the actual campaign records within each round, not the whole session. Long
  sessions may cover many unrelated changes.
- The version is the one the agent read (`.../workbench/<ver>/skills/<rubric>/SKILL.md`
  or `.../agents/<name>.md`). Otherwise it is the version the dispatching session had
  loaded (`parent`), always so for ci-watcher on Claude. Long-lived sessions run old
  versions, so buckets follow what ran, not release dates.
- Excluded by default: this repo's own runs (rubric probes) and scratch-dir sessions.
- Give n beside every median. With n under 5, call the number anecdotal. `--rows`
  prints one line per dispatch when a median looks odd.

## Reading the skills table

- `read` is a `SKILL.md` opened by path, once per thread: `Read`, `cat`, `sed -n`,
  `head` and the like, or a read call in inline code. A search, diff, copy or edit
  that only names the path is not a read, though any mention of a plugin path still
  dates a reviewer's version.
- `user` is a slash command, a Codex `$mention`, or on Claude a `/name` typed
  inside the prompt when that skill loads before the next typed prompt.
- This repo's own skills print as `self:<name>` however they were loaded.

## Leak safety

Default output is numbers and neutral labels: `proj-<hash>`, `self`, `scratch`, and
`<scope>-<hash>` for skills and agents outside workbench and toolkit. It is safe to
quote. `--local-detail` prints real paths, names and prompt text: read it on this
machine and never paste it into the repo, a commit, a PR or a ticket.

## Extending

A new question is a new subcommand in `mine.py` over the `Thread` records in
`common.py`; `claude_code.py` and `codex.py` are the host readers. The record layouts
are in `transcript-formats.md`. Keep it streaming, standard library, aggregate output.
A scratch helper that imports the readers runs under `python3 -B`, as `mine.py` and
the tests do, so no `__pycache__` lands beside them.

`tests/test_mine.py` runs every command over a synthetic tree of both hosts and pins
the reviewer rows, the leak-safe default output and the later-pass patterns. Cover a
change there, with placeholder strings only, and run from the repo root:
`python3 -B -m unittest discover -s .claude/skills/mine-transcripts/tests`.

## Common mistakes

| Mistake | Instead |
| --- | --- |
| Writing a one-off parser for a new question | Add a subcommand; the schema work is done |
| Quoting a median from a run still in progress | The newest rows grow as runs finish; rerun and say when |
| Reporting friction flags as corrections | Compare sources and read candidates locally with `--local-detail` before drawing conclusions |
| Reading a trend off a week marked `*` | That week is partial; pick `--since`/`--until` on whole weeks or compare equal spans |
| Comparing Claude and Codex numbers directly | Compare within a host |
| Pasting `--local-detail` output into a note | Quote the default output only |
| Quoting numbers under an `INCOMPLETE` banner line | Compressed Codex sessions were left out; rerun on Python 3.14+ or say what is missing |
| Reading the first days under a `NOTICE` banner line as quiet | The host's older transcripts are gone; the line names the day the surviving history starts, and earlier days are undercounted |
