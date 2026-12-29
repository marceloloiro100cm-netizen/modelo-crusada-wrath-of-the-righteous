import sys; sys.path.insert(0,'/tmp/claude-0/s/466473674924/scratchpad/mapa/py')
from esr2 import *
R='/tmp/claude-0/s/466473674924/scratchpad/mapa/'
im=cv2.imread(R+'stonelands-modelo.png')[150:290,1130:1330]
dn=lambda a:cv2.resize(a,(400,280),interpolation=cv2.INTER_AREA)
lz=cv2.resize(im,(400,280),interpolation=cv2.INTER_LANCZOS4)
t=time.time(); X=up2(x2(),im); print('x2',time.time()-t)
t=time.time(); g0=dn(up(gen(0.),im)); print('gen',time.time()-t); g5=dn(up(gen(.5),im)); g1=dn(up(gen(1.),im)); ph=dn(cv2.imread(R+'work/s_photo.png'))
r1=np.hstack([lz,X,ph]); r2=np.hstack([g0,g5,g1]); v=np.vstack([r1,r2]); cv2.imwrite(R+'work/s_cmp2.png',cv2.resize(v,None,fx=1.4,fy=1.4,interpolation=cv2.INTER_CUBIC))
