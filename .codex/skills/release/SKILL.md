---
name: release
description: Use when the user asks to release in the Workshop repo, because workbench or toolkit changes are waiting to ship or this machine's global Claude Code, Codex, Muse and Antigravity plugin caches lag the pushed plugins. Not on the agent's own initiative.
---

# Release

Ship every plugin with unreleased changes, then bring this machine's global
Claude Code, Codex, Muse and Antigravity installs up to the pushed release. The user's
request to release authorizes what it lists: version bumps, release notes, one
commit and push to `main`, updating the Workshop plugins this machine already
has, and approving in Muse the agent definitions of a refreshed plugin whose
copy is the released one. It authorizes nothing else, such as installing or
removing a plugin, approving any other definition, or changing a skill's
invocation policy in Muse.

Claude Code, Codex and Antigravity install Workshop from GitHub `main`. Claude
Code keeps one cache folder per version; Codex and Antigravity each keep one
folder per plugin, and `refresh` replaces it. Muse installs from whatever source
its `workshop` marketplace was added with, which can be a local checkout, and
keeps one folder per package.
`verify-caches` compares every host's copy with `origin/main`, so a Muse copy
taken from a checkout holding unpushed or unshipped changes shows as a
mismatch. A change pushed without a new version never reaches an installed copy:
`claude plugin update` answers "already at the latest version" and keeps the old
files. So every shipped change gets a new version, and the refresh follows the push.

The helper prints JSON:
`node .claude/skills/release/scripts/release.mjs plan | bump <plugin> <x.y.z> | refresh | verify-caches`.

## 1. Sync main

- Run on `main`. On another branch, stop and report: the hosts read `main`.
- `git pull --ff-only origin main`. A failure stops the release.

**Done:** HEAD contains `origin/main`.

## 2. Decide what ships

1. `git status --short`. Changes this session did not make belong to another
   session or to the user: list them and ask once which ship. Do not ask again
   later in the same release. Paths that do not ship stay out of the version
   choice, the notes and the commit.
2. Run `plan`. `changed` lists every file under the plugin that differs from
   `base`, the commit that set the released version, uncommitted work included;
   `commits` lists only the commits since `base`.

| Status | Meaning | Action |
| --- | --- | --- |
| `current` | nothing changed since the released version | none |
| `needs-bump` | files changed and the version did not | choose a version and run `bump` |
| `bumped` | the working version is above the released one | keep it, or raise it if the changes need more |
| `invalid` | the working version is not an x.y.z above the released one | stop and report |
| `new` | the plugin is not on `origin/main` yet | ask the user for its first version, then `bump` |

Choose the version from `git diff <base> -- <source>`. A minor bump is a new
skill, agent or command, or a change to what an existing one requires or
produces by default. A patch is a fix, or a refinement inside an existing
piece's contract. A major bump only when the user asks. When it could be either,
take the patch and name the call in the report. A plugin keeps one unreleased
version: raise an unreleased 0.48.2 in place to 0.49.0, never stack a second one.

If every plugin is `current`, nothing ships: leave the tree as it is and go to step 5.

**Done:** every plugin to ship has a decided version.

## 3. Bump and write the notes

- `bump <plugin> <version>` for each plugin that needs it. It edits the host
  plugin manifests and the marketplace entry, and nothing else.
- Apply the repo `change-log` skill for each new version, dated today. A raised
  version renames its unreleased section. Write the bullets from the diff since
  `base`. Link the decision note the change touched (find it with
  `git diff --name-only <base> -- docs` and `git status --short docs`), at the
  GitHub anchor of its dated heading. A substantive change without a decision
  note gets a bullet with no link, and the report names the gap. No em dashes:
  the validator rejects them.
- A changed shipped skill whose `docs/skills/<skill>.md` page was not updated
  is a gap for the report. The release does not write usage pages.
- `sh scripts/validate-native-plugin.sh` prints `native plugin validation ok`.

**Done:** in `plan`, every plugin that ships is `bumped` or `new` with
`notes: true`, and every other plugin is `current` or changed only in paths
kept out.

## 4. Commit and push

Apply the repo `push` skill on `main`, with two specifics:

- Its path list holds the shipping files from step 2 plus every file step 3
  wrote (the manifests, the marketplace entry and `docs/change-log.md`), and
  nothing else, so `push`'s pathspec commands take exactly those files and
  leave what another session staged. `git show --no-renames --name-only
  --format= HEAD` lists exactly them.
- Message as in the history: subject `<fix|feat>(<plugin>|plugins): <what ships>`,
  then one paragraph per released version starting `Release <Plugin> x.y.z`, then a
  line on supporting docs. No trailer.

The leak-scan hooks run on commit and push. When one blocks, replace the flagged
text with a placeholder and commit again. Never use `--no-verify`.

Direct pushes to `main` are intentional. After pushing, save the full commit
ID with `git rev-parse HEAD`. Check the published revision with
`gh run list --workflow validate.yml --event push --commit <sha> --json headSha,status,conclusion,url`.
Report the matching run separately from local validation and cache verification.
A bypass notice gives no CI result. If the run is pending or missing, say so,
continue the authorized cache refresh and recheck before the final report.
If validation fails, report the failed run and stop any remaining refresh steps.

**Done:** after `git fetch origin`, `git rev-parse HEAD` equals `git rev-parse origin/main`.

## 5. Refresh this machine's caches

First run `pgrep -x codex`. Any PID outside this session's own process tree
means Codex is running, and its sessions may have loaded the folder `refresh`
is about to replace. The count is an estimate, since it includes Codex's
helper processes and one process can host several threads: keep it for the
report as one.

Run `refresh`. For each host with its CLI on `PATH` (Claude Code, Codex, Muse
and Antigravity), it updates the `workshop` marketplace where the host has one,
then each user-scope Workshop plugin that `origin/main` releases (reinstalling
from the GitHub `main` subpath on Antigravity).
A project- or local-scope install is skipped, because it updates from its own
project; report it.

On Muse a release that changes an agent file leaves that agent held inactive.
`refresh` then runs `muse plugins approve <plugin>` for each refreshed plugin
with held definitions whose copy matches `origin/main`, and lists them in the
step's `agents`. A copy that does not match gets a `skipped` step and keeps
its definitions held.

**Done:** exit 0. A `failed` step carries the host's output: report it.

## 6. Verify

Run `verify-caches`. It compares every installed Workshop copy with
`origin/main`, byte for byte, and ignores the markers hosts and the OS add.

| Row status | Meaning |
| --- | --- |
| `match` | the copy is the released version, byte for byte |
| `stale` | the host loads an older version |
| `mismatch` | right version, other bytes: `differing`, `missing`, `extra` |
| `not-released` | installed, but `origin/main` no longer lists it; removing it is the user's call |
| `none` | the host has no Workshop plugin installed |
| `skipped` | the host's CLI is not on `PATH` |

**Done:** exit 0. For a `stale` or `mismatch` row, run `refresh` once more and
verify again. If the row still fails, report it: the refresh is not done.

A Muse row carries two more lists, and neither fails the check:

- `review`: agent definitions Muse still holds inactive, because `refresh`
  skipped their approval or it failed. On a `match` row, run `refresh` once
  more and verify again. Report what is left with
  `muse plugins approve <plugin>`, and do not run it by hand.
- `policy`: released skills marked user-invoked only that Muse still lets the
  model invoke, because its loader ignores that frontmatter key. Report each
  with `muse skills user-only <id> --scope plugin`, and do not run it.

On Windows the helper is unverified: a CLI installed only as a `.cmd` shim
reads as not on `PATH`.

## Report

- Each plugin: released version and new version, or unchanged, with its
  release-notes section and the minor/patch call.
- The full release commit, push result and matching validation run, or why the
  release stopped and what it changed first.
- Each host and plugin: installed version and `verify-caches` status, including
  `not-released`, `none` and `skipped` rows.
- Muse: the agent definitions `refresh` approved, then each row's remaining
  `review` and `policy` lists, with the command the user runs for each.
- Gaps: missing decision notes or usage pages, changes kept out, anything not verified.
- Running Claude Code sessions keep the version they loaded: restart to use the
  update. Live Codex and Antigravity sessions read from the single plugin folder
  `refresh` replaces: say whether Codex was running, with step 5's count as an
  estimate, and that running Codex or Antigravity sessions need a new session
  before they next read a skill, reference or bundled script.

## Maintenance

`node --test .claude/skills/release/tests/release.test.mjs` runs the helper's
tests over throwaway repositories and fake CLIs.
