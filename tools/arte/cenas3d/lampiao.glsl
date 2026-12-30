// A Gárgula do Lampião: pedra de Netheril com um lampião da Marcha pendurado no pescoço (só retrato).
#define LONGE 20.
#define PASSO .7
#define NLUZ 3
#define NEVOA 20.
#define AMOSTRAS 4
vec2 mapa(vec3 p){p.xz*=gira(.42);vec3 a=vec3(abs(p.x),p.yz);
  float d=elip(p-vec3(0,1.,0),vec3(.82,.95,.62));d=su(d,elip(p-vec3(0,1.55,.12),vec3(.78,.5,.5)),.25);d=su(d,cone2(a,vec3(.72,1.55,.1),vec3(.98,.75,.5),.27,.2),.15);d=su(d,cone2(a,vec3(.98,.75,.5),vec3(.62,.05,.95),.19,.15),.1);
  d=su(d,cone2(p,vec3(0,1.7,.2),vec3(0,2.3,.5),.42,.34),.22);
  vec3 h=p-vec3(0,2.62,.6);h.yz*=gira(.16);vec3 g=vec3(abs(h.x),h.yz);float c=elip(h,vec3(.42,.4,.45));c=su(c,caixa(h-vec3(0,-.13,.48),vec3(.2,.13,.27),.09),.14);c=su(c,elip(g-vec3(.12,-.02,.74),vec3(.1,.08,.08)),.06);c=su(c,elip(g-vec3(.19,.17,.33),vec3(.17,.07,.13)),.06);c=max(c,-elip(g-vec3(.19,.055,.42),vec3(.09,.05,.12)));c=max(c,-elip(g-vec3(.09,-.0,.83),vec3(.035,.03,.05)));c=max(c,-caixa(h-vec3(0,-.21-.12*abs(h.x),.62),vec3(.24,.012,.26),.0));
  c=su(c,cone2(g,vec3(.24,.28,-.05),vec3(.44,.72,-.28),.13,.075),.07);c=su(c,cone2(g,vec3(.44,.72,-.28),vec3(.36,1.02,-.6),.075,.015),.03);vec3 o=g-vec3(.4,.1,-.05);c=su(c,elip(o-vec3(.2,.09,-.08),vec3(.27,.13,.05)),.05);d=su(d,c,.1);float de=1e3;for(int i=0;i<2;i++)de=min(de,cone2(g,vec3(.1+.09*float(i),-.17,.7-.07*float(i)),vec3(.1+.09*float(i),-.31,.71-.07*float(i)),.035,.006));d=min(d,de);
  // asas fechadas
  vec3 w=a-vec3(.45,1.7,-.45);float as=cone2(w,vec3(0),vec3(.95,1.15,-.15),.12,.08);as=min(as,cone2(w,vec3(.95,1.15,-.15),vec3(1.35,-.6,-.2),.08,.03));vec2 u=vec2(w.x,w.y);float mb=max(max(dot(u-vec2(0.,.0),normalize(vec2(-.78,.62))),dot(u-vec2(.95,1.15),normalize(vec2(.97,.24)))),-.95+.35*w.x-w.y+.12*abs(sin(w.x*7.)));mb=max(mb,abs(w.z+.12+.1*sin(w.x*6.5))-.035);d=min(d,su(as,mb,.05));
  d+=.03*(fb(p*3.2)-.5)+.012*(ru(p*13.)-.5)+.02*smoothstep(.025,.0,abs(fb(p*1.6+4.)-.5));vec2 r=vec2(d*.75,1.);r=menor(r,vec2(length(g-vec3(.19,.045,.4))-.05,2.));
  // corda e lampião
  float co=length(vec2(length((p-vec3(0,1.72,.32)).xz*vec2(1.,.92))-.6,p.y-1.78+.55*smoothstep(.2,1.,p.z)))-.035;r=menor(r,vec2(co*.7,3.));vec3 l=p-vec3(0,.68,1.06);float la=min(cil(l-vec3(0,.3,0),.03,.17,.01),cil(l+vec3(0,.3,0),.035,.19,.01));la=min(la,cone2(l,vec3(0,.32,0),vec3(0,.45,0),.14,.04));for(int i=0;i<4;i++){float q=float(i)*1.5708+.785;la=min(la,capsula(l,vec3(cos(q)*.155,-.3,sin(q)*.155),vec3(cos(q)*.145,.3,sin(q)*.145),.016));}la=min(la,toro((l-vec3(0,.53,0)).xzy,.075,.016));r=menor(r,vec2(la,4.));r=menor(r,vec2(max(length(l.xz)-.125,abs(l.y)-.27),5.));return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(0.,2.1,7.4);ta=vec3(.1,1.72,0);f=1.98;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(.5,.85,2.1);c=vec3(1.,.6,.24)*1.5;d=0.;}else if(i==1){p=vec3(-5.,7.,5.);c=vec3(.5,.56,.9)*17.;d=8.;}else{p=vec3(5.,5.,-3.);c=vec3(.6,.5,.95)*13.;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.05,.04,.05),vec3(.08,.08,.14),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){return vec3(0.);}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.2;m.exp_=14.;m.tinta=1.;if(id<1.5){m.cor=vec3(.2,.19,.215)*(.65+.7*fb(p*3.7));m.cor=mix(m.cor,vec3(.25,.29,.17),smoothstep(.55,.7,fb(p*2.+5.))*.6*max(n.y,0.));}else if(id<2.5){m.cor=vec3(.8,.5,.15);m.emi=vec3(1.6,.95,.3);}else if(id<3.5)m.cor=vec3(.5,.36,.2);else if(id<4.5){m.cor=vec3(.25,.17,.08);m.bri=1.;}else{m.cor=vec3(.9,.6,.3);m.emi=mix(vec3(1.5,.7,.18),vec3(3.2,2.2,.9),smoothstep(.2,.0,length(p.xy-vec2(.42,.62))));}return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){return c;}
