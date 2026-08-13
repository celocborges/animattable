import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('optimize cria hipótese rastreável sem alterar o arquivo', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-optimize-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  const sourcePath = path.join(project, 'Hero.css');
  const source = `.hero { top: 0; filter: blur(12px); will-change: transform; animation: drift 4s infinite; }\n`;
  fs.writeFileSync(sourcePath, source);

  const output = execFileSync(process.execPath, [
    'scripts/plan-motion-optimization.mjs', '--target', project, '--file', 'Hero.css',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(output, /Propriedade de layout potencialmente animada/);
  assert.match(output, /Filtro visual potencialmente caro/);
  assert.match(output, /will-change permanente/);
  assert.match(output, /Loop contínuo/);
  assert.match(output, /não uma medição de performance/);
  assert.equal(fs.readFileSync(sourcePath, 'utf8'), source);

  execFileSync(process.execPath, [
    'scripts/plan-motion-optimization.mjs', '--target', project, '--file', 'Hero.css', '--write',
  ], { cwd: root, encoding: 'utf8' });
  const planPath = path.join(project, '.animattable', 'optimization-plans', 'hero-css.md');
  fs.appendFileSync(planPath, '\nDecisão confirmada: medir antes de alterar.\n');
  const repeated = execFileSync(process.execPath, [
    'scripts/plan-motion-optimization.mjs', '--target', project, '--file', 'Hero.css', '--write',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(repeated, /Arquivo não alterado/);
  assert.match(fs.readFileSync(planPath, 'utf8'), /Decisão confirmada/);
});
