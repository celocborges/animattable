#!/usr/bin/env node

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const targetIndex = args.indexOf('--target');
const targetArgument = targetIndex >= 0 ? args[targetIndex + 1] : null;
const dryRun = args.includes('--dry-run');

if (targetIndex >= 0 && !targetArgument) {
  throw new Error('Uso: init-motion-context.mjs [--target <caminho>] [--dry-run]');
}

const cwd = process.cwd();
const candidate = targetArgument ? path.resolve(cwd, targetArgument) : cwd;

if (!fs.existsSync(candidate) || !fs.statSync(candidate).isDirectory()) {
  throw new Error(`Projeto não encontrado ou inválido: ${candidate}`);
}
const projectRoot = candidate;

const motionPath = path.join(projectRoot, 'MOTION.md');
const packagePath = path.join(projectRoot, 'package.json');
const dependencies = readDependencies(packagePath);
const inspection = {
  projectName: readProjectName(packagePath) || path.basename(projectRoot),
  frameworks: detectFrameworks(dependencies),
  animationRuntimes: detectAnimationRuntimes(dependencies),
  styling: detectStyling(dependencies),
  surfaceDirectories: detectSurfaceDirectories(projectRoot),
  evidenceLevel: 'static',
};

if (fs.existsSync(motionPath)) {
  output({
    created: false,
    reason: 'MOTION.md já existe; nenhum arquivo foi alterado.',
    motionPath,
    inspection,
  });
  process.exit(0);
}

const templatePath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'reference', 'motion-template.md');
const template = fs.readFileSync(templatePath, 'utf8');
const content = createMotionContext(template, inspection);

if (!dryRun) fs.writeFileSync(motionPath, content, { encoding: 'utf8', flag: 'wx' });

output({
  created: !dryRun,
  reason: dryRun ? 'Simulação concluída; nenhum arquivo foi criado.' : 'MOTION.md criado a partir do template da Animattable.',
  motionPath,
  inspection,
});

function readPackage(packageFile) {
  if (!fs.existsSync(packageFile)) return null;
  try {
    return JSON.parse(fs.readFileSync(packageFile, 'utf8'));
  } catch {
    return null;
  }
}

function readDependencies(packageFile) {
  const packageJson = readPackage(packageFile);
  return { ...(packageJson?.dependencies || {}), ...(packageJson?.devDependencies || {}) };
}

function readProjectName(packageFile) {
  return readPackage(packageFile)?.name || null;
}

function detectFrameworks(dependencies) {
  return selectPresent(dependencies, {
    next: 'Next.js', react: 'React', vue: 'Vue', svelte: 'Svelte', '@angular/core': 'Angular',
  });
}

function detectAnimationRuntimes(dependencies) {
  return selectPresent(dependencies, {
    motion: 'Motion', 'framer-motion': 'Framer Motion', gsap: 'GSAP', '@react-spring/web': 'React Spring', 'lottie-react': 'Lottie React',
  });
}

function detectStyling(dependencies) {
  return selectPresent(dependencies, {
    tailwindcss: 'Tailwind CSS', '@emotion/react': 'Emotion', 'styled-components': 'styled-components', sass: 'Sass',
  });
}

function selectPresent(dependencies, candidates) {
  return Object.entries(candidates)
    .filter(([dependency]) => Object.hasOwn(dependencies, dependency))
    .map(([, label]) => label);
}

function detectSurfaceDirectories(projectRoot) {
  return ['app', 'pages', 'src', 'components', 'views']
    .filter((directory) => fs.existsSync(path.join(projectRoot, directory)))
    .map((directory) => `${directory}/`);
}

function createMotionContext(template, inspection) {
  const date = new Date().toISOString().slice(0, 10);
  const signals = [
    `- **Projeto detectado:** ${inspection.projectName}`,
    `- **Frameworks declarados:** ${asList(inspection.frameworks)}`,
    `- **Runtime de animação declarado:** ${asList(inspection.animationRuntimes)}`,
    `- **Estilos declarados:** ${asList(inspection.styling)}`,
    `- **Diretórios candidatos a superfícies:** ${asList(inspection.surfaceDirectories)}`,
    '- **Nível de evidência:** leitura estática inicial; confirmar comportamento visual, acessibilidade e performance antes de definir padrões.',
  ].join('\n');
  const evidence = `## 0. Evidências de inicialização\n\n${signals}\n`;
  return template
    .replace('## Metadados', `${evidence}\n## Metadados`)
    .replace('AAAA-MM-DD', date)
    .replace('- **Escopo:**', `- **Escopo:** ${inspection.projectName}`);
}

function asList(values) {
  return values.length ? values.join(', ') : 'não detectado';
}

function output(value) {
  process.stdout.write(`${JSON.stringify(value, null, 2)}${os.EOL}`);
}
