#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const surface = option('--surface');
const sourceFile = option('--file');
const shouldWrite = args.includes('--write');

if (args.includes('--help') || !surface || !sourceFile) {
  process.stdout.write('Uso: prepare-animation.mjs --surface <nome> --file <arquivo> [--target <projeto>] [--write]\n');
  process.exit(surface && sourceFile ? 0 : 1);
}

const projectRoot = path.resolve(process.cwd(), target);
if (!fs.existsSync(projectRoot) || !fs.statSync(projectRoot).isDirectory()) {
  throw new Error(`Projeto não encontrado ou inválido: ${projectRoot}`);
}

const sourcePath = resolveInsideProject(projectRoot, sourceFile);
if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isFile()) {
  throw new Error(`Arquivo-alvo não encontrado: ${sourceFile}`);
}

const slug = slugify(surface);
const storyboardPath = path.join(projectRoot, '.animattable', 'storyboards', `${slug}.md`);
const motionPath = path.join(projectRoot, 'MOTION.md');
const storyboardExists = fs.existsSync(storyboardPath);
const motionExists = fs.existsSync(motionPath);
const projectName = readProjectName(projectRoot) || path.basename(projectRoot);
const runtime = detectRuntime(projectRoot);
const contract = buildContract({
  projectName,
  projectRoot,
  surface,
  sourcePath,
  storyboardExists,
  motionExists,
  runtime,
});
let writeNotice = '';

if (shouldWrite && storyboardExists) {
  const directory = path.join(projectRoot, '.animattable', 'implementation-contracts');
  const outputPath = path.join(directory, `${slug}.md`);
  if (fs.existsSync(outputPath)) {
    writeNotice = `\n> Arquivo não alterado: já existe um contrato em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  } else {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(outputPath, contract, { encoding: 'utf8', flag: 'wx' });
    writeNotice = `\n> Contrato salvo em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  }
} else if (shouldWrite) {
  writeNotice = '\n> Nenhum contrato foi salvo porque o storyboard obrigatório não foi encontrado.\n';
}

process.stdout.write(`${contract}${writeNotice}`);

function option(name) {
  const index = args.indexOf(name);
  if (index < 0) return null;
  const value = args[index + 1];
  if (!value || value.startsWith('--')) throw new Error(`O parâmetro ${name} precisa de um valor.`);
  return value;
}

function resolveInsideProject(projectRoot, requestedPath) {
  const resolved = path.resolve(projectRoot, requestedPath);
  const relative = path.relative(projectRoot, resolved);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error('O arquivo-alvo precisa estar dentro do projeto informado.');
  }
  return resolved;
}

function readProjectName(projectRoot) {
  const packagePath = path.join(projectRoot, 'package.json');
  if (!fs.existsSync(packagePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(packagePath, 'utf8')).name || null;
  } catch {
    return null;
  }
}

function detectRuntime(projectRoot) {
  const packagePath = path.join(projectRoot, 'package.json');
  if (!fs.existsSync(packagePath)) return { detected: [], recommendation: 'CSS ou Web Animations API, após leitura do código existente' };
  try {
    const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    const dependencies = { ...(packageJson.dependencies || {}), ...(packageJson.devDependencies || {}) };
    const detected = [
      ['motion', 'Motion'],
      ['framer-motion', 'Framer Motion'],
      ['gsap', 'GSAP'],
      ['@react-spring/web', 'React Spring'],
    ].filter(([name]) => Object.hasOwn(dependencies, name)).map(([, label]) => label);
    return {
      detected,
      recommendation: detected.length ? `Reutilizar ${detected.join(', ')} se a API já for adotada no alvo.` : 'Preferir CSS para estados declarativos ou Web Animations API para controle e interrupção.',
    };
  } catch {
    return { detected: [], recommendation: 'Ler o runtime existente antes de escolher CSS ou Web Animations API.' };
  }
}

function buildContract({ projectName, projectRoot, surface, sourcePath, storyboardExists, motionExists, runtime }) {
  const source = path.relative(projectRoot, sourcePath);
  const status = storyboardExists ? 'pronto para implementação assistida' : 'bloqueado';
  const storyboardStatus = storyboardExists
    ? 'Storyboard encontrado. Sua existência não substitui a aprovação humana das decisões abertas.'
    : 'Storyboard não encontrado. Gere e revise a sequência antes de editar o código.';

  return `# Contrato de Implementação · ${surface}

## Status

- **Status:** ${status}
- **Projeto:** ${projectName}
- **Arquivo-alvo:** ${source}
- **Storyboard:** ${storyboardStatus}
- **MOTION.md:** ${motionExists ? 'encontrado; ler antes da edição.' : 'ausente; registrar a ausência e preservar o comportamento atual.'}
- **Runtime detectado:** ${runtime.detected.length ? runtime.detected.join(', ') : 'nenhum runtime de animação declarado'}
- **Recomendação:** ${runtime.recommendation}

## Escopo de implementação

- Alterar somente ${source}, salvo quando o próprio código exigir um arquivo de estilo ou teste diretamente relacionado.
- Manter o estado inicial útil sem depender de JavaScript para revelar conteúdo.
- Implementar apenas o momento descrito pelo storyboard; não propagar efeito para outras superfícies.
- Não adicionar dependências sem justificar a limitação do CSS, WAAPI e runtime já presente.

## Contrato de comportamento

- Declarar em uma frase se o movimento comunica foco, continuidade, feedback ou caráter.
- Tornar a transição interrompível: nova ação, cancelamento, desmontagem e troca de rota não podem deixar estado quebrado.
- Garantir prefers-reduced-motion com o mesmo significado e estado final, sem deslocamento essencial ou loop decorativo.
- Preservar foco, teclado, toque e semântica; não ocultar controle enquanto a transição acontece.
- Limpar listeners, observers, timers e requestAnimationFrame criados pela mudança.

## Validação mínima após a edição

- Confirmar primeiro frame, repetição, cancelamento e estado final no browser quando houver ambiente.
- Testar teclado, foco, touch, desktop, mobile e prefers-reduced-motion na proporção do risco.
- Executar os testes, lint ou build já disponíveis no projeto.
- Relatar arquivos alterados, comportamento efetivamente executado e o que ficou apenas validado por leitura estática.

## Bloqueio

${storyboardExists ? 'Nenhum bloqueio estrutural detectado. A implementação ainda depende da leitura do código real e da aprovação das decisões abertas.' : 'Não editar: falta o storyboard da superfície. Use /animattable storyboard para criar uma sequência revisável.'}
`;
}

function slugify(value) {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || 'surface';
}
