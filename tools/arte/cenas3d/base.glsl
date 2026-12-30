#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes; uniform int uModo; uniform float uQ; uniform sampler2D uTex; out vec4 saida;
#define PI 3.14159265
float h1(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float h2(vec2 p){return h1(vec3(p,7.31));}
float ru(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ru(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s/.9375;}
float su(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float caixa(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float capsula(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float cone2(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float t=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*t)-mix(ra,rb,t);}
float cil(vec3 p,float h,float r,float e){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float elip(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float toro(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 menor(vec2 a,vec2 b){return a.x<b.x?a:b;}
// tábuas de madeira: cor e sulco
vec3 madeira(vec2 p,float larg,out float sulco){float id=floor(p.y/larg);vec2 q=vec2(p.x+h2(vec2(id,3.))*9.,p.y);float f=abs(fract(p.y/larg)-.5);sulco=smoothstep(.5,.475,f);float v=fb(vec3(q.x*.7,q.y*9.,id*3.7));float a=sin((v*9.+q.y*5.+fb(vec3(q*vec2(.5,2.),id))*7.)*3.);float fino=ru(vec3(q.x*6.,q.y*90.,id));vec3 c=mix(vec3(.17,.085,.042),vec3(.36,.2,.1),v*.75+.25*a*.5+.1);c*=.78+.34*fino;c*=.8+.4*h2(vec2(id,1.));return c*mix(.18,1.,sulco);}
// blocos de pedra: x = junta (0 a 1, 1 = pedra), y = número do bloco
vec2 blocos(vec2 p,vec2 s){float f=floor(p.y/s.y);p.x+=mod(f,2.)*s.x*.5+h2(vec2(f,2.))*s.x*.25;vec2 c=floor(p/s),q=abs(fract(p/s)-.5)*s;float d=min(s.x*.5-q.x,s.y*.5-q.y);d+=(ru(vec3(p*9.,1.))-.5)*.02;return vec2(smoothstep(.0,.045,d),h2(c+7.));}
float estrelas(vec2 u){vec2 g=floor(u*70.),f=fract(u*70.)-.5;float r=h2(g);return step(.955,r)*smoothstep(.34*fract(r*91.),.0,length(f+(vec2(h2(g+3.),h2(g+5.))-.5)*.4))*(.4+.6*fract(r*37.));}
float chamaF(vec2 q,float larg,float alt,float s){q.x+=(ru(vec3(q*3./larg*.35,s))-.5)*larg*.9*clamp(q.y/alt+.2,0.,1.);float y=clamp(q.y/alt,0.,1.);float w=larg*sqrt(max(1.-y,0.))*(.55+.75*sin(clamp(y*1.25+.35,0.,1.)*PI));return smoothstep(w,w*.15,abs(q.x))*step(-.02*alt,q.y)*step(q.y,alt);}
struct Mat{vec3 cor;float bri;float exp_;vec3 emi;float tinta;};
//CENA//
#ifndef DENSA
#define DENSA .35
#endif
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*mapa(p+k.xyy*e).x+k.yyx*mapa(p+k.yyx*e).x+k.yxy*mapa(p+k.yxy*e).x+k.xxx*mapa(p+k.xxx*e).x);}
float sombra(vec3 o,vec3 d,float mx,float k){float r=1.,t=.02;for(int i=0;i<44;i++){float h=mapa(o+d*t).x;r=min(r,k*h/t);t+=clamp(h,.012,.18);if(r<.004||t>mx)break;}return clamp(r,0.,1.);}
float oclu(vec3 p,vec3 n){float o=0.,s=1.;for(int i=0;i<5;i++){float h=.015+.11*float(i);o+=(h-mapa(p+n*h).x)*s;s*=.78;}return clamp(1.-1.35*o,0.,1.);}
vec3 cena(vec2 px,out vec4 aux){
  vec2 uv=(px-.5*uRes)/uRes.y; vec3 ro,ta; float foco; camera(ro,ta,foco); vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w),rd=normalize(uv.x*u+uv.y*v+foco*w);
  float t=.05; vec2 h=vec2(1.,-1.); int i; for(i=0;i<170;i++){h=mapa(ro+rd*t);if(abs(h.x)<.0006*t||t>LONGE)break;t+=h.x*PASSO;}
  vec3 c=fundo(rd,uv); aux=vec4(.5,.5,1.,0.); if(t<LONGE){vec3 p=ro+rd*t,n=nor(p,.0011*t); Mat m=materia(p,n,rd,h.y); float ao=oclu(p,n); c=m.cor*ambiente(n)*ao;
    for(int l=0;l<NLUZ;l++){vec3 lp,lc;float duro;luzes(l,lp,lc,duro);vec3 d=lp-p;float D=length(d);d/=D;float di=max(dot(n,d),0.);if(di>0.){float s=duro>0.?sombra(p+n*.004,d,min(D,7.),duro):1.;vec3 hv=normalize(d-rd);float e=duro<=0.?0.:pow(max(dot(n,hv),0.),m.exp_)*m.bri*(.25+.75*pow(1.-max(dot(hv,d),0.),3.)*3.);c+=(m.cor*di+e)*lc*s/(1.+D*D*.35);}}
    c+=m.emi; c=mix(fundo(rd,uv),c,exp(-max(t-NEVOA,0.)*DENSA)); aux=vec4(n*.5+.5,h.y/16.);aux.w=clamp(h.y/16.+.02,0.,1.); if(uModo==1){float dz=t/LONGE;aux=vec4(dot(n,-w)*.5+.5,dot(n,u)*.5+.5,dz,1.);aux.y=floor(aux.y*200.)/255.+0.;aux=vec4(n.x*.5+.5,n.y*.5+.5,h.y/16.,1.);} }
  else aux=vec4(.5,.5,0.,1.);
  return efeito(ro,rd,t,uv,c); }
void main(){vec4 aux;vec3 s=vec3(0);if(uModo==1){cena(gl_FragCoord.xy,aux);saida=vec4(aux.xyz,1.);return;}
  for(int k=0;k<AMOSTRAS;k++){vec2 d=AMOSTRAS==1?vec2(0):vec2(k%2==0?-.25:.25,k<2?-.25:.25);s+=cena(gl_FragCoord.xy+d,aux);}s/=float(AMOSTRAS);s=s*(2.51*s+.03)/(s*(2.43*s+.59)+.14);saida=vec4(pow(clamp(s,0.,1.),vec3(1./2.2)),1.);}
