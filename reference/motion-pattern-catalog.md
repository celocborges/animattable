# Catálogo de padrões de motion

Use este catálogo para escolher um padrão por objetivo. Não escolha um efeito apenas porque a ferramenta permite produzi-lo.

| Padrão | Propósito legítimo | Tecnologia inicial | Exigir antes de implementar | Anti-padrão |
|---|---|---|---|---|
| feedback de ação | confirmar que a interface recebeu a ação | CSS | ação, resultado, erro e loading | pulse contínuo sem trabalho real |
| reveal focal | orientar atenção para conteúdo novo | CSS / Motion | estado estático completo e gatilho | esconder conteúdo até JavaScript executar |
| sequência narrativa | apresentar uma ideia em beats | GSAP timeline | storyboard e função de cada beat | stagger idêntico em toda seção |
| continuidade compartilhada | manter identidade de um item entre estados | View Transitions / Motion | origem, destino, foco e cancelamento | transição que atrasa a navegação |
| layout FLIP | comunicar mudança espacial de elementos | Motion / GSAP Flip | estado final correto e conteúdo estável | animar layout sem relação semântica |
| progresso de scroll | tornar avanço de leitura perceptível | CSS / IntersectionObserver | frase que explique a relação com scroll | parallax decorativo automático |
| seção fixa limitada | comparar ou revelar capítulos de uma história | GSAP ScrollTrigger | duração limitada, escape e mobile | sequestrar a rolagem do usuário |
| desenho/percurso SVG | explicar fluxo, direção ou construção | CSS / WAAPI | alternativa textual/visual | path animado só como enfeite |
| ilustração por estado | tornar um conceito ou controle mais inteligível | Rive | mapa de estados e fallback | estado crítico existir só no arquivo animado |
| ambient motion | dar vida sem disputar atenção | CSS | pausa oculta, intensidade baixa e redução | loops em massa concorrendo com conteúdo |
| cena 3D | explicar forma, espaço ou produto | Three.js/R3F | orçamento, fallback e carregamento | WebGL como fundo decorativo padrão |

## Modos de redução

Para cada padrão, escolha explicitamente um destes modos ao tratar `prefers-reduced-motion`:

- **manter**: mudança rápida e discreta não cria desconforto;
- **reduzir**: diminuir distância, duração ou número de beats;
- **substituir**: usar crossfade, destaque de estado ou mudança estática equivalente;
- **remover**: retirar o movimento quando ele não adiciona significado.

Nunca reduzir a ponto de esconder resultado, foco, erro, carregamento ou continuidade de navegação.
