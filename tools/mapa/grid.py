import cv2,sys
im=cv2.imread('/tmp/claude-0/s/466473674924/scratchpad/mapa/cormyr-original.jpg')
x0,y0,x1,y1,s,out=[int(v) for v in sys.argv[1:6]]+[sys.argv[6]]
c=cv2.resize(im[y0:y1,x0:x1],None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)
for x in range((x0+19)//20*20,x1,20):
    M=x%100==0; cv2.line(c,((x-x0)*s,0),((x-x0)*s,c.shape[0]),(255,0,0) if M else (255,255,255),1)
    if x%40==0: cv2.putText(c,str(x),((x-x0)*s+1,10),0,.38,(0,0,255),1)
for y in range((y0+19)//20*20,y1,20):
    M=y%100==0; cv2.line(c,(0,(y-y0)*s),(c.shape[1],(y-y0)*s),(255,0,0) if M else (255,255,255),1)
    cv2.putText(c,str(y),(1,(y-y0)*s-1),0,.38,(0,0,255),1)
cv2.imwrite(out,c)
