import sys,numpy as np; from PIL import Image
A='/home/user/cruzada/assets/map/'; b=Image.open(A+'stonelands.webp').convert('RGBA'); c=Image.alpha_composite(b,Image.open(A+'stonelands-sombra.webp').convert('RGBA')).convert('RGB') if sys.argv[1]=='c' else b.convert('RGB')
B=[tuple(map(int,a.split(','))) for a in sys.argv[3:]]; W=max(x[2] for x in B); im=Image.new('RGB',(W*2,sum(max(B[i][3],B[i+1][3] if i+1<len(B) else 0) for i in range(0,len(B),2)))); y=0
for i in range(0,len(B),2):
    for j,k in enumerate(B[i:i+2]): im.paste(c.crop((k[0],k[1],k[0]+k[2],k[1]+k[3])),(j*W,y))
    y+=max(k[3] for k in B[i:i+2])
im.save(sys.argv[2])
