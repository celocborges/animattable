# 03 · Arquitetura de provedores e distribuição local

> Status: primeira implementação local
> Data: 13 de agosto de 2026

## Decisão

A Animattable terá uma fonte única de comportamento na raiz do pacote:

```text
SKILL.md
reference/
scripts/
```

`providers/` contém apenas regras de destino e pequenas adaptações de compatibilidade. Nenhum playbook de motion será duplicado por provedor.

## Provedores implementados

| Provedor | Instalação por projeto | Instalação pessoal | Arquivos entregues |
|---|---|---|---|
| Codex | `.agents/skills/animattable/` | `~/.agents/skills/animattable/` | skill, metadados OpenAI, referências e scripts |
| Claude Code | `.claude/skills/animattable/` | `~/.claude/skills/animattable/` | skill, referências e scripts |

No Claude Code, o adaptador troca os marcadores genéricos de diretório por `${CLAUDE_SKILL_DIR}` no `SKILL.md` instalado. Isso permite que os scripts sejam encontrados independentemente do local em que a skill foi instalada. Os demais conteúdos permanecem idênticos à fonte.

## Contrato da CLI

```bash
animattable detect --provider all
animattable install --provider codex --scope project
animattable install --provider claude-code --scope user
animattable doctor --provider codex
```

- `project` é o escopo padrão.
- `codex` é o provedor padrão para `install` e `doctor`.
- `detect --provider all` compara os dois destinos sem escrever.
- `install` não sobrescreve uma cópia existente.
- `--dry-run` descreve o destino sem criar arquivos.

## Limites desta etapa

- Nenhuma instalação foi realizada em perfil pessoal, projeto externo, Codex ou Claude Code reais.
- Ainda não existe `update`; ele exigirá comparação de versão, backup e autorização explícita para alterar uma instalação.
- Não há publicação no npm, GitHub ou marketplace.
- Não há suporte declarado a Cursor, Copilot, Gemini ou outros ambientes até consultar e testar seus formatos oficiais.

## Validação exigida

Cada adaptador deve ser testado em pasta temporária para confirmar destino, arquivos copiados, adaptação do `SKILL.md`, ausência da suíte de testes e proteção contra sobrescrita. Essa validação comprova a estrutura criada pela CLI, não a ativação da skill dentro de uma conversa do provedor.
