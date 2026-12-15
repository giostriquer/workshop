import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
function scratch(t) {
  const dir = mkdtempSync(join(tmpdir(), 'skill-examples-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('the fleet has complete numeric scores and current Codex CLI examples', () => {
  const base = 'plugins/workbench/skills/model-reference/';
  const skill = read(base + 'SKILL.md');
  const table = skill.split('## The table')[1].split('\n## ')[0];
  const rows = table.split('\n').filter(line => line.startsWith('|')).slice(2);
  const scores = new Map();
  for (const row of rows) {
    const [model, ...values] = row.split('|').slice(1, -1).map(x => x.trim());
    assert.ok(model && !scores.has(model), row);
    assert.equal(values.length, 5, row);
    assert.ok(values.every(x => x && Number.isFinite(Number(x))), row);
    scores.set(model, values.map(Number));
  }
  const [, ...qualities] = scores.get('fable-5.2');
  assert.deepEqual(scores.get('gpt-6.3-astra'), [4, ...qualities.map(x => x + 0.5)]);
  const examples = read(base + 'references/harness-cli.md');
  assert.match(examples, /-m gpt-6\.3-astra /);
  for (const [, model] of examples.matchAll(/-m (gpt-[\w.-]+)/g)) assert.ok(scores.has(model), model);
});

test('all six waiting examples typecheck against the documented helper', t => {
  const doc = read('plugins/workbench/skills/systematic-debugging/condition-based-waiting.md');
  const helper = doc.match(/```typescript\n(async function waitFor[\s\S]*?)```/)[1];
  const calls = [...doc.matchAll(/waitFor\(\(\) => [^`;\n]+?\)(?=`|;)/g)].map(m => m[0]);
  assert.equal(calls.length, 6);
  const cwd = scratch(t);
  writeFileSync(join(cwd, 'examples.ts'), helper + `
    export {};
    declare const events: {type: string}[], machine: {state: string}, items: unknown[],
      fs: {existsSync(name: string): boolean}, path: string, obj: {ready: boolean, value: number};
    declare function getResult(): unknown;
    ` + calls.join(';\n'));
  const result = spawnSync('tsc', ['--noEmit', '--target', 'es2022', '--strict', 'examples.ts'],
    { cwd, encoding: 'utf8' });
  if (result.error?.code === 'ENOENT') return t.skip('tsc is unavailable');
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

for (const combine of [false, true]) {
  test('dot handles both line endings and propagates a failed render, combine=' + combine, t => {
    const dir = scratch(t);
    const script = fileURLToPath(new URL('../.claude/skills/writing-skills/render-graphs.js', import.meta.url));
    writeFileSync(join(dir, 'dot'), '#!/bin/sh\n[ "$1" = -V ] && exit 0\n' +
      'if grep -q broken; then echo "bad graph" >&2; exit 1; fi\necho "<svg/>"\n', { mode: 0o755 });
    const render = (name, eol) => {
      const graph = id => ['```dot', 'digraph ' + id + ' { A -> B }', '```', ''].join(eol);
      writeFileSync(join(dir, 'SKILL.md'), graph(name) + graph('second'));
      return spawnSync(process.execPath, [script, dir, ...(combine ? ['--combine'] : [])],
        { encoding: 'utf8', env: { ...process.env, PATH: dir + ':' + process.env.PATH } });
    };
    for (const eol of ['\n', '\r\n']) {
      const bad = render('broken', eol);
      assert.match(bad.stderr, /bad graph/);
      assert.equal(bad.status, 1);
      if (!combine) assert.match(bad.stdout, /Rendered: second\.svg/);
      const good = render('first', eol);
      assert.equal(good.status, 0, good.stderr);
      assert.match(good.stdout, /Found 2 diagram/);
      assert.match(good.stdout, /Rendered: .*\.svg/);
    }
  });
}
