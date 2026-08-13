# Motion floor

Leia imediatamente antes de editar UI. Este é o piso de qualidade; ele não escolhe a direção criativa.

## Verifique

- Mantenha conteúdo essencial visível e utilizável no estado padrão.
- Implemente um caminho `prefers-reduced-motion` que preserve feedback e significado.
- Pause loops não essenciais em aba oculta e, quando aplicável, fora da tela.
- Preserve foco, teclado e operação por toque durante transições.
- Faça entradas e saídas interrompíveis; não deixe um estado intermediário quebrado.
- Limpe `requestAnimationFrame`, timers, observers, listeners e contextos na desmontagem.
- Prefira `transform` e `opacity` para alterações de rotina; meça qualquer exceção de layout, blur, filtro, canvas ou shader.
- Use `will-change` apenas durante período conhecido de animação.
- Verifique repetição, desktop, mobile e reduced motion antes de declarar pronto.

## Recuse por padrão

- Um mesmo fade-and-rise em todas as seções.
- Loop decorativo infinito sem pausa, controle ou razão de produto.
- Scroll hijacking ou smooth scroll forçado.
- Conteúdo que só aparece se JavaScript executar.
- Bounce ou elastic easing usado por reflexo.
- Autoplay de áudio sem gesto explícito.
- Dependência nova quando o runtime atual, CSS ou WAAPI resolvem o problema.
- Screenshot estático como única prova de uma alegação temporal.
