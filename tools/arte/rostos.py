"""Recorta rostos para as medalhas redondas, a partir dos retratos de corpo inteiro (arte do Battle for Wesnoth).
Uso: python3 tools/arte/rostos.py    Escreve assets/portraits/rosto-*.webp. Caixas em fração da imagem: centro x, centro y, lado."""
import os
from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'portraits')
ROSTOS = {
    'marechal': ('general-marechal', .47, .20, .36), 'espadachim-deserto': ('general-espadachim-deserto', .30, .18, .28), 'arquimago': ('general-arquimago', .40, .37, .36),
    'veterano': ('general-veterano', .44, .26, .34), 'capitao-deserto': ('general-capitao-deserto', .50, .15, .34), 'falcoeira': ('general-falcoeira', .80, .26, .32), 'cavaleiro': ('general-cavaleiro', .38, .15, .30),
    'anao': ('u-anao', .44, .20, .40), 'lanceiro': ('u-lanceiro', .49, .24, .32), 'arqueiro': ('u-arqueiro', .50, .17, .34), 'rei-goblin': ('vilao-senhor-orc', .60, .40, .42), 'zhent': ('u-zhent-mago', .46, .15, .34),
}
def fundo(n):
    f = Image.new('RGB', (n, n)); d = ImageDraw.Draw(f)
    for y in range(n):
        t = y / n; d.line([(0, y), (n, y)], fill=(int(92 - 54 * t), int(70 - 44 * t), int(112 - 58 * t)))
    return f
for nome, (arq, cx, cy, lado) in ROSTOS.items():
    im = Image.open(os.path.join(R, arq + '.webp')).convert('RGBA'); w, h = im.size; L = int(w * lado); x, y = int(w * cx - L / 2), int(h * cy - L / 2)
    c = Image.new('RGBA', (L, L)); c.paste(im.crop((x, y, x + L, y + L)), (0, 0)); c = c.resize((256, 256), Image.LANCZOS)
    f = fundo(256); s = c.split()[3].filter(ImageFilter.GaussianBlur(6)); f.paste((18, 10, 24), (3, 5), s.point(lambda v: v // 2)); f.paste(c, (0, 0), c); f.save(os.path.join(R, f'rosto-{nome}.webp'), quality=88)
print(len(ROSTOS), 'rostos')
