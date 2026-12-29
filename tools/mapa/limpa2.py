import sys; sys.path.insert(0,'/tmp/claude-0/s/466473674924/scratchpad/mapa/py')
import limpa,cv2,numpy as np; W=limpa.W
O=cv2.imread(W+'stonelands-modelo.png'); L=cv2.imread(W+'work/limpo1.png'); M=cv2.imread(W+'work/mask1.png',0); B=cv2.imread(W+'work/mask2.png',0)
out=L.copy(); n,lab,st,_=cv2.connectedComponentsWithStats(B)
for i in range(1,n):
    x,y,w,h,_a=st[i]; cx,cy=x+w//2,y+h//2; T=448; x0=min(max(0,cx-T//2),1536-T); y0=min(max(0,cy-T//2),1024-T)
    m=((lab==i)*255).astype(np.uint8); base=L.copy()       # vizinhanca ja limpa de texto
    r=limpa.run(base,m,(x0,y0,x0+T,y0+T)); k=m>0; out[k]=r[k]
cv2.imwrite(W+'work/limpo1b.png',out)
