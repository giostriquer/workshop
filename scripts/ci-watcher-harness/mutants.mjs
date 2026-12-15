import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadSource } from './template.mjs';

export const MUTANTS = {
  'cancel-passes': ["if (result === 'cancelled') return 'cancel';", "if (result === 'cancelled') return 'pass';"],
  'ignore-child-failure': ['return [runCheck(run), ...jobs];', 'return [runCheck(run)];'],
  'mislabel-attempt': ['runId: run.databaseId, attempt: run.attempt,', 'runId: run.databaseId, attempt: 1,'],
  'wrong-rerun-id': ['String(attempt.databaseId) !== c.rerun || ', ''],
  'accept-old-attempt': ['run.attempt <= c.afterAttempt', 'run.attempt < c.afterAttempt'],
  'ignore-expected-checks': ["if (c.expected.some(name => !rows.some(row => row.name === name && row.bucket === 'pass'))) return null;", 'if (false) return null;'],
  'never-block-read-errors': ['if (state.errors >= 4)', 'if (state.errors >= 400)'],
  'ignore-moved-head': ['if (pr.headRefOid !== c.sha)', 'if (false)'],
  'keep-stale-rollup-row': ['rows = rows.filter(row => !new RegExp(`/actions/runs/${id}', 'rows = rows.filter(row => true || !new RegExp(`/actions/runs/${id}'],
  'carry-old-head-checks': ["state.checks = [];\n    if (pr.state !== 'OPEN') {", "if (pr.state !== 'OPEN') {"],
  'drop-merged-checks': ["try { state.checks = array(pr.statusCheckRollup, 'PR check rollup').map(check); }", 'try { state.checks = []; }'],
  'ignore-conflict': ["if (pr.mergeable === 'CONFLICTING')", 'if (false)'],
  'pass-unknown-mergeability': ["if (pr.mergeable === 'UNKNOWN') rows.push(", 'if (false) rows.push('],
  'reopen-any-verdict': ["if (status !== 'pending' && !readBlocked) return false;", 'if (false) return false;'],
  'resume-read-blocks-forever': ['if (state.resumedPast) return false;', 'if (false) return false;'],
  'keep-resume-guard-after-read': ['      delete state.resumedPast;\n', ''],
  'keep-read-errors-on-reopen': ['state.errors = 0;\n  state.config.deadline = deadline;', 'state.config.deadline = deadline;'],
  'keep-saved-deadline-on-reopen': ['state.config.deadline = deadline;', ''],
};

export function mutate(source, name) {
  const edit = MUTANTS[name];
  if (!edit) throw new Error(`Unknown mutant: ${name}`);
  if (source.split(edit[0]).length !== 2) throw new Error(`Stale mutant: ${name}`);
  return source.replace(edit[0], edit[1]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(MUTANTS);
  const testFile = fileURLToPath(new URL('./matrix.test.mjs', import.meta.url));
  const env = { ...process.env };
  delete env.CI_WATCHER_MUTANT;
  delete env.NODE_TEST_CONTEXT;
  const run = mutant => spawnSync(process.execPath, ['--test', '--test-reporter=tap', testFile], {
    env: mutant ? { ...env, CI_WATCHER_MUTANT: mutant } : env, encoding: 'utf8', timeout: 30000,
  });
  const baseline = run();
  if (baseline.status !== 0) {
    console.error(baseline.stdout, baseline.stderr);
    throw new Error('Clean runner tests failed; no mutation result is valid');
  }
  for (const name of names) {
    mutate(loadSource(), name);
    const result = run(name);
    const assertions = (result.stdout.match(/code: 'ERR_ASSERTION'/g) ?? []).length;
    const failures = Number(result.stdout.match(/^# fail (\d+)/m)?.[1] ?? 0);
    if (result.status === 1 && assertions > 0 && assertions === failures) {
      console.log(`killed ${name}: ${assertions} behavioral assertions`);
    } else {
      console.error(`unproven ${name}: status=${result.status}, assertions=${assertions}, failures=${failures}`);
      console.error(result.stderr);
      process.exitCode = 1;
    }
  }
}
