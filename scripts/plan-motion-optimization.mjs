#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const sourceFile = option('--file');
const shouldWrite = args.includes('--write');

if (args.includes('--help') || !sourceFile) {
  process.stdout.write('Uso: plan-motion-optimization.mjs --file <arquivo> [--target <projeto>] [--write]\n');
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
const relativePath = path.relative(projectRoot, sourcePath);
const risks = collectRisks(content);
const plan = renderPlan(relativePath, risks);
let writeNotice = '';

if (shouldWrite) {
  const directory = path.join(projectRoot, '.animattable', 'optimization-plans');
  const outputPath = path.join(directory, `${slugify(relativePath)}.md`);
  if (fs.existsSync(outputPath)) {
    writeNotice = `\n> Arquivo não alterado: já existe um plano em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  } else {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(outputPath, plan, { encoding: 'utf8', flag: 'wx' });
    writeNotice = `\n> Plano de otimização salvo em \`${path.relative(projectRoot, outputPath)}\`.\n`;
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

function collectRisks(content) {
  const risks = [];
  addRisk(risks, content, /\b(top|left|right|bottom|width|height|margin|padding)\s*:/i, 'alta', 'Propriedade de layout potencialmente animada', 'Verificar se a propriedade participa de animação; trocar por transform quando a leitura visual for preservada.', 'Comparar comportamento e medir layout/paint no browser.');
  addRisk(risks, content, /filter\s*:\s*(blur|drop-shadow)|backdrop-filter/i, 'alta', 'Filtro visual potencialmente caro', 'Reduzir área, frequência ou intensidade; considerar estado estático durante movimento reduzido.', 'Inspecionar custo de pintura em hardware limitado.');
  addRisk(risks, content, /addEventListener\s*\(\s*['"]scroll['"]|\bonscroll\s*=/i, 'alta', 'Atualização ligada ao scroll', 'Evitar trabalho por evento; preferir IntersectionObserver quando ele resolver o caso.', 'Confirmar listener passivo, limite de atualização e cleanup.');
  addRisk(risks, content, /requestAnimationFrame\s*\(/i, 'média', 'Atualização por frame', 'Manter somente enquanto necessário e cancelar ao desmontar, ocultar a aba ou sair da tela.', 'Confirmar cancelamento e necessidade real de execução contínua.');
  addRisk(risks, content, /setInterval\s*\(/i, 'média', 'Timer recorrente', 'Trocar por evento pontual quando possível; pausar em aba oculta e limpar no teardown.', 'Confirmar cleanup e comportamento após retorno à aba.');
  addRisk(risks, content, /will-change\s*:/i, 'baixa', 'will-change permanente', 'Aplicar apenas durante intervalo conhecido da animação, não como correção genérica.', 'Comparar consumo antes e depois no browser.');
  addRisk(risks, content, /animation\s*:[^;\n]*\binfinite\b|animation-iteration-count\s*:\s*infinite/i, 'média', 'Loop contínuo', 'Adicionar pausa em aba oculta e retirar se não comunicar estado ou progresso.', 'Testar reduced motion, visibilidade e consumo contínuo.');
  return risks;
}

function addRisk(risks, content, pattern, priority, cause, change, validation) {
  content.split(/\r?\n/).forEach((line, index) => {
    pattern.lastIndex = 0;
    if (pattern.test(line)) risks.push({ priority, line: index + 1, cause, change, validation });
  });
}

function renderPlan(relativePath, risks) {
  const rows = risks.length
    ? risks.map((risk) => `| ${risk.priority} | ${relativePath}:${risk.line} | ${risk.cause} | ${risk.change} | ${risk.validation} |`).join('\n')
    : '| — | — | Nenhum padrão estático de custo foi detectado. | Não alterar apenas por esta análise. | Verificar a experiência real se houver suspeita de jank. |';
  return `# Plano de Otimização de Motion

## Escopo e evidência

- **Arquivo analisado:** ${relativePath}
- **Modo:** somente leitura; nenhum código foi alterado.
- **Evidência:** padrões estáticos. Eles identificam hipóteses de custo, não uma medição de performance.

## Plano priorizado

| Prioridade | Local | Causa provável | Menor mudança a avaliar | Validação necessária |
| --- | --- | --- | --- | --- |
${rows}

## Guardrails

- Preservar intenção visual, conteúdo inicial útil e fallback reduzido antes de otimizar.
- Preferir transform e opacity para mudanças rotineiras quando a leitura for preservada.
- Não adicionar biblioteca nem usar will-change permanente como resposta automática.
- Pausar loops, observers e atualizações não essenciais em aba oculta; limpar recursos temporais no teardown.

## Próxima ação

Revise o plano, implemente a menor correção em /animattable animate ou /animattable scroll e compare o comportamento no browser. Só relate ganhos de performance se houver medição correspondente.
`;
}

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'arquivo';
}
