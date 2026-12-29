"""Pinturas das cartas e das cenas da Marcha de Ferro, adaptadas de ilustrações do Battle for Wesnoth (licença e autor de cada uma em assets/CREDITS.md).
Uso: python3 tools/arte/cenas.py [nomes... | rostos]      Precisa de Pillow e numpy. Antes: node tools/arte/camadas.js tools/arte/trabalho assets/fonts (camadas em vetor).
Baixa os originais do repositório do Wesnoth, no commit citado nos créditos, para uma pasta de trabalho; escreve assets/art/cena-*.webp e assets/portraits/rosto-*.webp."""
import math, os, random, sys, urllib.request, urllib.parse
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.environ.get('RAIZ') or os.path.abspath(os.path.join(AQUI, '..', '..')); TRAB = os.environ.get('TRABALHO') or os.path.join(AQUI, 'trabalho'); SAIDA = os.environ.get('SAIDA') or os.path.join(RAIZ, 'assets', 'art')
WES = 'https://raw.githubusercontent.com/wesnoth/wesnoth/6616e04fc0f25351c44fe3c43ac23dae18d5d753/data/'
arr = lambda im: np.asarray(im.convert('RGB')).astype(np.float32) / 255
img = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
lum = lambda a: a @ np.array([.299, .587, .114], np.float32)

def baixar(cam):
    alvo = os.path.join(TRAB, cam.replace('/', '__'))
    if not os.path.exists(alvo): os.makedirs(TRAB, exist_ok=True); urllib.request.urlretrieve(WES + urllib.parse.quote(cam), alvo)
    return Image.open(alvo)
hist = lambda c, f: baixar(f'campaigns/{c}/images/story/{f}')
nucleo = lambda f: baixar(f'core/images/story/{f}')
retrato = lambda f: baixar(f'core/images/portraits/{f}').convert('RGBA')

def corte(im, x0, y0, x1, y1, larg):
    w, h = im.size; c = im.convert('RGB').crop((int(w * x0), int(h * y0), int(w * x1), int(h * y1))); e = larg / c.size[0]; c = c.resize((larg, round(c.size[1] * e)), Image.LANCZOS)
    return c.filter(ImageFilter.UnsharpMask(2.2, 60, 2)) if e > 1.15 else c
def ruido(h, w, passo, sem, oitavas=4):
    r = np.random.default_rng(sem); s = np.zeros((h, w), np.float32); t = 0
    for o in range(oitavas):
        p = max(2, passo // 2 ** o); g = Image.fromarray((r.random((h // p + 3, w // p + 3)) * 255).astype(np.uint8)); s += .55 ** o * np.asarray(g.resize((w + p, h + p), Image.BICUBIC).crop((0, 0, w, h))) / 255; t += .55 ** o
    s /= t; return (s - s.min()) / (s.max() - s.min())
def degrade(a, pontos, mistura=1.0):
    """Troca as cores pela luz: [(luz, (r, g, b)), ...]"""
    l = np.clip(lum(a), 0, 1); xs = [p[0] for p in pontos]; m = np.stack([np.interp(l, xs, [p[1][c] / 255 for p in pontos]) for c in range(3)], -1).astype(np.float32); return a * (1 - mistura) + m * mistura
def grade(a, sat=1.0, contr=1.0, brilho=0.0, tinta=None, forca=0.0):
    l = lum(a)[..., None]; a = l + (a - l) * sat; a = (a - .5) * contr + .5 + brilho
    if tinta is not None: a = a * (1 - forca) + l * np.array(tinta, np.float32) / 255 * 1.6 * forca
    return np.clip(a, 0, 1)
def vinheta(a, f=.45, cx=.5, cy=.5):
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); d = np.sqrt(((x / w - cx) / .72) ** 2 + ((y / h - cy) / .72) ** 2); return a * (1 - f * np.clip(d - .45, 0, 1) ** 1.5)[..., None]
def luz(a, x, y, r, cor, f=1.0):
    h, w = a.shape[:2]; Y, X = np.mgrid[0:h, 0:w].astype(np.float32); d = np.sqrt((X - x * w) ** 2 + (Y - y * h) ** 2) / (r * w); g = np.exp(-(d ** 2) * 2.4)[..., None]; return 1 - (1 - a) * (1 - g * np.array(cor, np.float32) / 255 * f)
def raio(a, x0, y0, x1, y1, sem=1, larg=4.0, ramos=5, cor=(150, 170, 255), forca=1.0):
    h, w = a.shape[:2]; rnd = random.Random(sem); m = Image.new('L', (w, h)); d = ImageDraw.Draw(m)
    def quebra(p, q, des, n):
        if n == 0: return [p, q]
        mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2; dx, dy = q[0] - p[0], q[1] - p[1]; L = math.hypot(dx, dy) or 1; k = rnd.uniform(-des, des) * L; c = (mx - dy / L * k, my + dx / L * k); return quebra(p, c, des, n - 1)[:-1] + quebra(c, q, des, n - 1)
    t = quebra((x0 * w, y0 * h), (x1 * w, y1 * h), .16, 6); N = len(t)
    for i in range(N - 1): d.line([t[i], t[i + 1]], fill=255, width=max(1, round(larg * (1.15 - .45 * i / N))))
    for _ in range(ramos):
        i = rnd.randrange(N // 6, N * 4 // 5); ang = math.atan2(t[-1][1] - t[0][1], t[-1][0] - t[0][0]) + rnd.choice([-1, 1]) * rnd.uniform(.35, .85); L = rnd.uniform(.09, .24) * h; q = (t[i][0] + math.cos(ang) * L, t[i][1] + math.sin(ang) * L); s = quebra(t[i], q, .2, 4)
        for k in range(len(s) - 1): d.line([s[k], s[k + 1]], fill=int(215 - 120 * k / len(s)), width=max(1, round(larg * .5 * (1 - k / len(s)))))
    n = np.asarray(m.filter(ImageFilter.GaussianBlur(.7))).astype(np.float32)[..., None] / 255; b1 = np.asarray(m.filter(ImageFilter.GaussianBlur(larg * 2.2))).astype(np.float32)[..., None] / 255; b2 = np.asarray(m.filter(ImageFilter.GaussianBlur(larg * 11))).astype(np.float32)[..., None] / 255; c = np.array(cor, np.float32) / 255
    a = 1 - (1 - a) * (1 - np.clip(b2 * 3.6 * c * forca, 0, .9)); a = 1 - (1 - a) * (1 - np.clip(b1 * 1.5 * (c * .6 + .4) * forca, 0, 1)); return 1 - (1 - a) * (1 - n)
def flocos(a, n, sem, r=(1.2, 3.6), vento=.35, forca=.85):
    h, w = a.shape[:2]; rnd = random.Random(sem); m = Image.new('L', (w, h)); d = ImageDraw.Draw(m)
    for _ in range(n):
        x, y, q = rnd.uniform(0, w), rnd.uniform(0, h), rnd.uniform(*r); d.line([(x, y), (x + q * 2.2 * vento, y + q * 2)], fill=int(rnd.uniform(90, 255)), width=max(1, round(q)))
    return 1 - (1 - a) * (1 - np.asarray(m.filter(ImageFilter.GaussianBlur(.9))).astype(np.float32)[..., None] / 255 * forca)
def cola(a, p, x, y, larg, tinta=None, sombra=True, mult=1.0):
    """Põe um recorte transparente com o pé em (x, y), largura em fração"""
    h, w = a.shape[:2]; L = int(w * larg); p = p.resize((L, round(p.size[1] * L / p.size[0])), Image.LANCZOS); im = img(a).convert('RGBA'); X, Y = int(x * w - L / 2), int(y * h - p.size[1]); q = np.asarray(p).astype(np.float32) / 255; c, al = q[..., :3], q[..., 3:]
    if tinta: c = c * (np.array(tinta, np.float32) / 255)
    q = Image.fromarray((np.clip(np.concatenate([c * mult, al], -1), 0, 1) * 255).astype(np.uint8))
    if sombra: s = Image.new('RGBA', im.size); m = Image.new('L', im.size); m.paste(q.split()[3], (X + int(L * .03), Y + int(L * .02))); s.putalpha(m.filter(ImageFilter.GaussianBlur(L * .03)).point(lambda v: v * .55)); im.alpha_composite(s)
    t = Image.new('RGBA', im.size); t.paste(q, (X, Y)); im.alpha_composite(t); return arr(im)
TEMPESTADE = [(0, (6, 6, 16)), (.22, (24, 22, 48)), (.5, (62, 66, 112)), (.78, (140, 152, 200)), (1, (236, 240, 255))]
AREIA = [(0, (40, 24, 12)), (.3, (112, 74, 38)), (.6, (190, 142, 84)), (.85, (232, 196, 138)), (1, (252, 232, 190))]
LANT = (.43, .30)
def camada(n): return Image.open(os.path.join(TRAB, n)).convert('RGBA')

# ---------------------------------------------------------------- cenas
def sapador(): return vinheta(grade(arr(corte(hist('Two_Brothers', 'Two_Brothers_M4P1_the_end.webp'), 0, .04, .63, 1, 1000)), 1.1, 1.06), .35)
def poco():
    a = arr(corte(nucleo('landscape-plain.webp'), .04, .1, 1, 1, 1200)); a = grade(a, 1.12, 1.05, .01, (214, 170, 116), .1); p = camada('poco.png'); return vinheta(cola(a, p, .37, .93, .3, (236, 220, 200), False, .94), .4)
def cisterna():
    im = corte(hist('Descent_Into_Darkness', 'end.webp'), 0, 0, 1, 1, 1100); a = arr(im); h, w = a.shape[:2]; a = degrade(a, [(0, (3, 9, 13)), (.18, (12, 34, 42)), (.42, (44, 92, 100)), (.7, (132, 182, 178)), (1, (236, 250, 236))], .82); a = grade(a, 1.05, 1.25, .035)
    c = int(h * .77); e = a[max(0, 2 * c - h):c][::-1].copy(); H = e.shape[0]; ys = np.arange(H)[:, None]; xs = np.arange(w)[None, :]; des = (np.sin(ys / (5 + ys * .035)) * (2 + ys * .055) + (ruido(H, w, 60, 3) - .5) * 16).astype(int); e = e[ys, np.clip(xs + des, 0, w - 1)]; faixa = np.linspace(.86, .42, H)[:, None, None]; e = e * faixa * np.array([.7, .95, 1.02]); bri = np.clip((ruido(H, w, 26, 9) - .72) * 5, 0, 1)[..., None] * np.linspace(.3, .06, H)[:, None, None]; e = 1 - (1 - e) * (1 - bri * np.array([.7, 1, 1])); a[c:c + H] = e; b = np.exp(-((np.arange(h) - c) / 3.2) ** 2)[:, None, None]; a = 1 - (1 - a) * (1 - b * .28 * np.array([.8, 1, 1]))
    m = Image.new('L', (w, h)); d = ImageDraw.Draw(m); r = random.Random(5) # riscos do nível na coluna da esquerda: descem até Mirtul e depois sobem
    for i, y in enumerate([.36, .41, .46, .51, .56, .52, .47, .42, .37, .32]): x = .046 + i * .0098; d.line([(x * w, y * h), ((x + .017) * w, (y + r.uniform(-.004, .004)) * h)], fill=235, width=4)
    n = np.asarray(m.filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)[..., None] / 255; a = 1 - (1 - a) * (1 - n * .62); return vinheta(luz(a, .641, .228, .1, (190, 255, 236), .55), .5)
def lanterna():
    im = corte(hist('Descent_Into_Darkness', 'travel.webp'), .14, .06, .9, .8, 1200); a = arr(im); h, w = a.shape[:2]; b = arr(im.filter(ImageFilter.GaussianBlur(46))); a = np.clip(b + (a - b) * 3.1, 0, 1); a = degrade(a, AREIA, .9); a = grade(a, 1.1, 1.22, -.09); f = ruido(h, w, 300, 21); r = np.random.default_rng(4); g = Image.fromarray((r.random((h // 3, w // 40)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC).rotate(-9, Image.BICUBIC, fillcolor=128); g = np.asarray(g).astype(np.float32) / 255
    a = a * (1 - .26 * f[..., None]) + np.array([226, 178, 112], np.float32) / 255 * .22 * (f * g)[..., None]; a = a * .84; X, Y = LANT; a = luz(a, X, Y, .3, (255, 170, 70), .42); a = luz(a, X, Y, .045, (255, 226, 150), 1); return vinheta(luz(a, X, Y, .012, (255, 252, 226), 1), .55, .45, .4)
def comboio():
    a = arr(corte(hist('The_Rise_Of_Wesnoth', 'trow_intro_02.webp'), 0, 0, .66, .86, 1300)); h, w = a.shape[:2]; y = np.linspace(1, 0, h)[:, None, None] ** 1.2; b = degrade(a, TEMPESTADE, .75); q = np.clip((a[..., 0] - a[..., 2] - .08) * 4, 0, 1)[..., None]; a = a * (1 - y * .85 * (1 - q)) + b * y * .85 * (1 - q); return vinheta(raio(a, .36, -.02, .405, .7, 11, 5, 7), .4)
def fortaleza():
    a = arr(corte(hist('Liberty', 'Halstead.webp'), .02, 0, .82, .96, 1200)); b = degrade(a, TEMPESTADE); q = np.clip((lum(a) - .1) * 2, 0, 1)[..., None]; a = b * .9 + a * .1 * q; a = grade(a, 1, 1.06, -.02); a = raio(a, .74, -.02, .625, .235, 5, 6, 6); a = raio(a, .12, -.02, .235, .36, 17, 4.5, 5, forca=.8); return vinheta(luz(luz(a, .24, .4, .09, (255, 120, 40), .5), .63, .26, .1, (255, 140, 60), .45), .35)
def ruina(): return vinheta(grade(arr(corte(hist('The_Rise_Of_Wesnoth', 'trow_story_04b-The_Midlands.webp'), .2, 0, 1, 1, 1400)), .96, 1.04), .3)
def colheita(): return vinheta(grade(arr(corte(hist('The_Rise_Of_Wesnoth', 'trow_intro_01.webp'), 0, .12, .8, 1, 1400)), 1.02, 1.02), .25)
def tunel():
    a = arr(corte(hist('Sceptre_of_Fire', 'cave-rails-beam.webp'), .2, .1, 1, 1, 1200)); h, w = a.shape[:2]; a = np.clip(a, 0, 1) ** .72; a = degrade(a, [(0, (8, 6, 8)), (.3, (66, 50, 44)), (.62, (190, 156, 112)), (.85, (250, 226, 176)), (1, (255, 250, 226))], .72); g = Image.open(os.path.join(RAIZ, 'assets', 'units', 'goblin.webp')).convert('RGBA')
    import json; u = json.load(open(os.path.join(RAIZ, 'assets', 'units', 'units.json')))['goblin']; fw, fh, x = u['frameW'], u['frameH'], u['body']; q = g.crop((0, 0, fw, fh)).crop((x[0], x[1], x[2], x[3])); r = random.Random(8)
    z = np.asarray(q).copy(); z[..., 3] = np.where((z[..., 3] > 200) & (z[..., :3].max(-1) > 0), z[..., 3], 0); q = Image.fromarray(z)
    for x, y, e, v in [(.205, .652, .062, 0), (.262, .66, .068, 1), (.338, .664, .073, 0), (.392, .67, .07, 0), (.462, .672, .08, 0), (.52, .668, .076, 1)]: a = cola(a, q.transpose(Image.FLIP_LEFT_RIGHT) if v else q, x, y, e, (60, 40, 32), False, .8)
    return vinheta(luz(a, .46, .4, .26, (255, 226, 170), .3), .4, .48, .45)
def vayle(): return vinheta(grade(arr(corte(hist('The_Rise_Of_Wesnoth', 'trow_intro_09.webp'), .02, 0, .98, 1, 1400)), 1.06, 1.05), .25)
def persuasao(): return vinheta(grade(arr(corte(hist('The_Rise_Of_Wesnoth', 'trow_intro_07.webp'), 0, 0, 1, 1, 1400)), 1.02, 1.03, .015), .25)
def linha(camada_='lista.png', copo=False, raspa=False):
    im = nucleo('drake.webp').convert('RGB'); a = arr(im); h, w = a.shape[:2]
    for x0, y0, x1, y1, dx, dy in [(890, 98, 1040, 186, -64, 226), (960, 372, 1040, 470, -118, -40)]: # tira a ponta do chifre: copia a madeira ao lado
        m = Image.new('L', (w, h)); ImageDraw.Draw(m).rectangle([x0 + 8, y0 + 8, x1, y1 - 8], fill=255); m = np.asarray(m.filter(ImageFilter.GaussianBlur(7))).astype(np.float32)[..., None] / 255; a = a * (1 - m) + np.roll(a, (-dy, -dx), (0, 1)) * m
    P = [(686, 427), (1243, 484), (1243, 962), (474, 962)]; pap = img(a).filter(ImageFilter.MaxFilter(23)).filter(ImageFilter.GaussianBlur(26)); m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon(P, fill=255); m = np.asarray(m.filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)[..., None] / 255
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); p = np.array([243, 224, 178], np.float32) / 255 * (1.02 - .16 * ((x - 480) / 760) - .1 * ((y - 430) / 530))[..., None]; p = p * .62 + arr(pap) * .38; p = p * (.955 + .07 * ruido(h, w, 90, 2) + .025 * ruido(h, w, 4, 6, 1))[..., None]; a = a * (1 - m) + p * m; bx = np.asarray(Image.fromarray((m[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32)[..., None] / 255; a = a * (1 - (m * (1 - bx)) * .45)
    a = a[:, :1010]; t = np.asarray(camada(camada_)).astype(np.float32) / 255; a = marcas(a, copo, raspa); al = t[..., 3:] * (.86 + .14 * ruido(960, 1010, 9, 1, 2))[..., None]; a = a * (1 - al * .9) + a * t[..., :3] * al * .9; im = img(a).resize((1200, round(960 * 1200 / 1010)), Image.LANCZOS); return vinheta(arr(im), .3, .5, .55)
def marcas(a, copo, raspa):
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); g = math.radians(5.85); u, v = (x - 864) * math.cos(g) + (y - 786) * math.sin(g), -(x - 864) * math.sin(g) + (y - 786) * math.cos(g)
    if raspa: # a linha que a Rainha raspou com a faca
        m = np.exp(-(np.abs((u + 62) / 122) ** 4 + np.abs((v + 4) / 17) ** 4)) * (.5 + .7 * ruido(h, w, 26, 91, 3)); r = ruido(h, w, 5, 92, 1); a = a * (1 - .5 * m[..., None] * .4) + np.array([.99, .95, .86], np.float32) * (.5 * m * (.35 + .8 * r))[..., None] * .9
    if copo: # a marca redonda que Everflow deixou
        d = np.sqrt((u / 62) ** 2 + (v / 49) ** 2); k = .45 + .75 * ruido(h, w, 120, 93, 2); anel = np.exp(-((d - 1) / .055) ** 2) * k + np.exp(-((d - .9) / .03) ** 2) * .3 * k; dentro = np.clip((1 - d) * 9, 0, 1) * .07; a = a * (1 - np.clip(anel * .46 + dentro, 0, .6)[..., None] * np.array([.42, .62, .95], np.float32))
    return a
def copo(): return linha(copo=True)
def copo_chuva(): return linha('lista-chuva.png', copo=True)
def copo_raspada(): return linha(copo=True, raspa=True)
def do_autor(cam): return Image.open(os.path.join(RAIZ, 'assets', cam)).convert('RGB')
def poco_holt():
    a = arr(corte(do_autor('casas/braelbane-castelo.webp'), .1, .02, .98, .93, 1000)); return vinheta(cola(a, camada('poco-holt.png'), .335, .965, .4, (255, 226, 196), True, .98), .32)
def vespera():
    a = arr(corte(do_autor('casas/braelbane-castelo.webp'), .03, .02, .98, .94, 1000)); h, w = a.shape[:2]; q = np.clip((a[..., 0] - a[..., 2] - .32) * 3.2, 0, 1) * np.clip((np.linspace(0, 1, h)[:, None] - .5) * 12, 0, 1); q = np.asarray(Image.fromarray((q * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[..., None] / 255
    b = degrade(a, [(0, (4, 6, 16)), (.3, (18, 26, 54)), (.6, (46, 60, 104)), (.85, (96, 112, 160)), (1, (150, 164, 206))], .94) * .92; Y = np.linspace(0, 1, h)[:, None, None]; b = b * (1 - .35 * np.clip(.4 - Y, 0, 1)); r = random.Random(7); im = img(b); d = ImageDraw.Draw(im)
    for _ in range(90): x, y = r.uniform(0, .52), r.uniform(0, .3) ** 1.1; e = r.choice([.6, .8, 1.3]); d.ellipse([x * w - e, y * h - e, x * w + e, y * h + e], fill=(236, 240, 255))
    b = arr(im)
    for x, y in [(.623, .66), (.655, .655), (.815, .655), (.985, .655), (.585, .355), (.83, .33)]: b = luz(b, x, y, .06, (255, 150, 60), .75); b = luz(b, x, y, .012, (255, 226, 150), .9)
    return vinheta(b, .4)
def rei():
    a = arr(corte(nucleo('landscape-mountains-05.webp'), .08, .0, .92, .98, 1200).filter(ImageFilter.GaussianBlur(3))); a = degrade(a, [(0, (12, 8, 18)), (.35, (52, 30, 50)), (.7, (132, 74, 78)), (1, (236, 168, 122))], .88) * .86; return vinheta(cola(luz(a, .92, .3, .34, (255, 150, 80), .3), Image.open(os.path.join(RAIZ, 'assets', 'portraits', 'vilao-senhor-orc.webp')).convert('RGBA'), .5, 1.06, .84), .4)
def corda(nos=11):
    W, H = 1200, 1000; k = 2; f = corte(nucleo('landscape-plain.webp'), .36, .74, .98, .985, W); f = f.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.4)); a = arr(f); a = grade(a, .8, 1.15, -.13, (150, 104, 66), .35); a = a * (.72 + .5 * ruido(H, W, 90, 61)[..., None]) * (.9 + .2 * ruido(H, W, 7, 62, 2)[..., None])
    P = [(-.05, .3), (.08, .24), (.26, .17), (.46, .25), (.66, .2), (.84, .24), (.91, .4), (.76, .5), (.55, .46), (.34, .5), (.15, .57), (.14, .73), (.32, .81), (.52, .74), (.7, .73), (.86, .84), (.97, .88)]; pts = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = [np.array(P[j]) * [W * k, H * k] for j in (i - 1, i, i + 1, i + 2)]
        for t in np.linspace(0, 1, 160, endpoint=False): pts.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    pts = np.array(pts); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]; L = seg[-1]
    def em(s): x, y = np.interp(s, seg, pts[:, 0]), np.interp(s, seg, pts[:, 1]); x2, y2 = np.interp(min(L, s + 6), seg, pts[:, 0]), np.interp(min(L, s + 6), seg, pts[:, 1]); x1, y1 = np.interp(max(0, s - 6), seg, pts[:, 0]), np.interp(max(0, s - 6), seg, pts[:, 1]); return x, y, math.atan2(y2 - y1, x2 - x1)
    R = 15 * k; r = random.Random(3); cam = Image.new('RGBA', (W * k, H * k)); d = ImageDraw.Draw(cam)
    def oval(x, y, ang, A, B, cor, fora=(58, 38, 22, 255), e=3):
        q = [(x + A * math.cos(t) * math.cos(ang) - B * math.sin(t) * math.sin(ang), y + A * math.cos(t) * math.sin(ang) + B * math.sin(t) * math.cos(ang)) for t in np.linspace(0, 2 * math.pi, 26)]; d.polygon(q, fill=cor); d.line(q, fill=fora, width=e * k)
    def tom(b): v = b + r.uniform(-14, 14); return (int(np.clip(v * 1.0, 0, 255)), int(np.clip(v * .82, 0, 255)), int(np.clip(v * .57, 0, 255)), 255)
    s = 0
    while s < L: x, y, g = em(s); oval(x, y, g + .72, R * 1.22, R * .46, tom(198 if r.random() > .12 else 176), e=2); s += R * .62
    for i in range(nos): # onze nós: um por pessoa que ela contou
        x, y, g = em(L * (.045 + .905 * i / (nos - 1))); oval(x, y, g + 1.57, R * 1.95, R * 1.5, tom(150)); oval(x - math.cos(g) * R * .55, y - math.sin(g) * R * .55, g + 1.15, R * 1.75, R * .66, tom(206)); oval(x + math.cos(g) * R * .55, y + math.sin(g) * R * .55, g + 1.15, R * 1.75, R * .66, tom(192)); oval(x, y, g - .55, R * 1.5, R * .56, tom(222))
        for q in (-1, 0, 1): c = g - .55; X, Y = x + math.cos(c) * R * .55 * q, y + math.sin(c) * R * .55 * q; d.line([(X - math.cos(c + 1.2) * R * .3, Y - math.sin(c + 1.2) * R * .3), (X + math.cos(c + 1.2) * R * .3, Y + math.sin(c + 1.2) * R * .3)], fill=(120, 88, 52, 255), width=2 * k)
    x, y, g = em(L) # ponta desfiada
    for q in range(9): t = g + r.uniform(-.6, .6); Q = r.uniform(1.4, 3.2) * R; d.line([(x, y), (x + math.cos(t) * Q, y + math.sin(t) * Q)], fill=tom(190), width=int(2.4 * k))
    cam = cam.resize((W, H), Image.LANCZOS); m = np.asarray(cam.split()[3]).astype(np.float32) / 255; som = np.asarray(Image.fromarray((np.roll(np.roll(m, 11, 0), 9, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7))).astype(np.float32)[..., None] / 255; a = a * (1 - som * .74); c = np.asarray(cam.convert('RGB')).astype(np.float32) / 255; c = grade(c, .82, 1.05, -.06); a = a * (1 - m[..., None]) + c * m[..., None]; a = luz(a, .3, .12, .75, (255, 206, 140), .3); return vinheta(a, .8, .46, .42)
def caderno(): return vinheta(grade(arr(corte(nucleo('drake.webp'), .1, .03, 1, 1, 1200)), 1, 1.03), .3)
def mastros():
    im = nucleo('landscape-plain.webp'); a = arr(corte(im, 0, .02, 1, .98, 1300)); h, w = a.shape[:2]; l = lum(a); ceu = np.clip((.5 - np.linspace(0, 1, h)) * 9, 0, 1)[:, None]; b = degrade(a, TEMPESTADE); b = b * (.62 + .1 * ceu[..., None]); n = ruido(h, w, 320, 12); b = b * (.62 + .62 * n[..., None] * np.clip(1.3 - np.linspace(0, 1.4, h), .5, 1)[:, None, None]); a = b
    im = img(a).convert('RGBA'); d = ImageDraw.Draw(im); topos = []
    for i in range(8): # fila de mastros que se afasta
        k = i / 7; x = .07 + .74 * (1 - (1 - k) ** 1.7); pe = .93 - .37 * (1 - (1 - k) ** 1.5); al = .62 * (1 - k) ** 1.25 + .13; e = 17 * (1 - k) ** 1.2 + 3.2; X, Y0, Y1 = x * w, pe * h, (pe - al) * h; d.polygon([(X - e * .6, Y0), (X - e * .3, Y1), (X + e * .3, Y1), (X + e * .6, Y0)], fill=(20, 12, 12, 255)); d.line([(X + e * .22, Y0), (X + e * .12, Y1)], fill=(168, 96, 54, 255), width=max(1, int(e * .3)))
        for j in range(9): yy = Y1 + (Y0 - Y1) * (.05 + j * .022); d.ellipse([X - e * 1.15, yy - e * .26, X + e * 1.15, yy + e * .26], outline=(214, 130, 72, 255), width=max(1, int(e * .22)))
        d.ellipse([X - e * .7, Y1 - e * 1.3, X + e * .7, Y1 + e * .1], fill=(226, 150, 90, 255)); topos.append((x, pe - al - .012))
    a = arr(im)
    for i, (x, y) in enumerate(topos):
        if i in (1, 3, 6): a = raio(a, x + [.16, -.1, .12][(1, 3, 6).index(i)], -.02, x, y, 30 + i, [6.5, 5, 3][(1, 3, 6).index(i)], 6, forca=[1, .9, .6][(1, 3, 6).index(i)])
    return vinheta(a, .42, .45, .45)
def dragao():
    im = nucleo('landscape-plain.webp'); a = arr(corte(im, 0, .02, 1, .98, 1300)); h, w = a.shape[:2]; b = degrade(a, TEMPESTADE); n = ruido(h, w, 340, 41); b = b * (.5 + .7 * n[..., None]) * np.clip(1.25 - np.linspace(0, 1.15, h), .3, 1)[:, None, None]; b = raio(b, .93, -.02, .985, .52, 63, 5, 6, forca=.8); b = raio(b, .1, -.02, .03, .4, 64, 4, 5, forca=.6)
    p = Image.open(os.path.join(RAIZ, 'assets', 'portraits', 'vilao-dragao-azul.webp')).convert('RGBA'); L = int(w * .84); p = p.resize((L, round(p.size[1] * L / p.size[0])), Image.LANCZOS).filter(ImageFilter.UnsharpMask(3, 70, 2)); q = np.asarray(p).astype(np.float32) / 255; q = q[:, int(L * .03):]; W = q.shape[1]; Y = int(h * .035); al = np.zeros((h, w), np.float32); c = np.zeros((h, w, 3), np.float32); H = min(h - Y, q.shape[0]); al[Y:Y + H, :W] = q[:H, :, 3]; c[Y:Y + H, :W] = q[:H, :, :3]
    halo = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(30))).astype(np.float32)[..., None] / 255; b = 1 - (1 - b) * (1 - halo * .42 * np.array([.62, .74, 1])); cor = grade(c, .92, 1.12, -.05) * np.array([.78, .88, 1.06]); nev = np.clip((np.linspace(0, 1, h)[:, None] - .62) * 2.3 + (ruido(h, w, 210, 52) - .5) * .9, 0, .93); al2 = al * (1 - nev); a = b * (1 - al2[..., None]) + cor * al2[..., None]
    a = luz(a, .625, .285, .11, (150, 200, 255), .85); a = raio(a, .63, .28, .985, .74, 77, 8, 7); return vinheta(raio(a, .63, .28, .9, .06, 78, 3.5, 4, forca=.7), .4)
def portao():
    a = arr(corte(hist('The_Rise_Of_Wesnoth', 'trow_story_02-The_Fall.jpg'), 0, 0, .7, 1, 1300)); return vinheta(flocos(grade(a, 1.02, 1.05), 260, 3), .3)
def noite():
    a = arr(corte(hist('The_South_Guard', 'winter4.webp'), .32, .1, 1, 1, 1200)); a = degrade(a, [(0, (5, 7, 18)), (.4, (18, 24, 52)), (.7, (50, 62, 104)), (.9, (104, 120, 164)), (1, (150, 166, 204))], .95); return vinheta(flocos(a, 420, 6, forca=.7), .5)
def picos(): return vinheta(grade(arr(corte(hist('The_Deceivers_Gambit', 'mountains-wp.png'), 0, 0, 1, 1, 1400)).copy() * np.array([1.05, 1, .95], np.float32), 1.05, 1.08), .3)
def grifo():
    f = corte(nucleo('landscape-mountains-04.webp'), .1, .0, 1, .9, 1200).filter(ImageFilter.GaussianBlur(5)); a = grade(arr(f), 1.02, 1.0, .03); p = retrato('monsters/gryphon.webp'); return vinheta(cola(a, p, .385, 1.03, .77), .35)
def pasto(): return vinheta(grade(arr(corte(nucleo('landscape-mountains-04.webp'), 0, .06, 1, 1, 1200)), .96, 1.02), .3)
def acampamento(p, x, larg, sem=1, noite_=False):
    f = corte(nucleo('landscape-plain.webp'), .08, .04, .9, .94, 1200).filter(ImageFilter.GaussianBlur(4)); a = arr(f)
    if noite_: a = degrade(a, [(0, (10, 7, 16)), (.4, (38, 26, 44)), (.75, (86, 60, 72)), (1, (140, 104, 96))], .95); a = luz(a, .16, .86, .5, (255, 132, 40), .8); a = luz(a, .16, .9, .16, (255, 214, 120), .9)
    else: a = grade(a, 1.1, 1, 0, (226, 176, 116), .25)
    return vinheta(cola(a, p, x, 1.03, larg, (255, 226, 196) if noite_ else None), .4)
def cobrador(): return acampamento(retrato('goblins/rouser.webp'), .47, .8)
def piada(): return acampamento(retrato('goblins/rouser-2.webp'), .5, .78, 2, True)
def escamas(h, w, cx, cy, rx, ry, giro, sem):
    """Escamas em fileiras sobre um ovo, de baixo para cima, cada uma por cima da de baixo"""
    m = Image.new('L', (w, h), 255); d = ImageDraw.Draw(m); r = random.Random(sem); c, q = math.cos(giro), math.sin(giro); F = 15
    for j in range(F, -F - 1, -1):
        la = j / F * 1.5; k = math.cos(la); n = 11
        for i in range(-n, n + 1):
            lo = (i + (j % 2) * .5) / n * 1.62
            if abs(lo) > 1.5: continue
            u, v = rx * (1 - .26 * max(-1, min(1, -math.sin(la)))) * k * math.sin(lo), ry * math.sin(la); L = max(1.5, rx * .155 * math.cos(lo) * (.35 + .65 * k)); A = ry * .125; pts = []
            for t in range(13): an = math.pi * t / 12; pts.append((u + math.cos(an) * L, v + math.sin(an) * A))
            pts += [(u - L * .55, v - A * .9), (u + L * .55, v - A * .9)]; pts = [(cx + x * c - y * q, cy + x * q + y * c) for x, y in pts]; d.polygon(pts, fill=int(r.uniform(206, 255)), outline=92)
            d.line(pts[2:11], fill=70, width=3)
    return .3 + .7 * np.asarray(m.filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32) / 255
def ovos():
    a = arr(corte(hist('Sceptre_of_Fire', 'cave-rails-glow.webp'), .25, .15, 1, 1, 1200)); h, w = a.shape[:2]; a = np.clip(a, 0, 1) ** .7; a = degrade(a, [(0, (5, 6, 12)), (.25, (24, 30, 50)), (.6, (70, 92, 130)), (1, (180, 210, 240))], .9) * .8; a = luz(a, .47, .66, .42, (70, 120, 210), .5); Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    n = ruido(h, w, 46, 14); esc = ruido(h, w, 14, 15, 2)
    for cx, cy, rx, ry, g, s in [(.31, .67, .105, .2, -.32, 1), (.66, .66, .11, .205, .28, 2), (.485, .72, .125, .235, .04, 3)]:
        dx, dy = X / w - cx, (Y / h - cy) * h / w; c, q = math.cos(g), math.sin(g); u, v = dx * c + dy * q, -dx * q + dy * c; v2 = v * (h / w) ** 0; ryy = ry * h / w; afi = 1 - .26 * np.clip(-v2 / ryy, -1, 1); r2 = (u / (rx * afi)) ** 2 + (v2 / ryy) ** 2; m = np.clip((1 - np.sqrt(r2)) * 60, 0, 1); z = np.sqrt(np.clip(1 - r2, 0, 1)); nx, ny = u / rx, v2 / ryy; L = np.clip(nx * -.5 + ny * -.62 + z * .62, 0, 1); esp = np.clip(nx * -.42 + ny * -.52 + z * .74, 0, 1) ** 26; borda = np.clip(1 - z, 0, 1) ** 2.4
        som = np.exp(-(((X / w - cx) / (rx * 1.25)) ** 2 + ((Y / h - (cy + ry * .86)) / (ry * .3)) ** 2) * 1.6); a = a * (1 - .72 * som)[..., None]; base = np.array([38, 84, 158], np.float32) / 255; cla = np.array([146, 200, 246], np.float32) / 255; t = (L * .95 + .08 + (n - .5) * .3 + (esc - .5) * .2); cor = base * (1 - np.clip(t, 0, 1))[..., None] * .75 + cla * np.clip(t, 0, 1)[..., None]; cor = cor * escamas(h, w, cx * w, cy * h, rx * w, ry * h * (h / w), g, s)[..., None]; cor = 1 - (1 - cor) * (1 - esp[..., None] * .8); cor = 1 - (1 - cor) * (1 - borda[..., None] * np.array([.2, .4, .8]) * .55); a = a * (1 - m[..., None]) + cor * m[..., None]
    fre = ImageDraw.Draw(q_ := Image.new('L', (w, h))); r = random.Random(3)
    for _ in range(70): x, y = r.uniform(.12, .86), r.uniform(.86, .985); e = r.uniform(.012, .034); fre.polygon([((x + e * math.cos(t) * r.uniform(.7, 1.3)) * w, (y + e * .62 * math.sin(t)) * h) for t in [k * 1.05 for k in range(6)]], fill=int(r.uniform(90, 230)))
    m = np.asarray(q_.filter(ImageFilter.GaussianBlur(1.3))).astype(np.float32)[..., None] / 255; vid = np.array([54, 78, 110], np.float32) / 255 * (.6 + .9 * ruido(h, w, 30, 77)[..., None]); a = a * (1 - np.clip(m * 1.2, 0, 1) * .9) + vid * np.clip(m * 1.2, 0, 1) * .9; return vinheta(a, .55, .48, .62)
def interior(): return vinheta(grade(arr(corte(hist('The_Rise_Of_Wesnoth', 'trow_story_06-Temple_in_the_Deep.webp'), .06, 0, .98, 1, 1400)), .92, 1.04, .01), .25)
def campo(): return vinheta(grade(arr(corte(nucleo('landscape-battlefield.webp'), 0, .08, 1, 1, 1200)), .8, 1.04, 0, (214, 178, 130), .16), .35)
ROSTOS = { # pessoa: (retrato, centro x, centro y, lado)
    'holt': ('humans/footpad+female', .44, .17, .30), 'tobin': ('humans/footpad', .50, .16, .30), 'debor': ('dunefolk/falconer', .838, .264, .21), 'harun': ('dunefolk/herbalist', .40, .18, .36), 'margareth': ('humans/mage-silver+female', .50, .16, .28), 'erina': ('humans/mage-arch+female', .42, .33, .26),
    'hild': ('humans/mage+female', .57, .19, .28), 'yurislav': ('humans/ranger', .36, .25, .30), 'garrick': ('humans/thug', .47, .16, .32), 'regard': ('dwarves/lord', .42, .22, .32), 'zaynab': ('humans/mage-red+female', .47, .20, .30)}
def rostos():
    pasta = os.environ.get('SAIDA_ROSTOS') or os.path.join(RAIZ, 'assets', 'portraits')
    def grava(nome, q):
        n = 256; f = Image.new('RGB', (n, n)); d = ImageDraw.Draw(f)
        for y in range(n): t = y / n; d.line([(0, y), (n, y)], fill=(int(92 - 54 * t), int(70 - 44 * t), int(112 - 58 * t)))
        q = q.resize((n, n), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 60, 2)); f.paste(q, (0, 0), q); f.save(os.path.join(pasta, f'rosto-{nome}.webp'), quality=88, method=6)
    for nome, (arq, cx, cy, lado) in ROSTOS.items():
        im = retrato(arq + '.webp'); w, h = im.size; L = int(w * lado); x, y = int(w * cx - L / 2), int(h * cy - L / 2); c = Image.new('RGBA', (L, L)); c.paste(im.crop((x, y, x + L, y + L)), (0, 0)); grava(nome, c)
    im = hist('The_Rise_Of_Wesnoth', 'trow_intro_09.webp').convert('RGBA'); w, h = im.size; L = int(h * .56); grava('vayle', im.crop((int(w * .672 - L / 2), int(h * .13), int(w * .672 - L / 2) + L, int(h * .13) + L)))
    print('rostos', len(ROSTOS) + 1)

CENAS = dict(sapador=sapador, poco=poco, cisterna=cisterna, lanterna=lanterna, comboio=comboio, fortaleza=fortaleza, ruina=ruina, colheita=colheita, tunel=tunel, vayle=vayle, persuasao=persuasao, linha=linha, copo=copo, **{'copo-chuva': copo_chuva, 'copo-raspada': copo_raspada, 'poco-holt': poco_holt}, rei=rei, corda=corda, vespera=vespera, caderno=caderno, mastros=mastros, dragao=dragao, portao=portao, noite=noite, picos=picos, grifo=grifo, pasto=pasto, cobrador=cobrador, piada=piada, ovos=ovos, interior=interior, campo=campo)
if __name__ == '__main__':
    os.makedirs(SAIDA, exist_ok=True)
    if len(sys.argv) < 2 or 'rostos' in sys.argv: rostos()
    for n in [n for n in sys.argv[1:] if n != 'rostos'] or ([] if 'rostos' in sys.argv else CENAS):
        im = img(CENAS[n]()); f = os.path.join(SAIDA, f'cena-{n}.webp'); im.save(f, quality=74 if n == 'poco-holt' else 84, method=6); print(n, im.size, os.path.getsize(f) // 1024, 'KB')
