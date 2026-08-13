import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('direct gera proposta sem escrever e preserva brief confirmado', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-direct-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({ name: 'site-exemplo' }));

  const proposal = execFileSync(process.execPath, [
    'scripts/direct-motion.mjs', '--target', project, '--surface', 'Hero Principal', '--intent', 'Apresentar a proposta de valor com calma.',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(proposal, /# Direção de Motion · Hero Principal/);
  assert.match(proposal, /nenhum código foi alterado/);
  assert.equal(fs.existsSync(path.join(project, '.animattable')), false);

  execFileSync(process.execPath, [
    'scripts/direct-motion.mjs', '--target', project, '--surface', 'Hero Principal', '--write',
  ], { cwd: root, encoding: 'utf8' });
  const briefPath = path.join(project, '.animattable', 'surfaces', 'hero-principal.md');
  fs.appendFileSync(briefPath, '\nDecisão confirmada: preservar o tom calmo.\n');
  const repeated = execFileSync(process.execPath, [
    'scripts/direct-motion.mjs', '--target', project, '--surface', 'Hero Principal', '--write',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(repeated, /Arquivo não alterado/);
  assert.match(fs.readFileSync(briefPath, 'utf8'), /Decisão confirmada/);
});
