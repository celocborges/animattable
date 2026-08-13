#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const surface = option('--surface');
const sourceFile = option('--file');
const from = option('--from');
const to = option('--to');
const trigger = option('--trigger') || 'ação da pessoa usuária';
const shouldWrite = args.includes('--write');

if (args.includes('--help') || !surface || !sourceFile || !from || !to) {
  process.stdout.write('Uso: prepare-transition.mjs --surface <nome> --file <arquivo> --from <estado> --to <estado> [--trigger <evento>] [--target <projeto>] [--write]\n');
  process.exit(surface && sourceFile && from && to ? 0 : 1);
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
const storyboardExists = fs.existsSync(storyboardPath);
const contract = buildContract({
  projectName: readProjectName(projectRoot) || path.basename(projectRoot),
  projectRoot,
  surface,
  sourcePath,
  from,
  to,
  trigger,
  storyboardExists,
  motionExists: fs.existsSync(path.join(projectRoot, 'MOTION.md')),
});
let writeNotice = '';

if (shouldWrite && storyboardExists) {
  const directory = path.join(projectRoot, '.animattable', 'transition-contracts');
  const outputPath = path.join(directory, `${slug}.md`);
  if (fs.existsSync(outputPath)) {
    writeNotice = `\n> Arquivo não alterado: já existe um contrato de transição em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  } else {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(outputPath, contract, { encoding: 'utf8', flag: 'wx' });
    writeNotice = `\n> Contrato de transição salvo em \`${path.relative(projectRoot, outputPath)}\`.\n`;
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

function buildContract({ projectName, projectRoot, surface, sourcePath, from, to, trigger, storyboardExists, motionExists }) {
  const source = path.relative(projectRoot, sourcePath);
  const status = storyboardExists ? 'pronto para implementação assistida' : 'bloqueado';
  return `# Contrato de Transição · ${surface}

## Status

- **Status:** ${status}
- **Projeto:** ${projectName}
- **Arquivo-alvo:** ${source}
- **Origem:** ${from}
- **Destino:** ${to}
- **Gatilho:** ${trigger}
- **Storyboard:** ${storyboardExists ? 'encontrado; revisar decisões abertas antes de editar.' : 'ausente; não editar sem uma sequência revisável.'}
- **MOTION.md:** ${motionExists ? 'encontrado; ler antes da edição.' : 'ausente; preservar o comportamento atual e registrar esta lacuna.'}

## Fonte de verdade

- O estado final é ${to}; ele precisa ser alcançável mesmo sem animação, em erro, cancelamento ou movimento reduzido.
- A transição é somente a continuidade entre ${from} e ${to}; ela não pode atrasar uma navegação ou bloquear a ação seguinte.
- Se houver elemento compartilhado, confirmar que a continuidade melhora a compreensão. Caso contrário, preferir uma troca simples de estado.

## Contrato de foco e interação

- Definir para onde o foco vai ao entrar em ${to} e para onde retorna quando ${to} for fechado ou cancelado.
- Não deixar origem e destino simultaneamente interativos quando isso criar controles duplicados ou leitura confusa.
- Permitir que a última intenção da pessoa vença: nova ação, back, forward, fechamento ou troca de rota interrompem a anterior com segurança.
- Não anunciar conteúdo duplicado para leitores de tela durante a sobreposição temporária.

## Contrato de acessibilidade e ciclo de vida

- prefers-reduced-motion alcança ${to} de forma imediata ou quase imediata, mantendo significado e foco.
- Preservar histórico de navegação e estado do roteador; não usar a transição para reter a pessoa em uma tela.
- Limpar timers, listeners, observers e frames criados para a transição.
- Usar View Transitions ou técnica equivalente apenas se houver suporte e fallback confiável; a técnica não é um requisito do produto.

## Validação mínima após a edição

- Repetir rapidamente ${trigger}, cancelar durante a transição e executar back/forward quando houver rota.
- Testar teclado, foco, toque, leitor de tela quando aplicável, desktop, mobile e prefers-reduced-motion.
- Confirmar que ${to} fica correto se a animação falhar, for pulada ou for interrompida.
- Executar os testes, lint ou build disponíveis e declarar qualquer validação que não pôde ocorrer no browser.

## Bloqueio

${storyboardExists ? 'Nenhum bloqueio estrutural detectado. Implementar a menor continuidade necessária e validar o estado final primeiro.' : 'Não editar: falta o storyboard da superfície. Use /animattable storyboard antes de criar a transição.'}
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
