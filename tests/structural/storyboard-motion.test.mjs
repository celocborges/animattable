import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('storyboard usa a direção existente e não escreve sem confirmação', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-storyboard-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({ name: 'site-exemplo' }));
  const surfaceDirectory = path.join(project, '.animattable', 'surfaces');
  fs.mkdirSync(surfaceDirectory, { recursive: true });
  fs.writeFileSync(path.join(surfaceDirectory, 'hero-principal.md'), '# Direção de Motion · Hero Principal\n\n## Tese\n\nApresentar valor com calma.\n\n## Limites\n\nSem loop.\n');

  const proposal = execFileSync(process.execPath, [
    'scripts/storyboard-motion.mjs', '--target', project, '--surface', 'Hero Principal', '--trigger', 'primeira visita', '--outcome', 'proposta compreendida',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(proposal, /# Storyboard de Motion · Hero Principal/);
  assert.match(proposal, /Apresentar valor com calma/);
  assert.match(proposal, /primeira visita/);
  assert.equal(fs.existsSync(path.join(project, '.animattable', 'storyboards')), false);

  execFileSync(process.execPath, [
    'scripts/storyboard-motion.mjs', '--target', project, '--surface', 'Hero Principal', '--write',
  ], { cwd: root, encoding: 'utf8' });
  const storyboardPath = path.join(project, '.animattable', 'storyboards', 'hero-principal.md');
  fs.appendFileSync(storyboardPath, '\nDecisão confirmada: ritmo calmo.\n');
  const repeated = execFileSync(process.execPath, [
    'scripts/storyboard-motion.mjs', '--target', project, '--surface', 'Hero Principal', '--write',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(repeated, /Arquivo não alterado/);
  assert.match(fs.readFileSync(storyboardPath, 'utf8'), /Decisão confirmada/);
});
