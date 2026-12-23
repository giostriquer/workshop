// Keeps a mutant from signalling anything it did not start. A mutant that drops the
// filter in front of a kill hands the kill every process its user owns; under this
// profile the kernel refuses each one with EPERM, whether the target is a pid, a group
// or -1. What a server that already runs does on the command's behalf stays outside it:
// Docker, or a tmux or screen server, which would run the code itself uncontained.
import { spawnSync } from 'node:child_process';

const SANDBOX = '/usr/bin/sandbox-exec';
const PROBE_MS = 10000;
// macOS runs no set-uid program inside a sandbox, and `ps` is one. It cannot signal.
const PROFILE = `(version 1)
(allow default)
(deny signal)
(allow signal (target same-sandbox))
(allow process-exec (literal "/bin/ps") (with no-sandbox))`;

// macOS drops DYLD_* when it starts a system binary such as sandbox-exec, so `env` sets
// them again inside. It also exits 127 or 126 where sandbox-exec has a status of its own.
function wrap(command) {
  const dropped = Object.entries(process.env).filter(([name]) => name.startsWith('DYLD_'));
  return [SANDBOX, '-p', PROFILE, '/usr/bin/env', ...dropped.map(([name, value]) => `${name}=${value}`), ...command];
}

// Signal 0 checks permission and delivers nothing.
function signalError(pid) {
  try {
    process.kill(pid, 0);
    return null;
  } catch (error) {
    return error.code;
  }
}

// A few system processes refuse their own user even without a sandbox, and an orphan of
// this same sandbox accepts, so neither one refusal nor one acceptance decides.
export function signalsRefused(pids, ask = signalError) {
  const answers = pids.map(ask);
  return answers.filter(code => code === 'EPERM').length > answers.filter(code => code === null).length;
}

// Codex runs each command in a sandbox that allows signals only inside it, and macOS
// refuses a second sandbox there. Another host's profile may refuse signal 0 and still
// allow SIGKILL, so no other host is accepted on this evidence. The user's processes that
// launchd started are outside that sandbox; `lsof` lists them where it refuses `ps`.
function codexContains() {
  if (process.env.CODEX_SANDBOX !== 'seatbelt') return false;
  const listed = spawnSync('/usr/sbin/lsof', ['-a', '-w', '-u', String(process.getuid()), '-d', 'cwd', '-F', 'pR'],
    { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, timeout: PROBE_MS });
  return signalsRefused([...(listed.stdout ?? '').matchAll(/^p(\d+)\nR1$/gm)].map(([, pid]) => Number(pid)));
}

// Returns the command to launch and what contains it. Throws where macOS cannot contain it.
export function contain(command, platform = process.platform) {
  if (platform !== 'darwin') return { by: 'none', command };
  const [program, ...args] = wrap(['/bin/kill', '-0', String(process.pid)]);
  const probe = spawnSync(program, args, { encoding: 'utf8', env: { ...process.env, LC_ALL: 'C' }, timeout: PROBE_MS });
  if (probe.status === 1 && /not permitted/.test(probe.stderr)) return { by: 'sandbox-exec', command: wrap(command) };
  if (codexContains()) return { by: 'host-sandbox', command };
  const why = probe.error?.message ?? (probe.status === 0
    ? 'a sandboxed probe could still signal this process, as inside a run that is already contained'
    : probe.stderr.trim().split('\n')[0]);
  throw new Error(`signals cannot be contained here: ${why}`);
}
