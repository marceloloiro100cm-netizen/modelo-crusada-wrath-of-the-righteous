"""Desenha o hipogrifo do correio em vetor (pena por pena) e grava decreto-mensageiros.svg, a figura que a cena usa no céu."""
import math, os, random
R = random.Random(4); o = []; T = '#1f120d'
def mix(a, b, t): p = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]; return '#%02x%02x%02x' % tuple(round(x + (y - x) * t) for x, y in zip(p(a), p(b)))
def pena(x, y, ang, comp, larg, cor, escura, e=5):
    c, s = math.cos(ang), math.sin(ang); P = lambda u, v: f'{x + u * c - v * s:.0f} {y + u * s + v * c:.0f}'; L = larg
    o.append(f'<path d="M{P(0, -L * .3)} C{P(comp * .3, -L * .62)} {P(comp * .8, -L * .56)} {P(comp, 0)} C{P(comp * .86, L * .5)} {P(comp * .35, L * .6)} {P(0, L * .3)}Z" fill="{cor}" stroke="{T}" stroke-width="{e}" stroke-linejoin="round"/>')
    o.append(f'<path d="M{P(comp * .1, L * .12)} C{P(comp * .4, L * .5)} {P(comp * .8, L * .4)} {P(comp * .97, L * .02)} L{P(comp * .3, 0)}Z" fill="{escura}" opacity=".6"/><path d="M{P(0, 0)} L{P(comp * .9, 0)}" stroke="{T}" stroke-width="{e * .45:.1f}" opacity=".6"/>')
def asa(omb, pulso, ponta, claro, escuro, n=9, comp=390, esp=1):
    """ombro, pulso (dobra da asa) e direção da ponta, em graus"""
    a0 = math.radians(ponta[0]); a1 = math.radians(ponta[1]); m = 8
    for i in range(m): t = i / (m - 1); x = omb[0] + (pulso[0] - omb[0]) * t; y = omb[1] + (pulso[1] - omb[1]) * t; pena(x, y, a1 + (math.radians(ponta[2]) - a1) * (1 - t), comp * (.5 + .26 * t), 62, mix(claro, escuro, .55 - .25 * t), escuro)
    for i in range(n): t = i / (n - 1); pena(pulso[0], pulso[1], a1 + (a0 - a1) * t, comp * (.8 + .3 * math.sin(t * 2.2 + .35)), 54, mix(escuro, claro, .3 + .3 * (i % 2)), escuro)
    for k, (f, q, w) in enumerate([(.44, .5, 44), (.27, .75, 36)]):
        for i in range(9): t = i / 8; x = omb[0] + (pulso[0] - omb[0]) * t; y = omb[1] + (pulso[1] - omb[1]) * t; pena(x, y, a1 + (math.radians(ponta[2]) - a1) * (1 - t) * .9, comp * f * (.75 + .25 * t), w, mix(claro, '#ffffff', .12 * k + .05), mix(claro, escuro, .5), 4)
    dx, dy = pulso[0] - omb[0], pulso[1] - omb[1]; L = math.hypot(dx, dy); nx, ny = -dy / L * 17, dx / L * 17
    for k in range(3):
        for i in range(12 - k): t = (i + .5 * (k % 2)) / 11; x = omb[0] + dx * t - nx * (.8 - .9 * k); y = omb[1] + dy * t - ny * (.8 - .9 * k); pena(x, y, a1 + (math.radians(ponta[2]) - a1) * (1 - t) * .8, comp * .15, 26, mix(claro, '#ffffff', .1 + .1 * k), mix(claro, escuro, .45), 3)
    nx, ny = nx * .45, ny * .45
    o.append(f'<path d="M{omb[0] - nx * 1.7:.0f} {omb[1] - ny * 1.7:.0f} L{pulso[0] - nx:.0f} {pulso[1] - ny:.0f} Q{pulso[0] + dx / L * 26:.0f} {pulso[1] + dy / L * 26:.0f} {pulso[0] + nx:.0f} {pulso[1] + ny:.0f} L{omb[0] + nx * 1.7:.0f} {omb[1] + ny * 1.7:.0f}Z" fill="{mix(claro, "#ffffff", .22)}" stroke="{T}" stroke-width="5"/>')
def forma(d, cor, e=6, extra=''): o.append(f'<path d="{d}" fill="{cor}" stroke="{T}" stroke-width="{e}" stroke-linejoin="round" stroke-linecap="round" {extra}/>')
CL, ES, PE, PO = '#c9a06a', '#5d3d24', '#8a5a34', '#5a371f'
asa((560, 520), (690, 250), (-118, -62, -20), '#a98357', '#4a2f1d', 8, 330)                         # asa de trás
forma('M330 560 C250 520 190 560 130 540 C90 526 60 560 24 556 C60 574 40 590 14 594 C44 606 54 616 34 646 C70 634 92 642 104 676 C124 652 150 652 168 684 C200 648 262 650 330 620Z', '#3a241a')  # cauda
o.append('<path d="M300 585 C220 560 160 590 60 572 M300 600 C230 600 170 620 90 632" fill="none" stroke="#7d5638" stroke-width="5"/>')
forma('M360 640 C330 700 300 720 236 716 C200 716 176 742 140 780 L112 768 C92 772 92 800 104 812 L150 812 C182 786 210 764 246 762 C320 764 372 742 420 690Z', PO)     # perna de trás, longe
forma('M640 640 C690 660 730 690 742 730 C748 760 724 786 700 800 L672 792 M700 800 L690 832 M700 800 L726 826', 'none', 22); o.append('<path d="M640 640 C690 660 730 690 742 730 C748 760 724 786 700 800 L672 792 M700 800 L690 832 M700 800 L726 826" fill="none" stroke="#a9812f" stroke-width="11" stroke-linecap="round"/>')
forma('M320 590 C330 520 400 494 480 498 C560 500 600 470 640 440 C690 470 712 540 690 610 C668 676 600 704 520 700 C440 700 390 712 350 680 C326 660 316 620 320 590Z', PE)   # corpo
o.append('<path d="M336 640 C360 690 440 688 520 690 C600 692 660 668 682 612 C640 650 560 660 500 654 C430 650 370 660 336 640Z" fill="#4d2d1a" opacity=".55"/><path d="M350 560 C390 520 460 514 520 518" fill="none" stroke="#c08a58" stroke-width="9" stroke-linecap="round" opacity=".7"/>')
forma('M344 610 C320 700 276 760 206 772 C176 780 150 812 128 846 L98 838 C82 846 84 870 100 880 L146 876 C176 844 200 826 226 822 C320 812 400 766 436 680Z', PE)     # perna de trás, perto
forma('M98 838 L128 846 L146 876 L100 880 C84 870 82 846 98 838Z', '#241812', 4)
forma('M560 520 C590 470 640 420 668 372 C690 330 740 310 786 318 C826 326 846 352 842 392 C836 426 800 440 772 446 C756 500 738 560 700 616 C668 668 600 664 576 620 C560 590 552 550 560 520Z', '#e2cfa6')  # pescoço e cabeça de águia
for i in range(26): t = i / 26; x = 590 + 150 * t + R.uniform(-26, 26); y = 640 - 250 * t + R.uniform(-22, 22); o.append(f'<path d="M{x:.0f} {y:.0f} q-10 18 -4 34 q14 -8 16 -30" fill="{R.choice(["#c7a974", "#f0e2c0", "#b8955f"])}" stroke="{T}" stroke-width="2.4" stroke-linejoin="round"/>')
forma('M836 344 C872 340 906 362 912 404 C914 420 906 434 896 440 C892 418 876 410 846 410 C834 408 826 398 824 388Z', '#e0a93a'); o.append(f'<path d="M832 388 C858 384 880 390 898 402" fill="none" stroke="{T}" stroke-width="4"/>')
forma('M700 342 C690 306 672 292 648 284 C654 316 664 342 688 364Z', '#cdb27c', 5); o.append(f'<path d="M772 360 L818 372 L804 384 C790 386 778 378 772 360Z" fill="#ffd35c" stroke="{T}" stroke-width="5"/><circle cx="799" cy="374" r="6" fill="{T}"/><path d="M764 350 L826 366" stroke="{T}" stroke-width="8" stroke-linecap="round"/>')
forma('M640 660 C676 700 700 716 716 760 C722 790 700 812 676 826 L644 820 M676 826 L664 860 M676 826 L704 852', 'none', 26); o.append('<path d="M640 660 C676 700 700 716 716 760 C722 790 700 812 676 826 L644 820 M676 826 L664 860 M676 826 L704 852" fill="none" stroke="#dcab3e" stroke-width="14" stroke-linecap="round"/>')
o.append(f'<path d="M566 512 C580 590 590 650 604 676" fill="none" stroke="{T}" stroke-width="22"/><path d="M566 512 C580 590 590 650 604 676" fill="none" stroke="#6a3a9c" stroke-width="12"/>')
forma('M430 590 L566 574 L580 680 L446 700Z', '#5b2f8c'); forma('M426 588 L568 570 L574 618 C530 646 470 650 434 634Z', '#7a47b4'); o.append(f'<path d="M448 580 L470 528 L520 540 L512 574" fill="#f3e4bd" stroke="{T}" stroke-width="5"/><path d="M500 574 L528 534 L560 556 L556 570" fill="#fbf0d2" stroke="{T}" stroke-width="5"/><circle cx="503" cy="630" r="15" fill="#e0b24a" stroke="{T}" stroke-width="5"/>')
asa((540, 540), (400, 236), (-196, -124, -170), CL, ES, 10, 390)                                       # asa da frente
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -90 1024 1024" width="1024" height="1024">' + ''.join(o) + '</svg>\n'
if __name__ == '__main__': open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'decreto-mensageiros.svg'), 'w').write(svg); print(len(svg) // 1024, 'KB')
