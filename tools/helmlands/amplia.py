"""Amplia o terreno para 4800 x 3200 (Real-ESRGAN general-x4v3, reduzido à metade). Uso: python amplia.py <pasta com esr2.py> <pasta de trabalho>"""
import sys; sys.path.insert(0, sys.argv[1])
from esr2 import *
import time
S = sys.argv[2] + '/'; im = cv2.cvtColor(cv2.imread(S + 'terreno.png'), cv2.COLOR_BGR2RGB); n = gen(.75); h, w = im.shape[:2]; out = np.zeros((h * 2, w * 2, 3), np.uint8); T, P = 320, 12; torch.set_num_threads(4); t0 = time.time()
b = cv2.copyMakeBorder(im, P, P, P, P, cv2.BORDER_REFLECT)
with torch.inference_mode():
    for y in range(0, h, T):
        for x in range(0, w, T):
            a, c = min(T, h - y), min(T, w - x); t = b[y:y + a + 2 * P, x:x + c + 2 * P].astype(np.float32) / 255
            o = n(torch.from_numpy(t.transpose(2, 0, 1))[None].contiguous())[0].numpy().transpose(1, 2, 0)[P * 4:(P + a) * 4, P * 4:(P + c) * 4]
            out[y * 2:(y + a) * 2, x * 2:(x + c) * 2] = (cv2.resize(o, (c * 2, a * 2), interpolation=cv2.INTER_AREA).clip(0, 1) * 255 + .5).astype(np.uint8)
        print(y, round(time.time() - t0), flush=True)
cv2.imwrite(S + 'mapa2x.png', cv2.cvtColor(out, cv2.COLOR_RGB2BGR))
