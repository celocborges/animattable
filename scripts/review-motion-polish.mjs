#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const sourceFile = option('--file');
const shouldWrite = args.includes('--write');

if (args.includes('--help') || !sourceFile) {
  process.stdout.write('Uso: review-motion-polish.mjs --file <arquivo> [--target <projeto>] [--write]\n');
  process.exit(sourceFile ? 0 : 1);
}

const projectRoot = path.resolve(process.cwd(), target);
if (!fs.existsSync(projectRoot) || !fs.statSync(projectRoot).isDirectory()) throw new Error(`Projeto não encontrado ou inválido: ${projectRoot}`);
const sourcePath = resolveInsideProject(projectRoot, sourceFile);
if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isFile()) throw new Error(`Arquivo-alvo não encontrado: ${sourceFile}`);

const relativePath = path.relative(projectRoot, sourcePath);
const review = renderReview(relativePath, collectReviewPoints(fs.readFileSync(sourcePath, 'utf8')));
let writeNotice = '';

if (shouldWrite) {
  const directory = path.join(projectRoot, '.animattable', 'polish-reviews');
  const outputPath = path.join(directory, `${slugify(relativePath)}.md`);
  if (fs.existsSync(outputPath)) {
    writeNotice = `\n> Arquivo não alterado: já existe uma revisão em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  } else {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(outputPath, review, { encoding: 'utf8', flag: 'wx' });
    writeNotice = `\n> Revisão de acabamento salva em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  }
}

process.stdout.write(`${review}${writeNotice}`);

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

function collectReviewPoints(content) {
  const points = [];
  addPoint(points, content, /transition\s*:\s*all\b/i, 'Ritmo e escopo', 'Transição aplicada a todas as propriedades', 'Confirmar que somente propriedades intencionais participam; remover qualquer resposta visual acidental.');
  addPoint(points, content, /animation\s*:[^;\n]*\binfinite\b|animation-iteration-count\s*:\s*infinite/i, 'Silêncio e ciclo de vida', 'Loop contínuo detectado', 'Confirmar que comunica algo útil, é discreto, pausa em aba oculta e permanece estático em movimento reduzido.');
  addPoint(points, content, /opacity\s*:\s*0(?:\D|$)/i, 'Primeiro frame', 'Conteúdo inicialmente invisível detectado', 'Confirmar que há estado final acessível se animação ou JavaScript não executarem.');
  addPoint(points, content, /animation-delay\s*:\s*[^;]+|\bdelay\s*:/i, 'Ritmo entre eventos', 'Atraso temporal detectado', 'Confirmar que o atraso estabelece hierarquia; retirar se apenas posterga conteúdo ou feedback.');
  addPoint(points, content, /cubic-bezier\s*\(|spring\b/i, 'Easing e caráter', 'Curva personalizada detectada', 'Confirmar que a curva respeita o tom e não vira bounce ou elasticidade automática.');
  addPoint(points, content, /transform\s*:/i, 'Continuidade', 'Transformação visual detectada', 'Confirmar que origem, destino e interrupção continuam legíveis em todos os breakpoints.');
  return points;
}

function addPoint(points, content, pattern, area, signal, review) {
  content.split(/\r?\n/).forEach((line, index) => {
    pattern.lastIndex = 0;
    if (pattern.test(line)) points.push({ line: index + 1, area, signal, review });
  });
}

function renderReview(relativePath, points) {
  const rows = points.length
    ? points.map((point) => `| ${relativePath}:${point.line} | ${point.area} | ${point.signal} | ${point.review} |`).join('\n')
    : '| — | Revisão visual | Nenhum sinal temporal específico foi localizado estaticamente. | Não adicionar motion apenas para preencher esta revisão; validar o fluxo real se já houver implementação externa. |';
  return `# Revisão de Acabamento de Motion

## Escopo e limite da revisão

- **Arquivo analisado:** ${relativePath}
- **Modo:** somente leitura; nenhum código foi alterado.
- **Evidência:** sinais estáticos para orientar o passe final. Ritmo percebido, fluidez e continuidade exigem observação no browser.

## Pontos de revisão

| Local | Área | Sinal | Ajuste pontual a avaliar |
| --- | --- | --- | --- |
${rows}

## Ordem obrigatória de revisão no browser

1. Primeiro frame e estado final: ambos precisam ser claros e utilizáveis.
2. Ritmo entre eventos: atrasos devem criar hierarquia, não espera.
3. Easing, duração e atraso: cada um precisa ter uma função percebida.
4. Continuidade: origem, destino, cancelamento e repetição não podem gerar salto ou estado preso.
5. Coerência: desktop, mobile, breakpoints e prefers-reduced-motion precisam transmitir a mesma informação.

## Limites

- Não ampliar escopo, mudar copy, layout, fluxo, biblioteca ou direção criativa.
- Não adicionar movimento em elementos estáveis apenas para parecer mais refinado.
- Relatar somente ajustes concretos que tenham sido executados e validados; não declarar melhoria visual por inferência estática.

## Próxima ação

Revise a lista, aprove somente ajustes pontuais e implemente-os no playbook responsável. Se não houver ajuste necessário, registre a evidência observada no browser em vez de inventar uma mudança.
`;
}

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'arquivo';
}
