import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const cli = path.join(root, 'bin', 'animattable.mjs');

function run(args) {
  return spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
}

test('a CLI declara o bin da Animattable e instala uma cópia completa sem sobrescrever', (t) => {
  const scopeRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-cli-'));
  t.after(() => fs.rmSync(scopeRoot, { recursive: true, force: true }));

  const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(packageJson.bin.animattable, './bin/animattable.mjs');

  const before = run(['detect', '--scope', 'project', '--target', scopeRoot]);
  assert.equal(before.status, 1);
  assert.match(before.stdout, /não instalada/);

  const preview = run(['install', '--scope', 'project', '--target', scopeRoot, '--dry-run']);
  assert.equal(preview.status, 0);
  assert.match(preview.stdout, /Nenhum arquivo foi criado/);
  assert.equal(fs.existsSync(path.join(scopeRoot, '.agents', 'skills', 'animattable')), false);

  const installed = run(['install', '--scope', 'project', '--target', scopeRoot]);
  assert.equal(installed.status, 0);
  assert.match(installed.stdout, /Instalação concluída/);

  const destination = path.join(scopeRoot, '.agents', 'skills', 'animattable');
  assert.equal(fs.existsSync(path.join(destination, 'SKILL.md')), true);
  assert.equal(fs.existsSync(path.join(destination, 'agents', 'openai.yaml')), true);
  assert.equal(fs.existsSync(path.join(destination, 'reference', 'motion-floor.md')), true);
  assert.equal(fs.existsSync(path.join(destination, 'scripts', 'doctor-motion.mjs')), true);
  assert.equal(fs.existsSync(path.join(destination, 'tests')), false);

  const inspection = run(['doctor', '--scope', 'project', '--target', scopeRoot]);
  assert.equal(inspection.status, 0);
  assert.match(inspection.stdout, /Status: pronto/);

  const repeated = run(['install', '--scope', 'project', '--target', scopeRoot]);
  assert.equal(repeated.status, 1);
  assert.match(repeated.stderr, /Nada foi sobrescrito/);
});
