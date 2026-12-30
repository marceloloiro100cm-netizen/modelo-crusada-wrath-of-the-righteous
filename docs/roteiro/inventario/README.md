# Inventário da Marcha de Ferro

Comparação automática com edbd17d. Para repetir, extraia as pastas js e campanhas da versão anterior em uma pasta separada e rode `python tools/inventario-marcha.py /pasta/anterior` na raiz da versão nova, com Node e Pygments instalados.

- cartas.csv abrange os dados das 58 cartas que o motor carrega.
- dados.csv abrange as demais cadeias de texto do pacote montado e da conta.
- interface.csv enumera os literais e fragmentos dos scripts, incluindo chaves internas, rótulos e trechos de modelos. Ocorrências contam repetições do mesmo literal no arquivo.

As ações registram a diferença entre as versões. Manter indica valor preservado, corrigir identifica entradas novas ou ajustes de rótulos, reescrever identifica substituições e remover indica ausência da chave ou do literal anterior. No código da interface, uma substituição pode aparecer como remoção e inclusão. O inventário inclui valores técnicos para evitar descartar textos curtos por engano. A contagem de linhas não equivale à quantidade de frases visíveis nem certifica aprovação editorial individual.
