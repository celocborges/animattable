#!/usr/bin/env node

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareProviderSkill, copyProviderSkill, destinationFor, getProvider, providerNames, readInstalledManifest } from '../providers/index.mjs';

const sourceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skillName = 'animattable';

function usage() {
  console.log(`Animattable\n\nUso:\n  animattable detect [--provider codex|claude-code|all] [--scope project|user] [--target <diretório>]\n  animattable install [--provider codex|claude-code] [--scope project|user] [--target <diretório>] [--dry-run]\n  animattable doctor [--provider codex|claude-code] [--scope project|user] [--target <diretório>]\n  animattable update [--provider codex|claude-code] [--scope project|user] [--target <diretório>] [--apply]\n\nPadrões:\n  provider: codex para install, doctor e update; all para detect\n  scope: project\n\nDestinos de projeto:\n  codex       <projeto>/.agents/skills/animattable\n  claude-code <projeto>/.claude/skills/animattable\n\nupdate compara primeiro. Só --apply altera a instalação e cria backup.`);
}

function valueAfter(args, flag) {
  const index = args.indexOf(flag);
  if (index === -1) return null;
  const value = args[index + 1];
  if (!value || value.startsWith('--')) throw new Error(`Informe um valor para ${flag}.`);
  return value;
}

function resolveScope(args) {
  const scope = valueAfter(args, '--scope') ?? 'project';
  if (!['project', 'user'].includes(scope)) throw new Error('Use --scope project ou --scope user.');
  const target = valueAfter(args, '--target');
  return {
    scope,
    scopeRoot: scope === 'project' ? path.resolve(target ?? process.cwd()) : path.resolve(target ?? os.homedir()),
  };
}

function selectedProvider(args, fallback) {
  return valueAfter(args, '--provider') ?? fallback;
}

function locationFor(providerName, scope) {
  const provider = getProvider(providerName);
  return {
    providerName,
    provider,
    scope: scope.scope,
    scopeRoot: scope.scopeRoot,
    destination: destinationFor(provider, scope.scopeRoot, skillName),
  };
}

function printLocation(location) {
  console.log(`Provedor: ${location.provider.label}`);
  console.log(`Escopo: ${location.scope}`);
  console.log(`Base: ${location.scopeRoot}`);
  console.log(`Destino: ${location.destination}`);
}

function detect(args) {
  const scope = resolveScope(args);
  const name = selectedProvider(args, 'all');
  const names = name === 'all' ? providerNames() : [name];
  let missing = false;
  for (const providerName of names) {
    const location = locationFor(providerName, scope);
    const installed = fs.existsSync(location.destination);
    console.log(`${location.provider.label}: ${installed ? 'instalada' : 'não instalada'}`);
    console.log(`Destino: ${location.destination}`);
    missing ||= !installed;
  }
  return missing ? 1 : 0;
}

function install(args) {
  const scope = resolveScope(args);
  const providerName = selectedProvider(args, 'codex');
  if (providerName === 'all') throw new Error('Instale um provedor por vez: codex ou claude-code.');
  const location = locationFor(providerName, scope);
  const dryRun = args.includes('--dry-run');
  if (fs.existsSync(location.destination)) {
    throw new Error(`A instalação já existe em ${location.destination}. Nada foi sobrescrito.`);
  }
  printLocation(location);
  if (dryRun) {
    console.log('Simulação concluída. Nenhum arquivo foi criado.');
    return 0;
  }
  copyProviderSkill({ provider: location.provider, sourceRoot, destination: location.destination });
  console.log(`Instalação concluída para ${location.provider.label}. A estrutura foi copiada; confirme a ativação dentro do provedor.`);
  return 0;
}

function doctor(args) {
  const scope = resolveScope(args);
  const providerName = selectedProvider(args, 'codex');
  if (providerName === 'all') throw new Error('Execute doctor para um provedor por vez.');
  const location = locationFor(providerName, scope);
  printLocation(location);
  const missing = location.provider.requiredEntries.filter((entry) => !fs.existsSync(path.join(location.destination, entry)));
  if (missing.length) {
    console.log('Status: bloqueado');
    console.log(`Ausentes:\n${missing.map((entry) => `- ${entry}`).join('\n')}`);
    return 1;
  }
  console.log('Status: pronto');
  console.log('A estrutura instalada está completa. Isso não prova que a skill foi ativada em uma conversa.');
  return 0;
}

function sourceVersion() {
  return JSON.parse(fs.readFileSync(path.join(sourceRoot, 'package.json'), 'utf8')).version;
}

function printChanges(changes) {
  const total = changes.added.length + changes.changed.length + changes.removed.length;
  console.log(`Arquivos novos: ${changes.added.length}`);
  console.log(`Arquivos alterados: ${changes.changed.length}`);
  console.log(`Arquivos que seriam removidos: ${changes.removed.length}`);
  for (const [label, files] of [['novos', changes.added], ['alterados', changes.changed], ['removidos', changes.removed]]) {
    if (files.length) console.log(`${label}: ${files.slice(0, 12).join(', ')}${files.length > 12 ? ', …' : ''}`);
  }
  return total;
}

function backupDestination(location) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return path.join(location.scopeRoot, '.animattable', 'backups', location.providerName, `${timestamp}-${skillName}`);
}

function update(args) {
  const scope = resolveScope(args);
  const providerName = selectedProvider(args, 'codex');
  if (providerName === 'all') throw new Error('Atualize um provedor por vez.');
  if (args.includes('--dry-run') && args.includes('--apply')) throw new Error('Use --dry-run ou --apply, não os dois.');
  const location = locationFor(providerName, scope);
  if (!fs.existsSync(location.destination)) throw new Error(`Não há instalação para atualizar em ${location.destination}. Use install primeiro.`);

  printLocation(location);
  const manifest = readInstalledManifest(location.destination);
  console.log(`Versão instalada: ${manifest?.version ?? 'desconhecida'}`);
  console.log(`Versão da fonte local: ${sourceVersion()}`);
  const changes = compareProviderSkill({ provider: location.provider, sourceRoot, destination: location.destination });
  const total = printChanges(changes);
  if (!total) {
    console.log('Status: já atualizada. Nenhum arquivo foi alterado.');
    return 0;
  }
  if (!args.includes('--apply')) {
    console.log('Status: alterações pendentes. Nenhum arquivo foi alterado. Revise o resumo e repita com --apply para criar backup e atualizar.');
    return 0;
  }

  const backup = backupDestination(location);
  const staging = path.join(path.dirname(location.destination), `.${skillName}-staging-${process.pid}-${Date.now()}`);
  fs.mkdirSync(path.dirname(backup), { recursive: true });
  fs.cpSync(location.destination, backup, { recursive: true });
  try {
    copyProviderSkill({ provider: location.provider, sourceRoot, destination: staging });
    fs.rmSync(location.destination, { recursive: true, force: true });
    fs.renameSync(staging, location.destination);
  } catch (error) {
    fs.rmSync(staging, { recursive: true, force: true });
    if (!fs.existsSync(location.destination)) fs.cpSync(backup, location.destination, { recursive: true });
    throw error;
  }
  console.log(`Status: atualizada. Backup recuperável: ${backup}`);
  return 0;
}

function main() {
  const [command = 'help', ...args] = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h') || command === 'help') {
    usage();
    return 0;
  }
  if (command === 'detect') return detect(args);
  if (command === 'install') return install(args);
  if (command === 'doctor') return doctor(args);
  if (command === 'update') return update(args);
  throw new Error(`Comando desconhecido: ${command}. Use animattable help.`);
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`Erro: ${error.message}`);
  process.exitCode = 1;
}
