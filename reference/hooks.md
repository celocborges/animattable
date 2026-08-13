# Hooks

Defina futuros pontos de verificação para CLI, CI ou hooks de git; não instale nem ative automações nesta etapa.

## Pré-implementação

- Ler `MOTION.md`, quando existir.
- Confirmar superfície, intenção e fallback.
- Alertar sobre ausência de comportamento para reduced motion.

## Pré-commit

- Sinalizar conteúdo oculto sem estado inicial estático.
- Sinalizar loops sem pausa ou cleanup.
- Sinalizar animação contínua de layout quando houver alternativa simples.

## CI

- Executar validação estrutural da skill.
- Executar testes comportamentais do projeto consumidor, quando existirem.
- Publicar diagnóstico; falhar só nas regras de severidade acordada.

Os avisos devem trazer arquivo, regra, evidência e correção sugerida. Nunca reescreva código silenciosamente.
