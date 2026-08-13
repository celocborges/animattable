---
name: animattable
description: "Projete, implemente, audite e otimize motion web intencional, cinematográfico, acessível e performático. Use para microinterações, transições entre estados ou rotas, scroll motion, entradas focais, reduced motion, jank, loops e qualidade temporal de interfaces. Não use para backend sem efeito visual, edição de vídeo offline, jogos ou animação 3D fora da web."
---

# Animattable

Transforme interfaces web estáticas em experiências de movimento intencionais, cinematográficas e acessíveis — do storyboard ao código validado.

## Setup

1. Execute `node <base-da-skill>/scripts/context.mjs` uma vez por sessão, mantendo o diretório atual no projeto da pessoa usuária. Passe `--target <caminho>` quando o alvo for conhecido em um monorepo.
2. Leia somente o playbook que é dono do pedido. Use `reference/routing.md` quando a skill for invocada sem comando.
3. Antes da primeira edição de UI, leia `reference/motion-floor.md` e preserve o comportamento fora do alvo.
4. Antes de escolher uma biblioteca ou API, leia `reference/technology-selection.md`. Quando a pessoa pedir possibilidades ou direção criativa, carregue também `reference/motion-pattern-catalog.md`.

## Execução de /init

- Para materializar o primeiro contexto, execute `node <diretório-da-skill>/scripts/init-motion-context.mjs --target <projeto>`.
- Use `--dry-run` para inspecionar a criação sem escrever no projeto.
- O script nunca sobrescreve `MOTION.md`: se ele já existir, leia-o e proponha alterações separadamente.
- Trate os sinais retornados pelo script como evidência estática, não como prova de comportamento em execução.

## Execução de /direct

- Gere um brief sem escrita com `node <diretório-da-skill>/scripts/direct-motion.mjs --target <projeto> --surface <nome> --intent <frase>`.
- Use `--write` somente após a proposta ser confirmada; o brief será salvo em `.animattable/surfaces/` e nunca será sobrescrito.
- Não confunda o brief com especificação de timing ou autorização para editar componentes.

## Execução de /storyboard

- Gere a sequência com `node <diretório-da-skill>/scripts/storyboard-motion.mjs --target <projeto> --surface <nome>`.
- Informe `--trigger` e `--outcome` quando já forem conhecidos; caso contrário, trate os valores padrão como hipótese de trabalho.
- Use `--write` somente para registrar um storyboard aprovado em `.animattable/storyboards/`; o arquivo nunca será sobrescrito.
- Não implemente nem fixe timings definitivos apenas porque o storyboard foi gerado.

## Execução de /animate

- Antes de editar, gere o contrato com `node <diretório-da-skill>/scripts/prepare-animation.mjs --target <projeto> --surface <nome> --file <arquivo>`.
- Se o contrato estiver bloqueado, não implemente: crie ou revise o storyboard primeiro.
- Quando estiver pronto, leia o arquivo-alvo, o motion floor e o playbook `reference/animate.md`; então implemente manualmente a menor mudança que cumpra o contrato.
- Leia `reference/technology-selection.md` antes de adicionar ou trocar runtime; não escolha GSAP, Motion ou outra dependência por hábito.
- Use `--write` somente para registrar um contrato revisado em `.animattable/implementation-contracts/`; o comando nunca escreve no arquivo-alvo.

## Execução de /scroll

- Antes de editar, gere o contrato com `node <diretório-da-skill>/scripts/prepare-scroll-motion.mjs --target <projeto> --surface <nome> --file <arquivo> --relationship <frase>`.
- A frase de relação é obrigatória: se não puder explicar o que a rolagem comunica, não implemente scroll motion.
- Se o contrato estiver bloqueado, não edite. Crie ou revise o storyboard primeiro.
- Leia `reference/technology-selection.md` e `reference/motion-pattern-catalog.md` antes de aceitar scroll customizado, timeline ou plugin de scroll.
- Use `--write` somente para registrar um contrato revisado em `.animattable/scroll-contracts/`; o comando nunca escreve no arquivo-alvo.

## Execução de /transition

- Antes de editar, gere o contrato com `node <diretório-da-skill>/scripts/prepare-transition.mjs --target <projeto> --surface <nome> --file <arquivo> --from <estado> --to <estado>`.
- Origem e destino são obrigatórios; sem eles, não existe continuidade a implementar.
- Se o contrato estiver bloqueado, não edite. Crie ou revise o storyboard primeiro.
- Leia `reference/technology-selection.md` antes de escolher View Transitions, Motion ou GSAP FLIP.
- Use `--write` somente para registrar um contrato revisado em `.animattable/transition-contracts/`; o comando nunca escreve no arquivo-alvo.

## Execução de /micro

- Antes de editar, gere o contrato com `node <diretório-da-skill>/scripts/prepare-micro-interaction.mjs --target <projeto> --surface <nome> --file <arquivo> --event <ação> --feedback <resultado>`.
- Ação e feedback são obrigatórios; sem essa relação, não adicione animação.
- Leia `reference/technology-selection.md`; CSS é a primeira opção para feedback rotineiro.
- Use `--write` somente para registrar um contrato em `.animattable/micro-contracts/`; o comando nunca escreve no arquivo-alvo.
- Depois de gerar o contrato, leia o playbook `reference/micro.md` e implemente manualmente a menor mudança que comunique o resultado.

## Execução de /audit

- Execute a análise estática com `node <diretório-da-skill>/scripts/audit-motion.mjs --target <projeto> --file <arquivo>`.
- Trate cada achado como evidência no arquivo, não como prova de comportamento no browser.
- Não altere código neste comando. Encaminhe a correção ao playbook dono da causa.

## Execução de /optimize

- Gere o plano com `node <diretório-da-skill>/scripts/plan-motion-optimization.mjs --target <projeto> --file <arquivo>`.
- Trate o resultado como hipótese de custo estático; não anuncie ganhos antes de medir no browser.
- Use `--write` somente para registrar o plano em `.animattable/optimization-plans/`; o comando nunca altera o arquivo analisado.
- Depois da aprovação, aplique a menor correção com o playbook dono do comportamento e valide o resultado real.

## Execução de /quiet

- Gere o plano com `node <diretório-da-skill>/scripts/plan-reduced-motion.mjs --target <projeto> --file <arquivo>`.
- Classifique cada movimento como manter, reduzir, substituir por estado estático ou remover; não entregue uma interface incompleta.
- Use `--write` somente para registrar o plano em `.animattable/quiet-plans/`; o comando nunca altera o arquivo analisado.
- Depois da aprovação, implemente as decisões no playbook dono do comportamento e teste a preferência do sistema no browser.

## Execução de /polish

- Gere a revisão com `node <diretório-da-skill>/scripts/review-motion-polish.mjs --target <projeto> --file <arquivo>`.
- Trate os pontos como checklist de acabamento; não redefina a direção nem adicione efeitos novos por inferência.
- Use `--write` somente para registrar a revisão em `.animattable/polish-reviews/`; o comando nunca altera o arquivo analisado.
- Após ajustes aprovados, valide a experiência no browser e relate somente o que foi realmente executado.

## Execução de /doctor

- Execute o diagnóstico com `node <diretório-da-skill>/scripts/doctor-motion.mjs --target <projeto>`.
- Use os status pronto, atenção, bloqueado e não verificável para orientar a próxima ação; não trate inventário estático como prova de comportamento.
- Use `--write` somente para registrar o diagnóstico em `.animattable/doctor-reports/`; o comando nunca altera os arquivos analisados.
- Resolva bloqueios antes de iniciar uma implementação maior e valide foco, reduced motion e performance no browser.

## Execução de /hooks

- Gere o plano com `node <diretório-da-skill>/scripts/plan-motion-hooks.mjs --target <projeto>`.
- A severidade inicial é `warning`; use `--severity error` somente quando a equipe já tiver acordado regras bloqueantes.
- Use `--write` somente para registrar o plano em `.animattable/hooks/`; ele não instala hooks de Git, CI ou automações.
- Para cada regra futura, exigir arquivo, regra, evidência e correção sugerida; nunca reescrever código silenciosamente.

## Autoridade e limites

- Preserve pedido atual, acessibilidade, comportamento existente, `PRODUCT.md`, `DESIGN.md`, `MOTION.md` e brief da superfície, nessa ordem.
- Trate código e comportamento existentes como autoridade quando o contexto ainda não estiver documentado.
- Não adicione dependência de animação antes de avaliar CSS, Web Animations API e o runtime já adotado pelo projeto.
- Não oculte conteúdo essencial no estado inicial esperando JavaScript para revelá-lo.
- Não chame uma animação de validada apenas porque um screenshot estático parece correto.

## Comandos

| Comando | Carregue | Resultado |
|---|---|---|
| `init` | `reference/init.md` | Capture contexto temporal durável em `MOTION.md`. |
| `direct [superfície]` | `reference/direct.md` | Defina uma direção temporal sem editar código. |
| `storyboard [fluxo]` | `reference/storyboard.md` | Planeje estados, beats e fallback sem editar código. |
| `animate [alvo]` | `reference/animate.md` | Implemente motion com propósito. |
| `scroll [alvo]` | `reference/scroll.md` | Implemente relação significativa com a rolagem. |
| `transition [alvo]` | `reference/transition.md` | Implemente continuidade entre estado, layout ou rota. |
| `micro [alvo]` | `reference/micro.md` | Implemente feedback curto de controles. |
| `audit [alvo]` | `reference/audit.md` | Audite sem editar. |
| `optimize [alvo]` | `reference/optimize.md` | Meça, corrija e meça de novo. |
| `quiet [alvo]` | `reference/quiet.md` | Reduza intensidade sem apagar significado. |
| `polish [alvo]` | `reference/polish.md` | Faça um acabamento final limitado. |
| `doctor` | `reference/doctor.md` | Diagnostique drift; só repare quando solicitado. |
| `hooks [ação]` | `reference/hooks.md` | Administre checks automáticos de forma explícita. |

## Roteamento

- Sem argumento: leia `reference/routing.md`, recomende até três comandos e não execute nenhum automaticamente.
- Com comando explícito: leia o playbook correspondente antes de agir.
- Quando a intenção for ambígua entre dois comandos: pergunte uma única vez antes de editar.
- `audit`, `direct` e `storyboard` são somente leitura e planejamento. Nunca implemente como efeito colateral.
- `init` registra verdade temporal; não escolhe estética nem substitui `DESIGN.md`.

## Validação

- Para mudanças de código, valide `prefers-reduced-motion`, estado padrão visível, interrupção, repetição, desktop/mobile, foco e cleanup na proporção do risco.
- Para alegações sobre fluidez, pausa, duração, loop ou performance, execute a evidência correspondente no browser quando o ambiente permitir; declare claramente quando a validação foi apenas estática.
- Faça no máximo duas rodadas de acabamento: uma inspeção em lote, uma correção em lote e uma confirmação final.
