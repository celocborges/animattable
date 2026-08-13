import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('doctor inventaria o projeto sem alterar arquivos e preserva diagnóstico salvo', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-doctor-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({
    name: 'site-exemplo',
    dependencies: { react: '^19.0.0', motion: '^12.0.0', 'react-router-dom': '^7.0.0' },
    devDependencies: { tailwindcss: '^4.0.0' },
    scripts: { test: 'node --test', build: 'vite build' },
  }));
  fs.mkdirSync(path.join(project, 'src'));
  fs.writeFileSync(path.join(project, 'src', 'motion.css'), '@media (prefers-reduced-motion: reduce) { .hero { animation: none; } }\n');

  const output = execFileSync(process.execPath, [
    'scripts/doctor-motion.mjs', '--target', project,
  ], { cwd: root, encoding: 'utf8' });
  assert.match(output, /React/);
  assert.match(output, /Motion/);
  assert.match(output, /Tailwind CSS/);
  assert.match(output, /Movimento reduzido/);
  assert.match(output, /Somente leitura|somente leitura/);
  assert.equal(fs.existsSync(path.join(project, '.animattable')), false);

  execFileSync(process.execPath, ['scripts/doctor-motion.mjs', '--target', project, '--write'], { cwd: root, encoding: 'utf8' });
  const reportPath = path.join(project, '.animattable', 'doctor-reports', 'motion-readiness.md');
  fs.appendFileSync(reportPath, '\nDecisão confirmada: usar runtime existente.\n');
  const repeated = execFileSync(process.execPath, ['scripts/doctor-motion.mjs', '--target', project, '--write'], { cwd: root, encoding: 'utf8' });
  assert.match(repeated, /Arquivo não alterado/);
  assert.match(fs.readFileSync(reportPath, 'utf8'), /Decisão confirmada/);
});

test('doctor explica bloqueio quando não encontra estrutura de interface', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-doctor-blocked-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  const output = execFileSync(process.execPath, ['scripts/doctor-motion.mjs', '--target', project], { cwd: root, encoding: 'utf8' });
  assert.match(output, /\*\*Ponto de entrada de UI:\*\*/);
  assert.match(output, /bloqueado/);
});
