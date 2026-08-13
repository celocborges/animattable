#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const names = ['PRODUCT.md', 'DESIGN.md', 'MOTION.md'];
const args = process.argv.slice(2);
const targetIndex = args.indexOf('--target');
const target = targetIndex >= 0 ? args[targetIndex + 1] : null;

if (targetIndex >= 0 && !target) {
  process.stderr.write('Uso: context.mjs [--target <caminho>]\n');
  process.exit(1);
}

const cwd = process.cwd();
const candidate = target ? path.resolve(cwd, target) : cwd;
const projectRoot = fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()
  ? candidate
  : path.dirname(candidate);
const files = Object.fromEntries(names.map((name) => {
  const filePath = path.join(projectRoot, name);
  return [name, fs.existsSync(filePath) ? path.relative(cwd, filePath) || name : null];
}));

process.stdout.write(`${JSON.stringify({
  projectRoot,
  target: target || null,
  files,
  directives: {
    motionContext: files['MOTION.md'] ? 'present' : 'missing',
    designContext: files['DESIGN.md'] ? 'present' : 'missing',
    productContext: files['PRODUCT.md'] ? 'present' : 'missing',
  },
}, null, 2)}\n`);
