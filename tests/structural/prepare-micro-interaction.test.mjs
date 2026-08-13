import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('micro cria contrato localizado e protege decisão existente', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-micro-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.mkdirSync(path.join(project, 'src'));
  const sourcePath = path.join(project, 'src', 'SaveButton.tsx');
  fs.writeFileSync(sourcePath, 'export function SaveButton() { return null; }\n');

  const proposal = execFileSync(process.execPath, [
    'scripts/prepare-micro-interaction.mjs', '--target', project, '--surface', 'Salvar', '--file', 'src/SaveButton.tsx', '--event', 'confirmar salvamento', '--feedback', 'informar que o conteúdo foi salvo',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(proposal, /pronto para implementação assistida/);
  assert.match(proposal, /confirmar salvamento/);
  assert.match(proposal, /100 a 220 ms/);
  assert.equal(fs.existsSync(path.join(project, '.animattable')), false);
  assert.equal(fs.readFileSync(sourcePath, 'utf8'), 'export function SaveButton() { return null; }\n');

  execFileSync(process.execPath, [
    'scripts/prepare-micro-interaction.mjs', '--target', project, '--surface', 'Salvar', '--file', 'src/SaveButton.tsx', '--event', 'confirmar salvamento', '--feedback', 'informar que o conteúdo foi salvo', '--write',
  ], { cwd: root, encoding: 'utf8' });
  const contractPath = path.join(project, '.animattable', 'micro-contracts', 'salvar.md');
  fs.appendFileSync(contractPath, '\nDecisão confirmada: manter o rótulo visível.\n');
  const repeated = execFileSync(process.execPath, [
    'scripts/prepare-micro-interaction.mjs', '--target', project, '--surface', 'Salvar', '--file', 'src/SaveButton.tsx', '--event', 'confirmar salvamento', '--feedback', 'informar que o conteúdo foi salvo', '--write',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(repeated, /Arquivo não alterado/);
  assert.match(fs.readFileSync(contractPath, 'utf8'), /Decisão confirmada/);
});
