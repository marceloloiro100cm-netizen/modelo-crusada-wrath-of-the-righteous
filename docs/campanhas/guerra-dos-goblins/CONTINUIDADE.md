# Continuidade

Atualize este arquivo no fim de cada bloco. Quem pegar o trabalho no meio começa aqui.

## Situação
- **Bloco 1:** pronto. Plano, geografia e roteiro base.
- **Bloco 2:** pronto. 33 lugares e 55 estradas em `tools/helmlands/rede.py` (fonte única), que gera `campanhas/guerra-dos-goblins/mapa.js`. Pintura em `assets/map/helmlands-1370.webp` (4800 x 3200) e `-p.webp` (1500 x 1000).
- **Blocos 3 e 4:** prontos. `js/frente.js` (regras), `campanhas/guerra-dos-goblins/dados.js` (números), `testes/frente.js` e `testes/robo-frente.js`. `JOGOS.abrir('guerra-dos-goblins').X` é o motor.
- **Blocos 6 e 7:** prontos. 77 acontecimentos em `ato1.js` a `ato5.js`; atos, 11 finais, 8 legados e 38 ecos em `finais.js`. `testes/frente-historia.js [partidas]` confere nomes, marcas, saídas livres e quais finais aparecem.
- **Bloco 5:** pronto. `js/ui-frente.js` e `css/frente.css`. A função `ponteDeFrente` (fim de `js/frente.js`) faz o motor novo responder às telas comuns: título, salvamentos, conta, Hall e batalha. `testes/frente-telas.js [largura] [altura] [semente]` joga do título ao fim só com cliques.
- **Bloco 8:** em andamento. Conquistas em `conquistas.js`, equilíbrio fino, revisão do texto e ida ao site.

### Equilíbrio medido com robô (Veterano)
Cerca de 150 dias, 60 acontecimentos vistos de 77, 6 a 9 perdidos por prazo, Arabel cai em perto de 40% das partidas. `acaso` tira alguns acontecimentos de cada partida.

### Decisões que simplificam o roteiro base
- Comida, ouro, material, remédio e arcano são **da frente inteira**, e não de cada lugar. Um exército só reabastece em lugar nosso ligado a Arabel ou Eveningstar por estrada livre. Água e lenha saíram: seis estoques em trinta lugares seria planilha.
- A guerra tem de 150 a 200 dias jogados; entre atos o calendário salta meses.
- Cerco: a muralha cai um pouco por dia. Dentro, dá para sair e lutar, segurar ou evacuar.

### Refazer o mapa
`python pinta.py <mapas regionais> <helmlands 1522> <saída>`, depois `dados.py <saída>` e `amplia.py`. Mudar um lugar em `rede.py` muda desenho, estrada e regra juntos. A pintura é feita de recortes dos mapas regionais do autor, costurados por corte de grafo; as estradas contornam o relevo sozinhas.
Lugares criados para o jogo: Estalagem Queimada (citada nas fichas), Cais do Wyvern, Vau do Starwater, Campo Sem Pássaros, Ponte do Plungepool, Clareira Sem Nome, Porta de Grodd, Pastos de Bridlehold e Vale da Tempestade (nomes de região das fichas e do mapa).

## Regras de trabalho
- Um bloco por vez, testado, na `main`.
- Rodar antes de enviar: `node testes/tudo.js`. O tutorial não pode mudar (`testes/igual.js`).
- Repositório público: sem chaves, e-mails, links de documentos nem segredos do Narrador.
- Textos em português do Brasil, frases curtas, sem travessão longo.
- O site (`npm run jogo` no repositório dele) só recebe a campanha pronta ou marcada como `em-breve`.

## Dúvidas para o autor
- Generais novos (Aldren Emmarask, Helena Marliir, Corvin Dracohorn) são propostas do roteiro.
- O destino de Nalavara em cada final precisa da aprovação do autor antes de virar fato da campanha de mesa.
