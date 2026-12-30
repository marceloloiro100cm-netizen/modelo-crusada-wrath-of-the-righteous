"""Recorta os 17 estandartes de tipo de tropa da folha do dono (arte dele, direitos reservados) para assets/tipos/.
Uso: python3 tools/arte/estandartes.py <folha Modelo.png>"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); im = Image.open(sys.argv[1]).convert('RGB'); os.makedirs(os.path.join(RAIZ, 'assets', 'tipos'), exist_ok=True)
CAIXAS = {'apoio': (60, 100, 250, 308), 'arqueiros': (318, 100, 508, 308), 'batedores': (570, 100, 760, 308), 'cavalaria': (814, 100, 1004, 308), 'criminosos': (1062, 100, 1248, 308), 'cruzados': (1306, 100, 1494, 308), 'engenheiros': (66, 406, 260, 612), 'especial': (320, 406, 512, 612), 'guarda-pessoal': (570, 406, 758, 612), 'guarnicao': (814, 406, 1006, 612), 'guerrilheiros': (1066, 406, 1250, 612), 'infantaria': (1310, 406, 1502, 612), 'marinheiros': (70, 712, 268, 914), 'mercenarios': (360, 712, 554, 914), 'navios': (644, 712, 850, 914), 'plebeus': (946, 712, 1166, 914), 'saqueadores': (1244, 712, 1452, 914)}
for n, c in CAIXAS.items():
    q = im.crop(c); a = np.asarray(q).astype(np.float32); h, w = a.shape[:2]; fundo = np.median(np.concatenate([a[:3].reshape(-1, 3), a[-3:].reshape(-1, 3)]), 0); d = np.abs(a - fundo).max(-1); livre = d < 34; vis = np.zeros((h, w), bool); vis[0] = livre[0]; vis[-1] = livre[-1]; vis[:, 0] = livre[:, 0]; vis[:, -1] = livre[:, -1]
    for _ in range(600): # o fundo cresce a partir das bordas
        v = vis.copy(); v[1:] |= vis[:-1]; v[:-1] |= vis[1:]; v[:, 1:] |= vis[:, :-1]; v[:, :-1] |= vis[:, 1:]; v &= livre
        if (v == vis).all(): break
        vis = v
    m = Image.fromarray((~vis * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.7)); r = q.convert('RGBA'); r.putalpha(m); b = m.point(lambda v: 255 if v > 90 else 0).getbbox(); r = r.crop(b); r = r.resize((r.width * 3 // 2, r.height * 3 // 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2)); f = os.path.join(RAIZ, 'assets', 'tipos', n + '.webp'); r.save(f, quality=88, method=6); print(n, r.size, os.path.getsize(f) // 1024, 'KB')
