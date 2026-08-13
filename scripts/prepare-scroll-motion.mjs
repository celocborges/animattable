#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const surface = option('--surface');
const sourceFile = option('--file');
const relationship = option('--relationship');
const range = option('--range') || 'da entrada até a saída visível da superfície';
const shouldWrite = args.includes('--write');

if (args.includes('--help') || !surface || !sourceFile || !relationship) {
  process.stdout.write('Uso: prepare-scroll-motion.mjs --surface <nome> --file <arquivo> --relationship <frase> [--range <faixa>] [--target <projeto>] [--write]\n');
  process.exit(surface && sourceFile && relationship ? 0 : 1);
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
const contract = buildContract({
  projectName: readProjectName(projectRoot) || path.basename(projectRoot),
  projectRoot,
  surface,
  sourcePath,
  relationship,
  range,
  storyboardExists,
  motionExists: fs.existsSync(motionPath),
});
let writeNotice = '';

if (shouldWrite && storyboardExists) {
  const directory = path.join(projectRoot, '.animattable', 'scroll-contracts');
  const outputPath = path.join(directory, `${slug}.md`);
  if (fs.existsSync(outputPath)) {
    writeNotice = `\n> Arquivo não alterado: já existe um contrato de scroll em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  } else {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(outputPath, contract, { encoding: 'utf8', flag: 'wx' });
    writeNotice = `\n> Contrato de scroll salvo em \`${path.relative(projectRoot, outputPath)}\`.\n`;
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

function buildContract({ projectName, projectRoot, surface, sourcePath, relationship, range, storyboardExists, motionExists }) {
  const source = path.relative(projectRoot, sourcePath);
  const status = storyboardExists ? 'pronto para implementação assistida' : 'bloqueado';
  return `# Contrato de Scroll Motion · ${surface}

## Status

- **Status:** ${status}
- **Projeto:** ${projectName}
- **Arquivo-alvo:** ${source}
- **Relação declarada:** ${relationship}
- **Faixa de progresso:** ${range}
- **Storyboard:** ${storyboardExists ? 'encontrado; revisar as decisões abertas antes de editar.' : 'ausente; não editar sem uma sequência revisável.'}
- **MOTION.md:** ${motionExists ? 'encontrado; ler antes da edição.' : 'ausente; preservar comportamento atual e registrar esta lacuna.'}

## Regras inegociáveis

- Preservar o scroll nativo; não capturar, bloquear, atrasar ou substituir a rolagem.
- Manter o conteúdo útil sem depender da posição do scroll ou de JavaScript para aparecer.
- Entregar fallback estático ou orientado por estado quando scroll-linked motion estiver desligado.
- Aplicar prefers-reduced-motion sem parallax, deslocamento essencial ou atualização contínua.
- Não usar parallax decorativo se a relação declarada não explicar progresso, espaço ou narrativa.

## Contrato de custo e ciclo de vida

- Usar IntersectionObserver para iniciar, pausar ou reduzir trabalho quando ele atender ao caso.
- Não executar trabalho pesado a cada evento de scroll; se houver leitura contínua inevitável, limitar atualizações e medir no browser.
- Usar listeners passivos quando necessários e removê-los ao desmontar.
- Pausar loops, observers e atualizações não essenciais quando a aba estiver oculta.
- Não manter requestAnimationFrame, timer ou observer ativo depois que a superfície deixar de precisar dele.

## Validação mínima após a edição

- Confirmar que mouse, teclado, toque, trackpad e leitura por teclado continuam navegando a página normalmente.
- Testar o início, meio e fim da faixa de progresso em desktop e mobile.
- Testar repetição, retorno para cima, mudança de rota, aba oculta e prefers-reduced-motion.
- Medir ou inspecionar custo de scroll; declarar quando não for possível executar essa evidência no browser.

## Bloqueio

${storyboardExists ? 'Nenhum bloqueio estrutural detectado. Implementar somente a menor relação que cumpra a frase declarada e validar no browser.' : 'Não editar: falta o storyboard da superfície. Use /animattable storyboard antes de criar scroll motion.'}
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
