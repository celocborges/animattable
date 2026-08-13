#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const sourceFile = option('--file');
const shouldWrite = args.includes('--write');

if (args.includes('--help') || !sourceFile) {
  process.stdout.write('Uso: plan-reduced-motion.mjs --file <arquivo> [--target <projeto>] [--write]\n');
  process.exit(sourceFile ? 0 : 1);
}

const projectRoot = path.resolve(process.cwd(), target);
if (!fs.existsSync(projectRoot) || !fs.statSync(projectRoot).isDirectory()) throw new Error(`Projeto não encontrado ou inválido: ${projectRoot}`);
const sourcePath = resolveInsideProject(projectRoot, sourceFile);
if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isFile()) throw new Error(`Arquivo-alvo não encontrado: ${sourceFile}`);

const relativePath = path.relative(projectRoot, sourcePath);
const decisions = collectDecisions(fs.readFileSync(sourcePath, 'utf8'));
const plan = renderPlan(relativePath, decisions);
let writeNotice = '';

if (shouldWrite) {
  const directory = path.join(projectRoot, '.animattable', 'quiet-plans');
  const outputPath = path.join(directory, `${slugify(relativePath)}.md`);
  if (fs.existsSync(outputPath)) {
    writeNotice = `\n> Arquivo não alterado: já existe um plano de movimento reduzido em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  } else {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(outputPath, plan, { encoding: 'utf8', flag: 'wx' });
    writeNotice = `\n> Plano de movimento reduzido salvo em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  }
}

process.stdout.write(`${plan}${writeNotice}`);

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
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('O arquivo-alvo precisa estar dentro do projeto informado.');
  return resolved;
}

function collectDecisions(content) {
  const decisions = [];
  addDecision(decisions, content, /animation\s*:[^;\n]*\binfinite\b|animation-iteration-count\s*:\s*infinite/i, 'remover', 'Loop decorativo ou contínuo detectado', 'Não comunicar apenas por repetição; manter estado final estático e eliminar o loop em reduced motion.');
  addDecision(decisions, content, /addEventListener\s*\(\s*['"]scroll['"]|\bonscroll\s*=/i, 'substituir por estado estático', 'Relação com scroll detectada', 'Preservar conteúdo e progresso por hierarquia, texto ou estado; não depender da posição da rolagem.');
  addDecision(decisions, content, /animation\s*:|@keyframes|requestAnimationFrame\s*\(/i, 'reduzir', 'Animação temporal detectada', 'Aplicar o estado final de forma imediata ou quase imediata, mantendo significado e feedback.');
  addDecision(decisions, content, /transition\s*:/i, 'reduzir', 'Transição declarada', 'Remover deslocamento e manter somente mudança de estado discreta quando ela comunicar resultado.');
  addDecision(decisions, content, /transform\s*:/i, 'substituir por estado estático', 'Transformação visual detectada', 'Confirmar que o conteúdo começa no destino visual e permanece acessível sem movimento.');
  return decisions;
}

function addDecision(decisions, content, pattern, action, signal, rationale) {
  content.split(/\r?\n/).forEach((line, index) => {
    pattern.lastIndex = 0;
    if (pattern.test(line)) decisions.push({ line: index + 1, action, signal, rationale });
  });
}

function renderPlan(relativePath, decisions) {
  const rows = decisions.length
    ? decisions.map((decision) => `| ${relativePath}:${decision.line} | ${decision.signal} | ${decision.action} | ${decision.rationale} |`).join('\n')
    : '| — | Nenhum sinal de motion foi encontrado de forma estática. | manter | Ainda confirmar comportamento global e de dependências no browser. |';
  return `# Plano de Movimento Reduzido

## Escopo e evidência

- **Arquivo analisado:** ${relativePath}
- **Modo:** somente leitura; nenhum arquivo foi alterado.
- **Evidência:** busca estática de sinais de motion. Ela não substitui o teste da preferência do sistema no navegador.

## Decisões por movimento

| Local | Sinal | Decisão | Justificativa |
| --- | --- | --- | --- |
${rows}

## Regras de resultado

- Não entregar uma interface incompleta: reduzir movimento não remove informação, controle, foco ou feedback necessário.
- O conteúdo inicia visível e no estado final; JavaScript e animação nunca são pré-requisitos de acesso.
- Foco, teclado, toque, rótulos, mensagens de erro e confirmação continuam disponíveis.
- Não manter parallax, autoplay, loop decorativo ou deslocamento essencial.
- Usar uma resposta imediata ou quase imediata apenas quando ela comunicar feedback de estado.

## Verificações obrigatórias no browser

- Ativar prefers-reduced-motion e confirmar primeira renderização, menu, modal, formulário, carregamento e erro quando existirem.
- Testar teclado, foco, toque, conteúdo assíncrono, repetição e troca de rota.
- Confirmar que não há elemento oculto, estado intermediário preso ou informação transmitida somente por movimento.

## Próxima ação

Revise este plano e implemente somente as decisões aprovadas em /animattable animate, /animattable micro, /animattable scroll ou /animattable transition.
`;
}

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'arquivo';
}
