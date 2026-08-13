# Transition

Implemente continuidade entre dois estados, painéis, layouts ou rotas.

1. Mapeie origem, destino, elemento compartilhado quando houver, foco e estado de erro/cancelamento.
2. Preserve a ação da pessoa: uma nova ação deve interromper ou substituir a anterior de forma segura.
3. Não bloqueie navegação para exibir coreografia não essencial.
4. Use View Transitions ou técnica equivalente quando a continuidade for o propósito e houver fallback confiável.
5. Verifique foco, histórico, back/forward, reduced motion e repetição rápida.

Declare o estado final como fonte de verdade; a animação nunca pode ser a única forma de alcançar esse estado.
