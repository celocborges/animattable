import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const commonEntries = ['SKILL.md', 'reference', 'scripts'];

export const providers = {
  codex: {
    label: 'Codex',
    pathParts: ['.agents', 'skills'],
    sourceEntries: [...commonEntries, 'agents'],
    requiredEntries: [
      'SKILL.md',
      'agents/openai.yaml',
      'reference/routing.md',
      'reference/technology-selection.md',
      'scripts/context.mjs',
      'scripts/doctor-motion.mjs',
    ],
    renderSkill: (content) => content,
  },
  'claude-code': {
    label: 'Claude Code',
    pathParts: ['.claude', 'skills'],
    sourceEntries: commonEntries,
    requiredEntries: [
      'SKILL.md',
      'reference/routing.md',
      'reference/technology-selection.md',
      'scripts/context.mjs',
      'scripts/doctor-motion.mjs',
    ],
    renderSkill: (content) => content
      .replaceAll('<base-da-skill>', '${CLAUDE_SKILL_DIR}')
      .replaceAll('<diretório-da-skill>', '${CLAUDE_SKILL_DIR}'),
  },
};

export function providerNames() {
  return Object.keys(providers);
}

export function getProvider(name) {
  const provider = providers[name];
  if (!provider) throw new Error(`Provedor desconhecido: ${name}. Use codex ou claude-code.`);
  return { name, ...provider };
}

export function destinationFor(provider, scopeRoot, skillName) {
  return path.join(scopeRoot, ...provider.pathParts, skillName);
}

export function copyProviderSkill({ provider, sourceRoot, destination }) {
  fs.mkdirSync(destination, { recursive: true });
  for (const entry of provider.sourceEntries) {
    const source = path.join(sourceRoot, entry);
    const target = path.join(destination, entry);
    if (entry === 'SKILL.md') {
      fs.writeFileSync(target, provider.renderSkill(fs.readFileSync(source, 'utf8')), 'utf8');
      continue;
    }
    fs.cpSync(source, target, { recursive: true });
  }
  const packageJson = JSON.parse(fs.readFileSync(path.join(sourceRoot, 'package.json'), 'utf8'));
  fs.writeFileSync(path.join(destination, '.animattable-manifest.json'), `${JSON.stringify({
    name: packageJson.name,
    version: packageJson.version,
    provider: provider.name,
    installedAt: new Date().toISOString(),
  }, null, 2)}\n`, 'utf8');
}

function walkFiles(directory, prefix = '') {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relative = path.join(prefix, entry.name);
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory() ? walkFiles(absolute, relative) : [relative];
  });
}

function digest(content) {
  return crypto.createHash('sha256').update(content).digest('hex');
}

function desiredFiles(provider, sourceRoot) {
  const files = new Map();
  for (const entry of provider.sourceEntries) {
    const source = path.join(sourceRoot, entry);
    if (entry === 'SKILL.md') {
      files.set(entry, provider.renderSkill(fs.readFileSync(source, 'utf8')));
      continue;
    }
    for (const relative of walkFiles(source, entry)) {
      files.set(relative, fs.readFileSync(path.join(sourceRoot, relative)));
    }
  }
  return files;
}

export function compareProviderSkill({ provider, sourceRoot, destination }) {
  const desired = desiredFiles(provider, sourceRoot);
  const installed = new Map(
    walkFiles(destination)
      .filter((relative) => relative !== '.animattable-manifest.json')
      .map((relative) => [relative, fs.readFileSync(path.join(destination, relative))]),
  );
  const added = [];
  const changed = [];
  const removed = [];
  for (const [relative, content] of desired) {
    if (!installed.has(relative)) added.push(relative);
    else if (digest(content) !== digest(installed.get(relative))) changed.push(relative);
  }
  for (const relative of installed.keys()) {
    if (!desired.has(relative)) removed.push(relative);
  }
  return { added: added.sort(), changed: changed.sort(), removed: removed.sort() };
}

export function readInstalledManifest(destination) {
  const manifest = path.join(destination, '.animattable-manifest.json');
  if (!fs.existsSync(manifest)) return null;
  try {
    return JSON.parse(fs.readFileSync(manifest, 'utf8'));
  } catch {
    return null;
  }
}
