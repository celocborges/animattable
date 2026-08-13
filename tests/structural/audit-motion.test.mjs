import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('audit relata evidência estática sem modificar o arquivo', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'animattable-audit-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  const sourcePath = path.join(project, 'Hero.css');
  const source = `.hero { opacity: 0; transition: all 300ms; will-change: transform; animation: drift 4s infinite; }\n`;
  fs.writeFileSync(sourcePath, source);

  const output = execFileSync(process.execPath, [
    'scripts/audit-motion.mjs', '--target', project, '--file', 'Hero.css',
  ], { cwd: root, encoding: 'utf8' });
  assert.match(output, /Loop infinito declarado/);
  assert.match(output, /Transição aplicada a todas as propriedades/);
  assert.match(output, /Conteúdo com opacidade zero detectado/);
  assert.match(output, /Reduced motion não encontrado neste arquivo/);
  assert.match(output, /somente leitura/);
  assert.equal(fs.readFileSync(sourcePath, 'utf8'), source);
});
