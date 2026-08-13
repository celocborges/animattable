import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const fixture = path.join(root, 'tests', 'fixtures', 'react-motion-project');

function createProject(t) {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-workflow-'));
  fs.cpSync(fixture, project, { recursive: true });
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  return project;
}

function run(project, ...args) {
  return execFileSync(process.execPath, args, { cwd: root, encoding: 'utf8' });
}

test('fluxo hero: doctor, direção, storyboard e contrato de implementação', (t) => {
  const project = createProject(t);
  const doctor = run(project, 'scripts/doctor-motion.mjs', '--target', project);
  assert.match(doctor, /React/);
  assert.match(doctor, /Motion/);
  assert.match(doctor, /Movimento reduzido/);

  const direct = run(project, 'scripts/direct-motion.mjs', '--target', project, '--surface', 'Hero Principal', '--intent', 'Apresentar a proposta de valor com calma.', '--write');
  assert.match(direct, /Brief salvo/);
  const storyboard = run(project, 'scripts/storyboard-motion.mjs', '--target', project, '--surface', 'Hero Principal', '--trigger', 'primeira visita', '--outcome', 'proposta compreendida', '--write');
  assert.match(storyboard, /Storyboard salvo/);
  const contract = run(project, 'scripts/prepare-animation.mjs', '--target', project, '--surface', 'Hero Principal', '--file', 'src/Hero.tsx', '--write');
  assert.match(contract, /pronto para implementação assistida/);
  assert.equal(fs.readFileSync(path.join(project, 'src', 'Hero.tsx'), 'utf8').includes('Conteúdo disponível desde o primeiro frame'), true);
  assert.equal(fs.existsSync(path.join(project, '.animattable', 'surfaces', 'hero-principal.md')), true);
  assert.equal(fs.existsSync(path.join(project, '.animattable', 'storyboards', 'hero-principal.md')), true);
  assert.equal(fs.existsSync(path.join(project, '.animattable', 'implementation-contracts', 'hero-principal.md')), true);
});

test('fluxo de interação: scroll, diálogo, feedback e revisão de movimento reduzido', (t) => {
  const project = createProject(t);
  run(project, 'scripts/storyboard-motion.mjs', '--target', project, '--surface', 'Narrativa', '--write');
  const scroll = run(project, 'scripts/prepare-scroll-motion.mjs', '--target', project, '--surface', 'Narrativa', '--file', 'src/Narrative.tsx', '--relationship', 'Tornar o avanço entre capítulos perceptível.');
  assert.match(scroll, /Preservar o scroll nativo/);

  run(project, 'scripts/storyboard-motion.mjs', '--target', project, '--surface', 'Diálogo', '--write');
  const transition = run(project, 'scripts/prepare-transition.mjs', '--target', project, '--surface', 'Diálogo', '--file', 'src/Dialog.tsx', '--from', 'lista', '--to', 'diálogo aberto');
  assert.match(transition, /última intenção da pessoa vença/);

  const micro = run(project, 'scripts/prepare-micro-interaction.mjs', '--target', project, '--surface', 'Salvar', '--file', 'src/SaveButton.tsx', '--event', 'confirmar salvamento', '--feedback', 'informar sucesso');
  assert.match(micro, /100 a 220 ms/);

  const audit = run(project, 'scripts/audit-motion.mjs', '--target', project, '--file', 'src/Hero.css');
  assert.match(audit, /Loop infinito declarado/);
  const quiet = run(project, 'scripts/plan-reduced-motion.mjs', '--target', project, '--file', 'src/Hero.css');
  assert.match(quiet, /remover/);
  const optimize = run(project, 'scripts/plan-motion-optimization.mjs', '--target', project, '--file', 'src/Hero.css');
  assert.match(optimize, /Loop contínuo/);
  const polish = run(project, 'scripts/review-motion-polish.mjs', '--target', project, '--file', 'src/Hero.css');
  assert.match(polish, /Primeiro frame/);
});
