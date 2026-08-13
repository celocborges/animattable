import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('hooks gera plano sem instalar automações e preserva plano salvo', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-hooks-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({
    scripts: { test: 'node --test', lint: 'eslint .' },
  }));
  fs.writeFileSync(path.join(project, 'MOTION.md'), '# Motion\n');

  const output = execFileSync(process.execPath, [
    'scripts/plan-motion-hooks.mjs', '--target', project,
  ], { cwd: root, encoding: 'utf8' });
  assert.match(output, /planejamento; nenhum hook de Git/);
  assert.match(output, /test, lint/);
  assert.match(output, /Hooks nunca reescrevem código silenciosamente/);
  assert.equal(fs.existsSync(path.join(project, '.animattable')), false);

  execFileSync(process.execPath, [
    'scripts/plan-motion-hooks.mjs', '--target', project, '--severity', 'error', '--write',
  ], { cwd: root, encoding: 'utf8' });
  const planPath = path.join(project, '.animattable', 'hooks', 'motion-hooks-plan.md');
  fs.appendFileSync(planPath, '\nDecisão confirmada: iniciar apenas com avisos.\n');
  const repeated = execFileSync(process.execPath, [
    'scripts/plan-motion-hooks.mjs', '--target', project, '--severity', 'error', '--write',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(repeated, /Arquivo não alterado/);
  assert.match(fs.readFileSync(planPath, 'utf8'), /Decisão confirmada/);
});
