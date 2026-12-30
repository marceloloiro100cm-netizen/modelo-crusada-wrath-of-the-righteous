// O Tio de Yurislav: amanhecer no campo de tiro. As calças enormes no varal, a caneca de kaeth, e as pegadas de urso que viram pé descalço.
#define LONGE 60.
#define PASSO .75
#define NLUZ 3
#define NEVOA 24.
#define DENSA .035
#define AMOSTRAS 4
float chao(vec2 z){return .22*(fb(vec3(z*.3,1.))-.5)+.02*fb(vec3(z*3.,2.));}
// marca no chão: 0 a 1. tipo 0 pata de urso, 1 pé de gente
float marca(vec2 z,float tipo){float d;if(tipo<.5){d=length(z*vec2(1.,1.25)-vec2(0,-.03))-.17;for(int i=0;i<5;i++){float a=(float(i)-2.)*.42;vec2 c=vec2(sin(a)*.27,cos(a)*.27);d=min(d,length(z-c)-.055);vec2 g=c*1.45;d=min(d,length(z-g)-.022);}}else{d=length(z*vec2(1.5,1.)-vec2(-.01,-.19))-.115;d=min(d,length(z*vec2(1.2,1.)-vec2(0.,.08))-.13);d=min(d,length(z*vec2(1.8,1.)-vec2(-.03,-.05))-.13);for(int i=0;i<5;i++){float j=float(i);d=min(d,length(z-vec2(-.1+.052*j,.26-.018*j*j*.6))-(.042-.005*j));}}return smoothstep(.03,-.03,d);}
float pegadas(vec2 z){float s=0.;for(int i=0;i<9;i++){float j=float(i);vec2 c=vec2(-3.1+.62*j,2.35+.35*sin(j*.8)-.12*j);c+=vec2(.0,mod(j,2.)<.5?.2:-.2);vec2 q=(z-c)*gira(-1.35);if(j<5.||j>5.)s=max(s,marca(j>4.5?q*1.0:q*.86,j>4.5?1.:0.));}return s;}
vec2 mapa(vec3 p){float pe=pegadas(p.xz);vec2 r=vec2((p.y-chao(p.xz)+.018*pe)*.8,1.);
  // varal
  float d=capsula(p,vec3(-2.9,0,0),vec3(-2.85,3.5,0),.085);d=min(d,capsula(p,vec3(3.1,0,-.2),vec3(3.0,3.5,-.2),.085));d=min(d,capsula(p,vec3(-3.2,3.3,0),vec3(-2.5,3.34,0),.06));d=min(d,capsula(p,vec3(2.65,3.34,-.2),vec3(3.35,3.3,-.2),.06));r=menor(r,vec2(d,2.));
  float u=clamp((p.x+2.85)/5.85,0.,1.),cy=3.3-.42*sin(u*PI),cz=-.2*u;r=menor(r,vec2(length(vec2(p.y-cy,p.z-cz))-.022+max(abs(p.x-.07)-2.95,0.),3.));
  // calças: cós largo, duas pernas que balançam
  vec3 q=p-vec3(.1,2.92,-.1);float ve=.16*sin(q.y*1.6+1.2)*smoothstep(0.,-2.,q.y);q.z-=ve;vec3 a=vec3(abs(q.x),q.yz);float c=max(length(vec2(q.x/1.32,q.z/.24))-1.,0.)*.24;float co=max(elip(vec3(q.x,q.y*.0,q.z),vec3(1.32,1.,.24)),abs(q.y+.32)-.36);vec3 k=a-vec3(.68,0,0);k.x-=-.05*q.y;float pn=max(elip(vec3(k.x,0.,k.z),vec3(.62+.05*q.y,1.,.25+.02*sin(q.x*9.))),abs(q.y+1.3)-.78);float ca=su(co,pn,.1);ca+=.018*sin(q.x*13.+q.y*3.+fb(q*2.)*6.)+.02*(fb(q*5.)-.5);r=menor(r,vec2(ca*.7,4.));
  r=menor(r,vec2(max(max(abs(length(vec2(q.x/1.32,q.z/.24))-1.)*.24-.03,abs(q.y+.05)-.075),-9.)*.8,5.));for(float s=-1.;s<2.;s+=2.)r=menor(r,vec2(caixa(p-vec3(.1+.85*s,3.02-.03,-.1),vec3(.035,.13,.05),.01),2.));vec3 bo=q-vec3(-.62,-1.18,.0);r=menor(r,vec2(max(max(abs(bo.x)-.25,abs(bo.y)-.23),abs(ca-.0)-.03)*.7+(q.z<0.?9.:0.),6.));
  // caixote com a caneca e o pote de mel
  vec3 x=p-vec3(2.15,0,2.0);x.xz*=gira(.3);float cx=caixa(x-vec3(0,.38,0),vec3(.62,.38,.45),.02)+.016*smoothstep(.02,.0,abs(fract(x.y*3.9)-.5)*.26);r=menor(r,vec2(cx,2.));vec3 g=x-vec3(-.25,.76,.08);float cn=max(length(g.xz)-.14,abs(g.y-.15)-.15);cn=max(cn,-max(length(g.xz)-.115,.04-g.y));cn=min(cn,toro((g-vec3(-.17,.15,0)).xzy,.085,.022));r=menor(r,vec2(cn,7.));r=menor(r,vec2(max(length(g.xz)-.118,abs(g.y-.24)-.01),8.));vec3 h=x-vec3(.27,.76,-.02);float po=elip(h-vec3(0,.2,0),vec3(.22,.24,.22));po=min(po,cil(h-vec3(0,.42,0),.035,.15,.015));po=max(po,-h.y);r=menor(r,vec2(po,9.));r=menor(r,vec2(max(elip(h-vec3(0,.35,0),vec3(.225,.13,.225)),.28+.05*sin(atan(h.z,h.x)*5.)-h.y)-.006,10.));
  // alvos de palha
  for(int i=0;i<3;i++){vec3 t=p-(i==0?vec3(-4.6,0,-6.):i==1?vec3(-.6,0,-7.5):vec3(4.7,0,-6.4));float al=max(length(vec2(t.x,t.y-1.45))-1.,abs(t.z)-.14);r=menor(r,vec2(al,11.));float pe2=min(capsula(t,vec3(-.95,0,.05),vec3(-.35,1.9,-.2),.055),capsula(t,vec3(.95,0,.05),vec3(.35,1.9,-.2),.055));r=menor(r,vec2(pe2,2.));if(i<2){for(int j=0;j<2;j++){vec3 o=vec3(-.2+.42*float(j),1.5+.3*float(j)-.35*float(i),.1);r=menor(r,vec2(capsula(t,o,o+vec3(.12,.1,.7),.018),2.));r=menor(r,vec2(max(length(cross(t-o,normalize(vec3(.12,.1,.7))))-.07,abs(dot(t-o,normalize(vec3(.12,.1,.7)))-.62)-.09),12.));}}}
  float fe=length(vec2(p.y-.55-.05*sin(p.x*3.),p.z+9.5))-.06;fe=min(fe,length(vec2(p.y-1.05-.05*sin(p.x*2.),p.z+9.5))-.06);vec3 fp=vec3(mod(p.x,2.)-1.,p.y,p.z+9.55);fe=min(fe,capsula(fp,vec3(0),vec3(0,1.35,0),.09));r=menor(r,vec2(fe,2.));return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(-.35,2.75,8.4);ta=vec3(.0,1.55,0);f=1.62;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(13.,9.,9.);c=vec3(1.,.66,.4)*170.;d=10.;}else if(i==1){p=vec3(-14.,10.,9.);c=vec3(.48,.52,.88)*105.;d=0.;}else{p=vec3(0.,1.,6.);c=vec3(.7,.5,.4)*1.2;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.11,.08,.09),vec3(.16,.17,.27),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){float y=uv.y;vec3 c=mix(vec3(1.05,.62,.42),vec3(.34,.36,.66),smoothstep(-.05,.5,y));float n=fb(vec3(uv*vec2(2.8,10.)+vec2(1.4,6.1),3.));c=mix(c,vec3(1.,.72,.6),smoothstep(.47,.75,n)*.7);c+=vec3(1.,.6,.3)*.35*exp(-4.5*length(uv-vec2(.5,.08)));float L=.0028;vec3 TI=vec3(.16,.09,.14);float h=.1+.3*(fb(vec3(uv.x*2.2+4.,1.,1.))-.42)+.07*(1.-2.*abs(fract(uv.x*1.5+.2)-.5))+.02*fb(vec3(uv.x*14.,1.,2.));c=mix(mix(vec3(.48,.38,.54),vec3(.95,.76,.72),smoothstep(-.07,.0,y-h)*step(.1,y)),c,smoothstep(-.002,.002,y-h));c=mix(TI,c,mix(.4,1.,smoothstep(0.,L,abs(y-h))));h=.03+.1*(fb(vec3(uv.x*2.7+9.,1.,1.))-.4);c=mix(vec3(.4,.3,.3),c,smoothstep(-.002,.002,y-h));c=mix(TI,c,mix(.2,1.,smoothstep(0.,L,abs(y-h))));return c;}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.06;m.exp_=16.;m.tinta=1.;
  if(id<1.5){float g=smoothstep(.45,.6,fb(p*.8+3.));m.cor=mix(vec3(.46,.36,.24),vec3(.34,.33,.15),g*smoothstep(1.4,-1.,p.z))*(.78+.4*fb(p*6.));m.cor*=1.-.72*pegadas(p.xz);}
  else if(id<2.5)m.cor=vec3(.37,.24,.14)*(.7+.5*fb(p*vec3(9.,5.,9.)));else if(id<3.5)m.cor=vec3(.6,.5,.34);
  else if(id<4.5){float l=smoothstep(.42,.5,abs(fract(p.x*2.1+.03*sin(p.y*3.))-.5));m.cor=mix(vec3(.52,.42,.28),vec3(.26,.1,.36),l)*(.8+.35*fb(p*6.));}
  else if(id<5.5)m.cor=vec3(.24,.12,.07);else if(id<6.5){m.cor=vec3(.2,.32,.42)*(.8+.4*fb(p*9.));}
  else if(id<7.5){m.cor=vec3(.09,.22,.5);m.bri=.7;}else if(id<8.5)m.cor=vec3(.1,.045,.02);else if(id<9.5){m.cor=vec3(.6,.33,.17);m.bri=.4;}else if(id<10.5){m.cor=vec3(.9,.55,.1);m.bri=1.6;m.exp_=40.;}
  else if(id<11.5){vec3 t=p;vec2 c=p.x<-2.6?vec2(-4.6,1.45):p.x<2.?vec2(-.6,1.45):vec2(4.7,1.45);float R=length(p.xy-c);m.cor=R<.17?vec3(.62,.12,.1):R<.42?vec3(.86,.8,.66):R<.68?vec3(.3,.13,.44):vec3(.86,.8,.66);m.cor*=.82+.25*sin(R*70.)*.5+.1*fb(p*8.);}
  else m.cor=vec3(.85,.82,.76);
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){vec3 e=vec3(1.93,1.13,2.15);float d=dot(e-ro,rd);vec3 z=ro+rd*d-e;z.x+=.07*sin(z.y*7.);float a=smoothstep(.13,0.,abs(z.x))*smoothstep(0.,.1,z.y)*smoothstep(.95,.2,z.y)*smoothstep(.34,.68,fb(vec3(z.xy*vec2(6.,3.),4.)));return mix(c,vec3(.95,.86,.8),a*.6);}
