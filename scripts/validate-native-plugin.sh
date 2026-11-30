#!/usr/bin/env sh
# Validates the shipped plugin payloads and every host surface's marketplace.
#
# POSIX sh + awk, with node used only as a JSON reader (the repo already
# depends on node for its .mjs tooling, and unlike jq it is present in Git
# Bash on Windows). Runs on macOS, Linux, and Windows/Git Bash.
#
# Replaces validate-native-plugin.ps1, which needed PowerShell. Unlike that
# script this one is runnable from any working directory.
#
# The marketplace ships two plugins: workbench (the process core: agents,
# everyday skills, and the workbench flow layer) and toolkit (optional
# artifact-making utilities). The repo's own working set (.claude/, .codex/,
# .opencode/) and the attic are outside this validator's scope: .claude/ is
# canonical for repo-local maintenance skills; .codex/ carries their mirrors.
# Two checks reach past that scope: no git-tracked text file anywhere in the
# repo may contain an em dash (U+2014), and the .codex/ copies of the shared
# repo-local skills must not drift from their .claude/ canonical (see the
# repo-local mirror check at the end).

set -eu

cd "$(dirname "$0")/.."

# A handler that only cleans up lets the script run on without its temp dir.
WORK=
trap 'rm -rf "$WORK"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
WORK=$(mktemp -d)

fail() {
    echo "native plugin validation failed: $1" >&2
    exit 1
}

command -v node >/dev/null 2>&1 || fail "node is required to read JSON manifests"

node scripts/check-skill-size.mjs >/dev/null || fail "skill entrypoint size check failed"

# ── JSON reader ───────────────────────────────────────────────────────────
# json <op> <file> [dotted.path] [field]
#   check  parse only
#   get    print the value at path (objects/arrays as JSON); exit 1 if absent
#   has    exit 0 if path exists, 1 otherwise
#   pluck  path is an array; print <field> of each element, one per line
JSON_JS=$(cat <<'JS'
const fs = require("fs");
const [op, file, path, field] = process.argv.slice(1);
let doc;
try { doc = JSON.parse(fs.readFileSync(file, "utf8")); }
catch (e) { console.error(e.message); process.exit(3); }
const render = (x) => (typeof x === "object" && x !== null ? JSON.stringify(x) : String(x));
let v = doc;
for (const k of path ? path.split(".") : []) {
  if (v === null || typeof v !== "object" || !(k in v)) process.exit(1);
  v = v[k];
}
if (op === "check" || op === "has") process.exit(0);
if (op === "get") {
  if (v === undefined) process.exit(1);
  process.stdout.write(render(v));
  process.exit(0);
}
if (op === "pluck") {
  if (!Array.isArray(v)) process.exit(1);
  for (const el of v) {
    if (el === null || typeof el !== "object" || !(field in el)) process.exit(1);
    process.stdout.write(render(el[field]) + "\n");
  }
  process.exit(0);
}
process.exit(2);
JS
)

json() { node -e "$JSON_JS" -- "$@"; }

read_json() {
    [ -f "$1" ] || fail "missing JSON file: $1"
    json check "$1" || fail "invalid JSON in $1"
}

# value at path, or empty string when absent
jget() { json get "$1" "$2" 2>/dev/null || true; }
jhas() { json has "$1" "$2" 2>/dev/null; }

# node_check <js> <args...> : js prints a message and exits nonzero on failure
node_check() {
    _js=$1
    shift
    _out=$(node -e "$_js" -- "$@" 2>&1) || fail "${_out:-check failed}"
}

# ── frontmatter ───────────────────────────────────────────────────────────
# Strict check of a skill/agent .md YAML frontmatter. There is no portable
# YAML parser here, so this validates the flat shape the plugins use:
# `key: value` lines (plus one level of indented nesting) whose unquoted
# values must be legal plain scalars. Hosts reject the file otherwise
# ("mapping values are not allowed in this context").
FM_AWK=$(cat <<'AWK'
function bad(msg) { printf "%s:%d: %s\n", FILE, NR, msg; aborted = 1; exit 2 }
{ sub(/\r$/, "") }
NR == 1 {
    if ($0 != "---") { printf "%s: frontmatter must open with --- on line 1\n", FILE; exit 2 }
    next
}
closed { next }
$0 == "---" { closed = 1; next }
{
    t = $0; sub(/^[ \t]+/, "", t); sub(/[ \t]+$/, "", t)
    if (t == "" || substr(t, 1, 1) == "#") next
    if ($0 !~ /^[ \t]*[A-Za-z0-9_-]+:([ \t]+.*)?$/) bad("frontmatter line is not key: value")

    indent = $0; sub(/[^ \t].*$/, "", indent)
    key = $0; sub(/^[ \t]*/, "", key); sub(/:.*$/, "", key)
    if (indent == "") keys[key] = 1

    if ($0 !~ /^[ \t]*[A-Za-z0-9_-]+:[ \t]+/) next   # nested block follows
    v = $0; sub(/^[ \t]*[A-Za-z0-9_-]+:[ \t]+/, "", v); sub(/[ \t]+$/, "", v)
    if (v == "") next

    f = substr(v, 1, 1)
    if (f == "\"" || f == "'" || f == "|" || f == ">" || f == "[" || f == "{") next
    if (index("&*!%@", f) > 0 || f == sprintf("%c", 96) || v == "-" || substr(v, 1, 2) == "- ")
        bad("unquoted value starts with reserved YAML indicator '" f "'")
    if (index(v, ": ") > 0 || substr(v, length(v), 1) == ":")
        bad("unquoted value contains ': ' (reword it; do not quote)")
    if (index(v, " #") > 0)
        bad("unquoted value contains ' #' (starts a YAML comment)")
}
END {
    if (aborted) exit 2
    if (!closed) { printf "%s: frontmatter never closes with ---\n", FILE; exit 2 }
    if (!("name" in keys)) { printf "%s: frontmatter missing required key 'name'\n", FILE; exit 2 }
    if (!("description" in keys)) { printf "%s: frontmatter missing required key 'description'\n", FILE; exit 2 }
}
AWK
)

assert_frontmatter() {
    _out=$(awk -v FILE="$1" "$FM_AWK" "$1") || fail "$_out"
}

# fm_value <file> <key> : the value of a top-level frontmatter key, or empty
FM_VALUE_AWK=$(cat <<'AWK'
{ sub(/\r$/, "") }
NR == 1 { next }
$0 == "---" { exit }
index($0, KEY ":") == 1 {
    v = substr($0, length(KEY) + 2)
    if (v != "" && v !~ /^[ \t]/) next
    sub(/^[ \t]+/, "", v); sub(/[ \t]+$/, "", v)
    print v; exit
}
AWK
)

fm_value() { awk -v KEY="$2" "$FM_VALUE_AWK" "$1"; }

# opencode's skill loader keys a skill on its SKILL.md frontmatter name, which
# must be lowercase-hyphenated, at most 64 chars, and match the folder name.
# Claude Code wants the same folder parity, so the rule is enforced across
# hosts from one place.
assert_skill_name() {
    _path=$1
    _folder=$2
    _name=$(fm_value "$_path" name)
    [ -n "$_name" ] || fail "$_path: frontmatter 'name' has no value"
    printf '%s' "$_name" | grep -Eq '^[a-z0-9]+(-[a-z0-9]+)*$' \
        || fail "$_path: skill name '$_name' must be lowercase hyphen-separated"
    [ "${#_name}" -le 64 ] || fail "$_path: skill name exceeds 64 characters"
    [ "$_name" = "$_folder" ] \
        || fail "$_path: skill name '$_name' must match its folder '$_folder'"
}

# Codex ignores the `disable-model-invocation` frontmatter key and reads a
# skill's implicit-invocation policy from its agents/openai.yaml, so a
# user-invoked-only skill must carry both (docs/decisions/plugin-surfaces.md).
# The key must be spelled literally true or false: hosts read other spellings
# differently (a quoted "true" is a string), and this check would skip them.
# Only a direct child of `policy:` counts: its indentation is that of the first
# indented line beneath `policy:`, so a key nested deeper is ignored. The direct
# child must be `false`; any other value, even beside a `false`, fails.
OPENAI_POLICY_AWK=$(cat <<'AWK'
{ sub(/\r$/, "") }
/^[^ \t#]/ { in_policy = ($0 ~ /^policy:[ \t]*$/); child = ""; next }
!in_policy || /^[ \t]*(#.*)?$/ { next }
{
    indent = $0; sub(/[^ \t].*$/, "", indent)
    if (child == "") child = indent
}
indent == child && /^[ \t]+allow_implicit_invocation:/ {
    v = $0; sub(/^[ \t]+allow_implicit_invocation:[ \t]*/, "", v); sub(/[ \t]+$/, "", v)
    if (v == "false") found = 1; else other = 1
}
END { exit !(found && !other) }
AWK
)

assert_invocation_parity() {
    _dir=$1
    _dmi=$(fm_value "$_dir/SKILL.md" disable-model-invocation)
    case $_dmi in
        "" | false) return 0 ;;
        true) ;;
        *) fail "$_dir/SKILL.md: disable-model-invocation must be the literal true or false, not '$_dmi'" ;;
    esac
    _yaml="$_dir/agents/openai.yaml"
    [ -f "$_yaml" ] \
        || fail "$_dir/SKILL.md sets disable-model-invocation: true, which Codex ignores; add $_yaml with policy.allow_implicit_invocation: false"
    awk "$OPENAI_POLICY_AWK" "$_yaml" \
        || fail "$_yaml must set policy.allow_implicit_invocation: false to match disable-model-invocation: true in $_dir/SKILL.md"
}

# ── list comparison ───────────────────────────────────────────────────────
assert_same_list() {
    # $1 expected (newline-separated), $2 actual (newline-separated), $3 context
    printf '%s\n' "$1" | LC_ALL=C sort >"$WORK/exp"
    printf '%s\n' "$2" | LC_ALL=C sort >"$WORK/act"
    cmp -s "$WORK/exp" "$WORK/act" && return 0
    _details=$(comm -3 "$WORK/exp" "$WORK/act" \
        | sed -e 's/^\t\(.*\)/=> \1/' -e 's/^\([^=]\)/<= \1/' \
        | paste -sd';' - | sed 's/;/; /g')
    fail "$3 file list mismatch: $_details"
}

list_dirs() { find "$1" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | sed 's|.*/||' | LC_ALL=C sort; }
list_files() { find "$1" -mindepth 1 -maxdepth 1 -type f 2>/dev/null | sed 's|.*/||' | LC_ALL=C sort; }

# ── expected payloads ─────────────────────────────────────────────────────
WORKBENCH_SKILLS="audit
brainstorming
claim-check
code-quality-review
codebase-design
contract-review
domain-modeling
empirical-proof
epic-auditor
epic-implementation
epic-orchestration
file-pr
fix-ci
model-reference
qa-sweep
receiving-code-review
scope-review
self-audit
systematic-debugging
test-driven-development
test-quality-review
trim-comments
using-workbench
verification-before-completion
workspace-cleanup"

WORKBENCH_AGENTS="ci-watcher.md
code-quality-reviewer.md
comment-trimmer.md
contract-reviewer.md
spec-reviewer.md
test-quality-reviewer.md"

TOOLKIT_SKILLS="adopt-global-rules
anatomy
benchmark-checklist
correct
dependency-audit
get-pr-comments
grill-me
grilling
html-artifact
improve-codebase-architecture
ketchup
recall
test-audit
web-demo-video
why"

assert_plugin() {
    name=$1
    expected_skills=$2
    expected_agents=$3   # empty = plugin must have no agents directory

    root="plugins/$name"
    claude="$root/.claude-plugin/plugin.json"
    codex="$root/.codex-plugin/plugin.json"
    cursor="$root/.cursor-plugin/plugin.json"
    muse="$root/.muse-plugin/plugin.json"
    antigravity="$root/plugin.json"

    for f in "$claude" "$codex" "$cursor" "$muse" "$antigravity"; do read_json "$f"; done

    [ "$(jget "$claude" name)" = "$name" ] || fail "$name plugin name must be $name"
    [ "$(jget "$codex" name)" = "$name" ] || fail "Codex $name plugin name must be $name"
    [ "$(jget "$cursor" name)" = "$name" ] || fail "Cursor $name manifest name must be $name"
    [ "$(jget "$muse" name)" = "$name" ] || fail "Muse $name manifest name must be $name"
    [ "$(jget "$antigravity" name)" = "$name" ] || fail "Antigravity $name manifest name must be $name"

    version=$(jget "$claude" version)
    [ -n "$version" ] || fail "$name plugin manifest has no version"
    [ "$(jget "$codex" version)" = "$version" ] || fail "Codex $name manifest version must match Claude manifest"
    [ "$(jget "$cursor" version)" = "$version" ] || fail "Cursor $name manifest version must match Claude manifest"
    [ "$(jget "$muse" version)" = "$version" ] || fail "Muse $name manifest version must match Claude manifest"
    [ "$(jget "$antigravity" version)" = "$version" ] || fail "Antigravity $name manifest version must match Claude manifest"

    # Muse enumerates native skills instead of scanning the skills directory.
    [ "$(jget "$muse" schemaVersion)" = "1" ] || fail "Muse $name manifest schemaVersion must be 1"
    [ "$(jget "$muse" compat.source)" = "native" ] || fail "Muse $name manifest compat.source must be native"
    [ "$(jget "$muse" compat.manifestDir)" = ".muse-plugin" ] || fail "Muse $name manifest compat.manifestDir must be .muse-plugin"
    assert_same_list "$expected_skills" "$(json pluck "$muse" capabilities.skills id)" "Muse $name skills"
    node_check '
const fs = require("fs");
const doc = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const name = process.argv[2];
const caps = doc.capabilities ?? {};
const families = ["skills", "commands", "hooks", "mcpServers", "reminders"];
for (const k of Object.keys(caps)) {
  if (!families.includes(k)) {
    console.error(`Muse ${name} manifest declares unsupported capability family ${k}`); process.exit(1);
  }
}
for (const k of families.slice(1)) {
  if (!Array.isArray(caps[k]) || caps[k].length !== 0) {
    console.error(`Muse ${name} manifest capabilities.${k} must be an empty array`); process.exit(1);
  }
}
for (const s of caps.skills ?? []) {
  if (s.path !== `skills/${s.id}/SKILL.md`) {
    console.error(`Muse ${name} skill ${s.id} path must be skills/${s.id}/SKILL.md`); process.exit(1);
  }
}
' "$muse" "$name"

    for f in "$claude" "$codex"; do
        ! jhas "$f" mcpServers || fail "$name manifests must not contain mcpServers"
    done
    ! jhas "$codex" apps || fail "Codex $name manifest must not contain apps"

    [ "$(jget "$codex" skills)" = "./skills" ] || fail "Codex $name plugin manifest must set skills to ./skills"
    jhas "$codex" interface.capabilities || fail "Codex $name manifest must declare interface.capabilities"
    [ "$(jget "$codex" interface.capabilities)" = '["Skills"]' ] \
        || fail "Codex $name capabilities must be exactly Skills"

    skills_dir="$root/skills"
    [ -d "$skills_dir" ] || fail "$name must contain a skills directory"
    assert_same_list "$expected_skills" "$(list_dirs "$skills_dir")" "$name skills"

    _old_ifs=$IFS
    IFS='
'
    for skill in $expected_skills; do
        IFS=$_old_ifs
        [ -f "$skills_dir/$skill/SKILL.md" ] || fail "$name skill missing SKILL.md: $skill"
        assert_frontmatter "$skills_dir/$skill/SKILL.md"
        assert_skill_name "$skills_dir/$skill/SKILL.md" "$skill"
        assert_invocation_parity "$skills_dir/$skill"
        IFS='
'
    done
    IFS=$_old_ifs

    agent_dir="$root/agents"
    agy_agents_json="$root/agents.json"
    agy_agent_dir="$root/.antigravity-plugin/agents"
    if [ -n "$expected_agents" ]; then
        [ -d "$agent_dir" ] || fail "$name must contain an agents directory"
        assert_same_list "$expected_agents" "$(list_files "$agent_dir")" "$name agents"
        read_json "$agy_agents_json"
        node_check '
const fs = require("fs");
const doc = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const name = process.argv[2];
if (!Array.isArray(doc.entries) || doc.entries.length !== 1 || doc.entries[0]?.path !== ".antigravity-plugin/agents") {
  console.error(`Antigravity ${name} agents.json must declare a single entry for .antigravity-plugin/agents`);
  process.exit(1);
}
' "$agy_agents_json" "$name"
        [ -d "$agy_agent_dir" ] || fail "Antigravity $name must contain a .antigravity-plugin/agents directory"
        assert_same_list "$expected_agents" "$(list_files "$agy_agent_dir")" "Antigravity $name agents"
        IFS='
'
        for agent in $expected_agents; do
            IFS=$_old_ifs
            assert_frontmatter "$agent_dir/$agent"
            assert_frontmatter "$agy_agent_dir/$agent"
            node_check '
const fs = require("fs");
const [canonicalPath, agyPath, agentFile] = process.argv.slice(1);
const split = (p) => {
  const text = fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) { console.error(`${p}: invalid frontmatter`); process.exit(1); }
  const kv = {};
  for (const line of m[1].split("\n")) {
    const hit = line.match(/^([A-Za-z0-9_-]+):[ \t]+(.+)$/);
    if (hit) kv[hit[1]] = hit[2].trim();
  }
  return { kv, body: m[2] };
};
const canonical = split(canonicalPath);
const agy = split(agyPath);
const tiers = new Set(["inherit", "flash_lite", "flash", "pro"]);
if (agy.kv.name !== canonical.kv.name) {
  console.error(`Antigravity agent ${agentFile} name mismatch: ${agy.kv.name} vs ${canonical.kv.name}`); process.exit(1);
}
if (agy.kv.description !== canonical.kv.description) {
  console.error(`Antigravity agent ${agentFile} description mismatch`); process.exit(1);
}
if (!tiers.has(agy.kv.model)) {
  console.error(`Antigravity agent ${agentFile} model must be one of inherit, flash_lite, flash, pro (got ${agy.kv.model ?? "none"})`); process.exit(1);
}
if (agy.kv.subagent !== "true") {
  console.error(`Antigravity agent ${agentFile} must set subagent: true`); process.exit(1);
}
if (agy.body !== canonical.body) {
  console.error(`Antigravity agent ${agentFile} body drifted from canonical ${canonicalPath}`); process.exit(1);
}
' "$agent_dir/$agent" "$agy_agent_dir/$agent" "$agent"
            IFS='
'
        done
        IFS=$_old_ifs
    else
        [ ! -d "$agent_dir" ] || fail "$name must not contain an agents directory"
        [ ! -e "$agy_agents_json" ] || fail "$name must not contain agents.json"
        [ ! -d "$agy_agent_dir" ] || fail "$name must not contain .antigravity-plugin/agents"
    fi
}

assert_plugin workbench "$WORKBENCH_SKILLS" "$WORKBENCH_AGENTS"
assert_plugin toolkit "$TOOLKIT_SKILLS" ""

EXPECTED_NAMES="toolkit
workbench"

# ── marketplaces: each host surface lists exactly the two plugins ─────────

CLAUDE_MP=".claude-plugin/marketplace.json"
read_json "$CLAUDE_MP"
assert_same_list "$EXPECTED_NAMES" "$(json pluck "$CLAUDE_MP" plugins name)" "Claude marketplace plugins"
node_check '
const fs = require("fs");
const mp = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
for (const e of mp.plugins) {
  if (e.source !== `./plugins/${e.name}`) {
    console.error(`${e.name} marketplace source must be ./plugins/${e.name}`); process.exit(1);
  }
  const manifest = JSON.parse(fs.readFileSync(`plugins/${e.name}/.claude-plugin/plugin.json`, "utf8"));
  if (e.version !== manifest.version) {
    console.error(`${e.name} marketplace version must match its plugin manifest`); process.exit(1);
  }
}
' "$CLAUDE_MP"

CODEX_MP=".agents/plugins/marketplace.json"
read_json "$CODEX_MP"
assert_same_list "$EXPECTED_NAMES" "$(json pluck "$CODEX_MP" plugins name)" "Codex marketplace plugins"
node_check '
const fs = require("fs");
const mp = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
for (const e of mp.plugins) {
  if (!e.source || e.source.path !== `./plugins/${e.name}`) {
    console.error(`Codex ${e.name} marketplace source path must be ./plugins/${e.name}`); process.exit(1);
  }
  if (!e.policy || e.policy.installation !== "AVAILABLE") {
    console.error(`Codex ${e.name} marketplace installation policy must be AVAILABLE`); process.exit(1);
  }
  if (e.policy.authentication !== "ON_INSTALL") {
    console.error(`Codex ${e.name} marketplace authentication policy must be ON_INSTALL`); process.exit(1);
  }
  if (!("category" in e)) {
    console.error(`Codex ${e.name} marketplace entry must include category`); process.exit(1);
  }
}
' "$CODEX_MP"

CURSOR_MP=".cursor-plugin/marketplace.json"
read_json "$CURSOR_MP"
assert_same_list "$EXPECTED_NAMES" "$(json pluck "$CURSOR_MP" plugins name)" "Cursor marketplace plugins"
[ "$(jget "$CURSOR_MP" metadata.pluginRoot)" = "plugins" ] \
    || fail "Cursor marketplace metadata.pluginRoot must be plugins"
node_check '
const fs = require("fs");
const mp = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
for (const e of mp.plugins) {
  if (e.source !== e.name) {
    console.error(`Cursor ${e.name} marketplace source must be ${e.name} (relative to metadata.pluginRoot)`);
    process.exit(1);
  }
}
' "$CURSOR_MP"

[ ! -d "plugins/agent-workshop" ] \
    || fail "plugins/agent-workshop was deleted 2026-08-11; it must not reappear"

# opencode has no manifest convention: skills load by directory scan
# (skills.paths or ~/.config/opencode/skill/), so a per-plugin manifest
# directory would be inert fiction (docs/decisions/opencode-plugin-surface.md).
for name in workbench toolkit; do
    [ ! -d "plugins/$name/.opencode-plugin" ] \
        || fail "plugins/$name/.opencode-plugin must not exist: opencode has no manifest convention; adoption is skills.paths or copying into a scanned directory"
done

# Muse 1.4.8 probes marketplace.json, .agents/plugins/marketplace.json,
# and .claude-plugin/marketplace.json; .muse-plugin/marketplace.json is ignored.
[ ! -e ".muse-plugin/marketplace.json" ] \
    || fail ".muse-plugin/marketplace.json must not exist: Muse does not probe it for a marketplace catalog; its marketplace rides .claude-plugin/marketplace.json"

# Muse 1.4.8 resolves project skills in .agents > .codex > .claude order,
# so a stale Codex mirror also changes Muse's behavior. Codex agents/ policy
# sidecars have no canonical counterpart. An interpreter's __pycache__ is
# git-ignored and never part of either copy.
for spec in .claude/skills/*/SKILL.md; do
    skill=${spec%/SKILL.md}
    skill=${skill##*/}
    _diff=$(diff -r -x agents -x __pycache__ ".claude/skills/$skill" ".codex/skills/$skill" 2>&1) \
        || fail "repo-local mirror drift: .codex/skills/$skill differs from canonical .claude/skills/$skill (Muse runs the .codex copy):
$_diff"
done

# The parent builds the prompt from the skill's contract and validates the report
# against review.schema.json. A broken pair surfaces only as a recorded SKIPPED.
SCOPE_REVIEW=plugins/workbench/skills/scope-review
read_json "$SCOPE_REVIEW/review.schema.json"
node_check '
const fs = require("fs");
const dir = process.argv[1];
const schema = JSON.parse(fs.readFileSync(`${dir}/review.schema.json`, "utf8"));
const parts = fs.readFileSync(`${dir}/SKILL.md`, "utf8").split("\n## Reviewer contract\n");
if (parts.length !== 2 || !parts[1].trim()) {
  console.error("scope-review SKILL.md needs one nonempty Reviewer contract section"); process.exit(1);
}
const finding = schema.properties.findings.items;
const names = [...schema.required, ...schema.properties.verdict.enum,
  ...finding.required, ...finding.properties.concern.enum];
const missing = names.filter((name) => !parts[1].includes(`\`${name}\``));
if (missing.length) {
  console.error(`scope-review contract omits schema names: ${missing.join(", ")}`); process.exit(1);
}
' "$SCOPE_REVIEW"

# ── em dash ban ───────────────────────────────────────────────────────────
# The repo bans U+2014 everywhere. Sweeps kept finding em dashes re-added
# between them, so the ban is a gate over every tracked text file (-I skips
# binaries). printf builds the UTF-8 bytes so this file stays clean itself.
EM_DASH=$(printf '\342\200\224')
_hits=$(git grep --no-color -n -I -F -e "$EM_DASH") || [ $? -eq 1 ] \
    || fail "git grep could not scan the tracked files for em dashes"
[ -z "$_hits" ] || fail "em dash (U+2014) in tracked files; reword with a colon, comma, parentheses, or a new sentence:
$(printf '%s\n' "$_hits" | cut -d: -f1,2)"

echo "native plugin validation ok"
