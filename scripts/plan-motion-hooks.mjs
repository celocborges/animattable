#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const severity = option('--severity') || 'warning';
const shouldWrite = args.includes('--write');

if (!['warning', 'error'].includes(severity)) throw new Error('A severidade precisa ser warning ou error.');
const projectRoot = path.resolve(process.cwd(), target);
if (!fs.existsSync(projectRoot) || !fs.statSync(projectRoot).isDirectory()) throw new Error(`Projeto não encontrado ou inválido: ${projectRoot}`);

const plan = buildPlan(projectRoot, severity);
let writeNotice = '';

if (shouldWrite) {
  const directory = path.join(projectRoot, '.animattable', 'hooks');
  const outputPath = path.join(directory, 'motion-hooks-plan.md');
  if (fs.existsSync(outputPath)) {
    writeNotice = `\n> Arquivo não alterado: já existe um plano de hooks em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  } else {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(outputPath, plan, { encoding: 'utf8', flag: 'wx' });
    writeNotice = `\n> Plano de hooks salvo em \`${path.relative(projectRoot, outputPath)}\`. Nenhum hook foi instalado ou ativado.\n`;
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

function buildPlan(projectRoot, severity) {
  const motionPath = path.join(projectRoot, 'MOTION.md');
  const packageJson = readJson(path.join(projectRoot, 'package.json')) || {};
  const scripts = packageJson.scripts || {};
  const validationScripts = ['test', 'lint', 'build', 'check'].filter((name) => scripts[name]);
  return `# Plano de Hooks de Motion

## Estado

- **Modo:** planejamento; nenhum hook de Git, pipeline de CI ou arquivo de código foi alterado.
- **Severidade proposta para regras acordadas:** ${severity}
- **MOTION.md:** ${fs.existsSync(motionPath) ? 'encontrado; usar como contexto de intenção e limites.' : 'ausente; alertar antes de uma implementação de motion maior.'}
- **Validações já declaradas:** ${validationScripts.length ? validationScripts.join(', ') : 'nenhuma detectada no package.json'}

## Pré-implementação

| Regra | Evidência mínima | Ação sugerida |
| --- | --- | --- |
| Contexto de motion | Superfície, intenção, fallback e reduced motion estão declarados. | Alertar se faltar decisão; não editar automaticamente. |
| Conteúdo inicial | A proposta não depende de JavaScript para revelar conteúdo essencial. | Bloquear apenas se a regra tiver sido acordada como erro. |
| Runtime | CSS, WAAPI ou biblioteca já presente foram avaliados. | Alertar antes de adicionar dependência nova. |

## Pré-commit

| Regra | Evidência estática | Ação sugerida |
| --- | --- | --- |
| Conteúdo oculto | Opacidade zero, visibilidade oculta ou estado inicial inacessível. | Apontar arquivo, linha e fallback necessário. |
| Loop sem ciclo de vida | Loop infinito, timer, frame ou observer sem pausa/cleanup aparente. | Alertar e pedir revisão de aba oculta, reduced motion e desmontagem. |
| Custo contínuo | Scroll, layout contínuo, filtros extensos ou transição indiscriminada. | Orientar a medir e preferir a menor alternativa composta. |

## CI

| Regra | Execução | Política inicial |
| --- | --- | --- |
| Estrutura da Animattable | Validar os arquivos e contratos da skill. | Falhar sempre em erro estrutural. |
| Testes do projeto consumidor | Rodar test, lint, build ou check quando estiverem configurados. | Preservar os comandos existentes; não inventar pipeline. |
| Diagnóstico de motion | Publicar arquivo, regra, evidência e correção sugerida. | Começar como ${severity}; elevar a erro somente após acordo da equipe. |

## Limites de segurança

- Hooks nunca reescrevem código silenciosamente.
- Alertas precisam apontar arquivo, regra, evidência e correção sugerida.
- Nenhuma regra está ativa por este plano. Instalação em Git ou CI exige autorização e ajuste ao repositório consumidor.

## Próxima ação

Revisar este plano e escolher quais regras devem permanecer como aviso e quais podem bloquear um commit ou CI. Só então criar a integração específica do repositório.
`;
}

function readJson(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}
