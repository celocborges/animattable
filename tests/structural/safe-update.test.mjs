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

test('update compara sem escrever e aplica com backup recuperável quando recebe --apply', (t) => {
  const scopeRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-update-'));
  t.after(() => fs.rmSync(scopeRoot, { recursive: true, force: true }));
  const install = run(['install', '--provider', 'codex', '--target', scopeRoot]);
  assert.equal(install.status, 0);

  const destination = path.join(scopeRoot, '.agents', 'skills', 'animattable');
  const skillPath = path.join(destination, 'SKILL.md');
  const original = fs.readFileSync(skillPath, 'utf8');
  fs.writeFileSync(skillPath, `${original}\n# alteração local\n`);
  fs.writeFileSync(path.join(destination, 'legado.md'), 'não faz parte da fonte');

  const preview = run(['update', '--provider', 'codex', '--target', scopeRoot]);
  assert.equal(preview.status, 0);
  assert.match(preview.stdout, /Arquivos alterados: 1/);
  assert.match(preview.stdout, /Arquivos que seriam removidos: 1/);
  assert.match(preview.stdout, /Nenhum arquivo foi alterado/);
  assert.match(fs.readFileSync(skillPath, 'utf8'), /alteração local/);
  assert.equal(fs.existsSync(path.join(destination, 'legado.md')), true);

  const applied = run(['update', '--provider', 'codex', '--target', scopeRoot, '--apply']);
  assert.equal(applied.status, 0);
  assert.match(applied.stdout, /Status: atualizada/);
  assert.equal(fs.readFileSync(skillPath, 'utf8'), original);
  assert.equal(fs.existsSync(path.join(destination, 'legado.md')), false);

  const backupRoot = path.join(scopeRoot, '.animattable', 'backups', 'codex');
  const backups = fs.readdirSync(backupRoot);
  assert.equal(backups.length, 1);
  const backup = path.join(backupRoot, backups[0]);
  assert.match(fs.readFileSync(path.join(backup, 'SKILL.md'), 'utf8'), /alteração local/);
  assert.equal(fs.existsSync(path.join(backup, 'legado.md')), true);
});
