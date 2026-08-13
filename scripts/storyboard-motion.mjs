#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const surface = option('--surface');
const trigger = option('--trigger') || 'entrada da superfície';
const outcome = option('--outcome') || 'estado de leitura pronto';
const shouldWrite = args.includes('--write');

if (args.includes('--help') || !surface) {
  process.stdout.write('Uso: storyboard-motion.mjs --surface <nome> [--trigger <evento>] [--outcome <estado>] [--target <projeto>] [--write]\n');
  process.exit(surface ? 0 : 1);
}

const projectRoot = path.resolve(process.cwd(), target);
if (!fs.existsSync(projectRoot) || !fs.statSync(projectRoot).isDirectory()) {
  throw new Error(`Projeto não encontrado ou inválido: ${projectRoot}`);
}

const slug = slugify(surface);
const directionPath = path.join(projectRoot, '.animattable', 'surfaces', `${slug}.md`);
const motionPath = path.join(projectRoot, 'MOTION.md');
const direction = fs.existsSync(directionPath) ? fs.readFileSync(directionPath, 'utf8') : null;
const motion = fs.existsSync(motionPath) ? fs.readFileSync(motionPath, 'utf8') : null;
const projectName = readProjectName(projectRoot) || path.basename(projectRoot);
const storyboard = buildStoryboard({ projectName, surface, trigger, outcome, direction, motion });
let writeNotice = '';

if (shouldWrite) {
  const directory = path.join(projectRoot, '.animattable', 'storyboards');
  const outputPath = path.join(directory, `${slug}.md`);
  if (fs.existsSync(outputPath)) {
    writeNotice = `\n> Arquivo não alterado: já existe um storyboard em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  } else {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(outputPath, storyboard, { encoding: 'utf8', flag: 'wx' });
    writeNotice = `\n> Storyboard salvo em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  }
}

process.stdout.write(`${storyboard}${writeNotice}`);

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

function buildStoryboard({ projectName, surface, trigger, outcome, direction, motion }) {
  const thesis = direction ? readSection(direction, '## Tese') : null;
  const motionStatus = motion ? 'MOTION.md encontrado; confirmar seus princípios durante a revisão.' : 'MOTION.md ausente; validar direção temporal antes de implementar.';
  const directionStatus = direction ? 'Brief de direção encontrado para esta superfície.' : 'Nenhum brief de direção encontrado; storyboard criado como rascunho conservador.';

  return `# Storyboard de Motion · ${surface}

## Contexto

- **Projeto:** ${projectName}
- **Superfície:** ${surface}
- **Gatilho:** ${trigger}
- **Resultado esperado:** ${outcome}
- **Direção:** ${directionStatus}
- **Contexto persistente:** ${motionStatus}
- **Estado:** proposta para revisão; nenhum código foi alterado.

## Tese que orienta a sequência

${thesis || 'Orientar a leitura e comunicar mudança de estado sem competir com o conteúdo. Confirmar a intenção da superfície antes de codificar.'}

## Linha do tempo proposta

| Beat | Razão | Estado inicial / conteúdo | Ação temporal | Interrupção ou repetição | Movimento reduzido | Estado final |
| --- | --- | --- | --- | --- | --- | --- |
| 0. Pronto | Garantir acesso imediato | Conteúdo e controles essenciais já visíveis, foco disponível | Nenhuma dependência de animação | Não aplicável | Igual ao padrão | Interface utilizável |
| 1. Disparo | Tornar o evento legível | ${trigger} ocorre | Enfatizar somente a prioridade necessária, sem deslocar a leitura | Se o evento se repetir, reiniciar a partir do estado atual ou encerrar no final; nunca empilhar sequências | Aplicar o estado final de forma imediata | Prioridade reconhecível |
| 2. Resposta | Conectar causa e efeito | Controle e contexto continuam operáveis | Feedback curto, reversível e limitado ao alvo | Cancelamento, navegação ou nova ação interrompem com limpeza | Mudança de estado sem deslocamento | Estado confirmado |
| 3. Assentamento | Devolver estabilidade | Informação final visível | Encerrar qualquer ênfase; não deixar loop decorativo | Ao desmontar, limpar timers, listeners, observers e frames | Permanecer estático | ${outcome} |

## Timing e materiais a decidir no browser

- Definir duração e curva após observar o fluxo real; não assumir que um número genérico serve para toda superfície.
- Priorizar transform e opacity para mudanças rotineiras; medir antes de animar layout, filtros, canvas ou shader.
- Manter o momento focal curto e feedback rotineiro ainda mais curto.
- Declarar explicitamente qualquer relação com scroll, faixa de progresso e fallback; não usar scroll motion por padrão.

## Critérios de validação

- O primeiro frame contém conteúdo útil, foco e controles acessíveis.
- O fluxo se comporta bem ao repetir, cancelar, navegar para outra rota ou trocar de breakpoint.
- prefers-reduced-motion preserva informação e operação, sem deslocamento essencial, parallax ou loop.
- Teclado, toque, leitor de tela e aba oculta não ficam presos em estado intermediário.
- A implementação futura remove recursos temporais ao desmontar e não depende de screenshot estático como única prova.

## Decisões que ainda exigem aprovação

- Qual elemento ou informação é a única prioridade do beat de ênfase?
- Qual duração, curva e limite de atraso confirmam o ritmo do produto?
- Há estado de erro, carregamento, mídia, SSR, hidratação ou componente de terceiros que altere esta sequência?
- A proposta deve ser salva como brief aprovado antes de seguir para implementação?

## Próxima etapa sugerida

Após aprovar esta sequência, use /animattable animate ${surface} para implementar a menor versão que cumpra os critérios acima.
`;
}

function readSection(content, heading) {
  const start = content.indexOf(heading);
  if (start < 0) return null;
  const afterHeading = content.slice(start + heading.length).trim();
  const nextHeading = afterHeading.indexOf('\n## ');
  const value = (nextHeading < 0 ? afterHeading : afterHeading.slice(0, nextHeading)).trim();
  return value || null;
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
