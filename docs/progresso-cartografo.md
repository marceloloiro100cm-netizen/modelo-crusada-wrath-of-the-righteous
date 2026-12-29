# Progresso do cartógrafo
Final: `stonelands.webp`, `stonelands-sombra.webp` (3072×2048), `cormyr.webp`, `cormyr-sombra.webp` (2000×1492), 6 `marco-*.webp`, `ocupado.webp`, `estandarte-cormyr/horda.webp`, `exercito-aliado/inimigo.webp`, `docs/mapa-stonelands.json`, `docs/creditos-mapa.md`.
- Os 14 lugares já estão pintados na base; os marcos soltos servem para painéis e cartas.
- `d` em pixels do mapa; `x`, `y`, `area` e rótulos em %. `rotuloDy` do Covil é negativo (rótulo acima).
- Estradas 2-4 e 4-5 dividem a ponte de Hawkhar de propósito.
- Castle Crag e Covil são recortados da sombra; se mudar de lugar na base, regerar a sombra.
Pode melhorar: figuras dos exércitos, terreno vizinho espelhado visto sem a sombra.
Ordem dos scripts em `tools/mapa/`: contorno, limpa, limpa2, retoque, sobe, base, borders, marcos, vizinhos, compoe, dados, sombra, extras, previa.
