# Progresso do programador

## Feito
- Motores `js/batalha.js` e `js/campanha.js` completos, com os dados de Cormyr em `js/dados.js`.
- Todas as telas em JS. Campanha inteira jogada por cliques no Chromium: vitória no dia 57, 19 batalhas, 0 erros de console (visual anterior ao kit).
- Elenco novo, dragão gigante com entrada e sopro, música de deserto, barra de carregamento e imagens sob demanda.
- Kit aplicado em JS: `ui-base.js`, `ui-titulo.js`, `ui-mundo.js`, `ui-mapa.js`, `ui-cidadela.js`, `ui-exercito.js`.

- Kit em todas as telas; `css/estilo.css` só arruma, o visual vem de `css/kit.css`.
- Mapa final integrado: `tools/gerar-mapa.js` lê `docs/mapa-stonelands.json` e escreve `js/dados-mapa.js` (rodar de novo se o JSON mudar).

## Em andamento
- Fotos e correções de cada tela no visual novo.

## Próximos passos
1. Fotos em 1280x720, 1440x900, 720x900 e telefone em pé e deitado.
2. Testes em `testes/` (motor, campanha, salvar), README.md e LICENSE.
3. Equilíbrio: o robô vence sempre no Veterano; medir com risco menor.

Pedidos da comparação com o modo original (docs/comparacao-videos.md): feitos os seis (enfermaria ao vivo, pilhas legíveis, selo de risco e câmera que evita os painéis, dica da Moral, comandantes inimigos em `COMANDANTES`, decretos em `DECRETOS`). Fora por ora: obras em fortes conquistados e conselhos de promoção.

## Defeitos conhecidos
- Nenhum que impeça a partida.

## Como rodar
- Jogo: abrir `index.html`.
- `node testes/navegador.js [odila|caio|ysolda] [largura] [altura] [toque]` joga pela interface (precisa de playwright; `FOTOS=pasta` guarda imagens).
- `node tools/gerar-assets.js` refaz `js/assets-data.js` depois de trocar arte.
