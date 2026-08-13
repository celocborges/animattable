import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('a fundação contém a estrutura obrigatória', () => {
  const output = execFileSync(process.execPath, ['scripts/validate-structure.mjs'], { cwd: root, encoding: 'utf8' });
  assert.match(output, /Estrutura válida/);
});

test('o contexto identifica arquivos presentes e ausentes', () => {
  const output = execFileSync(process.execPath, ['scripts/context.mjs'], { cwd: root, encoding: 'utf8' });
  const context = JSON.parse(output);
  assert.equal(context.files['MOTION.md'], null);
  assert.equal(context.directives.motionContext, 'missing');
});

test('o kernel protege comandos que não podem editar', () => {
  const skill = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
  assert.match(skill, /`audit`, `direct` e `storyboard` são somente leitura/);
  assert.match(skill, /prefers-reduced-motion/);
});

test('init cria contexto uma vez e preserva decisões existentes', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-init-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({
    name: 'projeto-cinema',
    dependencies: { react: '^19.0.0', motion: '^12.0.0' },
  }));
  fs.mkdirSync(path.join(project, 'src'));

  const first = JSON.parse(execFileSync(process.execPath, [
    'scripts/init-motion-context.mjs', '--target', project,
  ], { cwd: root, encoding: 'utf8' }));
  assert.equal(first.created, true);
  const motionPath = path.join(project, 'MOTION.md');
  const created = fs.readFileSync(motionPath, 'utf8');
  assert.match(created, /projeto-cinema/);
  assert.match(created, /Motion/);
  assert.match(created, /leitura estática inicial/);

  fs.appendFileSync(motionPath, '\nDecisão confirmada: preservar ritmo atual.\n');
  const second = JSON.parse(execFileSync(process.execPath, [
    'scripts/init-motion-context.mjs', '--target', project,
  ], { cwd: root, encoding: 'utf8' }));
  assert.equal(second.created, false);
  assert.match(fs.readFileSync(motionPath, 'utf8'), /Decisão confirmada/);
});
