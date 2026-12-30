# Continuidade

Atualize este arquivo no fim de cada bloco. Quem pegar o trabalho no meio começa aqui.

## Situação
- **Bloco 1:** pronto. Plano, geografia e roteiro base.
- **Bloco 2:** pronto. 33 lugares e 55 estradas em `tools/helmlands/rede.py` (fonte única), que gera `campanhas/guerra-dos-goblins/mapa.js`. Pintura em `assets/map/helmlands-1370.webp` (4800 x 3200) e `-p.webp` (1500 x 1000).
- **Bloco 3:** próximo. `js/frente.js` e `testes/frente.js`.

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
