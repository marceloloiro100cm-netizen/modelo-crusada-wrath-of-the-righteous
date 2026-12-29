# limpa rotulos do mapa de Cormyr (so para servir de terreno vizinho) e sobe 2x
import sys; sys.path.insert(0,'/tmp/claude-0/s/466473674924/scratchpad/mapa/py')
import limpa; from esr2 import *
W=limpa.W; im=cv2.imread(W+'cormyr-original.jpg'); L=im.astype(int).mean(2); H,WW=L.shape
P=lambda q:cv2.fillPoly(np.zeros((H,WW),np.uint8),[np.int32(q)],255)>0
labs=[[(335,330),(560,295),(565,335),(350,385)],[(655,440),(915,405),(925,450),(670,500)],[(1075,465),(1265,430),(1275,480),(1090,530)],[(1290,320),(1565,295),(1572,355),(1305,378)],[(750,1080),(1155,1080),(1160,1130),(755,1140)]]
m=np.zeros((H,WW),np.uint8)
for q in labs: m|=(P(q)&(L<115)).astype(np.uint8)*255
m=cv2.dilate(m,np.ones((13,13),np.uint8)); out=im.copy()
for x0,y0 in((320,130),(560,230),(960,270),(1088,130),(730,740)):
    x0=min(x0,WW-512); y0=min(y0,H-448); out=limpa.run(out,m,(x0,y0,x0+512,y0+448)); m[y0:y0+448,x0:x0+512]=0
cv2.imwrite(W+'work/cormyr_limpo.png',out)
o=up(gen(.6),out); o=cv2.resize(o,(WW*2,H*2),interpolation=cv2.INTER_AREA); cv2.imwrite(W+'work/cormyr_limpo2x.png',o)
