# Provedores e distribuição local

Este arquivo é para manutenção da distribuição, não para a execução cotidiana da skill.

| Provedor | Destino de projeto | Destino pessoal | Adaptação necessária |
|---|---|---|---|
| Codex | `.agents/skills/animattable/` | `~/.agents/skills/animattable/` | Copiar `SKILL.md`, `agents/`, `reference/` e `scripts/`. |
| Claude Code | `.claude/skills/animattable/` | `~/.claude/skills/animattable/` | Copiar `SKILL.md`, `reference/` e `scripts/`; substituir os marcadores de diretório da skill por `${CLAUDE_SKILL_DIR}`. |

## Regras de manutenção

1. `SKILL.md`, `reference/` e `scripts/` na raiz são a única fonte de verdade.
2. Não editar uma cópia instalada para corrigir comportamento; corrigir a fonte e gerar nova instalação em outro destino de teste.
3. Não incluir `tests/`, documentos de decisão numerados, pacote npm ou arquivos Git na cópia instalada.
4. Não sobrescrever uma instalação existente. `update` compara primeiro e só altera com `--apply`, depois de criar backup recuperável.
5. Validar cada provedor em diretório temporário antes de declarar compatibilidade.

## Comandos locais

```bash
npx animattable install --provider codex
npx animattable install --provider claude-code
npx animattable detect --provider all
npx animattable update --provider codex
npx animattable update --provider codex --apply
```

Use `--scope user` para o perfil pessoal e `--target <diretório>` para instalar ou testar uma base diferente. Use `--dry-run` antes da primeira cópia.

`update` nesta etapa compara a instalação com a fonte local do pacote em execução. Ele ainda não consulta npm, GitHub ou marketplace.
