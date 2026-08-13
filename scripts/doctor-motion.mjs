#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const target = option('--target') || process.cwd();
const shouldWrite = args.includes('--write');
const projectRoot = path.resolve(process.cwd(), target);

if (!fs.existsSync(projectRoot) || !fs.statSync(projectRoot).isDirectory()) throw new Error(`Projeto não encontrado ou inválido: ${projectRoot}`);

const report = inspectProject(projectRoot);
const markdown = renderReport(report);
let writeNotice = '';

if (shouldWrite) {
  const directory = path.join(projectRoot, '.animattable', 'doctor-reports');
  const outputPath = path.join(directory, 'motion-readiness.md');
  if (fs.existsSync(outputPath)) {
    writeNotice = `\n> Arquivo não alterado: já existe um diagnóstico em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  } else {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(outputPath, markdown, { encoding: 'utf8', flag: 'wx' });
    writeNotice = `\n> Diagnóstico salvo em \`${path.relative(projectRoot, outputPath)}\`.\n`;
  }
}
process.stdout.write(`${markdown}${writeNotice}`);

function option(name) {
  const index = args.indexOf(name);
  if (index < 0) return null;
  const value = args[index + 1];
  if (!value || value.startsWith('--')) throw new Error(`O parâmetro ${name} precisa de um valor.`);
  return value;
}

function inspectProject(root) {
  const packageJson = readJson(path.join(root, 'package.json')) || {};
  const dependencies = { ...(packageJson.dependencies || {}), ...(packageJson.devDependencies || {}) };
  const files = listFiles(root, 250);
  const frameworks = detect(dependencies, { next: 'Next.js', react: 'React', vue: 'Vue', svelte: 'Svelte', '@angular/core': 'Angular' });
  const runtimes = detect(dependencies, { motion: 'Motion', 'framer-motion': 'Framer Motion', gsap: 'GSAP', '@react-spring/web': 'React Spring', 'lottie-react': 'Lottie React' });
  const styles = detect(dependencies, { tailwindcss: 'Tailwind CSS', sass: 'Sass', '@emotion/react': 'Emotion', 'styled-components': 'styled-components' });
  const entryPoints = ['app', 'pages', 'src', 'components', 'views'].filter((directory) => fs.existsSync(path.join(root, directory)));
  const allText = files.filter((file) => /\.(?:[cm]?[jt]sx?|css|scss|html)$/i.test(file)).map((file) => safeRead(file)).join('\n');
  const scripts = packageJson.scripts || {};
  const checks = [];

  checks.push(item(frameworks.length ? 'pronto' : 'atenção', 'Framework', frameworks.length ? frameworks.join(', ') : 'Nenhum framework reconhecido no package.json.', frameworks.length ? 'Usar a convenção do projeto ao escolher a implementação.' : 'Confirmar a tecnologia da superfície antes de editar.'));
  checks.push(item(runtimes.length ? 'pronto' : 'atenção', 'Runtime de motion', runtimes.length ? runtimes.join(', ') : 'Nenhuma biblioteca de animação declarada.', runtimes.length ? 'Reutilizar o runtime já adotado quando ele atender ao caso.' : 'Avaliar CSS ou Web Animations API antes de adicionar dependência.'));
  checks.push(item(styles.length ? 'pronto' : 'atenção', 'Sistema de estilos', styles.length ? styles.join(', ') : 'Nenhum sistema de estilos reconhecido no package.json.', styles.length ? 'Localizar o arquivo de estilo da superfície.' : 'Inspecionar estilos existentes antes da mudança.'));
  checks.push(item(entryPoints.length ? 'pronto' : 'bloqueado', 'Ponto de entrada de UI', entryPoints.length ? entryPoints.map((value) => `${value}/`).join(', ') : 'Não foram encontrados diretórios comuns de interface.', entryPoints.length ? 'Localizar o componente-alvo dentro dessa estrutura.' : 'Informar o caminho da superfície; sem ele não é seguro editar.'));
  checks.push(item(/prefers-reduced-motion/i.test(allText) ? 'pronto' : 'atenção', 'Movimento reduzido', /prefers-reduced-motion/i.test(allText) ? 'Referência encontrada em arquivos do projeto.' : 'Nenhuma referência encontrada nos primeiros arquivos textuais analisados.', 'Confirmar a cobertura real no browser; a busca estática não prova o comportamento.'));
  checks.push(item(hasValidationScript(scripts) ? 'pronto' : 'atenção', 'Validação automatizada', describeScripts(scripts), hasValidationScript(scripts) ? 'Executar os checks existentes após a mudança.' : 'Definir ao menos um caminho de validação antes de uma implementação maior.'));
  checks.push(item(isSsrFramework(frameworks) ? 'atenção' : 'não verificável', 'SSR e hidratação', isSsrFramework(frameworks) ? 'Framework com renderização no servidor detectado.' : 'Nenhuma evidência estática suficiente para concluir sobre SSR.', isSsrFramework(frameworks) ? 'Confirmar limite entre código de servidor e browser antes de usar APIs de janela ou animação.' : 'Verificar a arquitetura da superfície quando ela for conhecida.'));
  checks.push(item(detectRouting(files, dependencies) ? 'atenção' : 'não verificável', 'Roteamento e foco', detectRouting(files, dependencies) ? 'Sinais de roteamento detectados.' : 'Roteamento não detectado estaticamente.', 'Testar back/forward, foco e interrupção no browser quando houver transição de rota.'));
  checks.push(item('não verificável', 'Comportamento temporal', 'Foco, fluidez, loops, aba oculta e toque exigem execução.', 'Abrir a superfície no browser antes de declarar a implementação pronta.'));
  return { name: packageJson.name || path.basename(root), checks };
}

function item(status, itemName, evidence, nextAction) {
  return { status, itemName, evidence, nextAction };
}

function readJson(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function detect(dependencies, candidates) {
  return Object.entries(candidates).filter(([name]) => Object.hasOwn(dependencies, name)).map(([, label]) => label);
}

function listFiles(root, limit) {
  const files = [];
  const ignored = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage']);
  function walk(directory) {
    if (files.length >= limit) return;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (files.length >= limit) return;
      if (entry.isDirectory() && !ignored.has(entry.name)) walk(path.join(directory, entry.name));
      if (entry.isFile()) files.push(path.join(directory, entry.name));
    }
  }
  walk(root);
  return files;
}

function safeRead(file) {
  try { return fs.readFileSync(file, 'utf8'); } catch { return ''; }
}

function hasValidationScript(scripts) {
  return ['test', 'lint', 'build', 'check'].some((name) => scripts[name]);
}

function describeScripts(scripts) {
  const names = ['test', 'lint', 'build', 'check'].filter((name) => scripts[name]);
  return names.length ? `Scripts disponíveis: ${names.join(', ')}.` : 'Nenhum script test, lint, build ou check declarado.';
}

function isSsrFramework(frameworks) {
  return frameworks.some((framework) => ['Next.js', 'Nuxt'].includes(framework));
}

function detectRouting(files, dependencies) {
  return files.some((file) => /[\\/](app|pages)[\\/]/.test(file)) || Object.hasOwn(dependencies, 'react-router-dom') || Object.hasOwn(dependencies, 'next');
}

function renderReport({ name, checks }) {
  const rows = checks.map((check) => `| ${check.status} | ${check.itemName} | ${check.evidence} | ${check.nextAction} |`).join('\n');
  const blocked = checks.filter((check) => check.status === 'bloqueado');
  return `# Diagnóstico de Prontidão para Motion

## Projeto

- **Projeto:** ${name}
- **Modo:** somente leitura; nenhum arquivo foi alterado.
- **Limite da evidência:** inventário estático de arquivos e package.json. O diagnóstico não executa a interface.

## Resultado

| Status | Item | Evidência | Próxima ação |
| --- | --- | --- | --- |
${rows}

## Bloqueios

${blocked.length ? blocked.map((check) => `- **${check.itemName}:** ${check.evidence} ${check.nextAction}`).join('\n') : '- Nenhum bloqueio estrutural detectado nesta inspeção. A implementação ainda exige leitura do alvo e validação no browser.'}

## Próxima ação

Use o playbook adequado ao caso depois de resolver os bloqueios. Não trate um item pronto ou atenção como prova de que foco, performance ou reduced motion já funcionam em execução.
`;
}
