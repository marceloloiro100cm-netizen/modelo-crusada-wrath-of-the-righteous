// Martelos e Pregos: o guindaste, a bota que não molha e a catapulta de nome Opinião, com Wilda Tackspring em cima. uQ = 1: retrato.
#define LONGE 50.
#define PASSO .75
#define NLUZ 3
#define NEVOA 18.
#define DENSA .05
#define AMOSTRAS 4
bool RET(){return uQ>.5;}
float ang(){return -.12;}
vec2 cata(vec3 p){
  vec2 r=vec2(9.,0.);float d=caixa(vec3(p.x,p.y-.62,abs(p.z)-.52),vec3(1.45,.13,.11),.03);d=min(d,caixa(vec3(abs(p.x)-1.2,p.y-.62,p.z),vec3(.11,.11,.6),.03));d=min(d,caixa(vec3(p.x-.15,p.y-.6,p.z),vec3(.1,.1,.6),.03));
  d=min(d,capsula(vec3(p.x,p.y,abs(p.z)-.5),vec3(.25,.7,0),vec3(.42,1.78,0),.09));d=min(d,capsula(vec3(p.x,p.y,abs(p.z)-.5),vec3(1.15,.7,0),vec3(.42,1.7,0),.075));d=min(d,capsula(p,vec3(.42,1.78,-.62),vec3(.42,1.78,.62),.1));r=menor(r,vec2(d,1.));
  vec3 q=p-vec3(-.05,.68,0);float a=ang();vec2 dir=vec2(-cos(a),sin(a));vec3 f=vec3(dir*2.05,0.);float b=cone2(q,vec3(0),f,.11,.075);r=menor(r,vec2(b,1.));vec3 c=q-f;vec2 n=vec2(-dir.y,dir.x)*-1.;if(n.y<0.)n=-n;float co=dot(c.xy,n),la=dot(c.xy,dir);float cu=max(length(vec3(la-.18,co-.12,c.z))-.33,co-.2);cu=max(cu,-(length(vec3(la-.18,co-.2,c.z))-.26));r=menor(r,vec2(cu,1.));
  if(true)r=menor(r,vec2(length(vec3(la-.18,co-.26,c.z))-.25+.03*(fb(p*7.)-.5),3.));
  r=menor(r,vec2(length(vec2(length(q.xy)-.17-.02*sin(q.z*60.),0.))-.03+max(abs(q.z)-.42,0.),4.));
  vec3 w=vec3(abs(p.x)-1.05,p.y-.42,abs(p.z)-.72);float R=length(w.xy);float rd=max(abs(R-.4)-.055,abs(w.z)-.055);rd=min(rd,max(R-.11,abs(w.z)-.1));float an=mod(atan(w.y,w.x)+.3926,.7854)-.3926;rd=min(rd,max(max(abs(R*sin(an))-.035,R-.4),abs(w.z)-.035));r=menor(r,vec2(rd,2.));
  // a gnoma, de óculos e chapéu pontudo, em pé na trave da frente
  vec3 g=p-vec3(1.02,.76,0.);float co2=cone2(g,vec3(0,.12,0),vec3(0,.52,0),.24,.17);r=menor(r,vec2(co2,5.));float he=length(g-vec3(.02,.78,0))-.215;r=menor(r,vec2(he,6.));r=menor(r,vec2(length(g-vec3(.24,.76,0))-.055,6.));float ch=cone2(g,vec3(0,.93,0),vec3(-.16,1.5,0.),.23,.02);ch=min(ch,max(length((g-vec3(0,.92,0))*vec3(1.,3.5,1.))-.29,-9.)*.4);r=menor(r,vec2(ch,7.));float ca=elip(g-vec3(-.12,.68,0),vec3(.2,.26,.25));r=menor(r,vec2(ca,8.));for(float s=-1.;s<2.;s+=2.){r=menor(r,vec2(capsula(g,vec3(.02,.46,.17*s),vec3(-.36,.42,.2*s),.06),5.));r=menor(r,vec2(toro((g-vec3(.2,.83,.085*s)).yxz,.06,.022),9.));r=menor(r,vec2(elip(g-vec3(.06,.03,.1*s),vec3(.13,.08,.08)),8.));}
  return r;}

vec3 lo(vec3 p){p-=vec3(.55,.0,.4);p.xz*=gira(.32);return p/1.12;}
vec2 mapa(vec3 p){vec3 q=lo(p);float l=length(q-vec3(-.3,1.,0))-2.5;vec2 r=l<.2?cata(q):vec2(l,1.);r.x*=1.1;if(l<.2){r=menor(r,vec2(length(q-vec3(1.25,1.62,.1))-.03,10.));}if(RET())return r;
  r=menor(r,vec2(p.y-.02*fb(vec3(p.xz*4.,1.)),11.));
  // guindaste
  vec3 g=p-vec3(-3.7,0,-3.2);g.xz*=gira(-.45);float d=caixa(g-vec3(0,.12,0),vec3(1.05,.1,1.05),.02);d=min(d,caixa(g-vec3(0,2.4,0),vec3(.13,2.4,.13),.02));vec3 b=g-vec3(.1,4.3,0);b.xy*=gira(-.42);d=min(d,caixa(b-vec3(1.15,0,0),vec3(1.95,.1,.1),.02));d=min(d,capsula(g,vec3(0,3.1,0),vec3(1.25,4.75,0),.07));for(float s=-1.;s<2.;s+=2.)d=min(d,capsula(g,vec3(.75*s,.2,0),vec3(0,1.5,0),.07));r=menor(r,vec2(d,1.));
  vec3 e=vec3(2.88,5.58,0);r=menor(r,vec2(min(length(vec2(g.x-e.x,g.z))-.025+max(max(g.y-e.y,2.1-g.y),0.),capsula(g,e,vec3(0,4.75,0),.025)),4.));vec3 k=g-vec3(e.x,1.85,0);r=menor(r,vec2(max(toro(k.xzy,.17,.045),-min(k.x+.02,-k.y+.12)),9.));vec3 w=g-vec3(0,1.6,.3);float ro=max(abs(length(w.xy)-.55)-.05,abs(w.z)-.05);float an=mod(atan(w.y,w.x)+.3926,.7854)-.3926;ro=min(ro,max(max(abs(length(w.xy)*sin(an))-.03,length(w.xy)-.72),abs(w.z)-.03));r=menor(r,vec2(ro,2.));
  // tina com a bota boiando
  vec3 t=p-vec3(3.25,0,-.7);float ti=max(abs(length(t.xz)-.72-.12*t.y)-.05,abs(t.y-.42)-.42);ti=min(ti,max(length(t.xz)-.75,abs(t.y-.06)-.05));r=menor(r,vec2(ti*.9,1.));r=menor(r,vec2(max(length(t.xz)-.78,t.y-.64-.015*sin(length(t.xz)*22.)),12.));vec3 o=t-vec3(-.04,.9,0);o.xz*=gira(.5);o.xy*=gira(.16);float bo=cone2(o,vec3(-.2,.05,0),vec3(-.24,.62,0),.17,.2);bo=su(bo,elip(o-vec3(.06,-.08,0),vec3(.36,.15,.16)),.1);bo=max(bo,o.y-.58);bo=max(bo,-cone2(o,vec3(-.21,.3,0),vec3(-.24,.7,0),.13,.17));r=menor(r,vec2(bo*.9,13.));
  // postes e varal de lanternas
  for(int i=0;i<2;i++){vec3 c=p-vec3(i==0?-5.6:5.6,0,-3.6);r=menor(r,vec2(capsula(c,vec3(0),vec3(0,4.4,0),.09),1.));}float u=clamp(p.x/5.6,-1.,1.),cy=3.45+.95*u*u;r=menor(r,vec2(length(vec2(p.y-cy,p.z+3.6))*.9-.022+max(abs(p.x)-5.6,0.),4.));float ix=clamp(floor(p.x/1.4+.5),-3.,3.),lx=ix*1.4,ly=3.45+.95*pow(lx/5.6,2.)-.3;vec3 la=p-vec3(lx,ly,-3.6);r=menor(r,vec2(elip(la,vec3(.17,.22,.17))*.8,14.));
  // casas do pátio
  float pa=p.z+7.5+.0;pa=max(pa,p.y-4.2-.9*sin(p.x*.0));r=menor(r,vec2(max(p.z+7.2,p.y-3.6),15.));vec3 te=vec3(mod(p.x+2.,8.)-4.,p.y,p.z);float tl=max(dot(vec2(abs(te.x),te.y-3.4),normalize(vec2(1.,1.35)))-2.2,abs(p.z+9.)-2.1);r=menor(r,vec2(max(tl,3.4-p.y)*.8,16.));return r;}
void camera(out vec3 ro,out vec3 ta,out float f){if(RET()){ro=vec3(3.4,2.75,7.2);ta=vec3(.62,1.25,.3);f=2.25;}else{ro=vec3(.5,2.45,8.8);ta=vec3(.05,1.95,0);f=1.7;}}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(RET()){if(i==0){p=vec3(-3.,7.,7.);c=vec3(1.,.82,.6)*34.;d=8.;}else if(i==1){p=vec3(7.,4.,-1.);c=vec3(.5,.5,.9)*15.;d=0.;}else{p=vec3(0,1.,6.);c=vec3(.5,.4,.3)*2.;d=0.;}return;}if(i==0){p=vec3(-2.2,5.6,4.4);c=vec3(1.,.66,.34)*17.;d=8.;}else if(i==1){p=vec3(1.,3.6,-2.6);c=vec3(1.,.55,.22)*9.;d=6.;}else{p=vec3(8.,9.,4.);c=vec3(.4,.46,.9)*24.;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.05,.035,.04),vec3(.07,.07,.12),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){vec3 c=mix(vec3(.16,.1,.23),vec3(.02,.024,.09),smoothstep(-.02,.5,rd.y));c+=vec3(.95,.95,1.)*estrelas(uv)*1.2*smoothstep(.04,.2,rd.y);return c;}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.1;m.exp_=18.;m.tinta=1.;if(id>10.5&&id<11.5){vec2 b=blocos(p.xz,vec2(.55,.4));m.cor=vec3(.33,.3,.32)*(.65+.5*b.y)*mix(.45,1.,b.x);m.bri=.2;return m;}
  if(id>11.5&&id<12.5){m.cor=vec3(.1,.22,.3);m.bri=1.5;m.exp_=40.;return m;}if(id>12.5&&id<13.5){m.cor=vec3(.34,.17,.08);m.bri=1.2;m.exp_=34.;return m;}if(id>13.5&&id<14.5){float i=floor(p.x/1.4+.5);m.cor=vec3(.9,.6,.3);m.emi=(mod(i,2.)<.5?vec3(1.6,.95,.38):vec3(.95,.45,1.35))*1.05;return m;}
  if(id>14.5&&id<15.5){m.cor=vec3(.46,.38,.33)*(.75+.35*fb(p*2.));float v=abs(fract(p.x*.32+.1)-.5)*3.1;if(v<.14||abs(p.y-2.)<.12)m.cor=vec3(.2,.12,.08);vec2 j=vec2(mod(p.x+.9,3.1)-1.55,p.y-1.1);if(abs(j.x)<.36&&abs(j.y)<.5){m.cor=vec3(.1);m.emi=vec3(1.4,.75,.25)*(abs(j.x)<.03||abs(j.y)<.03?.15:1.);}return m;}
  if(id>15.5){m.cor=vec3(.3,.13,.12)*(.7+.5*step(.5,fract(p.y*3.2)));return m;}if(id>9.5){m.cor=vec3(.02);return m;}
  vec3 pw=p;p=id>4.5&&id<9.5||length(lo(p)-vec3(-.3,1.,0))<2.4?lo(p):p; if(id<1.5)m.cor=vec3(.44,.26,.12)*(.75+.4*fb(p*vec3(2.,9.,9.)));else if(id<2.5){m.cor=vec3(.34,.2,.1);float R=length(vec2(abs(p.x)-1.05,p.y-.42));if(R>.38||R<.12)m.cor=vec3(.24,.24,.28);}else if(id<3.5)m.cor=vec3(.42,.41,.42);else if(id<4.5)m.cor=vec3(.7,.58,.36);else if(id<5.5)m.cor=vec3(.38,.16,.56);else if(id<6.5)m.cor=vec3(.86,.55,.38);else if(id<7.5)m.cor=vec3(.72,.16,.12);else if(id<8.5)m.cor=vec3(.72,.36,.1);else{m.cor=vec3(.8,.6,.2);m.bri=1.2;}return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){if(RET())return c;for(int i=-3;i<4;i++){float x=float(i)*1.4;vec3 f=vec3(x,3.15+.95*pow(x/5.6,2.),-3.6);float d=dot(f-ro,rd);vec3 q=ro+rd*d-f;c+=(i%2==0?vec3(1.,.55,.2):vec3(.7,.3,1.))*.22*exp(-dot(q,q)*2.6);}return c;}
