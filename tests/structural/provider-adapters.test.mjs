import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const cli = path.join(root, 'bin', 'animattable.mjs');

function run(args) {
  return spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
}

test('os adaptadores instalam a mesma fonte para Codex e Claude Code nos destinos corretos', (t) => {
  const scopeRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-providers-'));
  t.after(() => fs.rmSync(scopeRoot, { recursive: true, force: true }));

  const preview = run(['detect', '--provider', 'all', '--scope', 'project', '--target', scopeRoot]);
  assert.equal(preview.status, 1);
  assert.match(preview.stdout, /Codex: não instalada/);
  assert.match(preview.stdout, /Claude Code: não instalada/);

  const codexInstall = run(['install', '--provider', 'codex', '--scope', 'project', '--target', scopeRoot]);
  assert.equal(codexInstall.status, 0);
  const codexSkill = path.join(scopeRoot, '.agents', 'skills', 'animattable');
  assert.equal(fs.existsSync(path.join(codexSkill, 'agents', 'openai.yaml')), true);
  assert.match(fs.readFileSync(path.join(codexSkill, 'SKILL.md'), 'utf8'), /<base-da-skill>/);

  const claudeInstall = run(['install', '--provider', 'claude-code', '--scope', 'project', '--target', scopeRoot]);
  assert.equal(claudeInstall.status, 0);
  const claudeSkill = path.join(scopeRoot, '.claude', 'skills', 'animattable');
  const claudeInstructions = fs.readFileSync(path.join(claudeSkill, 'SKILL.md'), 'utf8');
  assert.equal(fs.existsSync(path.join(claudeSkill, 'agents')), false);
  assert.match(claudeInstructions, /\$\{CLAUDE_SKILL_DIR\}\/scripts\/context\.mjs/);
  assert.equal(claudeInstructions.includes('<base-da-skill>'), false);

  const codexDoctor = run(['doctor', '--provider', 'codex', '--scope', 'project', '--target', scopeRoot]);
  const claudeDoctor = run(['doctor', '--provider', 'claude-code', '--scope', 'project', '--target', scopeRoot]);
  assert.equal(codexDoctor.status, 0);
  assert.equal(claudeDoctor.status, 0);
});
