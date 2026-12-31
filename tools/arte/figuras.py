"""Pinturas e figuras de A Guerra dos Goblins feitas a partir de docs/campanhas/guerra-dos-goblins/ARTE-PEDIDOS.md.
Uso: python3 tools/arte/figuras.py <pasta com os originais .webp> [só cenas]      Depois: node tools/gerar-assets.js"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
RAIZ = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', '..')); DE = sys.argv[1]
CENA, Q = 600, 70
abre = lambda n, m='RGB': Image.open(os.path.join(DE, n + '.webp')).convert(m)
def salva(im, n, q): im.save(os.path.join(RAIZ, 'assets', n + '.webp'), quality=q, method=6, alpha_quality=85)

# ---------- Fé de Faerûn: a cruz cristã some e vira um disco liso (não há cruz como símbolo sagrado em Cormyr) ----------
def apaga(im, formas, raio=5):
    m = Image.new('L', im.size, 0); d = ImageDraw.Draw(m)
    for f in formas: d.rectangle(f, fill=255)
    a = cv2.inpaint(cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR), np.array(m), raio, cv2.INPAINT_TELEA); return Image.fromarray(cv2.cvtColor(a, cv2.COLOR_BGR2RGB))
def disco(im, x, y, r, luz=(196, 158, 92), sombra=(74, 52, 26)):
    k = 4; t = Image.new('RGBA', (r * 2 * k + 8 * k,) * 2, (0, 0, 0, 0)); d = ImageDraw.Draw(t); c = t.width / 2
    for i in range(r * k, 0, -1):
        f = i / (r * k); borda = .80 < f; mix = .30 if borda and f > .92 else .85 if borda else .42 + .30 * (1 - f)
        d.ellipse((c - i - i * .02, c - i, c + i, c + i), fill=tuple(int(sombra[j] + (luz[j] - sombra[j]) * mix) for j in range(3)) + (255,))
    t = t.resize((t.width // k,) * 2, Image.LANCZOS); im = im.convert('RGBA'); im.alpha_composite(t, (int(x - t.width / 2), int(y - t.height / 2))); return im.convert('RGB')
def sem_cruz(n, im):
    if n == 'lei-igualitaria': return apaga(im, [(825, 409, 850, 445)], 4)  # cruz no peitoral
    if n == 'mortos': return disco(apaga(im, [(500, 486, 552, 562)]), 526, 510, 21)
    if n == 'tratado': return apaga(im, [(587, 761, 614, 776), (611, 766, 640, 782), (637, 771, 663, 788)], 4)  # título em letras inventadas
    if n == 'vespera': return disco(apaga(im, [(594, 512, 621, 546)]), 607, 521, 11, (186, 128, 74))
    if n == 'doutrina-estabulo': return disco(apaga(apaga(im, [(915, 356, 948, 414), (882, 354, 931, 370), (899, 334, 913, 372), (328, 668, 352, 712)]), [(899, 368, 913, 382)]), 906, 361, 21, (150, 126, 74))
    return im

# ---------- Figuras: uma pose só, inclinada em torno dos pés para atacar e aparar ----------
def pose(im, giro=0, corre=0, desce=0):
    """Inclina a figura para a frente (corre > 0) sem tirar os pés do chão"""
    w, h = im.size; return im.transform((w, h), Image.AFFINE, (1, corre, -corre * h, 0, 1 / (1 - desce), h - h / (1 - desce)), Image.BICUBIC)
def folha(n, alt, faccao, nome):
    im = abre(n, 'RGBA'); a = np.array(im); a[a[..., 3] < 10] = 0; im = Image.fromarray(a); ys, xs = np.nonzero(a[..., 3] > 60); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    im = im.crop((x0, y0, x1, y1)); w = round(im.width * alt / im.height); im = im.resize((w, alt), Image.LANCZOS); lado = round(alt * .24); W, H = w + lado * 2, alt + 8
    base = Image.new('RGBA', (W, H)); base.alpha_composite(im, (lado, 4)); qs = [base, pose(base, corre=-.07), pose(base, corre=.13, desce=.02), pose(base, corre=.20, desce=.04), pose(base, corre=.08), pose(base, corre=-.09, desce=.05)]
    f = Image.new('RGBA', (W * 6, H)); [f.paste(q, (W * i, 0)) for i, q in enumerate(qs)]; salva(f, 'units/' + n, 80)
    at = {'frames': [1, 1, 2, 3, 3, 4, 0], 'ms': 75, 'hit': 3}
    return {'name': nome, 'faction': faccao, 'sheet': f'units/{n}.webp', 'frameW': W, 'frameH': H, 'cols': 6, 'count': 6, 'facing': 'right', 'body': [lado, 4, lado + w, 4 + alt], 'anims': {'idle': {'frames': [0], 'ms': 1000}, 'attack': at, 'ranged': {'frames': [1, 1, 4, 2, 4, 0], 'ms': 90, 'hit': 3}, 'defend': {'frames': [5], 'ms': 100}}}

ped = json.load(open(os.path.join(RAIZ, 'tools/arte/pedidos.json')))
for g in ped['grupos']:
    for i in g['itens']:
        for p in i[0].split(' + '):
            d, n = p.split('/')
            if len(sys.argv) > 2 and d != 'helmlands': continue
            if not os.path.exists(os.path.join(DE, n + '.webp')): print('sem original:', p); continue
            if d == 'helmlands': salva(sem_cruz(n, abre(n)).resize((CENA, CENA), Image.LANCZOS), p, Q)
            elif d == 'terrain': salva(abre(n), p, 62)
            elif d == 'casas': salva(abre(n).resize((300, 450), Image.LANCZOS), p, 82)
            elif d == 'portraits': salva(abre(n, 'RGBA').resize((256, 256), Image.LANCZOS), p, 80)
arq = os.path.join(RAIZ, 'assets/units/units.json')
if len(sys.argv) > 2: print('pronto, só as cenas'); sys.exit()
U = json.load(open(arq))
ROSTO = [(335, 95), (300, 80), (320, 105), (340, 140), (305, 95), (240, 80), (300, 90)]
for k, (x, y) in enumerate(ROSTO):
    n = f'flagelo{k}'; U[n] = folha(n, 330, 'horda', ped['grupos'][4]['itens'][k][1]); b = Image.new('RGBA', (712, 712)); b.alpha_composite(abre(n, 'RGBA'), (100, 100)); salva(b.crop((x + 100 - 115, y + 100 - 88, x + 100 + 115, y + 100 + 142)).resize((256, 256), Image.LANCZOS), 'portraits/u-' + n, 80)
for n, f in [('legionario', 'horda'), ('vinte-e-dois', 'cruzada'), ('xama-grodd', 'horda'), ('sombra-alada', 'horda'), ('arqueiro-longo', 'cruzada'), ('guardiao-trama', 'cruzada'), ('matilha', 'cruzada')]:
    U[n] = folha(n, 170 if n == 'matilha' else 230, f, next(i[1] for i in ped['grupos'][5]['itens'] if i[0].startswith('units/' + n)))
open(arq, "w").write(json.dumps(U, ensure_ascii=False, indent=1) + "\n"); print("pronto")
