# Audit

Avalie a qualidade temporal da interface sem alterar código.

1. Localize entradas, saídas, trocas de estado, scroll, loops e carregamentos.
2. Compare o comportamento normal com `prefers-reduced-motion: reduce`.
3. Verifique foco, teclado, leitura, interrupção, conteúdo inicial, aba inativa e dispositivos lentos.
4. Classifique cada achado como `crítica`, `alta`, `média` ou `baixa` e proponha a menor correção eficaz.

Use uma tabela com severidade, local, evidência, impacto e correção recomendada. Falha crítica inclui conteúdo ou foco bloqueado, reduced motion incompleto, jank perceptível ou transição que impede a ação. Não implemente correções: encaminhe para `animate`, `optimize`, `quiet` ou `polish`.
