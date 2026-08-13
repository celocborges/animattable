import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('quiet classifica motion sem alterar o arquivo e preserva plano salvo', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-quiet-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  const sourcePath = path.join(project, 'Hero.css');
  const source = `.hero { transform: translateY(20px); transition: transform 300ms; animation: drift 4s infinite; }\n`;
  fs.writeFileSync(sourcePath, source);

  const output = execFileSync(process.execPath, [
    'scripts/plan-reduced-motion.mjs', '--target', project, '--file', 'Hero.css',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(output, /Loop decorativo ou contínuo detectado/);
  assert.match(output, /remover/);
  assert.match(output, /substituir por estado estático/);
  assert.match(output, /interface incompleta/);
  assert.equal(fs.readFileSync(sourcePath, 'utf8'), source);

  execFileSync(process.execPath, [
    'scripts/plan-reduced-motion.mjs', '--target', project, '--file', 'Hero.css', '--write',
  ], { cwd: root, encoding: 'utf8' });
  const planPath = path.join(project, '.animattable', 'quiet-plans', 'hero-css.md');
  fs.appendFileSync(planPath, '\nDecisão confirmada: estado final imediato.\n');
  const repeated = execFileSync(process.execPath, [
    'scripts/plan-reduced-motion.mjs', '--target', project, '--file', 'Hero.css', '--write',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(repeated, /Arquivo não alterado/);
  assert.match(fs.readFileSync(planPath, 'utf8'), /Decisão confirmada/);
});
