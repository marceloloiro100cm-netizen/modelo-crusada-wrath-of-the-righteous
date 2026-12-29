import cv2,sys
im=cv2.imread(sys.argv[1]); s=float(sys.argv[2]); outs=[]
import numpy as np
bs=[tuple(map(int,a.split(','))) for a in sys.argv[4:]]
t=[cv2.resize(im[b[1]:b[3],b[0]:b[2]],None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC) for b in bs]
cols=2 if len(t)>1 else 1
rows=[]
for i in range(0,len(t),cols):
    r=t[i:i+cols]; h=max(a.shape[0] for a in r); r=[cv2.copyMakeBorder(a,0,h-a.shape[0]+4,0,4,cv2.BORDER_CONSTANT) for a in r]; rows.append(np.hstack(r))
w=max(r.shape[1] for r in rows); rows=[cv2.copyMakeBorder(r,0,0,0,w-r.shape[1],cv2.BORDER_CONSTANT) for r in rows]
cv2.imwrite(sys.argv[3],np.vstack(rows))
