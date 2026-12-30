// A Companhia Vazia: na estalagem de Ottilie Marsh, às seis em ponto, uma armadura sem ninguém dentro serve a mesa. uQ = 1: retrato.
#define LONGE 26.
#define PASSO .72
#define NLUZ 3
#define NEVOA 9.
#define DENSA .1
#define AMOSTRAS 4
bool RET(){return uQ>.5;}
// armadura olhando para +z, pés em y=0
vec2 arma(vec3 p,float serve){vec3 a=vec3(abs(p.x),p.yz);
  vec3 h=p-vec3(0,3.28,.05);float ov=elip(h,vec3(.33,.42,.36));float el=max(ov,-elip(h,vec3(.29,.38,.32)));el=max(el,-(max(abs(h.x)-.235,abs(h.y+.06)-.17)+step(h.z,0.)*9.));el=su(el,max(abs(length(h.xz)-.27)-.02,abs(h.y+.36)-.09),.04);el=min(el,max(abs(h.x)-.022,max(length(h.yz)-.47,-length(h.yz)+.38))+step(h.y,-.02)*.3);
  vec3 v=h-vec3(0,.2,.0);v.yz*=gira(-.95);float vi=max(abs(elip(v+vec3(0,.12,0),vec3(.35,.36,.41)))-.014,max(abs(v.y+.1)-.13,-v.z+.02));vi=max(vi,.12-h.y);vi=min(vi,max(length(vec2(h.y-.17,h.z))-.05,abs(abs(h.x)-.345)-.02));vec2 r=vec2(min(el,vi),1.);
  // gola, peito, saiote
  float t=elip(p-vec3(0,2.32,0),vec3(.56,.68,.42));t=su(t,elip(p-vec3(0,2.42,.12),vec3(.44,.5,.38)),.1);t=max(t,1.86-p.y);t=max(t,-elip(p-vec3(0,2.92,0),vec3(.24,.3,.24)));t+=.012*smoothstep(.02,.0,abs(abs(p.x)-.18-.2*(p.y-2.1)))*step(p.z,9.);r=menor(r,vec2(t,1.));r=menor(r,vec2(toro(p-vec3(0,2.9,0),.25,.04),2.));
  float sa=1e3;for(int i=0;i<3;i++){float y=1.82-.15*float(i);sa=min(sa,max(abs(length(p.xz*vec2(1.,1.25))-.44-.05*float(i)-(y-p.y)*.35)-.018,abs(p.y-y)-.095));}r=menor(r,vec2(sa,1.));
  float tb=max(abs(length(p.xz*vec2(1.,1.2))-.46-.02*sin(atan(p.z,p.x)*13.)-.12*(1.9-p.y))-.012,max(abs(p.y-1.5)-.52,abs(p.x)-.3));r=menor(r,vec2(tb,3.));r=menor(r,vec2(max(abs(length(p.xz*vec2(1.,1.25))-.52)-.03,abs(p.y-1.92)-.05),4.));
  // ombreiras e braços
  float o=max(elip(a-vec3(.66,2.68,0),vec3(.3,.26,.31)),2.52-a.y);o=min(o,max(elip(a-vec3(.7,2.56,0),vec3(.27,.24,.28)),2.42-a.y));r=menor(r,vec2(o,1.));
  vec3 m0=vec3(.7,2.5,0),m1=mix(vec3(.82,1.86,.05),vec3(.78,1.92,.18),serve),m2=mix(vec3(.84,1.3,.22),vec3(.4,1.86,.86),serve);float b=cone2(a,m0,m1,.13,.12);b=min(b,length(a-m1)-.15);b=min(b,cone2(a,m1,m2,.12,.15));b=min(b,elip(a-m2-(m2-m1)*.22,vec3(.13,.11,.15)));r=menor(r,vec2(b,1.));
  float l=cone2(a,vec3(.24,1.5,0),vec3(.27,.86,.03),.17,.14);l=min(l,elip(a-vec3(.27,.84,.07),vec3(.15,.15,.15)));l=min(l,cone2(a,vec3(.27,.8,.02),vec3(.29,.16,0),.12,.12));l=min(l,elip(a-vec3(.3,.08,.12),vec3(.14,.1,.28)));r=menor(r,vec2(l,1.));return r;}
vec2 prato(vec3 p){float d=max(elip(p,vec3(.42,.07,.42)),-elip(p-vec3(0,.035,0),vec3(.36,.06,.36)));return vec2(d,6.);}
float cadeira(vec3 p){float d=caixa(p-vec3(0,1.,0),vec3(.42,.05,.42),.02);vec3 a=vec3(abs(p.x)-.36,p.y,abs(p.z)-.36);d=min(d,caixa(a-vec3(0,.5,0),vec3(.045,.5,.045),.01));d=min(d,caixa(vec3(abs(p.x)-.36,p.y-1.65,p.z+.38),vec3(.045,.68,.04),.01));d=min(d,caixa(vec3(p.x,abs(p.y-1.95)-.2,p.z+.38),vec3(.36,.07,.025),.01));return d;}
vec2 mapa(vec3 p){vec2 r=vec2(1e3,0.);if(RET()){vec3 q=p;q.xz*=gira(.35);return arma(q,0.);}
  vec3 q=p-vec3(-1.05,0,-1.15);q.xz*=gira(-.42);float l=length(q-vec3(0,1.8,0))-2.15;r=menor(r,l<.2?arma(q,1.):vec2(l,1.));if(l<.2)r=menor(r,vec2(1.,9.));
  // terrina nas mãos
  vec3 t=q-vec3(0,1.95,1.02);if(l<.2){float te=elip(t,vec3(.42,.25,.3));te=max(te,-max(elip(t-vec3(0,.03,0),vec3(.38,.23,.27)),-9.));te=max(te,t.y-.12);te=min(te,cil(t+vec3(0,.23,0),.04,.2,.01));r=menor(r,vec2(te,6.));r=menor(r,vec2(max(t.y-.07,elip(t,vec3(.39,.24,.28))),7.));}
  for(int i=0;i<3;i++){vec3 k=p-(i==0?vec3(1.9,0,-3.6):i==1?vec3(3.45,0,-3.45):vec3(-3.5,0,-3.5));k.xz*=gira(i==2?-.35:.2);float w=length(k-vec3(0,1.8,0))-2.1;r=menor(r,w<.2?arma(k,0.):vec2(w,1.));}
  // mesa posta para uma pessoa
  float m=caixa(p-vec3(1.1,1.42,.75),vec3(1.75,.07,.95),.03);r=menor(r,vec2(m,5.));float to=caixa(p-vec3(1.1,1.49,.75),vec3(1.5,.012,.99),.005);to=min(to,max(max(abs(p.z-1.745-.02*sin(p.x*9.))-.01,abs(p.x-1.1)-1.5),abs(p.y-1.25-.03*sin(p.x*5.))-.24));r=menor(r,vec2(to,8.));for(int i=0;i<4;i++){vec3 k=p-vec3(1.1+(i%2==0?-1.55:1.55),.7,.75+(i<2?-.75:.75));r=menor(r,vec2(caixa(k,vec3(.08,.7,.08),.02),5.));}
  r=menor(r,prato(p-vec3(1.15,1.55,1.05)));float ta=min(capsula(p,vec3(1.72,1.515,1.3),vec3(1.72,1.515,.95),.014),elip(p-vec3(1.72,1.52,.86),vec3(.055,.014,.08)));ta=min(ta,capsula(p,vec3(.58,1.515,1.3),vec3(.58,1.515,.8),.015));r=menor(r,vec2(ta,2.));
  vec3 c=p-vec3(1.95,1.5,.45);float co=cone2(c,vec3(0,.0,0),vec3(0,.2,0),.13,.03);co=max(co,-c.y);co=min(co,max(elip(c-vec3(0,.38,0),vec3(.14,.2,.14)),c.y-.46));r=menor(r,vec2(co,6.));vec3 v=p-vec3(.45,1.5,.3);r=menor(r,vec2(cil(v-vec3(0,.05,0),.04,.17,.01),4.));r=menor(r,vec2(cil(v-vec3(0,.32,0),.25,.07,.01),9.));vec3 pa=p-vec3(1.1,1.6,.25);r=menor(r,vec2(elip(pa,vec3(.34,.17,.2))+.02*smoothstep(.03,.0,abs(fract(pa.x*5.)-.5)*.2),10.));
  vec3 ca=p-vec3(1.15,0,2.35);ca.xz*=gira(3.0);r=menor(r,vec2(cadeira(ca),5.));
  // sala: chão, parede de tábuas, relógio marcando seis, lareira ao lado
  r=menor(r,vec2(p.y,11.));float par=p.z+4.7;r=menor(r,vec2(par-.05*step(.96,abs(sin(p.x*.72)))-.08*step(p.y,1.),12.));r=menor(r,vec2(5.2-p.y+.0,12.));r=menor(r,vec2(caixa(vec3(p.x,p.y-4.7,mod(p.z,2.2)-1.1),vec3(9.,.17,.16),.02),5.));
  vec3 k=p-vec3(.55,3.5,-4.55);float re=max(length(k.xy)-.62,abs(k.z)-.13);re=max(re,-max(length(k.xy)-.53,.05-k.z));re=min(re,caixa(k-vec3(0,-.95,0),vec3(.24,.5,.12),.02));r=menor(r,vec2(re,5.));r=menor(r,vec2(max(length(k.xy)-.54,abs(k.z)-.03),13.));float po=caixa(k-vec3(0,.19,.07),vec3(.02,.21,.012),.0);po=min(po,caixa(k-vec3(0,-.13,.07),vec3(.032,.15,.012),.0));po=min(po,length(k-vec3(0,0,.06))-.045);po=min(po,max(length((k-vec3(0,-1.1,.13)).xy)-.12,abs(k.z-.13)-.02));r=menor(r,vec2(po,4.));
  return r;}
void camera(out vec3 ro,out vec3 ta,out float f){if(RET()){ro=vec3(.0,3.0,6.4);ta=vec3(0,2.72,0);f=3.3;}else{ro=vec3(.55,2.75,6.9);ta=vec3(.28,2.02,-.6);f=1.62;}}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(RET()){if(i==0){p=vec3(-4.,6.,6.);c=vec3(1.,.8,.56)*24.;d=8.;}else if(i==1){p=vec3(5.,4.,-2.);c=vec3(.45,.5,.95)*13.;d=0.;}else{p=vec3(0.,3.28,.12);c=vec3(.3,.55,1.)*.35;d=0.;}return;}if(i==0){p=vec3(.45,2.35,.75);c=vec3(1.,.6,.26)*7.2;d=8.;}else if(i==1){p=vec3(-5.4,1.9,.6);c=vec3(1.,.45,.16)*15.;d=7.;}else{p=vec3(4.6,4.4,3.4);c=vec3(.35,.38,.7)*4.6;d=0.;}}
vec3 ambiente(vec3 n){return RET()?mix(vec3(.08,.07,.09),vec3(.15,.15,.22),n.y*.5+.5):mix(vec3(.06,.035,.03),vec3(.06,.05,.075),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){return vec3(.02,.012,.02);}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.08;m.exp_=16.;m.tinta=1.;float s;
  if(id<1.5){m.cor=mix(vec3(.12,.125,.15),vec3(.22,.225,.26),fb(p*5.));m.cor=mix(m.cor,vec3(.2,.1,.05),smoothstep(.62,.8,fb(p*3.3+4.))*.6);m.bri=1.7;m.exp_=26.;}
  else if(id<2.5){m.cor=vec3(.6,.42,.16);m.bri=1.5;m.exp_=26.;}
  else if(id<3.5){m.cor=vec3(.2,.075,.31)*(.8+.4*fb(p*7.));}
  else if(id<4.5){m.cor=vec3(.6,.42,.15);m.bri=1.2;}
  else if(id<5.5)m.cor=vec3(.33,.19,.1)*(.7+.5*fb(p*vec3(3.,14.,14.)));
  else if(id<6.5){m.cor=vec3(.4,.4,.44);m.bri=1.4;m.exp_=30.;}
  else if(id<7.5)m.cor=vec3(.6,.3,.1);
  else if(id<8.5){m.cor=vec3(.7,.66,.6)*(.9+.12*fb(p*6.));if(abs(p.y-1.09)<.025)m.cor=vec3(.28,.1,.4);}
  else if(id<9.5){m.cor=vec3(.85,.74,.52);m.emi=vec3(1.,.55,.2)*.55*smoothstep(1.6,2.1,p.y);}
  else if(id<10.5)m.cor=mix(vec3(.55,.29,.1),vec3(.34,.15,.06),fb(p*8.));
  else if(id<11.5)m.cor=madeira(p.zx+vec2(0,.2),.6,s)*.9;
  else if(id<12.5){m.cor=vec3(.3,.18,.11)*(.65+.35*fb(vec3(p.x*7.,p.y*1.1,1.)))*(p.y<1.?.7:1.);if(p.y>1.05)m.cor=mix(vec3(.42,.33,.25)*(.8+.35*fb(p*2.)),m.cor,step(.95,abs(sin(p.x*.72))));}
  else{m.cor=vec3(.82,.76,.62);vec3 k=p-vec3(.55,3.5,-4.55);float a=mod(atan(k.x,k.y)+.2618,.5236)-.2618,R=length(k.xy);if(R>.36&&R<.47&&abs(a*R)<.017)m.cor=vec3(.08,.05,.05);if(abs(R-.5)<.012)m.cor=vec3(.08,.05,.05);}
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){if(RET())return c;vec3 f=vec3(.45,2.08,.3);float d=dot(f-ro,rd);vec3 q=ro+rd*d-f;if(d<t+.2){float a=chamaF(vec2(q.x,q.y+.02),.055,.26,3.);c=mix(c,vec3(3.4,2.1,.75),a);c+=vec3(1.,.5,.16)*(.34*exp(-dot(q,q)*3.)+.5*exp(-dot(q,q)*40.));}
  vec3 e=vec3(-1.05,0,-1.15)+vec3(.46,2.15,.9);float de=dot(e-ro,rd);vec3 z=ro+rd*de-e;if(de<t+.3){z.x+=.1*sin(z.y*6.);float a=smoothstep(.22,0.,abs(z.x))*smoothstep(0.,.15,z.y)*smoothstep(1.1,.25,z.y)*smoothstep(.36,.7,fb(vec3(z.xy*vec2(5.,2.6),4.)));c=mix(c,vec3(.75,.66,.6),a*.4);}return c;}
