// Opinião, a catapulta de Wilda Tackspring, com a gnoma em cima. uQ: 0 armada, 1 soltando, 2 no alto, 3 descansando.
#define LONGE 30.
#define PASSO .8
#define NLUZ 2
#define NEVOA 30.
#define AMOSTRAS 4
float ang(){return uQ<.5?-.12:uQ<1.5?.75:uQ<2.5?1.5:1.25;}
vec2 mapa(vec3 p){
  vec2 r=vec2(9.,0.);float d=caixa(vec3(p.x,p.y-.62,abs(p.z)-.52),vec3(1.45,.13,.11),.03);d=min(d,caixa(vec3(abs(p.x)-1.2,p.y-.62,p.z),vec3(.11,.11,.6),.03));d=min(d,caixa(vec3(p.x-.15,p.y-.6,p.z),vec3(.1,.1,.6),.03));
  d=min(d,capsula(vec3(p.x,p.y,abs(p.z)-.5),vec3(.25,.7,0),vec3(.42,1.78,0),.09));d=min(d,capsula(vec3(p.x,p.y,abs(p.z)-.5),vec3(1.15,.7,0),vec3(.42,1.7,0),.075));d=min(d,capsula(p,vec3(.42,1.78,-.62),vec3(.42,1.78,.62),.1));r=menor(r,vec2(d,1.));
  vec3 q=p-vec3(-.05,.68,0);float a=ang();vec2 dir=vec2(-cos(a),sin(a));vec3 f=vec3(dir*2.05,0.);float b=cone2(q,vec3(0),f,.11,.075);r=menor(r,vec2(b,1.));vec3 c=q-f;vec2 n=vec2(-dir.y,dir.x)*-1.;if(n.y<0.)n=-n;float co=dot(c.xy,n),la=dot(c.xy,dir);float cu=max(length(vec3(la-.18,co-.12,c.z))-.33,co-.2);cu=max(cu,-(length(vec3(la-.18,co-.2,c.z))-.26));r=menor(r,vec2(cu,1.));
  if(uQ<1.5)r=menor(r,vec2(length(vec3(la-.18,co-.26,c.z))-.25+.03*(fb(p*7.)-.5),3.));
  r=menor(r,vec2(length(vec2(length(q.xy)-.17-.02*sin(q.z*60.),0.))-.03+max(abs(q.z)-.42,0.),4.));
  vec3 w=vec3(abs(p.x)-1.05,p.y-.42,abs(p.z)-.72);float R=length(w.xy);float rd=max(abs(R-.4)-.055,abs(w.z)-.055);rd=min(rd,max(R-.11,abs(w.z)-.1));float an=mod(atan(w.y,w.x)+.3926,.7854)-.3926;rd=min(rd,max(max(abs(R*sin(an))-.035,R-.4),abs(w.z)-.035));r=menor(r,vec2(rd,2.));
  // a gnoma, de óculos e chapéu pontudo, em pé na trave da frente
  vec3 g=p-vec3(1.02,.76,0.);float co2=cone2(g,vec3(0,.12,0),vec3(0,.52,0),.24,.17);r=menor(r,vec2(co2,5.));float he=length(g-vec3(.02,.78,0))-.215;r=menor(r,vec2(he,6.));r=menor(r,vec2(length(g-vec3(.24,.76,0))-.055,6.));float ch=cone2(g,vec3(0,.93,0),vec3(-.16,1.5,0.),.23,.02);ch=min(ch,max(length((g-vec3(0,.92,0))*vec3(1.,3.5,1.))-.29,-9.)*.4);r=menor(r,vec2(ch,7.));float ca=elip(g-vec3(-.12,.68,0),vec3(.2,.26,.25));r=menor(r,vec2(ca,8.));for(float s=-1.;s<2.;s+=2.){r=menor(r,vec2(capsula(g,vec3(.02,.46,.17*s),vec3(-.36,uQ>.5&&uQ<2.5?.86:.42,.2*s),.06),5.));r=menor(r,vec2(toro((g-vec3(.2,.83,.085*s)).yxz,.06,.022),9.));r=menor(r,vec2(elip(g-vec3(.06,.03,.1*s),vec3(.13,.08,.08)),8.));}
  return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(2.2,3.6,8.2);ta=vec3(-.32,1.32,0);f=2.0;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-5.,9.,7.);c=vec3(1.,.92,.78)*46.;d=8.;}else{p=vec3(7.,4.,3.);c=vec3(.5,.55,.8)*7.;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.1,.08,.1),vec3(.2,.2,.26),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){return vec3(0.);}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.1;m.exp_=18.;m.tinta=1.;
  if(id<1.5)m.cor=vec3(.44,.26,.12)*(.75+.4*fb(p*vec3(2.,9.,9.)));else if(id<2.5){m.cor=vec3(.34,.2,.1);float R=length(vec2(abs(p.x)-1.05,p.y-.42));if(R>.38||R<.12)m.cor=vec3(.24,.24,.28);}else if(id<3.5)m.cor=vec3(.42,.41,.42);else if(id<4.5)m.cor=vec3(.7,.58,.36);else if(id<5.5)m.cor=vec3(.38,.16,.56);else if(id<6.5)m.cor=vec3(.86,.55,.38);else if(id<7.5)m.cor=vec3(.72,.16,.12);else if(id<8.5)m.cor=vec3(.72,.36,.1);else{m.cor=vec3(.8,.6,.2);m.bri=1.2;}return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){return c;}
