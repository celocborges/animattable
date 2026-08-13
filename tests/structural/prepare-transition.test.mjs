import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('transition protege foco, estado final e contrato existente', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-transition-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.mkdirSync(path.join(project, 'src'));
  const sourcePath = path.join(project, 'src', 'Dialog.tsx');
  fs.writeFileSync(sourcePath, 'export function Dialog() { return null; }\n');
  const storyboardDirectory = path.join(project, '.animattable', 'storyboards');
  fs.mkdirSync(storyboardDirectory, { recursive: true });
  fs.writeFileSync(path.join(storyboardDirectory, 'dialogo.md'), '# Storyboard\n');

  const proposal = execFileSync(process.execPath, [
    'scripts/prepare-transition.mjs', '--target', project, '--surface', 'Diálogo', '--file', 'src/Dialog.tsx', '--from', 'lista', '--to', 'diálogo aberto', '--trigger', 'selecionar item',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(proposal, /pronto para implementação assistida/);
  assert.match(proposal, /diálogo aberto/);
  assert.match(proposal, /última intenção da pessoa vença/);
  assert.equal(fs.existsSync(path.join(project, '.animattable', 'transition-contracts')), false);
  assert.equal(fs.readFileSync(sourcePath, 'utf8'), 'export function Dialog() { return null; }\n');

  execFileSync(process.execPath, [
    'scripts/prepare-transition.mjs', '--target', project, '--surface', 'Diálogo', '--file', 'src/Dialog.tsx', '--from', 'lista', '--to', 'diálogo aberto', '--write',
  ], { cwd: root, encoding: 'utf8' });
  const contractPath = path.join(project, '.animattable', 'transition-contracts', 'dialogo.md');
  fs.appendFileSync(contractPath, '\nDecisão confirmada: foco no título do diálogo.\n');
  const repeated = execFileSync(process.execPath, [
    'scripts/prepare-transition.mjs', '--target', project, '--surface', 'Diálogo', '--file', 'src/Dialog.tsx', '--from', 'lista', '--to', 'diálogo aberto', '--write',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(repeated, /Arquivo não alterado/);
  assert.match(fs.readFileSync(contractPath, 'utf8'), /Decisão confirmada/);
});

test('transition bloqueia implementação sem storyboard', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-transition-blocked-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.writeFileSync(path.join(project, 'Dialog.tsx'), 'export default null;\n');
  const output = execFileSync(process.execPath, [
    'scripts/prepare-transition.mjs', '--target', project, '--surface', 'Diálogo', '--file', 'Dialog.tsx', '--from', 'lista', '--to', 'diálogo aberto',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(output, /\*\*Status:\*\* bloqueado/);
  assert.match(output, /Não editar/);
});
