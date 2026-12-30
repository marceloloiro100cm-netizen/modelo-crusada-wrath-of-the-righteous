"""Gera um CSV por superfície a partir dos dados carregados pelo motor e dos literais da interface.
Uso na raiz do jogo com Python 3, Pygments e Node: python tools/inventario-marcha.py /pasta/versao-anterior
"""
import csv
import json
import subprocess
import sys
from collections import Counter
from pathlib import Path

from pygments import lex
from pygments.lexers import JavascriptLexer
from pygments.token import String

LEITOR = """
const {D} = require('./js/jogo.js').abrir('marcha-de-ferro');
const conta = require('./campanhas/marcha-de-ferro/conquistas.js');
console.log(JSON.stringify({jogo:D, conta}));
"""


def campos(valor, chave=''):
    if isinstance(valor, str):
        yield chave, valor
    elif isinstance(valor, (list, dict)):
        pares = enumerate(valor) if isinstance(valor, list) else valor.items()
        for nome, filho in pares:
            yield from campos(filho, f'{chave}.{nome}' if chave else str(nome))


def ler(raiz):
    dados = json.loads(subprocess.check_output(['node', '-e', LEITOR], cwd=raiz))
    linhas = dict(campos(dados))
    for arquivo in sorted((raiz / 'js').glob('*.js')):
        if arquivo.name in ['assets-data.js', 'comum-textos.js', 'comum.js', 'mundo.js']:
            continue  # dados já lidos pelo motor
        ordem = Counter()
        for tipo, literal in lex(arquivo.read_text(encoding='utf8'), JavascriptLexer()):
            if tipo in String and tipo not in String.Regex and any(c.isalpha() for c in literal):
                ordem[literal] += 1
                linhas[(arquivo.name, literal, ordem[literal])] = literal
    return linhas


def gerar():
    antes, depois = ler(Path(sys.argv[1])), ler(Path.cwd())
    pasta = Path('docs/roteiro/inventario')
    pasta.mkdir(exist_ok=True)
    grupos = {}
    for chave in dict.fromkeys([*depois, *antes]):
        a, b = antes.get(chave), depois.get(chave)
        acao = 'manter' if a == b else 'remover' if b is None else 'corrigir' if a is None or (isinstance(chave, str) and chave.split('.')[-1] in {'nome', 'titulo', 'anos', 'era', 'sede', 'logo', 'id'}) else 'reescrever'
        if isinstance(chave, tuple):
            grupo, nome = 'interface', f'{chave[0]} · ocorrência {chave[2]}'
        else:
            grupo, nome = ('cartas' if chave.startswith('jogo.CARTAS.') else 'dados'), chave
        grupos.setdefault(grupo, []).append((nome, acao, b if b is not None else a))
    for grupo, linhas in grupos.items():
        with (pasta / f'{grupo}.csv').open('w', encoding='utf8', newline='') as saida:
            tabela = csv.writer(saida, quoting=csv.QUOTE_ALL, lineterminator='\n')
            tabela.writerow(['Origem', 'Ação', 'Texto ou valor técnico'])
            tabela.writerows(linhas)
        print(grupo, len(linhas), Counter(l[1] for l in linhas))


if __name__ == '__main__':
    gerar()
