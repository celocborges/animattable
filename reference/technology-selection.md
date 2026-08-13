# Seleção de tecnologia de motion

Leia este arquivo antes de adicionar uma biblioteca, criar uma timeline ou aceitar scroll customizado.

## Ordem de decisão

1. Escreva o propósito e o estado final da interação.
2. Verifique o runtime e as dependências existentes com `context.mjs` e leia `MOTION.md`.
3. Comece por CSS para transições declarativas e WAAPI para controle/cancelamento localizado.
4. Reutilize Motion quando o projeto já o tiver ou quando o caso for UI orientada a componentes, presença, layout ou gesto.
5. Escolha GSAP somente para timeline, sincronismo ou plugin específico que simplifique uma coreografia complexa.
6. Considere View Transitions para continuidade entre páginas ou estados, com fallback para navegadores sem suporte.
7. Considere Lenis, Rive ou 3D somente após justificar o benefício, o orçamento e o fallback.

## Matriz de decisão

| Sinal do pedido | Escolha inicial | Escalar somente se | Evitar |
|---|---|---|---|
| hover, foco, clique, sucesso ou erro | CSS | precisar cancelar/encadear por JavaScript | GSAP para um único estado curto |
| progresso de tarefa, presença ou layout React | Motion existente | layout compartilhado ou sequência extrapolar o componente | duplicar Motion e GSAP pelo mesmo efeito |
| dois ou mais beats sincronizados | GSAP timeline | a sequência tiver função narrativa clara | delays em cascata sem relação com conteúdo |
| rota, galeria ou item que muda de lugar | View Transitions ou Motion | o elemento compartilhado exigir FLIP avançado | travar navegação para mostrar efeito |
| scroll como narrativa | IntersectionObserver/CSS | pin, scrub ou sincronismo realmente forem necessários | capturar wheel, touch ou scrollbar sem motivo |
| vector com estados produzidos por design | Rive | houver contrato de estado e fallback | guardar estado de negócio apenas no `.riv` |
| cena espacial | alternativa estática | 3D for essencial ao entendimento | WebGL apenas para decoração |

## Guardrails por tecnologia

### CSS / WAAPI

- Animar propriedades de composição quando isso atender o efeito.
- Não usar `transition: all`.
- Não deixar conteúdo essencial com `opacity: 0` aguardando um script.
- Em WAAPI, cancelar/limpar animações substituídas e manter o estado final no DOM.

### Motion

- Integrar animação à fonte de verdade do componente.
- Garantir saída, interrupção e foco ao usar presença.
- Evitar transformar cada elemento de uma página em `motion.*` sem propósito.

### GSAP

- Registrar e carregar apenas plugins necessários.
- Usar contexto/cleanup do runtime adotado para desfazer timelines e listeners.
- Exigir storyboard para timeline, ScrollTrigger, Flip, SVG path/morph ou drag/inércia.
- Tratar ScrollSmoother e efeitos contínuos como risco adicional de acessibilidade e desempenho.

### View Transitions

- Garantir que navegação, foco, histórico e dados continuem corretos sem animação.
- Oferecer fallback sem a API e reduzir/desativar motion com `prefers-reduced-motion` quando solicitado pelo sistema.

### Lenis, Rive e 3D

- Adicionar somente após um teste pequeno e mensurável no projeto real.
- Definir fallback estático/DOM, comportamento em aba oculta e limite de carga antes da implementação completa.
- Registrar a decisão em `MOTION.md` e no contrato da superfície.

## Como reportar a escolha

Informe sempre:

1. tecnologia escolhida e por quê;
2. tecnologias descartadas e por quê;
3. dependência nova, se houver;
4. fallback e estratégia de `prefers-reduced-motion`;
5. evidência executada no browser e lacunas de validação.
