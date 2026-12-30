// Uma Árvore na Estrada: o último carvalho parado no meio do caminho, procurando a floresta que não está mais lá.
#define LONGE 60.
#define PASSO .62
#define NLUZ 3
#define NEVOA 24.
#define DENSA .035
#define AMOSTRAS 4
float chao(vec2 z){return .5*(fb(vec3(z*.22,1.))-.45)+.03*fb(vec3(z*3.,2.));}
float casca(vec3 p){float a=atan(p.z,p.x);return .055*sin(a*17.+p.y*1.3+fb(vec3(a*2.,p.y*.8,1.))*9.)+.03*sin(a*31.+fb(p*3.)*7.);}
vec2 mapa(vec3 p){vec2 r=vec2((p.y-chao(p.xz))*.85,1.);vec3 q=p-vec3(.45,-.1,-.4);
  float d=cone2(q,vec3(0,0,0),vec3(-.05,2.7,0),.92,.62);d=su(d,elip(q-vec3(0,.05,0),vec3(1.5,.42,1.3)),.5);for(int i=0;i<7;i++){float a=float(i)*.9+.3;vec3 e=vec3(cos(a)*(1.9+.4*sin(a*3.)),.03,sin(a)*1.7);d=su(d,cone2(q,vec3(cos(a)*.6,.45,sin(a)*.6),e,.3,.06),.22);}
  // galhos: dois são braços, e um segura o queixo
  d=su(d,cone2(q,vec3(-.4,2.3,.1),vec3(-1.75,2.75,.5),.32,.2),.25);d=su(d,cone2(q,vec3(-1.75,2.75,.5),vec3(-2.35,3.75,.3),.2,.1),.12);d=su(d,cone2(q,vec3(.45,2.2,.1),vec3(1.7,1.95,.7),.32,.2),.25);d=su(d,cone2(q,vec3(1.7,1.95,.7),vec3(1.05,1.15,1.25),.19,.13),.12);for(int i=0;i<4;i++){float j=float(i)-1.5;d=su(d,cone2(q,vec3(1.05,1.15,1.25),vec3(.72+.03*j,1.22+.13*j,1.42-.05*abs(j)),.09,.035),.05);}
  d=su(d,cone2(q,vec3(-.1,2.6,0),vec3(-.7,4.2,-.2),.42,.2),.25);d=su(d,cone2(q,vec3(.1,2.6,0),vec3(.9,4.3,.0),.42,.18),.25);
  // rosto: sobrancelhas, olhos fundos, nariz de nó e boca
  vec3 f=q-vec3(.02,1.86,.0);float az=atan(f.x,f.z);vec3 g=vec3(az*.75,f.y,length(f.xz)-.72);vec3 h=vec3(abs(g.x+.02)-.24,g.yz);d=su(d,elip(h-vec3(.02,.27-.1*h.x,.04),vec3(.21,.075,.16)),.06);d=max(d,-elip(h-vec3(0,.1,.1),vec3(.125,.085,.2)));d=su(d,elip(g-vec3(0,-.08,.1),vec3(.1,.2,.17)),.06);d=max(d,-elip(g-vec3(.03,-.42-.25*g.x*g.x,.08),vec3(.29,.05,.16)));d=su(d,elip(g-vec3(.02,-.56,.03),vec3(.24,.07,.12)),.05);
  d+=casca(q)*smoothstep(.0,.25,abs(d)+.12)*.5*smoothstep(4.6,3.,q.y);r=menor(r,vec2(d*.8,2.));r=menor(r,vec2(length(h-vec3(0,.095,.0))-.055,3.));
  // copa
  vec3 c=q-vec3(.1,5.05,-.2);float l=elip(c,vec3(3.5,1.75,2.5));if(l<1.2){float k=su(elip(c-vec3(-1.5,-.15,.3),vec3(1.7,1.15,1.5)),elip(c-vec3(1.6,-.1,.4),vec3(1.75,1.2,1.5)),.3);k=su(k,elip(c-vec3(.05,.55,0),vec3(2.,1.35,1.7)),.3);k=su(k,elip(c-vec3(-2.6,-.75,.4),vec3(.95,.62,.9)),.25);k=su(k,elip(c-vec3(2.7,-.75,.5),vec3(.95,.6,.9)),.25);k+=.75*(fb(p*1.25)-.5)+.34*(ru(p*4.6)-.5)+.12*(ru(p*13.)-.5);r=menor(r,vec2(k*.55,4.));}else r=menor(r,vec2(l*.8,4.));
  // carroça da obra parada, com vigas
  vec3 w=p-vec3(-3.7,.62,1.5);w.xz*=gira(-.55);float b=caixa(w,vec3(1.1,.06,.55),.02);for(int i=0;i<4;i++)b=min(b,caixa(w-vec3(-.1,.16+.2*float(i/2),-.25+.5*float(i%2)),vec3(1.5,.09,.11),.015));vec3 v=vec3(abs(w.x)-.62,w.y+.12,abs(w.z)-.72);float R=length(v.xy),an=mod(atan(v.y,v.x)+.3926,.7854)-.3926;float ro=max(abs(R-.42)-.05,abs(v.z)-.045);ro=min(ro,max(R-.1,abs(v.z)-.1));ro=min(ro,max(max(abs(R*sin(an))-.027,R-.42),abs(v.z)-.027));r=menor(r,vec2(min(b,ro),5.));
  // folhas caídas
  vec2 e=floor(p.xz/.34),o=(vec2(h2(e),h2(e+9.))-.5)*.2,z=(fract(p.xz/.34)-.5)*.34-o;if(h2(e+3.)>.62&&length(p.xz-vec2(.4,-.2))<4.2)r=menor(r,vec2(elip(vec3(z.x,p.y-chao(p.xz-z)-.02,z.y),vec3(.085,.02,.05))*.7,6.));return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(-.7,1.75,9.8);ta=vec3(-.1,2.7,0);f=1.5;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-13.,11.,14.);c=vec3(1.,.76,.46)*185.;d=9.;}else if(i==1){p=vec3(14.,9.,-7.);c=vec3(.5,.52,.85)*92.;d=0.;}else{p=vec3(0.,.8,5.);c=vec3(.9,.65,.4)*2.6;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.13,.1,.08),vec3(.17,.19,.28),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){float y=uv.y;vec3 c=mix(vec3(1.,.74,.48),vec3(.35,.44,.7),smoothstep(-.18,.45,y));float n=fb(vec3(uv*vec2(3.,8.)+vec2(5.4,2.1),3.));c=mix(c,vec3(1.,.86,.7),smoothstep(.47,.75,n)*.75);float L=.0028;vec3 TI=vec3(.16,.09,.13);float h=-.05+.36*(fb(vec3(uv.x*2.+2.,1.,1.))-.42)+.06*(1.-2.*abs(fract(uv.x*1.9)-.5))+.025*fb(vec3(uv.x*14.,1.,2.));c=mix(mix(vec3(.52,.42,.54),vec3(.86,.8,.84),smoothstep(-.05,.02,y-h)*step(.06,y)),c,smoothstep(-.002,.002,y-h));c=mix(TI,c,mix(.4,1.,smoothstep(0.,L,abs(y-h))));h=-.15+.16*(fb(vec3(uv.x*2.7+8.,1.,1.))-.4)+.015*fb(vec3(uv.x*22.,1.,2.));c=mix(mix(vec3(.52,.38,.22),vec3(.4,.29,.22),fb(vec3(uv*vec2(12.,20.),1.))),c,smoothstep(-.002,.002,y-h));c=mix(TI,c,mix(.2,1.,smoothstep(0.,L,abs(y-h))));return c;}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.06;m.exp_=16.;m.tinta=1.;vec3 q=p-vec3(.45,-.1,-.4);
  if(id<1.5){float x=p.x-.5+.5*sin(p.z*.3);float e=smoothstep(1.9,1.35,abs(x)+.4*(fb(p*2.)-.5));m.cor=mix(mix(vec3(.4,.32,.15),vec3(.33,.32,.14),fb(p*.9)),vec3(.52,.4,.28),e)*(.75+.45*fb(p*6.));}
  else if(id<2.5){float a=atan(q.z,q.x);float s=.5+.5*sin(a*17.+q.y*1.3+fb(vec3(a*2.,q.y*.8,1.))*9.);m.cor=mix(vec3(.14,.09,.06),vec3(.36,.25,.17),s)*(.75+.5*fb(q*6.));m.cor=mix(m.cor,vec3(.24,.3,.12),smoothstep(.56,.7,fb(q*1.7+2.))*.7*smoothstep(3.4,.5,q.y));}
  else if(id<3.5){m.cor=vec3(.6,.42,.12);m.bri=1.8;m.exp_=50.;m.emi=vec3(1.,.6,.16)*.35;}
  else if(id<4.5){float f=fb(p*2.2+1.);m.cor=mix(vec3(.26,.32,.09),vec3(.72,.38,.09),smoothstep(.36,.62,f));m.cor=mix(m.cor,vec3(.78,.56,.16),smoothstep(.55,.72,ru(p*7.))*.6);m.cor*=.65+.5*ru(p*17.);}
  else if(id<5.5)m.cor=vec3(.45,.3,.17)*(.7+.5*fb(p*vec3(5.,16.,16.)));
  else m.cor=mix(vec3(.75,.36,.08),vec3(.72,.55,.16),h2(floor(p.xz/.34)));
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){for(int i=0;i<22;i++){float j=float(i);vec2 a=uv-vec2((h2(vec2(j,1.))-.5)*1.2,(h2(vec2(j,2.))-.45)*.7);a*=gira(h2(vec2(j,3.))*3.);float l=smoothstep(1.,.75,length(a*vec2(105.,190.)));c=mix(c,mix(vec3(.8,.4,.1),vec3(.85,.65,.2),h2(vec2(j,4.))),l);}return c;}
