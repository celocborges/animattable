import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = [
  'SKILL.md',
  'agents/openai.yaml',
  'reference/routing.md',
  'reference/motion-floor.md',
  'reference/technology-selection.md',
  'reference/motion-pattern-catalog.md',
  'reference/providers.md',
  'reference/init.md',
  'reference/direct.md',
  'reference/storyboard.md',
  'reference/animate.md',
  'reference/scroll.md',
  'reference/transition.md',
  'reference/micro.md',
  'reference/audit.md',
  'reference/optimize.md',
  'reference/quiet.md',
  'reference/polish.md',
  'reference/doctor.md',
  'reference/hooks.md',
  'reference/motion-template.md',
  'scripts/context.mjs',
  'scripts/init-motion-context.mjs',
  'scripts/direct-motion.mjs',
  'scripts/storyboard-motion.mjs',
  'scripts/prepare-animation.mjs',
  'scripts/prepare-scroll-motion.mjs',
  'scripts/prepare-transition.mjs',
  'scripts/prepare-micro-interaction.mjs',
  'scripts/audit-motion.mjs',
  'scripts/plan-motion-optimization.mjs',
  'scripts/plan-reduced-motion.mjs',
  'scripts/review-motion-polish.mjs',
  'scripts/doctor-motion.mjs',
  'scripts/plan-motion-hooks.mjs',
  'providers/index.mjs',
];
const missing = required.filter((relative) => !fs.existsSync(path.join(root, relative)));
if (missing.length) throw new Error(`Arquivos obrigatórios ausentes:\n${missing.join('\n')}`);

const skill = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
if (!skill.startsWith('---\nname: animattable\n')) throw new Error('Frontmatter de SKILL.md inválido.');
if (!/reference\/motion-floor\.md/.test(skill)) throw new Error('SKILL.md não carrega o motion floor.');
if (!/`audit`, `direct` e `storyboard` são somente leitura/.test(skill)) throw new Error('Fronteira read-only ausente.');
console.log(`Estrutura válida: ${required.length} arquivos obrigatórios encontrados.`);
