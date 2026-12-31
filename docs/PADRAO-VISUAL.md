# Padrão visual do jogo

Guerras Cormyrianas é **um jogo só, com aventuras diferentes**. Quem sai de uma aventura e entra em outra tem de reconhecer cada botão. A história, o mapa, as tropas e até o ritmo podem mudar. A tela, não.

O modelo é a tela do tutorial, A Marcha de Ferro. Em caso de dúvida, abra o tutorial e faça igual.

## A regra
1. **Aventura nova não traz folha de estilo.** Um pacote em `campanhas/` tem dados, textos e arte. Nenhum `.css`, nenhuma cor escrita à mão.
2. **Tela de mapa se monta com as peças de `js/ui-mesa.js`.** Não copie a peça: chame. Se ela não basta, melhore a peça, e todas as aventuras ganham.
3. **O resto vem do kit** (`css/kit.css`, amostras em `docs/kit-ui.html`): painel, cartão de pergaminho, botão, aba, barra, retrato, dica.
4. **O que só uma aventura tem** (por exemplo, as abas Obras e Tropa dos Goblins) usa as mesmas cores, fontes e molduras.
5. Ao terminar, `node testes/padrao.js`. Ele abre todas as aventuras e compara uma com a outra.

## Onde fica cada coisa no mapa
| Lugar | O que mostra | Peça |
|---|---|---|
| Alto, à esquerda | Contadores: ícone, número e **sempre uma palavra embaixo** ("+65 por dia", "Esperança") | `MESA.recurso` |
| Alto, à direita | Data, depois Diário, Ajuda e Menu, nesta ordem | `MESA.montar({ data, menu })` |
| Coluna da esquerda, em cima | Exércitos: retrato com o nível, nome, vigor, ordem atual e tropas. O escolhido abre inteiro; se houver muitos, os outros ficam em uma linha | `.ex-card` |
| Coluna da esquerda, embaixo | Botões das telas, **com nome escrito**, e um selo quando há o que fazer lá | `MESA.atalho` |
| Coluna da direita, em cima | O objetivo ou a pergunta do momento | `MESA.objetivo` |
| Coluna da direita, no meio | Ficha do lugar: pintura, brasão, nome, de quem é; depois o texto em itálico e os dados | `MESA.cabecalho` |
| Coluna da direita, embaixo | O tempo. **"Encerrar o mês" ou "Encerrar o dia" é o único botão roxo**; "Seguir até algo acontecer" vem embaixo, escuro | `.avancos`, com `data-id` `dia` e `ate` |
| Canto de baixo, junto da coluna direita | Aproximar, afastar, ir ao exército | `MESA.montar({ zoom })` |

## Duas superfícies
- **Noite** (`k-painel`): tudo o que fica sobre o mapa ou a batalha.
- **Pergaminho** (`k-cartao`, `k-painel papel`): o que se lê com calma, como cartas, diário, ajuda e confirmações.

A ficha do lugar fica sobre o mapa, então é noite.

## Botões
- Roxo (`forte`): a ação principal. **Um por grupo.**
- Escuro: as outras ações.
- Redondo: só para o que já é conhecido (fechar, diário, ajuda, menu, zoom), sempre com `rotulo` e dica.
- Botão que não pode ser usado fica apagado e **diz por quê** (`motivo`).

## Cores e letras
Só por variável do kit: `--k-noite`, `--k-ouro`, `--k-ouro-claro`, `--k-roxo`, `--k-tinta`, `--k-papel`, `--k-ganho-noite` e `--k-perda-noite` (sobre fundo escuro), `--k-ganho` e `--k-perda` (sobre pergaminho). Cinzel nos títulos (`--k-titulo`), Inter na interface (`--k-sans`), Alegreya nos textos de história (`--k-texto`).

## Pequenos hábitos que o jogador espera
- Nome de tropa escrito abre a ficha (automático, `UI.vigiarNomes`).
- Número tem dica que explica a conta. Recurso, indicador e atributo de exército abrem ficha ao clicar: `INDICADORES.liga(elemento, id, exId)`, com os textos e as contas de `FRENTE.indicador`.
- Espaço encerra o dia ou o mês. J abre o diário, H a ajuda, Esc o menu.
- No celular: os exércitos à esquerda, as telas à direita, a ficha e o tempo embaixo.

## Montar o mapa de uma aventura nova
Se ela usa um dos dois motores que existem, **não há nada a fazer**: a tela já vem pronta. Se um dia houver um terceiro tipo de campanha:

```js
const m = MESA.pecas();                       // recursos, data, exercitos, objetivo, lugar, avancos, telas
const raiz = MESA.montar(Object.assign(m, { cls: 'minha', fundo: palco, menu: [diario, ajuda, menu], zoom: [mais, menos, centrar] }));
m.recursos.replaceChildren(MESA.recurso({ id: 'ouro', icone: 'ouro', valor: 520, extra: '+65 por dia', dica }));
m.telas.replaceChildren(MESA.atalho({ id: 'leis', icone: 'decreto', texto: 'Leis', acao: () => CENTRAIS.abrir('leis'), dica: 'Atalho: L' }));
MESA.objetivo(m.objetivo, { titulo: 'Próximo objetivo', texto: 'Quem está fazendo isto?', acao });
```

Marca, logo, patentes e pinturas estão em `docs/identidade-visual.md`.

## A ficha nunca prende o mapa
- Escolher um lugar leva-o, com os vizinhos que couberem, para a parte livre da tela (`MESA.livre` e `MESA.enquadrar`).
- O mapa se arrasta até qualquer borda sair de trás das colunas.
- A ficha tem **Recolher**: fica só o alto e a ordem de marcha. Continua recolhida ao trocar de lugar, até o jogador abrir.
- `testes/padrao.js` toca em todos os lugares de todas as aventuras e acusa se algum ficar coberto.

## Ficha do comandante
`TELAS.comandante(id, { onde, esquadroes })` é a única ficha de general do jogo e vale para as duas aventuras: nível, experiência, vigor, bônus, habilidade sempre ativa, poderes com custo e valores do nível, melhorias escolhidas e as que ainda virão. Ela abre pelo retrato (`TELAS.retratoAbre`): no cartão do exército, na aba Tropa e na batalha. No celular o cartão é só o retrato, então o primeiro toque escolhe o exército e o segundo abre a ficha. Os dados vêm de `GENERAIS`; aventura nova não precisa escrever nada.
