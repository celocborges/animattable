import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('scroll exige uma relação, preserva código e protege contrato salvo', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-scroll-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.mkdirSync(path.join(project, 'src'));
  const sourcePath = path.join(project, 'src', 'Narrative.tsx');
  fs.writeFileSync(sourcePath, 'export function Narrative() { return null; }\n');
  const storyboardDirectory = path.join(project, '.animattable', 'storyboards');
  fs.mkdirSync(storyboardDirectory, { recursive: true });
  fs.writeFileSync(path.join(storyboardDirectory, 'narrativa.md'), '# Storyboard\n');

  const proposal = execFileSync(process.execPath, [
    'scripts/prepare-scroll-motion.mjs', '--target', project, '--surface', 'Narrativa', '--file', 'src/Narrative.tsx', '--relationship', 'Tornar o avanço entre capítulos perceptível.',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(proposal, /pronto para implementação assistida/);
  assert.match(proposal, /Tornar o avanço entre capítulos perceptível/);
  assert.match(proposal, /Preservar o scroll nativo/);
  assert.equal(fs.existsSync(path.join(project, '.animattable', 'scroll-contracts')), false);
  assert.equal(fs.readFileSync(sourcePath, 'utf8'), 'export function Narrative() { return null; }\n');

  execFileSync(process.execPath, [
    'scripts/prepare-scroll-motion.mjs', '--target', project, '--surface', 'Narrativa', '--file', 'src/Narrative.tsx', '--relationship', 'Tornar o avanço entre capítulos perceptível.', '--write',
  ], { cwd: root, encoding: 'utf8' });
  const contractPath = path.join(project, '.animattable', 'scroll-contracts', 'narrativa.md');
  fs.appendFileSync(contractPath, '\nDecisão confirmada: manter scroll nativo.\n');
  const repeated = execFileSync(process.execPath, [
    'scripts/prepare-scroll-motion.mjs', '--target', project, '--surface', 'Narrativa', '--file', 'src/Narrative.tsx', '--relationship', 'Tornar o avanço entre capítulos perceptível.', '--write',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(repeated, /Arquivo não alterado/);
  assert.match(fs.readFileSync(contractPath, 'utf8'), /Decisão confirmada/);
});

test('scroll bloqueia implementação sem storyboard', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-scroll-blocked-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.writeFileSync(path.join(project, 'Narrative.tsx'), 'export default null;\n');

  const output = execFileSync(process.execPath, [
    'scripts/prepare-scroll-motion.mjs', '--target', project, '--surface', 'Narrativa', '--file', 'Narrative.tsx', '--relationship', 'Explicar o avanço.',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(output, /\*\*Status:\*\* bloqueado/);
  assert.match(output, /Não editar/);
});
