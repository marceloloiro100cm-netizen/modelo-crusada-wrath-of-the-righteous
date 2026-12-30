// Correio de Hipogrifos: a carteira de cartas no parapeito e o hipogrifo subindo de Griffon Roost.
#define LONGE 40.
#define PASSO .8
#define NLUZ 2
#define NEVOA 30.
#define DENSA .05
#define AMOSTRAS 4
const vec3 SOL=vec3(16.,9.,-3.);
float carta(vec3 p,vec3 c,float ay,float ax,float az){p-=c;p.xz*=gira(ay);p.yz*=gira(ax);p.xy*=gira(az);return caixa(p,vec3(.36,.24,.014),.008);}
float bolsa(vec3 p){vec3 q=p-vec3(-.62,.42,.35);q.xz*=gira(-.22);float d=caixa(q,vec3(.62,.4,.2+.05*sin(clamp(q.y+.5,0.,1.)*3.)),.09);return d+.012*(fb(q*5.)-.5);}
float aba(vec3 p){vec3 q=p-vec3(-.62,.42,.35);q.xz*=gira(-.22);float lim=-.02-.13*cos(q.x*2.4);float d=abs(caixa(q,vec3(.645,.425,.235+.05*sin(clamp(q.y+.5,0.,1.)*3.)),.11))-.018;d=max(d,lim-q.y);d=max(d,-.12-q.z);return d;}
vec2 mapa(vec3 p){
  vec2 b=blocos(p.xz+vec2(.3,.55),vec2(1.5,1.7)),b2=blocos(p.xy+vec2(0,.2),vec2(1.4,.6));float par=caixa(p-vec3(0,-1.,.45),vec3(5.,1.,.95),.05)+.02*(1.-(p.z>1.3?b2.x:b.x))+.02*(fb(p*3.)-.5);vec2 r=vec2(par*.9,1.);
  vec3 m=p-vec3(2.35,.55,.3);float me=caixa(m,vec3(.62,.95,.75),.05)+.02*(1.-blocos(m.xy+vec2(.1,.3),vec2(.95,.5)).x)+.025*(fb(p*3.)-.5);r=menor(r,vec2(me*.9,1.));m.y-=1.02;r=menor(r,vec2(caixa(m,vec3(.72,.09,.85),.04)+.02*(fb(p*4.)-.5),1.));
  r=menor(r,vec2(bolsa(p),2.));r=menor(r,vec2(aba(p),3.));vec3 q=p-vec3(-.62,.42,.35);q.xz*=gira(-.22);r=menor(r,vec2(elip(q-vec3(0,-.1,.31),vec3(.07,.07,.035)),4.));
  float al=9.;vec3 k0=vec3(-1.22,.62,.3);for(int i=1;i<13;i++){float t=float(i)/12.;vec3 k1=vec3(-1.22-.55*sin(t*3.)+1.9*t*t,.62*pow(1.-t,3.)+.05,.3+.95*sin(t*2.7));al=min(al,capsula(p*vec3(1.,1.,1.),k0,k1,.045));k0=k1;}r=menor(r,vec2(al,3.));
  float c=carta(p,vec3(.42,.035,.72),.35,1.54,0.);c=min(c,carta(p,vec3(.66,.07,.6),-.3,1.5,0.));c=min(c,carta(p,vec3(1.02,.03,1.02),.75,1.55,0.));c=min(c,carta(p,vec3(-.42,.86,.3),-.22,-.12,.2));c=min(c,carta(p,vec3(-.8,.9,.36),-.22,-.1,-.24));c=min(c,carta(p,vec3(.3,.1,1.05),1.2,1.52,0.));r=menor(r,vec2(c,5.));
  float s=cil(p-vec3(.68,.1,.62),.014,.062+.008*sin(atan(p.z-.62,p.x-.68)*7.),.008);s=min(s,cil(p-vec3(1.04,.06,1.),.014,.062+.008*sin(atan(p.z-1.,p.x-1.04)*6.),.008));r=menor(r,vec2(s,6.));
  return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(.15,1.75,5.2);ta=vec3(.12,1.52,0);f=1.45;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=SOL;c=vec3(1.,.72,.42)*230.;d=12.;}else{p=vec3(-9.,9.,9.);c=vec3(.45,.5,.8)*62.;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.13,.1,.1),vec3(.2,.2,.32),n.y*.5+.5);}
float cume(float x,float s,float a){return a*(fb(vec3(x*2.2+s,1.,s))-.42)+a*.3*(1.-2.*abs(fract(x*1.35+s*.37)-.5))+.03*(fb(vec3(x*13.,s,2.))-.5);}
vec3 fundo(vec3 rd,vec2 uv){
  float y=uv.y;vec3 c=mix(vec3(1.,.7,.42),vec3(.3,.34,.62),smoothstep(-.12,.5,y));float n=fb(vec3(uv*vec2(3.2,8.)+vec2(.1,.4),3.));c=mix(c,mix(vec3(1.05,.72,.52),vec3(1.,.9,.8),smoothstep(-.1,.4,y)),smoothstep(.47,.76,n)*.75);c+=vec3(1.,.6,.25)*.35*exp(-5.*length(uv-vec2(.46,.02)));
  float h=cume(uv.x,1.,.36)+.05;float ne=smoothstep(.0,.06,y-h+.15+.08*(fb(vec3(uv*22.,1.))-.5));float L=.0032;vec3 TI=vec3(.16,.09,.16);c=mix(mix(vec3(.46,.36,.5),mix(vec3(1.,.82,.68),vec3(.56,.52,.74),smoothstep(.44,.56,fb(vec3(uv.x*9.+uv.y*7.,uv.y*3.,5.)))),ne),c,smoothstep(-.003,.003,y-h));c=mix(TI,c,mix(.35,1.,smoothstep(0.,L,abs(y-h))));
  h=cume(uv.x,4.3,.26)-.07;c=mix(mix(vec3(.5,.34,.33),vec3(.34,.24,.32),fb(vec3(uv*vec2(20.,7.),2.))),c,smoothstep(-.003,.003,y-h));c=mix(TI,c,mix(.25,1.,smoothstep(0.,L,abs(y-h))));h=cume(uv.x,8.1,.2)-.17;c=mix(mix(vec3(.52,.36,.2),vec3(.28,.2,.17),fb(vec3(uv*vec2(16.,9.),6.))),c,smoothstep(-.003,.003,y-h));c=mix(TI,c,mix(.1,1.,smoothstep(0.,L*1.2,abs(y-h))));
  // hipogrifo: a figura recebe volume e a mesma luz do quadro
  vec2 t=(uv-vec2(-.01,.185))*gira(.1)/.6+.5;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){vec4 k=texture(uTex,t,-.5);float e=.012;float a0=textureLod(uTex,t,4.2).a;vec2 g=vec2(textureLod(uTex,t+vec2(e,0),4.6).a-textureLod(uTex,t-vec2(e,0),4.6).a,textureLod(uTex,t+vec2(0,e),4.6).a-textureLod(uTex,t-vec2(0,e),4.6).a);
    float l=dot(textureLod(uTex,t+vec2(.004,.002),1.).rgb-textureLod(uTex,t-vec2(.004,.002),1.).rgb,vec3(.33));vec3 nn=normalize(vec3(-g*2.6-vec2(l*.6),.62));float di=max(dot(nn,normalize(vec3(.72,.42,.35))),0.);vec3 co=pow(k.rgb,vec3(2.2));co=co*(vec3(1.6,1.12,.7)*di*1.35+vec3(.26,.27,.42))*(.8+.4*fb(vec3(t*26.,2.)))+vec3(1.,.62,.3)*.28*pow(1.-nn.z,2.)*step(0.,nn.x);co=mix(co,vec3(.72,.58,.6),.07);c=mix(c,co,k.a);}
  return c;}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.05;m.exp_=18.;m.tinta=1.;
  if(id<1.5){float jo=p.x>1.6?blocos((p-vec3(2.35,.55,.3)).xy+vec2(.1,.3),vec2(.95,.5)).x:(p.z>1.3?blocos(p.xy+vec2(0,.2),vec2(1.4,.6)).x:blocos(p.xz+vec2(.3,.55),vec2(1.5,1.7)).x);m.cor=vec3(.42,.39,.38)*(.7+.55*fb(p*4.))*mix(.5,1.,jo);m.cor=mix(m.cor,vec3(.36,.36,.18),smoothstep(.56,.7,fb(p*2.7+4.))*.45);}
  else if(id<2.5){m.cor=vec3(.36,.18,.09)*(.75+.5*fb(p*7.));m.bri=.3;}
  else if(id<3.5){m.cor=vec3(.2,.09,.05)*(.75+.5*fb(p*7.));m.bri=.35;vec3 q=p-vec3(-.62,.42,.35);q.xz*=gira(-.22);float lm=q.y+.02+.13*cos(q.x*2.4);if(lm<.055&&q.z>.1)m.cor=vec3(.3,.1,.45);}
  else if(id<4.5){m.cor=vec3(.7,.48,.16);m.bri=1.4;m.exp_=26.;}
  else if(id<5.5){m.cor=vec3(.86,.76,.56)*(.88+.16*fb(p*9.));}
  else{m.cor=vec3(.3,.08,.42);m.bri=1.;m.exp_=30.;}
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){return c;}
