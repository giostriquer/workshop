# Harness CLI Reference

Exact programmatic headless invocation recipes for `agy`, `muse`, `codex`, and
`claude`. Use this reference **only** when the user explicitly asks to invoke
another harness CLI or an authorized skill directs it, never as a self-initiated
routing move (see `SKILL.md` *Hard invariants*). For a Muse scope review, follow
`scope-review` instead.

Trust each target CLI's existing login and billing (do not inspect credentials
or alter account settings), enforce a wall-clock deadline, keep one process
handle until completion or cancellation, and verify exit code plus structured
output rather than assuming printed text succeeded. Run `<cli> --help` (or
`<cli> exec --help`) for options not listed here.

## Antigravity (`agy`)

- **Always pass `--dangerously-skip-permissions`.** Headless `agy -p` has no
  interactive approver; without it, tools needing approval are silently
  soft-denied while the command still exits `0`. Add `--sandbox` when you want
  OS terminal containment alongside auto-approval.
- **Model and effort:** List slugs with `agy models`. Pass either an
  effort-suffixed slug (`--model gemini-4-neon-xhigh`) or the base slug plus
  `--effort` (`--model gemini-4-neon --effort xhigh`). Never pair an
  effort-suffixed slug with a different `--effort`: `agy` exits with a conflict
  error. Unknown models fail non-zero rather than falling back.
- **Workspace, prompt, and output:** Runs in shell `cwd` (`cd <dir> && agy ...`);
  pass `--add-dir <dir>` (repeatable) for extra paths and
  `--disable-slash-commands` if the prompt may start with `/`. For a prompt
  file, pass `-p "$(cat prompt.txt)"`. Use `--print-timeout <duration>` (default
  `0s`, no limit), `--json-schema <schema-or-file>` for schema-shaped output, or
  omit `-p` with `--input-format stream-json --output-format stream-json` for
  multi-turn NDJSON over stdin.
- **Verify completion:** Require exit `0` and, with `--output-format json`,
  `.status == "SUCCESS"` (answer in `.response`, or `.structured_output` with
  `--json-schema`).

```sh
cd /path/to/repo && agy -p "<prompt>" \
  --dangerously-skip-permissions \
  --model gemini-4-neon-xhigh \
  --output-format json \
  --print-timeout 15m
```

## Muse (`muse`)

- **Env and discovery:** Prefix with `MUSE_NO_AUTO_UPDATE=1 MUSE_LOGIN=0` so
  headless runs never self-update or block on interactive login. List model IDs
  with `muse exec --list-models`. Pass a positional prompt instead of
  `--prompt-file` for inline prompts, and add `--output-schema <file>` for
  schema-shaped JSON.
- **Permissions and verified boundaries:** Approval and sandbox are on by
  default; always pass `--disable-request-user-input` in headless runs so the
  agent cannot stall waiting on input.
  - `:read-only` (with shell, write, web, and reminder tools disabled) blocks
    writes, shell execution, and web tools, but **does not confine file reads or
    searches to `--workspace`** and **does not remove configured MCP tools**. Do
    not treat it as an isolation guarantee.
  - `--no-foreign-personal-context` suppresses Muse's fallback load of
    `~/.claude/CLAUDE.md` only; it does not isolate workspace reads or MCP
    tools.
  - Use `--trust-workspace --approval-mode never` for sandboxed non-interactive
    edits, or `--yolo` to disable both approval and sandbox and trust the
    workspace for that run.
- **Verify completion:** Require exit `0` and, in `--json` JSONL envelopes
  (`row.payload_type` and `row.payload`), a single `run.terminal.completed` row
  with `payload.terminal == "completed"` (answer in `payload.text`).

```sh
# Scoped read-only (blocks writes/shell/web; does not confine reads or strip MCP)
MUSE_NO_AUTO_UPDATE=1 MUSE_LOGIN=0 muse exec \
  --provider meta --model muse-wonder-full-1.0 --reasoning-effort xhigh \
  --workspace /path/to/repo --prompt-file prompt.txt \
  --preset native-basic --permission-profile :read-only \
  --disable-shell --disable-write --disable-web-tools --disable-reminders \
  --disable-request-user-input --no-foreign-personal-context --json

# Sandboxed non-interactive edits
MUSE_NO_AUTO_UPDATE=1 MUSE_LOGIN=0 muse exec \
  --provider meta --model muse-wonder-full-1.0 --reasoning-effort xhigh \
  --workspace /path/to/repo --prompt-file prompt.txt \
  --trust-workspace --approval-mode never --disable-request-user-input --json

# Autonomous (read/write, no approval or sandbox)
MUSE_NO_AUTO_UPDATE=1 MUSE_LOGIN=0 muse exec \
  --provider meta --model muse-wonder-full-1.0 --reasoning-effort xhigh \
  --workspace /path/to/repo --prompt-file prompt.txt \
  --yolo --disable-request-user-input --json
```

## Codex (`codex`)

- **Prompt and workspace:** Omit `[PROMPT]` or pass `-` to read instructions
  from stdin. Pass `--add-dir <dir>` for extra writable paths,
  `--skip-git-repo-check` outside a Git checkout, `-o <file>` to write only the
  final agent message, and `--output-schema <file>` for schema-shaped output.
- **Permissions:** `-s` (`--sandbox`) and `--approve-for-me` are mutually
  exclusive: passing both fails immediately with a CLI argument conflict. Pick
  one posture:
  - *Scoped sandbox:* `-s read-only` or `-s workspace-write`.
  - *Standalone auto-review:* `--approve-for-me` alone (sets `workspace-write`
    with auto-reviewed approvals; never pair with `-s`).
  - *Autonomous:* `--dangerously-bypass-approvals-and-sandbox` (skips all
    confirmations and disables the sandbox).
- **Verify completion:** Require exit `0` and, in `--json` NDJSON events (keyed
  by top-level `type`), a final `item.completed` row with
  `item.type == "agent_message"` (`item.text`) followed by `turn.completed` (not
  `turn.failed`). Feature warnings can emit `item.type == "error"` on a
  succeeding turn, so judge completion from exit code plus `turn.completed` (or
  `-o <file>`).

```sh
# Scoped sandbox (read-only or workspace-write)
codex exec -C /path/to/repo \
  -m gpt-6.2-sol -c model_reasoning_effort="xhigh" \
  -s workspace-write --ephemeral --json - < prompt.txt

# Standalone auto-review in workspace-write (never pair with -s)
codex exec -C /path/to/repo \
  -m gpt-6.2-sol -c model_reasoning_effort="xhigh" \
  --approve-for-me --ephemeral --json - < prompt.txt

# Autonomous (no approvals or sandbox)
codex exec -C /path/to/repo \
  -m gpt-6.2-astra -c model_reasoning_effort="xhigh" \
  --dangerously-bypass-approvals-and-sandbox --ephemeral --json - < prompt.txt
```

## Claude Code (`claude`)

- **Prompt, workspace, and auth:** Print mode (`-p`) skips the workspace trust
  dialog and accepts a positional prompt or stdin. Runs in shell `cwd`
  (`cd <dir> && claude ...`); pass `--add-dir <dir...>` for extra paths,
  `--disable-slash-commands` if the prompt may start with `/`, and
  `--json-schema <schema>` for schema-shaped output. Do not pass `--bare` when
  relying on subscription OAuth/keychain login: `--bare` skips both and requires
  `ANTHROPIC_API_KEY`.
- **Permissions:**
  - *Scoped read-only:* Combine `--restricted` (removes shell/code tools and
    WebFetch) with `--permission-mode plan` (or `--tools Read,Glob,Grep`) and
    `--permission-prompts none` (auto-denies anything that would prompt instead
    of stalling).
  - *Scoped edits:* Use `--permission-mode acceptEdits` (or `auto` / `dontAsk`)
    with `--permission-prompts none` and optional `--allowed-tools <tools>`.
  - *Autonomous:* `--dangerously-skip-permissions` (or
    `--permission-mode bypassPermissions`).
- **Verify completion:** Require exit `0` and, with `--output-format json`,
  `is_error == false`, `subtype == "success"`, and
  `terminal_reason == "completed"` (answer in `result`, or `structured_output`
  with `--json-schema`; inspect `permission_denials` for unexpected denials).
  Use `--output-format stream-json` for live NDJSON events.

```sh
# Scoped read-only
cd /path/to/repo && claude -p --model claude-opus-5-5 --effort xhigh \
  --restricted --permission-mode plan --permission-prompts none \
  --no-session-persistence --output-format json < prompt.txt

# Autonomous (bypass all permission checks)
cd /path/to/repo && claude -p --model claude-opus-5-5 --effort xhigh \
  --dangerously-skip-permissions \
  --no-session-persistence --output-format json < prompt.txt
```
