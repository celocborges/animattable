# Optimize

Melhore desempenho de motion existente sem mudar sua intenção visual.

1. Identifique propriedades, gatilhos e frequência de atualização.
2. Priorize layout/reflow, pintura extensa, listeners de scroll, JavaScript por frame, mídia e timers sem pausa.
3. Prefira `transform` e `opacity` quando isso preservar a leitura.
4. Pause loops e observers em aba oculta e remova listeners, timers e observers no cleanup.

Não introduza biblioteca nova por uma otimização pequena, não use `will-change` como remédio permanente e não alegue ganho de performance sem evidência. Entregue causa, mudança, risco visual, validação e medições disponíveis.
