# 04 · Sistema de atualização segura

> Status: atualização local com simulação, comparação e backup
> Data: 13 de agosto de 2026

## Contrato

`animattable update` nunca altera uma instalação por padrão. Primeiro ele compara a skill instalada com a fonte do pacote local em execução e informa arquivos novos, alterados e que seriam removidos.

Para aplicar a atualização, a pessoa executa explicitamente:

```bash
animattable update --provider codex --apply
```

## Sequência de segurança

1. Confirmar que há uma instalação no destino do provedor.
2. Ler o manifesto de instalação, se ele existir, e informar sua versão.
3. Comparar a instalação com a fonte atual, ignorando o manifesto gerado.
4. Sem `--apply`, encerrar sem escrita.
5. Com `--apply`, copiar a instalação inteira para `.animattable/backups/<provedor>/<data>-animattable/`.
6. Preparar a nova cópia em uma pasta temporária irmã do destino.
7. Substituir a instalação somente depois que a cópia temporária estiver pronta.
8. Se ocorrer erro depois do backup e o destino deixar de existir, restaurar a cópia de backup.

## Limites atuais

- A origem ainda é a cópia local do pacote; não existe consulta de versão remota.
- O backup é recuperável como uma pasta, mas ainda não há comando `rollback` dedicado.
- Arquivos manuais adicionados dentro da pasta instalada aparecem como “seriam removidos”; a pessoa deve revisar o resumo antes de usar `--apply`.
- A atualização estrutural não comprova que o provedor carregou a versão nova em uma conversa já aberta.

## Evolução posterior

Antes de publicar no npm, adicionar resolução de versão remota, verificação de integridade, notas de mudança e `rollback` explícito. Nenhuma dessas ações deve ocorrer silenciosamente.
