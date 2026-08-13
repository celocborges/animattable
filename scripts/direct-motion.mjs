#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const surface = option('--surface');
const intent = option('--intent') || 'orientar a atenção e preparar a próxima ação sem competir com o conteúdo.';
const shouldWrite = args.includes('--write');

if (args.includes('--help') || !surface) {
  process.stdout.write('Uso: direct-motion.mjs --surface <nome> [--intent <frase>] [--target <projeto>] [--write]\n');
  process.exit(surface ? 0 : 1);
}

const projectRoot = path.resolve(process.cwd(), target);
if (!fs.existsSync(projectRoot) || !fs.statSync(projectRoot).isDirectory()) {
  throw new Error(`Projeto não encontrado ou inválido: ${projectRoot}`);
}

const motionPath = path.join(projectRoot, 'MOTION.md');
const motionContext = fs.existsSync(motionPath) ? fs.readFileSync(motionPath, 'utf8') : null;
const projectName = readProjectName(projectRoot) || path.basename(projectRoot);
const brief = buildBrief({ projectName, surface, intent, motionContext });
let writeNotice = '';

if (shouldWrite) {
  const directory = path.join(projectRoot, '.animattable', 'surfaces');
  const outputPath = path.join(directory, `${slugify(surface)}.md`);
  if (fs.existsSync(outputPath)) {
    writeNotice = `\n> Arquivo não alterado: já existe um brief em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  } else {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(outputPath, brief, { encoding: 'utf8', flag: 'wx' });
    writeNotice = `\n> Brief salvo em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  }
}

process.stdout.write(`${brief}${writeNotice}`);

function option(name) {
  const index = args.indexOf(name);
  if (index < 0) return null;
  const value = args[index + 1];
  if (!value || value.startsWith('--')) throw new Error(`O parâmetro ${name} precisa de um valor.`);
  return value;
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

function buildBrief({ projectName, surface, intent, motionContext }) {
  const contextStatus = motionContext
    ? 'Contexto `MOTION.md` encontrado; confirmar os padrões aplicáveis antes de implementar.'
    : 'Nenhum `MOTION.md` encontrado; esta é uma proposta inicial e não substitui uma decisão de produto.';

  return `# Direção de Motion · ${surface}

## Contexto

- **Projeto:** ${projectName}
- **Superfície:** ${surface}
- **Estado:** proposta para revisão; nenhum código foi alterado.
- **Contexto persistente:** ${contextStatus}

## Tese

${intent}

O movimento deve tornar a hierarquia e a mudança de estado perceptíveis, não servir como decoração contínua. A pessoa usuária deve compreender o conteúdo mesmo se nenhum frame de animação for executado.

## Promessas da experiência

1. **Foco:** revelar a prioridade da superfície sem esconder conteúdo essencial.
2. **Continuidade:** conectar estado de origem e destino de maneira legível.
3. **Feedback:** responder às ações com mudança curta, previsível e interrompível.
4. **Caráter:** manter um ritmo deliberado, sem repetir efeitos por hábito.
5. **Silêncio:** deixar áreas estáveis quando o movimento não comunica nada.

## Sequência proposta

| Beat | Estado padrão | Movimento normal | Movimento reduzido |
| --- | --- | --- | --- |
| Chegada | Conteúdo principal já visível e utilizável | Prioridade pode ganhar ênfase breve, sem bloquear leitura | Estado final imediato |
| Orientação | Hierarquia clara por layout e contraste | Um único foco pode estabelecer ordem de leitura | Sem deslocamento decorativo |
| Resposta | Controle continua disponível | Feedback curto e reversível após interação | Feedback de estado imediato |
| Assentamento | Interface estável | Encerrar sem loop gratuito | Permanecer estática |

## Materiais e limites

- Priorizar mudanças compostas como transform e opacity quando houver implementação futura.
- Não usar conteúdo oculto como pré-requisito de JavaScript.
- Não adicionar biblioteca de animação nesta etapa.
- Não definir duração, curva ou animação de layout sem um storyboard e uma validação visual do fluxo real.
- Pausar qualquer loop não essencial em aba oculta; evitar loop por padrão.

## Acessibilidade e robustez

- prefers-reduced-motion deve entregar a mesma informação no estado final, sem parallax, autoplay ou transição essencial.
- Foco, teclado, toque e leitura devem permanecer disponíveis durante qualquer transição futura.
- O comportamento precisa ser repetível, interrompível e limpo ao desmontar a interface.

## Decisões abertas antes de implementar

- Qual evento concreto inicia e encerra este momento de motion?
- Qual informação deve receber prioridade nesta superfície?
- Qual duração e curva atendem ao ritmo do produto, após observação no browser?
- Existe uma restrição de performance, SSR, hidratação, mídia ou componente de terceiros?

## Próxima etapa sugerida

Use /animattable storyboard ${surface} para transformar esta direção em estados, beats e critérios de validação. Só então use /animattable animate ${surface}.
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
