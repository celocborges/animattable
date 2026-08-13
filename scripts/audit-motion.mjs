#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const sourceFile = option('--file');

if (args.includes('--help') || !sourceFile) {
  process.stdout.write('Uso: audit-motion.mjs --file <arquivo> [--target <projeto>]\n');
  process.exit(sourceFile ? 0 : 1);
}

const projectRoot = path.resolve(process.cwd(), target);
if (!fs.existsSync(projectRoot) || !fs.statSync(projectRoot).isDirectory()) {
  throw new Error(`Projeto não encontrado ou inválido: ${projectRoot}`);
}

const sourcePath = resolveInsideProject(projectRoot, sourceFile);
if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isFile()) {
  throw new Error(`Arquivo-alvo não encontrado: ${sourceFile}`);
}

const content = fs.readFileSync(sourcePath, 'utf8');
const findings = collectFindings(content);
const relativePath = path.relative(projectRoot, sourcePath);
process.stdout.write(renderAudit(relativePath, findings));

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

function collectFindings(content) {
  const findings = [];
  addMatches(findings, content, /animation\s*:[^;\n]*\binfinite\b|animation-iteration-count\s*:\s*infinite/gi, 'alta', 'Loop infinito declarado', 'Loop contínuo pode consumir recursos e distrair; confirmar propósito, pausa e fallback.', 'Pausar quando não essencial, prever aba oculta e remover no reduced motion.');
  addMatches(findings, content, /transition\s*:\s*all\b/gi, 'média', 'Transição aplicada a todas as propriedades', 'Pode animar propriedades caras ou mudanças não intencionais.', 'Declarar apenas as propriedades que realmente precisam de transição.');
  addMatches(findings, content, /addEventListener\s*\(\s*['"]scroll['"]|\bonscroll\s*=/gi, 'média', 'Listener de scroll detectado', 'Scroll é uma entrada contínua; o custo e a limpeza não são verificáveis só por esta linha.', 'Confirmar listener passivo, limitação de trabalho, cleanup e fallback.');
  addMatches(findings, content, /requestAnimationFrame\s*\(/gi, 'média', 'Loop por frame detectado', 'Pode continuar ativo fora da tela ou depois da desmontagem.', 'Confirmar cancelamento, pausa em aba oculta e necessidade real de atualização por frame.');
  addMatches(findings, content, /setInterval\s*\(/gi, 'média', 'Timer recorrente detectado', 'Pode manter trabalho e loops além do contexto necessário.', 'Confirmar cleanup, visibilidade da aba e se um evento pontual resolve o caso.');
  addMatches(findings, content, /will-change\s*:/gi, 'baixa', 'will-change declarado', 'Pode reter recursos se permanecer aplicado continuamente.', 'Usar somente pelo intervalo conhecido da animação e revisar após a transição.');
  addMatches(findings, content, /opacity\s*:\s*0(?:\D|$)/gi, 'alta', 'Conteúdo com opacidade zero detectado', 'O conteúdo pode depender de JavaScript ou animação para aparecer; a linha isolada não prova o comportamento final.', 'Confirmar estado inicial útil e fallback estático no browser.');
  if (!/prefers-reduced-motion/i.test(content)) {
    findings.push({
      severity: 'média',
      line: '—',
      rule: 'Reduced motion não encontrado neste arquivo',
      evidence: 'A busca estática não encontrou prefers-reduced-motion no arquivo analisado.',
      impact: 'A regra pode estar em arquivo global; este resultado não prova ausência no projeto inteiro.',
      recommendation: 'Verificar o caminho global e confirmar o comportamento reduced motion no browser.',
    });
  }
  return findings;
}

function addMatches(findings, content, pattern, severity, rule, impact, recommendation) {
  const lines = content.split(/\r?\n/);
  lines.forEach((line, index) => {
    pattern.lastIndex = 0;
    if (pattern.test(line)) {
      findings.push({ severity, line: index + 1, rule, evidence: line.trim(), impact, recommendation });
    }
  });
}

function renderAudit(relativePath, findings) {
  const rows = findings.length
    ? findings.map((finding) => `| ${finding.severity} | ${relativePath}:${finding.line} | ${escapeTable(finding.rule)} — ${escapeTable(finding.evidence)} | ${escapeTable(finding.impact)} | ${escapeTable(finding.recommendation)} |`).join('\n')
    : '| — | — | Nenhum padrão estático de risco foi encontrado. | Isso não comprova comportamento temporal no browser. | Validar interação, foco e reduced motion no ambiente real. |';

  return `# Auditoria de Motion

## Escopo e limite da evidência

- **Arquivo analisado:** ${relativePath}
- **Modo:** somente leitura; nenhum arquivo foi alterado.
- **Evidência:** análise estática de padrões no arquivo. Ela não executa a interface nem confirma fluidez, foco ou comportamento visual.

## Achados

| Severidade | Local | Evidência | Impacto | Correção recomendada |
| --- | --- | --- | --- | --- |
${rows}

## Verificações obrigatórias no browser

- Primeiro frame com conteúdo útil, foco e controles disponíveis.
- Repetição, cancelamento, rota/estado seguinte, teclado, toque e aba oculta quando aplicável.
- prefers-reduced-motion, desempenho em desktop e mobile e ausência de trabalho contínuo desnecessário.

## Próxima ação

Este comando não implementa correções. Encaminhar cada achado para /animattable animate, /animattable optimize, /animattable quiet ou /animattable polish conforme a causa.
`;
}

function escapeTable(value) {
  return String(value).replaceAll('|', '\\|');
}
