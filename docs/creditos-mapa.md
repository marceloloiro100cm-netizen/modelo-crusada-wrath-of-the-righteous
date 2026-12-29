# Créditos do mapa

## Arte de base
- **Mapa das Stonelands** (`stonelands-modelo.png`, 1536×1024) e **Mapa Regional de Cormyr** (`cormyr-original.jpg`, 1600×1194): imagens fornecidas pelo autor da campanha. Toda a arte visível em `stonelands.webp`, `cormyr.webp` e nos marcos vem delas.

## Arquivos gerados
| Arquivo | Origem |
|---|---|
| `stonelands.webp` | Mapa-modelo sem letreiros, estandartes, legenda, bússola e linha roxa, ampliado 2×; margens com terreno do mapa de Cormyr; 6 lugares novos |
| `stonelands-sombra.webp`, `cormyr-sombra.webp` | Gerados por script sobre os contornos traçados dos mapas |
| `cormyr.webp` | Mapa de Cormyr ampliado, letreiros mantidos |
| `marco-*.webp` | Colagem de peças do mapa-modelo; cratera, arco, asas, chamas e lava pintados por script. Grinnsira é o dragão dourado do cartucho de Cormyr, recolorido; os wyverns vêm do estandarte dos Sorndrake |
| `estandarte-*.webp`, `exercito-*.webp`, `ocupado.webp` | Script; dragão do mapa de Cormyr e figuras do mapa-modelo |

Nenhuma arte de Battle for Wesnoth ou de outros terceiros foi usada nestes arquivos.

## Modelos usados no processamento (não são distribuídos com o jogo)
- **Real-ESRGAN** (x4plus, x4plus_anime_6B, x2plus, general-x4v3), Xintao Wang et al., BSD 3-Clause, licença lida em github.com/xinntao/Real-ESRGAN. Ampliação.
- **LaMa** (big-lama), Suvorov et al., Apache 2.0, licença lida em github.com/advimman/lama. Remoção de letreiros. Usado o arquivo TorchScript publicado em github.com/Sanster/models; a licença desse repositório de redistribuição não foi conferida à parte.
- Bibliotecas: PyTorch, OpenCV, NumPy, Pillow, fontTools.

Scripts em `tools/mapa/`. Os caminhos apontam para a pasta temporária da sessão original.
