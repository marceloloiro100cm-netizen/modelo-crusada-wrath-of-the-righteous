import sys; sys.path.insert(0,'/tmp/claude-0/s/466473674924/scratchpad/mapa/py')
from esr2 import *
R='/tmp/claude-0/s/466473674924/scratchpad/mapa/work/'; im=cv2.imread(R+sys.argv[1]); t=time.time(); o=up2(x2(),im); cv2.imwrite(R+sys.argv[2],o); print('ok',o.shape,time.time()-t,flush=True)
