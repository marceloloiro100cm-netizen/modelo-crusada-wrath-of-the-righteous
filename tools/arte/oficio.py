"""Pintura feita só com contas (Pillow e numpy), sem usar imagem de terceiros: pano, pergaminho, cera, fita, madeira e pedra.
Uso: python3 tools/arte/oficio.py [nomes...]      Escreve em tools/arte/trabalho (partes) e em assets/."""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from cenas import AQUI, RAIZ, TRAB, arr, img, lum, ruido, luz, vinheta
def desfoca(m, r):
    """Desfoque de Gauss em números reais, uma direção de cada vez"""
    m = np.asarray(m, np.float32); R = max(1, int(r * 2.6 + .5)); k = np.exp(-np.arange(-R, R + 1) ** 2 / (2 * r * r)).astype(np.float32); k /= k.sum()
    for e in (0, 1): p = np.pad(m, [(R, R) if i == e else (0, 0) for i in range(m.ndim)], 'edge'); n = m.shape[e]; m = sum(k[i] * np.take(p, range(i, i + n), e) for i in range(2 * R + 1))
    return m
def normal(alt, f=1.0):
    gy, gx = np.gradient(alt.astype(np.float32)); n = np.stack([-gx * f, -gy * f, np.ones_like(alt, np.float32)], -1); return n / np.linalg.norm(n, axis=-1, keepdims=True)
def ilumina(n, d=(-.5, -.62, .6), brilho=30):
    d = np.array(d, np.float32); d = d / np.linalg.norm(d); dif = np.clip(n @ d, 0, 1); m = d + np.array([0, 0, 1], np.float32); m /= np.linalg.norm(m); return dif, np.clip(n @ m, 0, 1) ** brilho
def rampa(v, pontos):
    xs = [p[0] for p in pontos]; return np.stack([np.interp(v, xs, [p[1][c] / 255 for p in pontos]) for c in range(3)], -1).astype(np.float32)
PURPURA = [(0, (16, 6, 30)), (.35, (52, 22, 84)), (.62, (94, 48, 140)), (.85, (146, 96, 190)), (1, (206, 170, 232))]
def pano(h, w, dobras=7, sem=1, cores=PURPURA, forca=1.0):
    """Veludo caído em dobras verticais"""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); o = ruido(h, w, max(h, w) // 2, sem, 3); X = x / w * dobras * 2 * math.pi + (o - .5) * 5 + y / h * .5
    alt = np.sin(X) * .6 + np.sin(X * 2.3 + 1.7 + y / h) * .28 + np.sin(X * .47 + 2) * .5; alt = alt * (.65 + .5 * y / h); n = normal(alt * w / dobras * .085); dif, esp = ilumina(n, (-.7, -.25, .62), 14); t = ruido(h, w, 5, sem + 5, 2); v = .1 + dif * .62 * forca + esp * .16 + (t - .5) * .05
    return rampa(np.clip(v, 0, 1), cores)
def pano_social():
    a = pano(630, 1200, 8, 4); a = luz(a, .5, .42, .5, (120, 70, 190), .22); a = vinheta(a * .74, .85, .5, .45); os.makedirs(TRAB, exist_ok=True); img(a).save(os.path.join(TRAB, 'pano-social.png'))
def leve():
    """Emagrece os PNG da marca (paleta de 256 cores com transparência)"""
    p = os.path.join(RAIZ, 'assets', 'marca')
    for f in os.listdir(p):
        if f.endswith('.png') and '16' not in f and '32' not in f and '48' not in f: im = Image.open(os.path.join(p, f)).convert('RGBA'); im = im.convert('RGB').quantize(256, Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG) if im.getextrema()[3][0] == 255 else im.quantize(256, Image.FASTOCTREE); im.save(os.path.join(p, f), optimize=True); print(f, os.path.getsize(os.path.join(p, f)) // 1024, 'KB')
def pincel(a, r=4):
    """Pincelada: cada ponto toma a média do quadrante vizinho mais uniforme (filtro de Kuwahara)"""
    l = lum(a); c = np.concatenate([a, l[..., None], (l ** 2)[..., None]], -1); p = np.pad(c, ((r + 1, r), (r + 1, r), (0, 0)), 'edge').cumsum(0).cumsum(1); h, w = l.shape; k = r + 1; m = []; v = []
    for dy in (0, r):
        for dx in (0, r): s = (p[dy + k:dy + k + h, dx + k:dx + k + w] - p[dy:dy + h, dx + k:dx + k + w] - p[dy + k:dy + k + h, dx:dx + w] + p[dy:dy + h, dx:dx + w]) / k ** 2; m.append(s[..., :3]); v.append(s[..., 4] - s[..., 3] ** 2)
    v = np.stack(v); q = 1 / (1e-5 + np.clip(v, 0, None)) ** 3; q /= q.sum(0); return (np.stack(m) * q[..., None]).sum(0)
def tinta(t, larg=1.0, corte=.16):
    """Contorno a partir do passe de traço (direção da superfície e objeto)"""
    n = t[..., :2]; o = np.round(t[..., 2] * 16); g = np.zeros(o.shape, np.float32)
    for e in (0, 1): d = np.abs(np.roll(n, 1, e) - np.roll(n, -1, e)).sum(-1); g = np.maximum(g, np.clip((d - corte) / .3, 0, 1) * .75); g = np.maximum(g, (np.roll(o, 1, e) != np.roll(o, -1, e)).astype(np.float32))
    g[:2] = g[-2:] = 0; g[:, :2] = g[:, -2:] = 0; return np.clip(desfoca(g, larg) * 1.25, 0, 1)
def acabamento(nome, r=3, traco=.8, cor=(26, 14, 20), sat=1.08, vin=.4, brilho=.0, saida=None, foco=(.5, .5), corte=.16, nitidez=70, q=84):
    """Transforma o desenho em três dimensões em pintura com contorno a tinta"""
    a = arr(Image.open(os.path.join(TRAB, nome + '-cor.png'))); t = arr(Image.open(os.path.join(TRAB, nome + '-traco.png'))); h, w = a.shape[:2]; b = pincel(a, r); b = b * .8 + a * .2; b = b * (.965 + .07 * ruido(h, w, 5, 3, 2)[..., None]); m = tinta(t, .8, corte)[..., None] * traco * (.7 + .5 * ruido(h, w, 40, 8)[..., None]); b = b * (1 - m) + np.array(cor, np.float32) / 255 * m; l = lum(b)[..., None]; b = l + (b - l) * sat
    if brilho: z = np.clip(a - .62, 0, 1); b = 1 - (1 - np.clip(b, 0, 1)) * (1 - np.clip(desfoca(z, 9) * 1.4 + desfoca(z, 26) * 1.6, 0, 1) * brilho)
    b = vinheta(np.clip(b, 0, 1), vin, *foco)
    im = img(b).filter(ImageFilter.UnsharpMask(1.6, nitidez, 2)); f = saida or os.path.join(RAIZ, 'assets', 'art', f'cena-{nome}.webp'); im.save(f, quality=q, method=6); print(os.path.basename(f), im.size, os.path.getsize(f) // 1024, 'KB'); return im
DECRETOS = {'celeiros': dict(brilho=.55), 'turno': dict(brilho=.7), 'pedagio': dict(brilho=.2), 'cisternas': dict(brilho=.5), 'ronda': dict(brilho=.7), 'mensageiros': dict(brilho=.2)}
def decreto(n): acabamento('decreto-' + n, r=2, traco=.85, vin=.42, saida=os.path.join(RAIZ, 'assets', 'art', f'decreto-{n}.webp'), corte=.14, **DECRETOS[n])
def retrato(nome, q, larg=560, brilho=0, corte_=None):
    """Busto com fundo transparente, a partir do quadro q da mesma cena"""
    alvo = os.path.join(RAIZ, 'assets', 'portraits', 'u-' + nome + '.webp'); tmp = os.path.join(TRAB, 'retrato-' + nome + '.webp'); acabamento(q, r=3, traco=.9, vin=0, brilho=brilho, saida=tmp, q=95); im = Image.open(tmp).convert('RGB'); t = np.asarray(Image.open(os.path.join(TRAB, q + '-traco.png')).convert('RGB'))[..., 2] > 3; al = desfoca(t.astype(np.float32), 1.0); al = np.clip((al - .22) * 1.8, 0, 1); im = im.convert('RGBA'); im.putalpha(Image.fromarray((al * 255).astype(np.uint8))); im = im.crop(corte_ or (0, 0, im.width, im.width)).resize((448, 448), Image.LANCZOS); im.save(alvo, quality=86, method=6); print(os.path.basename(alvo), im.size, os.path.getsize(alvo) // 1024, 'KB')
UNICAS = {'condessa': dict(brilho=.15), 'armaduras': dict(brilho=.5), 'opiniao': dict(brilho=.15), 'colher': dict(brilho=.5), 'carvalho': dict(brilho=.15), 'oleg': dict(brilho=.2)}
SO_RETRATO = {'lampiao': .6, 'lavadeiras': .2}
OBRAS = {**{'r-' + n: (lambda n=n: retrato(n, n, brilho=SO_RETRATO[n])) for n in SO_RETRATO}, **{n: (lambda n=n: acabamento(n, **UNICAS[n])) for n in UNICAS}, **{'r-' + n: (lambda n=n: retrato(n, n + '-1', brilho=UNICAS[n]['brilho'])) for n in UNICAS}, 'golem': lambda: acabamento('golem', brilho=.15), 'r-golem': lambda: retrato('golem-ferro', 'golem-1', brilho=.5), **{'decreto-' + n: (lambda n=n: decreto(n)) for n in DECRETOS}, 'pedra-netherese': lambda: acabamento('pedra-netherese', brilho=.7), 'fragmento-ceu': lambda: acabamento('fragmento-ceu', brilho=.7, saida=os.path.join(RAIZ, 'assets', 'art', 'fragmento-ceu.webp')), 'fragmento': lambda: acabamento('fragmento', brilho=.7, saida=os.path.join(RAIZ, 'assets', 'art', 'fragmento.webp')), 'pano-social': pano_social, 'leve': leve}
if __name__ == '__main__':
    for n in sys.argv[1:] or OBRAS: OBRAS[n](); print(n)
