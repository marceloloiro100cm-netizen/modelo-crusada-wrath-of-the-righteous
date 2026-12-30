// Condessa, a mula, no leilão do cais de Hawkhar. uQ = 1: retrato.
#define LONGE 60.
#define PASSO .7
#define NLUZ 3
#define NEVOA 24.
#define DENSA .035
#define AMOSTRAS 4
bool RET(){return uQ>.5;}
vec3 ml(vec3 p){p-=vec3(.25,0,0);p.xz*=gira(.42);return p;}
vec3 cb(vec3 q){q-=vec3(1.62,2.62,0.);q.xy*=gira(.5);return q;} // cabeça: focinho para +x
vec2 mula(vec3 p){vec3 a=vec3(p.xy,abs(p.z));
  float d=elip(p-vec3(0,1.72,0),vec3(1.12,.62,.55));d=su(d,elip(p-vec3(-.78,1.8,0),vec3(.56,.6,.5)),.18);d=su(d,elip(p-vec3(.72,1.78,0),vec3(.5,.6,.46)),.16);
  d=su(d,cone2(p,vec3(.82,1.95,0),vec3(1.5,2.72,0),.4,.26),.22);
  vec3 h=cb(p);float c=elip(h-vec3(.0,.02,0),vec3(.36,.29,.235));c=su(c,cone2(h,vec3(.1,-.03,0),vec3(.62,-.1,0),.2,.145),.12);c=su(c,elip(h-vec3(.7,-.12,0),vec3(.17,.155,.15)),.07);c=su(c,elip(h-vec3(.62,-.24,0),vec3(.13,.06,.1)),.04);vec3 ha=vec3(h.xy,abs(h.z));c=su(c,elip(ha-vec3(.14,.12,.17),vec3(.12,.07,.06)),.05);c=max(c,-elip(ha-vec3(.79,-.07,.09),vec3(.045,.03,.03)));d=su(d,c,.1);
  // orelhas compridas
  vec3 e=ha-vec3(-.16,.24,.13);e.xy*=gira(-.42);e.yz*=gira(.62);float o=elip(e-vec3(0,.34,0),vec3(.075,.4,.1));o=max(o,-elip(e-vec3(.075,.36,.0),vec3(.05,.32,.065)));d=min(d,o*.9);
  // pernas
  float l=cone2(a,vec3(.72,1.5,.26),vec3(.76,.82,.27),.2,.115);l=su(l,cone2(a,vec3(.76,.8,.27),vec3(.75,.2,.27),.115,.085),.05);l=min(l,cone2(a,vec3(-.82,1.55,.26),vec3(-1.02,.92,.27),.27,.12));l=su(l,cone2(a,vec3(-1.02,.9,.27),vec3(-.93,.2,.27),.115,.085),.05);d=su(d,l,.08);d+=.0028*sin(p.x*50.+p.y*36.+fb(p*7.)*9.);vec2 r=vec2(d,1.);
  float ca=cone2(a,vec3(.76,.2,.27),vec3(.79,.05,.27),.095,.135);ca=min(ca,cone2(a,vec3(-.93,.2,.27),vec3(-.9,.05,.27),.095,.135));ca=max(ca,-p.y+.0);r=menor(r,vec2(ca,2.));
  r=menor(r,vec2(length(ha-vec3(.16,.09,.215))-.05,3.));
  // crina e franja chamuscadas, rabo
  float cr=1e3;for(int i=0;i<7;i++){float t=float(i)/6.;vec3 b=mix(vec3(.86,2.32,0),vec3(1.42,3.0,0),t);cr=min(cr,cone2(p,b,b+vec3(-.16+.05*sin(t*30.),.13+.07*sin(t*17.),0.),.075,.012));}for(int i=0;i<4;i++){float t=float(i)/3.;cr=min(cr,cone2(h,vec3(-.1+.05*t,.25,-.07+.14*t),vec3(.14-.06*t,.36+.07*sin(t*9.+1.),-.1+.2*t),.05,.01));}cr+=.012*sin(p.y*60.+p.x*40.);r=menor(r,vec2(cr*.8,4.));
  float ra=cone2(p,vec3(-1.28,1.98,0),vec3(-1.62,1.25,.02),.075,.05);ra=min(ra,cone2(p,vec3(-1.62,1.3,.02),vec3(-1.7,.75,.04),.06,.12)+.012*sin(p.x*70.+p.z*60.));r=menor(r,vec2(ra*.85,4.));
  // cabresto e carga
  float hb=abs(cone2(h,vec3(.1,-.03,0),vec3(.62,-.1,0),.225,.17))-.012;hb=max(hb,min(abs(h.x-.42),abs(h.x+.02+h.y*.4))-.035);r=menor(r,vec2(max(hb,abs(h.y)-.36),5.));
  if(!RET()||p.x<1.){float m=elip(p-vec3(-.08,1.78,0),vec3(.72,.62,.62));m=max(abs(m)-.022,-(p.y-1.55));r=menor(r,vec2(m,6.));vec3 b=vec3(p.x+.08,p.y-1.72,abs(p.z)-.72);float ba=caixa(b,vec3(.52,.36,.2),.09)+.02*(fb(p*4.)-.5);r=menor(r,vec2(ba,7.));vec3 v=p-vec3(-.08,2.42,0);v.yz=v.zy;float ro=max(length(v.yz-vec2(0.,0.))-.2,abs(v.x)-.0);ro=max(length(vec2(p.y-2.46,p.z))-.2-.012*sin(atan(p.y-2.46,p.z)*9.),abs(p.x+.08)-.6);r=menor(r,vec2(ro,6.));float co=min(abs(p.x+.36),abs(p.x-.2));co=max(co-.028,min(abs(ba),abs(ro))-.03);r=menor(r,vec2(co,5.));}
  return r;}
vec2 mapa(vec3 p){vec3 q=ml(p);float l=length(q-vec3(.1,1.8,0))-2.5;vec2 r=l<.2?mula(q):vec2(l,1.);if(RET())return r;
  // cais de tábuas, cabeços, água e o que sobrou das carroças
  float pi=p.y+.02*(1.-smoothstep(.0,.05,abs(fract(p.x*1.6)-.5)*.62));pi=max(pi,p.z-3.2);pi=max(pi,-p.z-3.4);r=menor(r,vec2(pi,8.));
  for(int i=0;i<4;i++){vec3 c=p-vec3(-4.9+3.3*float(i),0.,-2.95);float t=cil(c-vec3(0,.3,0),.95,.19,.05);t=min(t,toro(c-vec3(0,.62,0),.2,.05));r=menor(r,vec2(t,9.));float x=clamp(c.x,0.,3.3);r=menor(r,vec2(length(vec2(c.y-.72+.42*sin(x/3.3*PI),c.z))-.045+max(max(-c.x,c.x-3.3),0.),5.));}
  vec3 w=p-vec3(-2.6,.1,-.7);w.xy*=gira(-.5);w.xz*=gira(-.3);vec3 k=w-vec3(0,.62,0);float R=length(k.xy);float an=mod(atan(k.y,k.x)+.3926,.7854)-.3926;float ro=max(abs(R-.72)-.075,abs(k.z)-.06);ro=min(ro,max(R-.14,abs(k.z)-.14));ro=min(ro,max(max(abs(R*sin(an))-.038,R-.72),abs(k.z)-.035));ro=max(ro,-(length(k-vec3(.62,.5,0))-.42+.12*fb(k*7.)));r=menor(r,vec2(ro*.85,10.));
  for(int i=0;i<5;i++){float j=float(i);vec3 a=vec3(-3.7+j*.5,.08+.1*h2(vec2(j,2.)),.1+.7*sin(j*2.3));vec3 b=a+vec3(1.1+.5*h2(vec2(j,4.)),.22*sin(j*3.),-.6+.9*h2(vec2(j,6.)));r=menor(r,vec2(caixa(vec3(capsula(p,a,b,.0),0.,0.),vec3(.075),.0)+.02*(fb(p*9.)-.5),10.));}
  // cunho do leiloeiro: caixote com o sino e o martelo
  vec3 c=p-vec3(2.95,0,1.1);c.xz*=gira(-.35);float cx=caixa(c-vec3(0,.42,0),vec3(.5,.42,.42),.02)+.018*smoothstep(.02,.0,abs(fract(c.y*3.6)-.5)*.28);r=menor(r,vec2(cx,9.));float si=max(length((c-vec3(-.12,.84,0))*vec3(1.,.82,1.))-.24,.86-c.y);si=min(si,toro(c-vec3(-.12,.87,0),.245,.025));si=min(si,capsula(c,vec3(-.12,1.1,0),vec3(-.12,1.32,0),.04));r=menor(r,vec2(si,11.));vec3 mt=c-vec3(.28,.92,.12);float ma=max(length(mt.yz)-.085,abs(mt.x)-.15);ma=min(ma,capsula(mt,vec3(0),vec3(-.1,-.02,.42),.025));r=menor(r,vec2(ma,9.));
  r=menor(r,vec2(p.y+.9+.05*sin(p.x*2.2+p.z*3.)*sin(p.z*1.7),12.));return r;}
void camera(out vec3 ro,out vec3 ta,out float f){if(RET()){ro=vec3(2.2,3.05,7.2);ta=vec3(1.62,2.62,-.55);f=4.1;}else{ro=vec3(.9,2.35,8.6);ta=vec3(.05,1.5,0);f=1.75;}}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-10.,13.,13.);c=vec3(1.,.8,.55)*165.;d=10.;}else if(i==1){p=vec3(14.,8.,-6.);c=vec3(.5,.55,.85)*92.;d=0.;}else{p=vec3(1.8,1.,5.);c=vec3(.6,.6,.7)*1.6;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.12,.1,.1),vec3(.19,.21,.31),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){float y=uv.y;vec3 c=mix(vec3(1.,.8,.58),vec3(.36,.46,.72),smoothstep(-.08,.5,y));float n=fb(vec3(uv*vec2(3.4,9.)+vec2(2.4,1.1),3.));c=mix(c,vec3(1.,.9,.8),smoothstep(.47,.75,n)*.75);float L=.0028;vec3 TI=vec3(.16,.1,.15);float h=.07+.13*(fb(vec3(uv.x*2.3+6.,1.,1.))-.4)+.02*fb(vec3(uv.x*15.,1.,2.));c=mix(vec3(.55,.5,.62),c,smoothstep(-.002,.002,y-h));c=mix(TI,c,mix(.45,1.,smoothstep(0.,L,abs(y-h))));
  return c;}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.08;m.exp_=16.;m.tinta=1.;vec3 q=ml(p);
  if(id<1.5){vec3 h=cb(q);float f=fb(q*vec3(3.,3.,3.));m.cor=mix(vec3(.24,.225,.23),vec3(.38,.355,.345),f);m.cor*=.82+.3*ru(vec3(q.x*9.,q.y*46.,q.z*40.));m.cor=mix(m.cor,vec3(.72,.67,.6),smoothstep(.5,.72,h.x)*step(q.y,3.4)*step(1.4,q.x));m.cor=mix(m.cor,vec3(.6,.56,.52),smoothstep(1.35,1.08,q.y)*step(abs(q.x),.7)*.6);m.cor=mix(m.cor,vec3(.13,.12,.13),smoothstep(.62,.25,q.y));if(h.x>.76&&h.x<.86&&abs(abs(h.z)-.09)<.045&&h.y>-.12&&h.y<-.02)m.cor=vec3(.08,.05,.05);vec3 e=vec3(h.xy,abs(h.z))-vec3(-.16,.24,.13);e.xy*=gira(-.42);if(e.y>.12&&e.x>.02&&h.y>.3)m.cor=mix(m.cor,vec3(.62,.42,.38),.8);if(e.y>.62)m.cor=vec3(.07,.06,.07);float bo=smoothstep(.026,.008,abs(h.y+.185+.02*sin(h.x*9.)))*step(.45,h.x);m.cor*=1.-.75*bo;}
  else if(id<2.5)m.cor=vec3(.11,.09,.08);else if(id<3.5){m.cor=vec3(.05,.03,.025);m.bri=2.4;m.exp_=60.;}
  else if(id<4.5)m.cor=mix(vec3(.035,.03,.035),vec3(.3,.12,.04),smoothstep(.62,.8,fb(p*8.)));
  else if(id<5.5)m.cor=vec3(.36,.2,.1);else if(id<6.5){float l=step(.5,fract(q.x*2.4+.1));m.cor=mix(vec3(.17,.065,.25),vec3(.5,.4,.24),l*.75)*(.8+.35*fb(q*8.));}
  else if(id<7.5){float w=sin(q.x*46.)*sin(q.y*46.);m.cor=vec3(.52,.39,.24)*(.78+.12*w+.3*fb(q*4.));}
  else if(id<8.5){float i=floor(p.x*1.6);m.cor=vec3(.4,.29,.2)*(.7+.45*h2(vec2(i,3.)))*(.75+.4*fb(vec3(p.x*9.,i,p.z*1.2)))*mix(.35,1.,smoothstep(.0,.05,abs(fract(p.x*1.6)-.5)*.0+min(fract(p.x*1.6),1.-fract(p.x*1.6))*.62));}
  else if(id<9.5)m.cor=vec3(.36,.23,.13)*(.7+.5*fb(p*vec3(4.,12.,4.)));
  else if(id<10.5){m.cor=vec3(.06,.05,.05)*(.6+.9*fb(p*6.));m.emi=vec3(1.,.28,.04)*.9*smoothstep(.68,.78,fb(p*5.+2.));}
  else if(id<11.5){m.cor=vec3(.7,.5,.18);m.bri=1.5;m.exp_=26.;}
  else{m.cor=mix(vec3(.12,.24,.3),vec3(.2,.36,.4),fb(p*vec3(1.,1.,2.)));m.bri=1.1;m.exp_=30.;m.emi=vec3(.3,.24,.18)*smoothstep(.55,.7,fb(vec3(p.x*1.3,p.z*5.,2.)))*.6;}
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){if(RET())return c;float k=(-.6-ro.z)/rd.z;vec3 f=ro+rd*k;if(k<t+.5){vec2 q=f.xy-vec2(-2.7,.9);q.x+=.35*sin(q.y*1.3+.4);float a=smoothstep(.3+.22*q.y,0.,abs(q.x))*smoothstep(0.,.5,q.y)*smoothstep(3.6,.8,q.y)*smoothstep(.34,.68,fb(vec3(q*vec2(2.2,1.2),2.)));c=mix(c,vec3(.3,.27,.3),a*.6);}return c;}
