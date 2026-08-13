# Scroll

Use scroll motion somente quando a rolagem explicar progresso, relação espacial ou narrativa.

1. Defina entrada, saída, faixa de progresso e conteúdo que não pode ficar oculto.
2. Preserve scroll nativo; não capture, bloqueie ou substitua a rolagem por espetáculo.
3. Use `IntersectionObserver` para revelar ou pausar trabalho quando aplicável.
4. Forneça fallback sem scroll-linked animation e caminho reduced motion.
5. Meça em mobile e desktop; scroll é input contínuo, não autorização para trabalho contínuo ilimitado.

Evite parallax decorativo sem função. Não implemente se a relação não puder ser explicada em uma frase.
