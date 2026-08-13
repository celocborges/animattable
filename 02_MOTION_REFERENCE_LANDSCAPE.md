# 02 · Panorama de referências para motion web

> Status: fundação de repertório técnico da Animattable
> Data da pesquisa: 13 de agosto de 2026
> Escopo: motion web de produto e marca. Não cobre vídeo offline, jogos completos ou animação 3D decorativa sem objetivo de interface.

## 1. Decisão

A Animattable não será uma skill de uma biblioteca. Ela selecionará a menor tecnologia capaz de produzir a experiência desejada, preservando acessibilidade, continuidade de estado e orçamento de desempenho.

O GSAP é uma referência central para coreografia, sequências, scroll e SVG; não é o padrão automático de implementação. CSS, Web Animations API (WAAPI) e recursos nativos continuam sendo a primeira escolha quando resolvem o problema com menos custo e dependências.

## 2. Taxonomia de motion

| Camada | O que resolve | Exemplos | Limite da Animattable |
|---|---|---|---|
| Estado local | Feedback curto e previsível | hover, pressão, loading, sucesso, erro | Não usar loop para esconder falta de feedback real. |
| Continuidade | Manter orientação entre estados | modal, aba, filtro, rota, item compartilhado | O estado final e o foco vencem a animação. |
| Narrativa | Ordenar atenção e revelar relações | hero, capítulo, sequência editorial | Cada beat precisa justificar seu lugar. |
| Scroll | Comunicar progresso ou relação espacial | pin limitado, progresso de história, reveal contextual | Scroll continua nativo e conteúdo continua acessível. |
| Vetor interativo | Tornar uma ilustração um componente | mascote, controle visual, explicação de sistema | Exigir contrato de estados com design e desenvolvimento. |
| Cena 3D | Materialidade ou espaço impossível em DOM | produto explorável, visualização espacial | Entrada excepcional, com orçamento de GPU, fallback e revisão de acessibilidade. |

## 3. Ferramentas e posição recomendada

### CSS e Web Animations API

São o caminho padrão para transições declarativas, hover/focus, feedback de controles, entradas locais e casos que precisam de cancelamento explícito sem nova dependência. Preferir propriedades compostas, como `transform` e `opacity`, quando apropriado. Não usar `transition: all`.

### Motion

Indicado para aplicações React, JavaScript e Vue quando o movimento acompanha o estado de componentes: presença, layout, gestos, transições e scroll localizado. É forte para UI de produto porque o modelo de componentes e estado já é central à aplicação.

### GSAP

Indicado quando há uma coreografia temporal explícita: timeline com vários beats, sincronismo entre DOM e SVG, narrativa de scroll, morph/path, FLIP, drag ou cenas com múltiplas relações de tempo. A documentação separa um núcleo de `tween` e `timeline` de plugins opcionais — a Animattable deve importar apenas o que o caso justifica.

Não escolher GSAP para um único hover, um fade de modal ou uma entrada simples que CSS/WAAPI/Motion já resolva.

### View Transitions API

Preferir para continuidade entre DOM states ou páginas quando houver suporte e fallback claro. Ela atende SPA e MPA e permite pular a transição; ainda assim, não substitui manejo correto de foco, histórico e estado carregando/erro.

### Lenis

É uma referência para experiências de scroll mais imersivas e sincronismo entre DOM e WebGL. Não é dependência padrão: antes de adotá-lo, medir input por teclado/touch, foco, âncoras, `prefers-reduced-motion`, custo em dispositivos móveis e necessidade real de scroll customizado.

### Rive

Indicado para ilustrações interativas entregues pelo design como artefatos com estados e transições. Usar somente quando os estados, eventos, acessibilidade e fallback estiverem definidos. Estado de negócio não deve existir apenas dentro do arquivo `.riv`.

### Three.js / React Three Fiber

Indicado para cenas 3D que precisam responder ao estado da aplicação. Exige orçamento de GPU, carregamento progressivo, pausa fora da viewport/aba, alternativa sem WebGL e validação em hardware fraco. Não usar como ornamento por padrão.

## 4. Matriz de seleção rápida

| Se o pedido é... | Comece por | Suba para | Evidência mínima antes de aprovar |
|---|---|---|---|
| feedback de botão, campo ou card | CSS | WAAPI ou Motion | teclado, toque, erro, loading e reduced motion |
| entrada de uma superfície | CSS ou Motion | GSAP se houver sequência real | conteúdo visível sem JavaScript e repetição |
| modal, painel, lista filtrada ou rota | View Transitions / Motion | GSAP FLIP se a continuidade for complexa | foco, cancelamento, back/forward e estado final |
| narrativa editorial ou campanha | GSAP timeline | WebGL somente se necessário | finalidade de cada beat, mobile e fallback |
| scroll ligado a narrativa | CSS/IntersectionObserver | GSAP ScrollTrigger; Lenis somente com motivo | input nativo, âncoras, mobile e reduced motion |
| SVG com percurso, desenho ou morph | CSS/WAAPI para o básico | GSAP quando houver path/morph coreografado | significado alternativo e custo da cena |
| ilustração reativa | DOM/CSS | Rive com contrato de estados | foco, evento equivalente e fallback estático |
| objeto explorável no espaço | imagem/vídeo estático | Three.js / React Three Fiber | orçamento, fallback e teste em hardware limitado |

## 5. Regras que valem para qualquer ferramenta

1. Escrever o propósito do movimento em uma frase antes de escolher a tecnologia.
2. Construir primeiro o estado estático completo; motion é aprimoramento, não condição para revelar conteúdo.
3. Incluir alternativa para `prefers-reduced-motion` que preserve significado, foco e operação.
4. Permitir interrupção: clique repetido, nova navegação, retorno e mudança de estado não podem deixar a interface entre dois estados.
5. Pausar ou remover trabalho contínuo quando a aba ou o elemento não estiver visível, quando aplicável.
6. Medir no browser quando a alegação envolver fluidez, scroll, frames ou custo de renderização.

## 6. Como a pesquisa entra na skill

- `reference/technology-selection.md` contém a árvore prática de escolha de runtime.
- `reference/motion-pattern-catalog.md` organiza padrões por propósito, não por efeito visual.
- `animate`, `scroll`, `transition` e `micro` consultam a seleção antes de editar.
- Um futuro detector poderá alertar, sem bloquear por padrão, para `transition: all`, dependência duplicada de motion, loop contínuo sem pausa, scroll que captura input e conteúdo inicialmente oculto.

## 7. Fontes primárias consultadas

- GSAP Docs — núcleo, timelines, plugins de scroll, SVG, texto, UI e React: <https://gsap.com/docs/v3/>
- Motion Docs — runtimes React, JavaScript e Vue; layout, presença, transições e scroll: <https://motion.dev/docs>
- MDN — View Transition API para SPA e MPA: <https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API>
- Lenis — proposta, escopo e documentação de smooth scroll: <https://lenis.dev/>
- Rive Docs — state machines, transições e runtime web: <https://rive.app/docs/editor/state-machine/state-machine>
- React Three Fiber Docs — renderer React para Three.js: <https://r3f.docs.pmnd.rs/getting-started/introduction>

## 8. Próxima decisão técnica

Não adicionar GSAP, Motion, Lenis, Rive ou Three.js como dependências da Animattable. A skill deve primeiro detectar o runtime já presente no projeto e recomendar uma opção somente quando o contrato de motion justificar seu custo.
