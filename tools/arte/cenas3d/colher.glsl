// Quem Fez a Sopa: antes do sol, a tenda da cozinha acesa por dentro e a sombra de um ogro de avental provando a panela.
#define LONGE 60.
#define PASSO .72
#define NLUZ 3
#define NEVOA 22.
#define DENSA .05
#define AMOSTRAS 4
float chao(vec2 z){return .22*(fb(vec3(z*.4,1.))-.5)+.03*fb(vec3(z*3.,2.));}
float lona(vec3 p){vec3 q=p-vec3(.3,0,-1.6);float a=abs(q.x);float pre=.05*sin(q.y*2.+q.x*5.)*smoothstep(3.6,.4,q.y)+.03*sin(q.z*7.);float par=caixa(q-vec3(0,1.35,0),vec3(3.3,1.35,1.9),.08)+pre*.6;float te=max(dot(vec2(a,q.y-2.65),normalize(vec2(.52,1.)))-1.22-.05*sin(a*2.4),abs(q.z)-2.15);te=max(te,2.45-q.y);te=max(te,-(dot(vec2(a,q.y-2.5),normalize(vec2(.52,1.)))-1.1));return min(par,te);}
vec2 mapa(vec3 p){vec2 r=vec2((p.y-chao(p.xz))*.85,1.);r=menor(r,vec2(lona(p)*.8,2.));
  vec3 q=p-vec3(.3,0,-1.6);float c=1e3;for(float s=-1.;s<2.;s+=2.){c=min(c,capsula(q,vec3(3.62*s,2.62,2.1),vec3(4.7*s,.0,3.),.02));c=min(c,capsula(q,vec3(4.7*s,-.1,3.),vec3(4.76*s,.28,3.03),.05));}r=menor(r,vec2(c,3.));for(float s=-1.;s<2.;s+=2.)r=menor(r,vec2(capsula(q,vec3(3.36*s,0,1.98),vec3(3.36*s,2.75,1.98),.075),4.));
  // réstias de alho penduradas na trave
  for(int k=0;k<3;k++){vec3 g=p-vec3(-2.35+.55*float(k),2.35-.1*float(k%2),.55);r=menor(r,vec2(capsula(g,vec3(0,.3,-.1),vec3(0,-1.05,0),.018),3.));float al=1e3;for(int i=0;i<6;i++){float j=float(i);vec3 c=vec3(.1*(mod(j,2.)<.5?-1.:1.),-.08-.17*j,.06*sin(j*2.));vec3 w=g-c;float d=elip(w,vec3(.115,.1,.115));d=su(d,capsula(w,vec3(0),vec3(-c.x*.8,.16,0),.02),.06);d+=.008*cos(atan(w.z,w.x)*6.);al=min(al,d);}r=menor(r,vec2(al*.85,5.));}
  // barril, pilha de lenha com machadinha, banco com tigela
  vec3 b=p-vec3(3.05,0,1.15);float ba=max(length(b.xz)-.46-.08*cos((b.y-.55)*2.2),abs(b.y-.55)-.56);r=menor(r,vec2(ba,6.));vec3 t=b-vec3(0,1.13,0);float ti=max(elip(t-vec3(0,.12,0),vec3(.27,.17,.27)),t.y-.12);ti=max(ti,-elip(t-vec3(0,.14,0),vec3(.23,.14,.23)));r=menor(r,vec2(ti,4.));r=menor(r,vec2(capsula(t,vec3(.05,.08,0),vec3(.36,.3,.1),.02),4.));
  vec3 l=p-vec3(-3.25,0,1.35);l.xz*=gira(.5);for(int i=0;i<6;i++){float j=float(i);vec2 o=i<3?vec2((j-1.)*.34,.17):i<5?vec2((j-3.5)*.34,.46):vec2(0.,.75);r=menor(r,vec2(max(length(vec2(l.z-o.x,l.y-o.y))-.165,abs(l.x)-.55),7.));}return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(-.35,1.75,8.6);ta=vec3(.05,1.95,0);f=1.62;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(.4,1.5,3.1);c=vec3(1.,.56,.2)*2.4;d=0.;}else if(i==1){p=vec3(-12.,14.,10.);c=vec3(.42,.5,.95)*100.;d=9.;}else{p=vec3(14.,3.,-9.);c=vec3(.95,.5,.5)*36.;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.05,.035,.05),vec3(.06,.065,.13),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){vec3 c=mix(vec3(.62,.33,.34),vec3(.045,.05,.16),smoothstep(-.03,.36,rd.y+.07*rd.x*-1.));float n=fb(vec3(rd.x*4.,rd.y*12.,3.));c=mix(c,c*1.6+vec3(.03,.012,.02),smoothstep(.45,.78,n)*.6);c+=vec3(.95,.95,1.)*estrelas(uv)*1.2*smoothstep(.12,.3,rd.y)*smoothstep(.64,.45,n);float mt=.02+.12*fb(vec3(rd.x*3.+1.,1.,8.))+.02*fb(vec3(rd.x*15.,3.,1.));c=mix(vec3(.07,.05,.12),c,smoothstep(mt-.003,mt+.003,rd.y));return c;}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.06;m.exp_=18.;m.tinta=1.;
  if(id<1.5)m.cor=mix(vec3(.2,.17,.12),vec3(.3,.24,.17),fb(p*2.))*(.7+.4*fb(p*7.));
  else if(id<2.5){vec3 q=p-vec3(.3,0,-1.6);m.cor=vec3(.42,.36,.28)*(.8+.3*fb(p*3.));if(q.y>2.55){float l=step(.5,fract(abs(q.x)*.62+.1));m.cor=mix(m.cor,vec3(.22,.08,.32),l);m.emi=vec3(1.,.5,.18)*.1;}
    else if(n.z>.6){vec2 t=vec2((q.x+.15)/3.1+.5,(q.y-.02)/2.62);float s=0.;if(t.x>0.&&t.x<1.&&t.y<1.)s=1.-mix(textureLod(uTex,t,2.6).r,textureLod(uTex,t,4.).r,.35);float lu=exp(-1.1*length((q.xy-vec2(.9,.75))*vec2(.62,.8)));vec3 bri=mix(vec3(1.,.42,.12),vec3(1.7,1.05,.42),lu)*(.2+.62*lu)*(.86+.2*fb(vec3(p.xy*vec2(7.,2.),1.)));float co=smoothstep(.0,.035,abs(fract(q.x*.55+.5)-.5)*1.8);m.emi=bri*mix(1.,.07,s)*mix(.7,1.,co)*smoothstep(2.62,2.4,q.y);}else m.emi=vec3(1.,.42,.12)*.25;}
  else if(id<3.5)m.cor=vec3(.5,.38,.22);else if(id<4.5)m.cor=vec3(.34,.2,.1);
  else if(id<5.5)m.cor=vec3(.86,.8,.72)*(.85+.2*fb(p*14.));
  else if(id<6.5){m.cor=vec3(.36,.21,.11)*(.7+.5*fb(p*vec3(9.,3.,9.)));float s=smoothstep(.05,.035,abs(abs(p.y-.55)-.34));m.cor=mix(m.cor,vec3(.16,.15,.17),s);}
  else {vec3 l=p-vec3(-3.25,0,1.35);l.xz*=gira(.5);m.cor=abs(l.x)>.54?vec3(.62,.44,.26)*(.8+.25*sin(length(l.yz)*60.)):vec3(.27,.17,.1)*(.7+.5*fb(p*vec3(9.,9.,9.)));}
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){vec2 q=uv-vec2(.06,-.06);c+=vec3(1.,.45,.15)*.09*exp(-dot(q,q)*5.);float k=(-1.6-ro.z)/rd.z;vec3 f=ro+rd*k;vec2 z=f.xy-vec2(1.3,4.3);z.x-=.5*z.y+.2*sin(z.y*2.);if(k<t+.6||true){float a=smoothstep(.2+.25*z.y,0.,abs(z.x))*smoothstep(0.,.3,z.y)*smoothstep(2.2,.4,z.y)*smoothstep(.32,.7,fb(vec3(z*2.,2.)));c=mix(c,vec3(.4,.32,.42),a*.55);}return c;}
