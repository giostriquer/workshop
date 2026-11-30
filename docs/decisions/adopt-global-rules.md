# adopt-global-rules: decisions in force

This is the rationale for the toolkit plugin's `adopt-global-rules` skill and its root `bin/` launcher; superseded choices are omitted, and git history keeps the originals.

## Antigravity ships as a host target and transcript exclusion (2026-11-29)

Antigravity joins Claude Code, Codex, and Muse as an `adopt-global-rules` host target (`detect: ".gemini/config"`, `mode: "file"`, `target: ".gemini/config/AGENTS.md"`, `globals/ANTIGRAVITY.md`, `mcpConfigs: [".gemini/config/mcp_config.json"]`). Standalone `~/.gemini/config/AGENTS.md` loads unconditionally across Antigravity CLI, IDE, and desktop sessions without YAML frontmatter, whereas discrete files under `~/.gemini/config/rules/` require frontmatter `trigger` keys, so file mode fits the single-source rules without a second frontmatter format. Unlike Muse, Antigravity does not fall back to `~/.claude/CLAUDE.md`, so adoption causes no takeover.

The `session-transcripts` core rule and `workspace-cleanup` both add `~/.gemini/antigravity-cli/brain`, `~/.gemini/antigravity-cli/conversations`, and `~/.gemini/antigravity-cli/history.jsonl` so Antigravity session history carries the same protection as Claude Code, Codex, and Muse.

## Session transcripts ship as a core rule (2026-11-04)

A storage cleanup permanently deleted hundreds of transcripts after listing session history as a reclaimable item. `workspace-cleanup` now excludes transcripts, but that covers one skill, so the same prohibition ships as the `session-transcripts` core rule and reaches every session on every host.

The rule also closes a Muse gap. Scratch-home probes on Muse 1.4.14 showed Muse loads `~/.claude/CLAUDE.md` only while `~/.config/muse/AGENTS.md` is absent, and loads that file alone once it exists. `--no-foreign-personal-context` and a persisted `context.foreign_personal_rules: false` also skip `CLAUDE.md`. Adopting the muse host therefore replaces what Muse reads, so a rule kept only in a personal `CLAUDE.md` is lost. Pack rules survive that switch, and personal rules do not. The host entry declares this as `replaces`, so the script reports a `takeovers` entry on every route, including the bare-machine launcher, and the skill names what Muse would lose before applying.

## Haiku gets a narrow lane (2026-10-07)

With Haiku 5.5 released, the operator replaced the shipped `model-floor`
rule's blanket Haiku ban with a lane. Haiku runs only high-volume,
cost-sensitive work that condenses or looks up existing material: summaries,
compactions, and database queries that fetch and report data. It never runs
complex work such as coding, code review, auditing, profiling, debugging,
planning, design, or judging another agent's output. The boundary keeps the
ban's bright-line form: a mixed task counts as complex, volume and budget never
move a task into the lane, and an unclear fit falls outside it. Haiku is only
selected explicitly, so a default or agent definition that picks it outside
the lane is still overridden upward. CI watching keeps its own Haiku
exclusion, now stated directly in `model-reference` and `ci-watcher` rather
than resting on the global ban.

One fresh-context probe per scenario ran against the new wording with an Opus
5.5 parent. Ticket-thread summaries, a read-replica signups report, and an SDK
transcript-compaction job picked Haiku. A budget-pressured 230-file rename
picked Sonnet; PR summaries with risk flags, a slow-query `EXPLAIN ANALYZE`,
and judging transcripts for ignored corrections inherited the session model.
This is regression evidence for these scenarios, not a reliability estimate.

## Remove the Sonnet ban (2026-09-29)

The operator removed the Claude Code global Sonnet ban so the CI watcher can
use Sonnet 5.5. Claude work inherits the session model unless an explicit
model is selected; this permits a pinned Sonnet agent while preserving the
default and escalation rule. Updating the pack with the installed rule
prevents a later adoption from restoring the removed ban.

## The pack is plugin payload, not a template (2026-08-12)

Hand-kept global rules had drifted; the model floor had reached Claude alone. The pack therefore ships as plugin content, so one release reaches every machine; per-operator templates would never converge. Unlike the workbench `model-reference` skill, it may carry concrete policy such as `model-floor`'s Haiku lane, because the pack is explicitly the workshop's own and arrives only when invoked.

## One implementation, two entry points (2026-08-12)

An installed plugin receives only its own directory, so pack and installer live inside the skill, and the root `bin/` shim imports that same file. Bare machines run it via `npx` from GitHub, avoiding an npm publish on every rules change.

## Global documents per host, rules single-source (2026-08-12)

Each host's global document is authored separately because hosts can need different things said: a Codex sandbox-escalation instruction would mean nothing on Claude Code. The three copies currently carry the same text. Drift between near-identical sections is the accepted cost. Rules are one body fanned out to every applicable host, and hosts are manifest data, not code.

## Ownership by marker; the pack wins on a re-run (2026-08-12)

HTML-comment markers delimit what the pack owns, and hosts strip them before the model reads. Directory targets get whole-file ownership, so an unmarked file at a rule's path is a reported, untouched collision; single-file targets get fenced blocks. A re-run overwrites a drifted block and reports the diff; that is how lagging machines catch up. Edits to one path accumulate into one write, and legacy blocks fenced by one repeated marker are upgraded in place.

## The script does mechanics, the skill does judgment (2026-08-12)

The script detects, writes, and reports deterministically, returning everything it does not own verbatim. The skill reads that remainder for what no script sees: the same rule under another name, or prose contradicting a shipped rule.

## Tiers by dependency, not preference (2026-08-12)

`core` rules install unconditionally. A rule whose `requires` precondition (such as an MCP server) is unmet is skipped with a reason: it would send the agent to absent tools.

## The communication style ships as a Claude output style (2026-08-14)

The BLUF and Simplified Technical English guidance moved from `globals/CLAUDE.md` into the `bluf-ste` output style, a third content kind for hosts that declare a target. A style is a dedicated, switchable channel, and shipping it retires a hand-written duplicate reconciliation missed. Codex and Muse have no such surface, and since 2026-10-15 their global documents do not carry the guidance either. The marker sits below YAML frontmatter so the host still parses it.

## Output styles install, never activate (2026-08-14)

The installer writes the style but never edits `settings.json` or switches the active style: how a session talks is the user's preference. The run reports it as installed, not activated, and names `/output-style`. An existing unmarked `bluf-ste.md` is a collision the user resolves.

## Shipped globals: adopter defaults, no personal grants (2026-10-15)

The three shipped global documents carry the same adopter-facing defaults. Task-tracker operations a task needs, comments included, are preauthorized; the grant names Linear and covers whichever task manager the work uses. Routine GitHub reads and checks are preauthorized. A GitHub write the user authorized needs no second ask. A pull request comment or reply needs explicit authorization. A session keeps going through steps that need no input, and stops before destructive work or changes outside the repository. Local test runs stay focused, and the pull request's CI runs the full suite. The operator dropped the GitHub CLI and Muse sandbox-escalation sections.

The documents install on every adopter's machine, so they say "the user", never the operator's "I" or "me". The tracker grant ships because the operator chose it as the default for adopters. Any other personal grant stays outside the managed block. Managed blocks are pack-owned and a re-run overwrites a drifted block, so a personal grant in the pack would silently replace every adopter's approval rule on their next run.
