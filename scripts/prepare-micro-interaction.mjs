#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const surface = option('--surface');
const sourceFile = option('--file');
const event = option('--event');
const feedback = option('--feedback');
const shouldWrite = args.includes('--write');

if (args.includes('--help') || !surface || !sourceFile || !event || !feedback) {
  process.stdout.write('Uso: prepare-micro-interaction.mjs --surface <nome> --file <arquivo> --event <ação> --feedback <resultado> [--target <projeto>] [--write]\n');
  process.exit(surface && sourceFile && event && feedback ? 0 : 1);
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
const contract = buildContract({
  projectName: readProjectName(projectRoot) || path.basename(projectRoot),
  projectRoot,
  surface,
  sourcePath,
  event,
  feedback,
  motionExists: fs.existsSync(path.join(projectRoot, 'MOTION.md')),
  storyboardExists: fs.existsSync(path.join(projectRoot, '.animattable', 'storyboards', `${slug}.md`)),
});
let writeNotice = '';

if (shouldWrite) {
  const directory = path.join(projectRoot, '.animattable', 'micro-contracts');
  const outputPath = path.join(directory, `${slug}.md`);
  if (fs.existsSync(outputPath)) {
    writeNotice = `\n> Arquivo não alterado: já existe um contrato de microinteração em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  } else {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(outputPath, contract, { encoding: 'utf8', flag: 'wx' });
    writeNotice = `\n> Contrato de microinteração salvo em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  }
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

function buildContract({ projectName, projectRoot, surface, sourcePath, event, feedback, motionExists, storyboardExists }) {
  const source = path.relative(projectRoot, sourcePath);
  return `# Contrato de Microinteração · ${surface}

## Contexto

- **Status:** pronto para implementação assistida
- **Projeto:** ${projectName}
- **Arquivo-alvo:** ${source}
- **Ação:** ${event}
- **Feedback esperado:** ${feedback}
- **MOTION.md:** ${motionExists ? 'encontrado; respeitar seus tokens e limites.' : 'ausente; usar resposta curta e registrar a lacuna.'}
- **Storyboard:** ${storyboardExists ? 'encontrado; verificar coerência com a superfície.' : 'não obrigatório para este feedback localizado.'}

## Contrato de estados

| Estado | Obrigação |
| --- | --- |
| Padrão | Controle legível, foco disponível e sem animação necessária para entender sua função. |
| Ação | ${event}. A resposta não deve atrasar a ação nem bloquear nova intenção. |
| Confirmação | ${feedback}. Comunicar por estado, rótulo ou anúncio acessível quando necessário. |
| Carregamento | Não simular atividade inexistente; impedir repetição somente quando a ação realmente estiver pendente. |
| Erro | Manter a pessoa no controle, explicar o problema e permitir nova tentativa. |
| Desabilitado | Permanecer semanticamente claro; não depender de baixa opacidade como única explicação. |

## Limites de motion

- Preferir resposta única, curta e proporcional; usar 100 a 220 ms para feedback rotineiro salvo evidência contrária.
- Não transformar hover em substituto de feedback de clique, teclado ou toque.
- Não deslocar layout, esconder rótulo, mudar foco ou usar pulse contínuo apenas para parecer ativo.
- Em prefers-reduced-motion, aplicar o estado de confirmação de forma imediata ou quase imediata.

## Validação mínima após a edição

- Testar clique, Enter, Espaço, toque, repetição rápida, carregamento, erro e estado desabilitado quando aplicáveis.
- Confirmar foco visível e anúncio acessível para mudanças relevantes de estado.
- Confirmar que a resposta não gera layout shift nem deixa listener, timer ou frame pendente.
- Executar testes, lint ou build disponíveis e declarar o que não foi validado no browser.

## Escopo

- Alterar somente ${source}, salvo estilo ou teste diretamente relacionado.
- Não criar uma sequência ornamental. O feedback existe apenas para comunicar o resultado de ${event}.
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
