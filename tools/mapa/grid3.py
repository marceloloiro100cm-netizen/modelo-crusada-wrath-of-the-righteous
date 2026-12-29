import cv2,sys
im=cv2.imread(sys.argv[7]); x0,y0,x1,y1=map(int,sys.argv[1:5]); s=float(sys.argv[5]); st=int(sys.argv[8]) if len(sys.argv)>8 else 20
c=cv2.resize(im[y0:y1,x0:x1],None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)
for x in range((x0+st-1)//st*st,x1,st):
    X=int((x-x0)*s); cv2.line(c,(X,0),(X,c.shape[0]),(255,0,0) if x%100==0 else (235,235,235),1)
    if x%(2*st)==0: cv2.putText(c,str(x),(X+1,11),0,.42,(0,0,255),1)
for y in range((y0+st-1)//st*st,y1,st):
    Y=int((y-y0)*s); cv2.line(c,(0,Y),(c.shape[1],Y),(255,0,0) if y%100==0 else (235,235,235),1); cv2.putText(c,str(y),(1,Y-1),0,.42,(0,0,255),1)
cv2.imwrite(sys.argv[6],c)
