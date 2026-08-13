import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('polish gera revisão pontual sem alterar arquivo e preserva revisão salva', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-polish-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  const sourcePath = path.join(project, 'Hero.css');
  const source = `.hero { opacity: 0; transform: translateY(20px); transition: all 300ms cubic-bezier(.2,.8,.2,1); animation: drift 4s infinite; animation-delay: 200ms; }\n`;
  fs.writeFileSync(sourcePath, source);

  const output = execFileSync(process.execPath, [
    'scripts/review-motion-polish.mjs', '--target', project, '--file', 'Hero.css',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(output, /Primeiro frame/);
  assert.match(output, /Ritmo entre eventos/);
  assert.match(output, /Easing e caráter/);
  assert.match(output, /Não ampliar escopo/);
  assert.equal(fs.readFileSync(sourcePath, 'utf8'), source);

  execFileSync(process.execPath, [
    'scripts/review-motion-polish.mjs', '--target', project, '--file', 'Hero.css', '--write',
  ], { cwd: root, encoding: 'utf8' });
  const reviewPath = path.join(project, '.animattable', 'polish-reviews', 'hero-css.md');
  fs.appendFileSync(reviewPath, '\nDecisão confirmada: não adicionar efeitos.\n');
  const repeated = execFileSync(process.execPath, [
    'scripts/review-motion-polish.mjs', '--target', project, '--file', 'Hero.css', '--write',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(repeated, /Arquivo não alterado/);
  assert.match(fs.readFileSync(reviewPath, 'utf8'), /Decisão confirmada/);
});
