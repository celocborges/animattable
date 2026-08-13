import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('as referências de repertório preservam escolha por contexto, não por biblioteca', () => {
  const landscape = fs.readFileSync(path.join(root, '02_MOTION_REFERENCE_LANDSCAPE.md'), 'utf8');
  const selection = fs.readFileSync(path.join(root, 'reference', 'technology-selection.md'), 'utf8');
  const catalog = fs.readFileSync(path.join(root, 'reference', 'motion-pattern-catalog.md'), 'utf8');

  assert.match(landscape, /não será uma skill de uma biblioteca/i);
  assert.match(landscape, /GSAP/);
  assert.match(landscape, /Motion/);
  assert.match(landscape, /Lenis/);
  assert.match(landscape, /Rive/);
  assert.match(landscape, /React Three Fiber/);
  assert.match(selection, /Comece por CSS/);
  assert.match(selection, /GSAP somente para timeline/i);
  assert.match(selection, /prefers-reduced-motion/);
  assert.match(catalog, /não escolha um efeito apenas porque a ferramenta permite/i);
  assert.match(catalog, /estado estático completo/i);
});
