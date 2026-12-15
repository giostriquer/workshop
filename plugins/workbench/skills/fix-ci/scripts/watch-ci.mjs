import { execFile } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync, mkdirSync, renameSync, unlinkSync, existsSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const PROTOCOL = 2;
const githubHost = () => (process.env.GH_HOST || 'github.com').toLowerCase();
const PR_FIELDS = 'number,url,state,headRefOid,headRefName,mergedAt,closedAt,mergeable,mergeStateStatus,statusCheckRollup';
const RUN_FIELDS = 'databaseId,headSha,headBranch,status,conclusion,attempt,name,url,workflowDatabaseId,event';
const FAILURES = new Set(['failure', 'error', 'timed_out', 'action_required', 'startup_failure', 'stale']);
const PENDING = new Set(['pending', 'queued', 'in_progress', 'requested', 'waiting', 'expected']);
const MERGEABILITY = new Set(['MERGEABLE', 'CONFLICTING', 'UNKNOWN']);

function bucket(status, conclusion) {
  const result = String(conclusion || status || '').toLowerCase();
  if (FAILURES.has(result)) return 'fail';
  if (result === 'success') return 'pass';
  if (result === 'skipped' || result === 'neutral') return 'skip';
  if (result === 'cancelled') return 'cancel';
  if (PENDING.has(result) || (result === 'completed' && !conclusion)) return 'pending';
  throw new Error(`Unrecognized check state: ${result || '(missing)'}`);
}

function check(row) {
  const name = row.name ?? row.context;
  if (typeof name !== 'string' || !name) throw new Error('Check has no name');
  return { name, bucket: bucket(row.status ?? row.state, row.conclusion),
    link: row.detailsUrl ?? row.targetUrl ?? row.url ?? '' };
}

function array(value, label) {
  if (!Array.isArray(value)) throw new Error(`${label} is not an array`);
  return value;
}

function runCheck(run) {
  const row = check({ ...run, name: run.name || `Run ${run.databaseId}` });
  if (Number.isSafeInteger(run.attempt) && run.attempt > 0) {
    row.runId = run.databaseId;
    row.attempt = run.attempt;
  }
  return row;
}

function runChecks(run, sha) {
  if (run.headSha !== sha) throw new Error('Workflow run belongs to another revision');
  const jobs = array(run.jobs, 'Workflow jobs').map(job => ({
    ...check(job), runId: run.databaseId, attempt: run.attempt,
  }));
  return [runCheck(run), ...jobs];
}

function summary(state, status, reason) {
  const checks = state.checks ?? [];
  const expected = state.config.expected;
  return {
    protocolVersion: PROTOCOL, status, reason, targetSha: state.config.sha, observedSha: state.observedSha ?? null,
    observedAt: state.observedAt ?? null,
    pr: state.pr ?? null, deadline: state.config.deadline,
    counts: Object.fromEntries(['pass', 'fail', 'pending', 'skip', 'cancel'].map(
      name => [name, checks.filter(c => c.bucket === name).length])),
    failed: checks.filter(c => c.bucket === 'fail'), pending: checks.filter(c => c.bucket === 'pending'),
    skipped: checks.filter(c => c.bucket === 'skip'), cancelled: checks.filter(c => c.bucket === 'cancel'),
    required: { expected, missing: expected.filter(name => !checks.some(c => c.name === name && c.bucket === 'pass')),
      coverage: expected.length ? 'caller-specified' : 'not supplied' },
    checks,
  };
}

async function readRun(state, read, id, metadata) {
  const repo = ['--repo', state.config.repo];
  const cached = state.runCache?.[id];
  const fields = cached ? RUN_FIELDS : `${RUN_FIELDS},jobs`;
  const current = metadata ?? await read(['run', 'view', id, ...repo, '--json', fields]);
  if (current.headSha !== state.config.sha) throw new Error('Workflow run belongs to another revision');
  if (String(current.databaseId) !== id || !Number.isSafeInteger(current.attempt) || current.attempt < 1) {
    throw new Error('Workflow run identity or attempt is not verified');
  }
  if (cached && ['databaseId', 'headSha', 'attempt', 'status', 'conclusion'].every(k => current[k] === cached[k])) {
    return cached;
  }
  const detail = !metadata && !cached ? current :
    await read(['run', 'view', id, ...repo, '--json', `${RUN_FIELDS},jobs`]);
  if (String(detail.databaseId) !== id || !Number.isSafeInteger(detail.attempt) || detail.attempt < 1) {
    throw new Error('Workflow run identity or attempt is not verified');
  }
  if (detail.attempt !== current.attempt) throw new Error('Workflow run attempt changed during the snapshot');
  const checks = runChecks(detail, state.config.sha);
  state.runCache ??= {};
  if (detail.status === 'completed' && checks.every(row => row.bucket !== 'pending')) state.runCache[id] = detail;
  else delete state.runCache[id];
  return detail;
}

async function snapshot(state, read) {
  const c = state.config;
  const repo = ['--repo', c.repo];
  let rows;
  if (c.pr) {
    const pr = await read(['pr', 'view', c.pr, ...repo, '--json', PR_FIELDS]);
    if (!['OPEN', 'MERGED', 'CLOSED'].includes(pr.state) || !/^[a-f0-9]{40}$/i.test(pr.headRefOid ?? '')) {
      throw new Error('PR response lacks a valid state or full head SHA');
    }
    state.observedSha = pr.headRefOid;
    state.pr = { number: pr.number, url: pr.url, state: pr.state, mergedAt: pr.mergedAt, closedAt: pr.closedAt,
      mergeable: pr.mergeable ?? null, mergeStateStatus: pr.mergeStateStatus ?? null };
    state.checks = [];
    if (pr.state !== 'OPEN') {
      try { state.checks = array(pr.statusCheckRollup, 'PR check rollup').map(check); }
      catch { state.checks = []; }
      return summary(state, pr.state.toLowerCase(), 'PR is no longer open');
    }
    if (pr.headRefOid !== c.sha) return summary(state, 'superseded', 'PR head moved');
    if (!MERGEABILITY.has(pr.mergeable)) throw new Error('PR response lacks a valid mergeable state');
    rows = array(pr.statusCheckRollup, 'PR check rollup').map(check);
    // The attempt-specific jobs replace stale rollup rows from that run, even when
    // GitHub keeps the previous attempt's check records visible for several polls.
    if (c.rerun) rows = rows.filter(row => !new RegExp(`/actions/runs/${c.rerun}(?:/|$|\\?)`).test(row.link));
    // GitHub starts no pull_request workflows on a conflicted PR, and any check
    // result is moot until a new head resolves the conflict.
    if (pr.mergeable === 'CONFLICTING') {
      state.checks = rows;
      return summary(state, 'conflicted', 'PR has merge conflicts with its base');
    }
    if (pr.mergeable === 'UNKNOWN') rows.push({ name: 'GitHub mergeability', bucket: 'pending', link: pr.url || '' });
  } else {
    const head = await read(['api', `repos/${c.repo}/commits/${encodeURIComponent(c.branch)}`]);
    if (!/^[a-f0-9]{40}$/i.test(head.sha ?? '')) throw new Error('Branch response lacks a full SHA');
    state.observedSha = head.sha;
    state.checks = [];
    if (head.sha !== c.sha) return summary(state, 'superseded', 'Branch head moved');
    const runs = array(await read(['run', 'list', ...repo, '--branch', c.branch, '--commit', c.sha,
      '--limit', '100', '--json', RUN_FIELDS]), 'Workflow runs');
    if (runs.length === 100) throw new Error('Run listing reached its limit; coverage is incomplete');
    const latest = new Map();
    for (const run of runs) {
      if (run.headSha !== c.sha) throw new Error('Run listing contains another revision');
      if (!Number.isSafeInteger(run.workflowDatabaseId) || !Number.isSafeInteger(run.databaseId)) {
        throw new Error('Run listing lacks workflow identity');
      }
      const key = `${run.workflowDatabaseId}:${run.event}`;
      if (!latest.has(key) || latest.get(key).databaseId < run.databaseId) latest.set(key, run);
    }
    const selected = [...latest.values()].filter(run => String(run.databaseId) !== c.rerun);
    const summaries = selected.map(runCheck);
    rows = [...summaries];
    state.checks = rows;
    if (rows.some(row => row.bucket === 'fail')) return summary(state, 'failed', 'Workflow failed');
    for (const [index, run] of selected.entries()) {
      const detail = await readRun(state, read, String(run.databaseId), run);
      rows.splice(rows.indexOf(summaries[index]), 1, ...runChecks(detail, c.sha));
      state.checks = rows;
      if (rows.some(row => row.bucket === 'fail')) return summary(state, 'failed', 'Workflow or child job failed');
    }
  }

  if (c.rerun) {
    state.checks = rows;
    if (rows.some(row => row.bucket === 'fail')) return summary(state, 'failed', 'Another check failed during the rerun');
    const run = await read(['run', 'view', c.rerun, ...repo, '--json', `${RUN_FIELDS},jobs`]);
    if (run.headSha !== c.sha || String(run.databaseId) !== c.rerun ||
        !Number.isSafeInteger(run.attempt) || run.attempt < 1) {
      throw new Error('Rerun identity is not verified');
    }
    if (run.attempt <= c.afterAttempt) {
      rows.push({ name: `Run ${c.rerun}: awaiting a newer attempt`, bucket: 'pending', link: run.url || '' });
    } else {
      const attempt = await read(['run', 'view', c.rerun, ...repo, '--attempt', String(run.attempt),
        '--json', `${RUN_FIELDS},jobs`]);
      if (String(attempt.databaseId) !== c.rerun || attempt.attempt !== run.attempt) {
        throw new Error('Rerun identity or attempt changed during the snapshot');
      }
      const current = runChecks(attempt, c.sha);
      const retained = array(run.jobs, 'Workflow jobs').map(check)
        .filter(job => job.bucket === 'pass' && !current.some(row => row.name === job.name));
      rows.push(...retained, ...current);
    }
  }
  state.checks = rows;
  if (rows.some(row => row.bucket === 'fail')) return summary(state, 'failed', 'A check or job failed');
  if (c.pr) {
    const ids = [...new Set(rows.map(row => row.link.match(/\/actions\/runs\/(\d+)(?:\/|$|\?)/)?.[1])
      .filter(id => id && id !== c.rerun))];
    for (const id of ids) {
      const run = await readRun(state, read, id);
      rows = rows.filter(row => !new RegExp(`/actions/runs/${id}(?:/|$|\\?)`).test(row.link));
      rows.push(...runChecks(run, c.sha));
      state.checks = rows;
      if (rows.some(row => row.bucket === 'fail')) return summary(state, 'failed', 'Workflow or child job failed');
    }
  }
  if (rows.some(row => row.bucket === 'cancel')) return summary(state, 'blocked', 'Cancelled checks are not passed');
  if (!rows.length || rows.some(row => row.bucket === 'pending')) return null;
  if (c.expected.some(name => !rows.some(row => row.name === name && row.bucket === 'pass'))) return null;
  if (!rows.some(row => row.bucket === 'pass')) return summary(state, 'blocked', 'No check passed');
  return summary(state, 'passed', 'All reported checks settled without failure');
}

// A watch that stopped without a verdict on the head (its deadline expired, or
// four reads in a row failed) continues under a new deadline. Every other saved
// result is a verdict on the pinned head and stays as recorded. A read block is
// resumed once per streak, whatever its reason (failed reads often carry a
// request id): a second one with no good read between is a standing fault.
export function reopen(state, deadline) {
  const status = state.result?.status;
  const readBlocked = status === 'blocked' && state.errors >= 4;
  if (status !== 'pending' && !readBlocked) return false;
  if (readBlocked) {
    if (state.resumedPast) return false;
    state.resumedPast = true;
  }
  delete state.result;
  delete state.error;
  state.errors = 0;
  state.config.deadline = deadline;
  return true;
}

export async function watch(state, { read, now = Date.now, sleep = ms => new Promise(r => setTimeout(r, ms)),
  save = () => {}, callLimitMs = Infinity } = {}) {
  if (state.result) return state.result;
  const end = Math.min(state.config.deadline * 1000, now() + callLimitMs);
  const finish = (status, reason) => {
    const result = summary(state, status, reason);
    if (status !== 'slice') state.result = result;
    save(state);
    return result;
  };
  while (now() < end) {
    if (state.retryAt > now()) {
      await sleep(Math.min(end - now(), state.retryAt - now()));
      continue;
    }
    try {
      const result = await snapshot(state, async args => {
        const remaining = end - now();
        if (remaining <= 0) throw new Error('Watch window ended during a snapshot');
        const value = await read(args, Math.min(30000, remaining));
        state.observedAt = new Date(now()).toISOString();
        return value;
      });
      state.errors = 0;
      state.rateLimits = 0;
      delete state.retryAt;
      delete state.error;
      delete state.resumedPast;
      if (result) {
        state.result = result;
        save(state);
        return result;
      }
    } catch (error) {
      state.error = String(error.message).slice(0, 500);
      if (/\b429\b|rate limit|secondary rate/i.test(state.error)) {
        state.rateLimits = (state.rateLimits ?? 0) + 1;
        const retryAfter = state.error.match(/retry-after\s*:\s*(\d+)/i);
        const delay = retryAfter ? Math.min(86400, Number(retryAfter[1])) * 1000 :
          Math.min(300000, 60000 * 2 ** Math.min(state.rateLimits - 1, 3));
        state.retryAt = now() + Math.max(1000, delay);
        save(state);
        continue;
      }
      state.errors = (state.errors ?? 0) + 1;
      if (state.errors >= 4) return finish('blocked', state.error);
    }
    save(state);
    const remaining = end - now();
    if (remaining > 0) await sleep(Math.min(30000, remaining));
  }
  return now() >= state.config.deadline * 1000
    ? finish('pending', state.error || 'Watch deadline reached')
    : finish('slice', 'Resume the same state file; the original deadline is unchanged');
}

function positive(value, name) {
  if (!/^\d+$/.test(value ?? '') || !Number.isSafeInteger(Number(value)) || Number(value) <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return Number(value);
}

export function options(argv, now = Date.now()) {
  const values = { expected: [] };
  const allowed = new Set(['repo', 'pr', 'branch', 'sha', 'state', 'deadline', 'rerun', 'after-attempt', 'expect', 'resume', 'call-limit-ms', 'protocol', 'wait-mode']);
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i].replace(/^--/, '');
    const value = argv[i + 1];
    if (!argv[i].startsWith('--') || !allowed.has(key) || !value || value.startsWith('--')) throw new Error(`Invalid option ${argv[i]}`);
    if (key === 'expect') values.expected.push(value);
    else {
      if (values[key] !== undefined) throw new Error(`Duplicate option --${key}`);
      values[key] = value;
    }
  }
  if (values.protocol && values.protocol !== String(PROTOCOL)) throw new Error(`Unsupported watcher protocol: ${values.protocol}`);
  if (values['wait-mode'] && !['foreground', 'background'].includes(values['wait-mode'])) throw new Error('Invalid --wait-mode');
  if (values.resume) {
    if (Object.keys(values).some(k => !['expected', 'resume', 'deadline', 'call-limit-ms', 'protocol', 'wait-mode'].includes(k)) || values.expected.length) {
      throw new Error('--resume accepts only a new deadline, protocol and host waiting options');
    }
    if (values.deadline) values.deadline = positive(values.deadline, '--deadline');
    return values;
  }
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(values.repo ?? '')) throw new Error('--repo must be OWNER/REPO');
  if (!/^[a-f0-9]{40}$/i.test(values.sha ?? '')) throw new Error('--sha must be the full 40-character commit SHA');
  if (Boolean(values.pr) === Boolean(values.branch)) throw new Error('Supply exactly one of --pr or --branch');
  if (values.pr) positive(values.pr, '--pr');
  if (!values.state) throw new Error('--state is required');
  if (Boolean(values.rerun) !== Boolean(values['after-attempt'])) throw new Error('--rerun and --after-attempt must be supplied together');
  if (values.rerun) positive(values.rerun, '--rerun');
  values.afterAttempt = values.rerun ? positive(values['after-attempt'], '--after-attempt') : undefined;
  values.deadline = values.deadline ? positive(values.deadline, '--deadline') : Math.floor(now / 1000) + 600;
  values.sha = values.sha.toLowerCase();
  values.repo = values.repo.toLowerCase();
  values.expected = [...new Set(values.expected)].sort();
  return values;
}

async function github(args, timeout) {
  try {
    const { stdout } = await execute('gh', args, { timeout, killSignal: 'SIGKILL', maxBuffer: 4 * 1024 * 1024,
      env: { ...process.env, GH_PROMPT_DISABLED: '1', GH_PAGER: 'cat' } });
    return JSON.parse(stdout);
  } catch (error) {
    throw new Error(error.killed ? 'GitHub CLI read exceeded the watch time budget' :
      String(error.stderr || error.message).trim().slice(0, 500));
  }
}

const HELP = `Read-only PR or branch CI watcher (Node 18+, authenticated gh).
node watch-ci.mjs --protocol 2 --repo acme/webapp --pr 123 --sha <full-sha> --state <scratch>/watch.json
node watch-ci.mjs --repo acme/webapp --branch main --sha <full-sha> --state <scratch>/watch.json
node watch-ci.mjs --resume <scratch>/watch.json
node watch-ci.mjs --resume <scratch>/watch.json --deadline <Unix-seconds>

Optional: --deadline <Unix-seconds> (default: ten minutes), --expect <required-check-name>
(repeatable), --rerun <run-id> --after-attempt <failed-attempt>, --call-limit-ms <milliseconds>,
--wait-mode background (host completion notifications; no automatic foreground slice).
The command polls every 30 seconds, writes its state and per-user target registry, and prints compact JSON.
WORKBENCH_CI_WATCH_REGISTRY overrides the per-user registry in the system temporary directory.
A duplicate target returns its existing stateFile and verdict, or watching/resumable without another poll.
A PR watch returns conflicted at once when GitHub reports merge conflicts; passed needs a mergeable PR.
On slice, resume the same state file. No log reads, reruns, repository edits or pushes occur.
A saved pending result, or blocked after four failed reads, continues under --resume with a new
--deadline and its saved expected checks; every other saved verdict is returned unchanged.
A read block is resumed once: a second one with no successful read between stays blocked.
An offered --deadline that was not applied to this state comes back as deadlineIgnored.
Exit 0: reported verdict. Exit 2: invocation/runtime gap. Inspect status; exit 0 is not CI green.
`;

function readState(file) {
  const state = JSON.parse(readFileSync(file, 'utf8'));
  if (state.version !== PROTOCOL || !state.config || !Number.isSafeInteger(state.config.deadline) ||
      typeof state.config.host !== 'string' || !state.config.host ||
      (state.result && state.result.protocolVersion !== PROTOCOL)) throw new Error('Invalid watch state; use its original runner or dispatch a new target');
  return state;
}

function targetKey(config) {
  return createHash('sha256').update(JSON.stringify([config.host, config.repo.toLowerCase(),
    config.pr ? ['pr', String(Number(config.pr))] : ['branch', config.branch], config.sha,
    config.rerun ?? null, config.afterAttempt ?? null])).digest('hex');
}

function sameCoverage(left, right) {
  return JSON.stringify([...new Set(left.expected)].sort()) === JSON.stringify([...new Set(right.expected)].sort());
}

function activeOwner(file) {
  if (!existsSync(file)) return null;
  const text = readFileSync(file, 'utf8').trim();
  const owner = text.startsWith('{') ? JSON.parse(text) : { pid: positive(text, 'Lock owner') };
  try { process.kill(positive(String(owner.pid), 'Lock owner'), 0); return owner; }
  catch (error) { if (error.code !== 'ESRCH') throw error; }
  return null;
}

function claims(directory) {
  const live = [];
  for (const name of readdirSync(directory)) {
    if (!/^\d+\.claim$/.test(name)) continue;
    const pid = Number(name.split('.')[0]);
    try { process.kill(pid, 0); }
    catch (error) { if (error.code === 'ESRCH') continue; throw error; }
    let text;
    try { text = readFileSync(path.join(directory, name), 'utf8'); }
    catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    const ticket = text === '' ? 0 : Number(text);
    if (!Number.isSafeInteger(ticket) || ticket < 0) throw new Error('Invalid acquisition claim');
    live.push({ pid, ticket });
  }
  return live;
}

function acquire(file, value) {
  const directory = `${file}.claims`;
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const claim = path.join(directory, `${process.pid}.claim`);
  const temporary = `${claim}.tmp`;
  writeFileSync(claim, '0', { flag: 'wx', mode: 0o600 });
  try {
    // Zero means choosing; numbered PID claims serialize stale-owner recovery
    // without an ownerless guard that survives a killed process.
    const ticket = Math.max(0, ...claims(directory).map(owner => owner.ticket)) + 1;
    writeFileSync(temporary, String(ticket), { mode: 0o600 });
    renameSync(temporary, claim);
    if (claims(directory).some(owner => owner.pid !== process.pid &&
        (owner.ticket === 0 || owner.ticket < ticket || (owner.ticket === ticket && owner.pid < process.pid)))) {
      throw new Error('Another process is acquiring this watch; retry the same invocation');
    }
    if (existsSync(file)) {
      if (activeOwner(file)) throw new Error('This state file already has an active watcher');
      unlinkSync(file);
    }
    writeFileSync(temporary, value, { mode: 0o600 });
    renameSync(temporary, file);
    return file;
  } finally {
    if (existsSync(temporary)) unlinkSync(temporary);
    unlinkSync(claim);
  }
}

function writeState(file, value) {
  const temporary = `${file}.${process.pid}.tmp`;
  writeFileSync(temporary, JSON.stringify(value), { mode: 0o600 });
  renameSync(temporary, file);
}

function output(result, stateFile, extra = {}) {
  const { checks, ...compact } = result;
  console.log(JSON.stringify({ ...compact, stateFile, ...extra }));
}

export async function main(argv) {
  if (argv.length === 1 && argv[0] === '--help') { console.log(HELP); return; }
  const locks = [];
  try {
    const args = options(argv);
    const file = path.resolve(args.resume || args.state);
    mkdirSync(path.dirname(file), { recursive: true });
    if (activeOwner(`${file}.lock`)) throw new Error('This state file already has an active watcher');
    let state;
    if (args.resume) {
      state = readState(file);
      if (state.config.host !== githubHost()) throw new Error('GitHub host changed; resume with the original GH_HOST');
    } else {
      const { state: unused, 'call-limit-ms': limit, 'wait-mode': mode, protocol, ...config } = args;
      state = { version: PROTOCOL, config: { ...config, host: githubHost() }, errors: 0, checks: [] };
    }
    const registry = state.registry ?? process.env.WORKBENCH_CI_WATCH_REGISTRY ??
      path.join(os.tmpdir(), `workbench-ci-watches-${process.getuid?.() ?? createHash('sha256').update(os.homedir()).digest('hex').slice(0, 12)}`);
    state.registry = path.resolve(registry);
    mkdirSync(state.registry, { recursive: true, mode: 0o700 });
    const entry = path.join(state.registry, `${targetKey(state.config)}.json`);
    const targetLock = `${entry}.lock`;
    const owner = activeOwner(targetLock);
    if (owner) {
      if (!sameCoverage(owner.config, state.config)) throw new Error('Target already watched with different expected checks');
      output(summary({ ...state, config: owner.config }, 'watching', 'An existing process owns this target; use its handback'), owner.stateFile);
      return;
    }
    locks.push(acquire(targetLock, JSON.stringify({ pid: process.pid, stateFile: file, config: state.config })));
    if (existsSync(entry)) {
      const existingFile = JSON.parse(readFileSync(entry, 'utf8')).stateFile;
      if (!args.resume || existingFile !== file) {
        const existing = readState(existingFile);
        if (targetKey(existing.config) !== targetKey(state.config)) throw new Error('Registry state belongs to another target');
        if (existing.result && existing.result.targetSha !== state.config.sha) throw new Error('Saved result belongs to another target');
        if (!sameCoverage(existing.config, state.config)) throw new Error('Target already watched with different expected checks');
        output(existing.result ?? summary(existing, 'resumable', 'Resume this existing state; retain its original deadline'), existingFile, { reused: true });
        return;
      }
    }
    if (!args.resume && existsSync(file)) throw new Error('State already exists; use --resume or a new state file');
    locks.push(acquire(`${file}.lock`, String(process.pid)));
    const ignored = args.resume && args.deadline && !reopen(state, args.deadline)
      ? { deadlineIgnored: args.deadline } : {};
    let limit = args['call-limit-ms'];
    if (!limit && args['wait-mode'] !== 'background' && process.env.CLAUDECODE) {
      limit = String(Math.min(180000, positive(process.env.BASH_MAX_TIMEOUT_MS || '180000', 'Host call limit')));
    }
    const callLimitMs = limit ? positive(limit, 'Call limit') - 60000 : Infinity;
    if (callLimitMs <= 0) throw new Error('Call limit must exceed the 60-second return margin');
    const save = value => writeState(file, value);
    if (state.result && state.result.targetSha !== state.config.sha) throw new Error('Saved result belongs to another target');
    const reused = Boolean(state.result);
    save(state);
    writeState(entry, { stateFile: file });
    output(await watch(state, { read: github, save, callLimitMs }), file, { ...(reused ? { reused: true } : {}), ...ignored });
  } catch (error) {
    console.log(JSON.stringify({ protocolVersion: PROTOCOL, status: 'blocked', reason: String(error.message).slice(0, 500) }));
    process.exitCode = 2;
  } finally {
    for (const lock of locks.reverse()) unlinkSync(lock);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main(process.argv.slice(2));
