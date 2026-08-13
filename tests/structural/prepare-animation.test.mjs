import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('animate prepara contrato sem editar código e protege contrato existente', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-animate-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({
    name: 'site-exemplo', dependencies: { react: '^19.0.0', motion: '^12.0.0' },
  }));
  fs.mkdirSync(path.join(project, 'src'));
  const sourcePath = path.join(project, 'src', 'Hero.tsx');
  fs.writeFileSync(sourcePath, 'export function Hero() { return null; }\n');
  const storyboardDirectory = path.join(project, '.animattable', 'storyboards');
  fs.mkdirSync(storyboardDirectory, { recursive: true });
  fs.writeFileSync(path.join(storyboardDirectory, 'hero-principal.md'), '# Storyboard aprovado\n');

  const proposal = execFileSync(process.execPath, [
    'scripts/prepare-animation.mjs', '--target', project, '--surface', 'Hero Principal', '--file', 'src/Hero.tsx',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(proposal, /pronto para implementação assistida/);
  assert.match(proposal, /src.Hero.tsx|src\\Hero.tsx/);
  assert.match(proposal, /Motion/);
  assert.equal(fs.existsSync(path.join(project, '.animattable', 'implementation-contracts')), false);
  assert.equal(fs.readFileSync(sourcePath, 'utf8'), 'export function Hero() { return null; }\n');

  execFileSync(process.execPath, [
    'scripts/prepare-animation.mjs', '--target', project, '--surface', 'Hero Principal', '--file', 'src/Hero.tsx', '--write',
  ], { cwd: root, encoding: 'utf8' });
  const contractPath = path.join(project, '.animattable', 'implementation-contracts', 'hero-principal.md');
  fs.appendFileSync(contractPath, '\nDecisão confirmada: usar transição curta.\n');
  const repeated = execFileSync(process.execPath, [
    'scripts/prepare-animation.mjs', '--target', project, '--surface', 'Hero Principal', '--file', 'src/Hero.tsx', '--write',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(repeated, /Arquivo não alterado/);
  assert.match(fs.readFileSync(contractPath, 'utf8'), /Decisão confirmada/);
});

test('animate bloqueia implementação sem storyboard', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-blocked-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.writeFileSync(path.join(project, 'Hero.tsx'), 'export default null;\n');

  const output = execFileSync(process.execPath, [
    'scripts/prepare-animation.mjs', '--target', project, '--surface', 'Hero Principal', '--file', 'Hero.tsx',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(output, /\*\*Status:\*\* bloqueado/);
  assert.match(output, /Não editar/);
});
