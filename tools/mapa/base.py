import cv2,numpy as np; W='/tmp/claude-0/s/466473674924/scratchpad/mapa/work/'
e=cv2.imread(W+'base2x_esr.png').astype(np.float32); o=cv2.imread(W+'limpo2.png'); l=cv2.resize(o,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
# baixa frequencia do original (cor fiel) + detalhe do ESRGAN + parte da textura original
b=e*.68+l*.32; b=b+cv2.GaussianBlur(l,(0,0),6)-cv2.GaussianBlur(b,(0,0),6)
us=b-cv2.GaussianBlur(b,(0,0),1.1); b=b+us*.35
cv2.imwrite(W+'base2x.png',b.clip(0,255).astype(np.uint8))
