// Shadery GLSL ES 3.00. Każda scena to funkcja kształtu: numer cząstki -> położenie, barwa, rozmiar.
// s = suwak epoki (0..1), q = sekundy od zdarzenia epoki, k = miejsce w epoce (-0.5..0.5), T = czas procesów.
const WSPOLNE = `#version 300 es
precision highp float; precision highp int;
#define PI 3.14159265
const vec3 BIEL=vec3(.88,.95,1.), LILA=vec3(.60,.46,1.), RDZA=vec3(1.,.66,.30), STAL=vec3(.25,.50,.92), MORZE=vec3(.13,.76,.88), ZAR=vec3(1.,.62,.24);
vec4 h4(float n){return fract(sin(vec4(n,n+17.1,n+31.7,n+57.3)*vec4(12.9898,78.233,37.719,4.581))*vec4(43758.5453,22578.145,19642.349,31415.926));}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*vn(p);p=p*2.03+vec3(7.1,3.7,1.3);a*=.5;}return r;}
vec3 kier(vec2 s){float z=s.x*2.-1.,a=s.y*2.*PI,r=sqrt(max(0.,1.-z*z));return vec3(r*cos(a),z,r*sin(a));}
vec3 fib(float j,float n){return kier(vec2((j+.5)/n,fract(j*.6180339887)));}
mat2 ob(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 fala3(vec3 p,float t){return vec3(sin(p.y*2.1+t)+sin(p.z*3.3-t*.7),sin(p.z*2.3+t*.8)+sin(p.x*2.9+t*.5),sin(p.x*1.9-t*.9)+sin(p.y*3.1+t*.6))*.5;}
float teren(vec2 p){float r=length(p);float h=.42*fbm(vec3(p*.7,1.))+.10*fbm(vec3(p*3.1,4.));
 h+=2.1*exp(-dot(p-vec2(-1.2,-4.4),p-vec2(-1.2,-4.4))*.16)+1.5*exp(-dot(p-vec2(3.8,-4.6),p-vec2(3.8,-4.6))*.22);
 h=mix(.18,h,smoothstep(.15,1.3,r));return h-.72;}
`;
const KSZTALTY = `
uniform float uT,uK,uS,uQ,uFaza,uObr; uniform vec4 uX;
uniform mat4 uVP;
const vec3 ZIEL=vec3(.30,.82,.42);
const float KN[6]=float[6](24.,12.,18.,10.,15.,9.); const vec2 KC[6]=vec2[6](vec2(0),vec2(1.353,.4925),vec2(-1.455,.84),vec2(1.793,-.2696),vec2(-1.9065,-.4004),vec2(.2292,-1.3));
float kolo(int g){float A=uObr;if(g==0)return A;float a1=.34907,a2=2.61799,a5=-1.39626;
 if(g==1||g==3){float t=a1+PI+PI/12.-(A-a1)*2.;if(g==1)return t;float a=-1.04720;return a+PI+PI/10.-(t-a)*1.2;}
 if(g==5)return a5+PI+PI/9.-(A-a5)*24./9.;float t=a2+PI+PI/18.-(A-a2)*24./18.;if(g==2)return t;float a=4.36332;return a+PI+PI/15.-(t-a)*18./15.;}
vec3 spinC(float j){return j<.5?vec3(0):vec3(mod(j,5.)-2.,floor(mod(j,15.)/5.)-1.,floor(j/15.)-2.)*1.12+(h4(j+9.).xyz-.5)*.25;}
float spinKat(vec3 C,float S,float q,float T){float f=smoothstep(0.,.7,q*1.5-length(C))*(1.-smoothstep(9.,12.,q));return mix(S,1.-S,f)*PI;}
vec3 wezel(float l,vec2 g,float S){float n=l*36.+g.x*6.+g.y;vec3 a=vec3(l*.8-2.,(g.x-2.5)*.46,(g.y-2.5)*.46);vec3 b=fib(mod(n*37.,216.),216.)*vec3(1.9,1.35,1.5)*(.55+.45*h4(n).x);b.x=mix(a.x,b.x,.55);return mix(a,b,S);}
vec3 oboma(float q,float S){float a=1.-exp(-q*(.12+.42*S)),b=1.-exp(-q*(.54-.42*S));float w=S>=.5?1.:0.;float e=smoothstep(2.6,3.6,q)*(1.-smoothstep(7.,9.,q));if(q>9.)return vec3(.22+.35*S,.57-.35*S,0.);return vec3(mix(a,w,e),mix(b,1.-w,e),e);}

float imp(float q,float a,float b){return smoothstep(0.,a,q)*(1.-smoothstep(a,b,q));}
vec3 hadC(float j){return j<.5?vec3(0):j<1.5?vec3(1.15,-.62,.30):(h4(j*3.7+2.).xyz-.5)*vec3(5.2,4.2,5.2)+normalize(h4(j*3.7+2.).xyz-.5)*.7;}
vec3 kwark(float j,float m,float T,float s,float q){float a=T*(1.3+h4(j).x)+m*2.0944;vec3 p=vec3(cos(a),sin(a)*cos(j),sin(a)*sin(j))*(.13+.13*s+.03*sin(T*3.+m*2.+j));
 if(j<.5&&m<.5)p*=1.+3.2*exp(-q*.8)*abs(cos(q*4.));return p;}
vec3 krawedz(vec2 s,float T){ // kora mózgowa: dwie półkule z bruzdami
 vec3 d=kier(s);float b=d.x<0.?-1.:1.;vec3 e=vec3(abs(d.x),d.yz);float f=sin(15.*vn(e*2.1+.55*sin(e.yzx*3.1+vec3(1.,2.,.5))+3.));f*=f;
 vec3 p=d*vec3(.98,.86,1.28)*(1.-.085*(1.-smoothstep(0.,.75,f)));if(p.y<-.1)p.y=-.1+(p.y+.1)*.62;p.x+=b*.05;return p;}
vec3 pakiet(vec3 d,vec3 s,float T,float L,out float o){vec3 u=normalize(cross(d,vec3(.3,.9,.2)));float x=(s.y-.5)*1.9;o=exp(-x*x*5.);
 return d*(mod(T*.9+(floor(s.x*3.)/3.+h4(d.x*9.).x)*L,L)+x*.5)+u*sin(x*18.)*.10*o;}
float dysk(float x){return sqrt(x);}
`;
const CZASTKI = `
void G(int id,vec4 s,vec4 w,float k,float S,float q,float T,out vec3 p,out vec3 c,out float z){
 vec4 r=fract(s.wzyx*vec4(7.13,11.7,5.31,13.9)+s.yxwz);p=vec3(0);c=BIEL;z=.012;
 if(id==1){ // rozciągająca się siatka przestrzeni
  float L=floor(s.w*5.);float f=fract((uFaza+L)/5.);float sc=.12*exp2(f*5.2);vec3 g=floor(s.xyz*5.)-2.;float t=r.x*2.-1.;int a=int(r.y*3.);
  if(a==0)g.x=t*2.;else if(a==1)g.y=t*2.;else g.z=t*2.;p=g*.5*sc;float n=vn(p*1.6/sc*2.+L*9.);p+=normalize(p+.001)*(n-.5)*.28*sc;
  float o=smoothstep(0.,.18,f)*(1.-smoothstep(.72,1.,f));bool wz=r.z<.22;c=mix(STAL,LILA,n)*o*(wz?1.6:.55);if(wz){p=g*.5*sc;p=floor(p/(.5*sc)+.5)*.5*sc+(r.xyw-.5)*.05*sc;c=mix(BIEL,RDZA,n)*o*1.1;}z=.008+.012*f;
 }
 else if(id==2){ // plazma kwarkowo-gluonowa
  vec3 d=kier(s.xy);float R=2.3*pow(s.z,.36);p=d*R;p+=fala3(p*1.4,T*(.6+S*1.6))*.45;p+=fala3(p*3.1,T*1.4)*.16;float n=vn(p*1.7+T*.3);
  if(s.w<.55){float j=floor(s.x*90.);vec3 A=kier(h4(j).xy)*2.2*pow(h4(j).z,.36),D=normalize(h4(j+50.).xyz-.5);float t=r.x;A+=fala3(A*2.,T*.8)*.25;p=A+D*(t-.5)*.5+normalize(cross(D,vec3(.2,.9,.3)))*sin(t*30.-T*6.)*.035+cross(D,normalize(cross(D,vec3(.2,.9,.3))))*cos(t*30.-T*6.)*.035;c=LILA*1.5;z=.0095;}else{c=mix(STAL*.4,ZAR,S*n)*(.15+.5*S*n);z=.016+.02*r.x;}
 }
 else if(id==3){ // protony: struny gluonowe
  float j=floor(s.x*70.);vec3 C=hadC(j);
  if(s.w<.6){float m=floor(s.z*3.);vec3 a=kwark(j,m,T,S,q);float t=r.x;vec3 e=normalize(cross(a,vec3(.2,.8,.5))+.001);p=C+a*t+(r.yzw-.5)*.03+e*sin(t*22.-T*9.)*.018*sin(t*PI);c=mix(BIEL,RDZA,t)*.8;z=.008;}
  else{p=C+kier(r.xy)*(.36+.18*S)*(1.+.06*sin(T*2.+j+8.*r.x));c=LILA*.22;z=.010;}
  if(j<.5)c*=1.7;
 }
 else if(id==4){ // fotony z reakcji jądrowych
  if(s.w<.07){float o;vec3 d=fib(floor(r.z*18.),18.);p=pakiet(d,s.xyz,T*1.3,3.6,o);c=mix(BIEL,LILA,r.x)*o*exp(-length(p)*.35);z=.010;}
  else{p=(s.xyz-.5)*6.5+fala3(s.xyz*6.,T)*.3;c=mix(STAL,RDZA,S)*.28;z=.014;}
  float g=exp(-abs(q-1.1)*2.5);if(s.w>.86){p=kier(r.xy)*(.05+max(0.,q-1.)*1.9*r.z);c=ZAR*2.*exp(-max(0.,q-1.)*1.1)*step(1.,q);z=.02;}
 }
 else if(id==6){ // kosmiczna sieć: przybliżenie Zeldowicza
  vec3 q0=(s.xyz-.5)*5.6;float D=(.12+1.05*smoothstep(-.5,.45,k))*(.25+1.5*S);D*=1.-1.7*imp(q,1.2,5.);p=q0-w.xyz*D;float g=clamp(1./max(.16,1.-w.w*D*.9),.25,5.5);
  bool gaz=s.y*43.7-floor(s.y*43.7)<.38;c=mix(gaz?MORZE*.6:LILA*.6,gaz?vec3(.55,.95,1.):vec3(.78,.66,1.),smoothstep(.8,3.5,g))*(.10+.2*g);z=.0055+.0022*g;
 }
 else if(id==8){ // galaktyka spiralna
  float R=.12+2.5*pow(s.x,.62);float ram=floor(s.y*2.)*PI;float a=ram+log(R+.12)*(1.2+4.2*S)+(r.x+r.y+r.z-1.5)*(.95-.25*S);a-=T*.06;
  if(s.w<.25){vec3 d=kier(s.xy);R=.55*pow(s.z,1.5);p=d*R*vec3(1.35,.62,1.);c=mix(BIEL,vec3(1.,.82,.66),.6)*.6;z=.013;}
  else{p=vec3(cos(a)*R,(r.w-.5)*.13*(1.+.6*exp(-R))*(1.+2.5*smoothstep(0.,-.5,k)),sin(a)*R);bool H=r.z>.94;c=H?RDZA*1.0:mix(STAL*1.1,BIEL,s.z)*.42;z=H?.022:.011;}
  p=mix(p,kier(s.xy)*2.6*pow(s.z,.5),.75*smoothstep(-.05,-.5,k));
  if(q<14.){float u=q*.75-4.;vec3 P=vec3(u*.75,.55-.06*u,1.15);vec3 D=P-p;float f=.42*smoothstep(-3.5,0.,u)*(1.-smoothstep(3.,6.5,u));if(s.w>.82){vec3 x=p*.38;x.yz*=ob(-.9);x.xy*=ob(.5);p=P+x*1.15;c*=.8;}else p+=D*f/(dot(D,D)+.35);}
 }
 else if(id==9){ // dysk protoplanetarny
  float R=.42+2.9*pow(s.x,.8);float a=s.y*6.2831+T*.5/pow(R,1.5);float przer=0.;float gl=(.15+.85*S)*smoothstep(-.5,.2,k);
  for(int i=0;i<6;i++){float o=.62+float(i)*.44+float(i*i)*.016;float w0=.06+.018*float(i);przer+=exp(-pow((R-o)/w0,2.));}
  p=vec3(cos(a)*R,(r.x-.5)*.10*R*(1.-.6*gl),sin(a)*R);p+=fala3(p*4.,T*.2)*.03;float g=1.-gl*clamp(przer*1.4,0.,1.);c=mix(mix(ZAR,RDZA,smoothstep(.4,1.,R)),STAL,smoothstep(.9,2.6,R))*.42*g*(1.-.45*smoothstep(0.,.5,k));z=.011;
  if(s.w<.05&&q<0.){float u=q*.55-2.3;vec3 P=vec3(u*1.5,.5-.1*u,.75-u*u*.28);vec3 A=normalize(P+.001);float x=r.x*r.x;p=P+A*x*1.1+(r.yzw-.5)*.22*x;c=BIEL*1.1*(1.-x);z=.014;}
 }
 else if(id==10){ // gruz po zderzeniu
  float u=q>40.?60.:max(0.,q-2.4);float zl=q>40.?1.:smoothstep(3.,14.,u);float po=q>40.?1.:step(2.4,q);float R=1.45+1.5*s.x;float a=s.y*6.2831+T*.7/pow(R,1.5);
  vec3 D=vec3(cos(a)*R,(r.x-.5)*.16,sin(a)*R);vec3 M=vec3(2.0,0,0.)+kier(r.xy)*.28;p=mix(D,M,zl*smoothstep(0.,.6,fract(s.z+.3)+.3));p.xy*=ob(.28);c=mix(ZAR,STAL,smoothstep(1.4,2.4,R))*(.36-.28*zl);z=.011+.008*r.z;
  c*=po;if(q<5.4){vec3 d=normalize(vec3(1.,.4,.35)+kier(r.zw)*.95);p=mix(p,d*(1.+u*1.5*s.z*s.z),1.-smoothstep(1.8,3.,u));c=mix(c,ZAR*1.6*po*(1.1-s.z),1.-smoothstep(1.,3.,u));}
  if(s.w<.12){p=kier(s.xy)*(9.+4.*r.x);c=BIEL*.6;z=.03*r.z*r.z+.012;}
 }
 else if(id==12){ // woda wokół cząsteczek
  p=(s.xyz-.5)*vec3(6.,6.,6.)+fala3(s.xyz*9.,T*.5)*.25;p.y=mod(p.y+T*.12*(1.+s.w)+3.,6.)-3.;float R=length(p.xz);c=mix(MORZE,LILA,r.x)*.13*smoothstep(.8,1.6,R);z=.014+.014*r.y;
  if(s.w<.22){float y=s.x*4.6-2.3;float a=y*(1.2+2.2*S)+T*.15+floor(s.y*2.)*2.5;float o=(.15+2.*imp(q,2.5,7.))*smoothstep(-2.3,2.3,y)*step(q,9.);p=vec3(cos(a),0,sin(a))*(.66+(o-.15*step(q,9.))*.6)+vec3(0,y,0)+(r.xyz-.5)*.20;c=LILA*.07;z=.014;}
 }
 else if(id==13){ // wnętrze pierwszej komórki
  float u=imp(q,4.5,9.);float st=floor(s.y*2.)*2.-1.;vec3 O=vec3(st*u*1.05,0,0);float sk=1.-.22*u;
  if(s.w<.42){vec3 d=kier(s.xz);p=d*(1.36+(r.x-.5)*.16)*(1.+.05*S*sin(T*1.6+d.y*5.+d.x*3.));c=mix(STAL,BIEL,r.x)*.35*(d.x>.12&&d.z>.12&&d.y>-.35&&u<.02?0.:1.);z=.010;p=p*sk+O;}
  else if(s.w<.72){vec3 d=kier(s.xz);p=d*1.2*pow(r.x,.4)+fala3(d*4.+s.w,T*.6)*.07;c=mix(MORZE,LILA,r.y)*.05;z=.013;p=p*sk+O;}
  else if(s.w<.84){float x=s.x*2.6;float f=floor(s.z*3.);p=vec3(-1.4-x,sin(x*3.4-T*5.+f*.5)*.2*smoothstep(0.,.6,x)+(f-1.)*.12*x,cos(x*3.4-T*5.+f)*.2*smoothstep(0.,.6,x));p+=(r.xyz-.5)*.03;c=BIEL*.2;z=.011;}
  else{p=(s.xyz-.5)*7.+fala3(s.xyz*8.,T*.4)*.3;c=MORZE*.4;z=.016;}
 }
 else if(id==14||id==17||id==20||id==18||id==35){ // otoczenie planety
  p=kier(s.xy)*(9.+5.*r.x);c=BIEL*(.35+.5*r.z);z=.012+.035*pow(r.z,6.);
  if(id==14&&s.w<.35){float l=fract(s.z+T*.05);p=kier(s.xy)*(1.005+l*.22);c=mix(MORZE,BIEL,.5)*(.1+.5*S)*(1.-l)*smoothstep(0.,.1,l)*.55;z=.009;}
  if(id==17&&s.w<.10){float n=floor(s.x*9.);vec3 d=fib(n+3.,15.);float l=fract(s.y+T*.12);p=d*(1.+l*.22)+(r.xyz-.5)*.12*l;float E=.2+2.*imp(q,1.,8.);c=mix(ZAR,STAL,l)*E*(1.-l)*.8;z=.010+.01*l;}
  if(id==18){vec3 U=vec3(-.8736,.2924,.3889);float u=q<60.?q-2.2:-2.6;
   if(s.w<.16){vec3 A=U*1.0+normalize(U+vec3(.75,.65,.75))*max(0.,-u)*1.35;float x=r.x*r.x;p=A+normalize(U+vec3(.75,.65,.75))*x*.9+(r.yzw-.5)*.10*x;c=mix(ZAR,RDZA,x)*1.4*(1.-x)*step(u,0.);z=.012;}
   else if(s.w<.62){float g=max(0.,u);vec3 d=normalize(U+kier(s.xy)*(.25+.75*s.z));float h=(.2+.85*r.x)*sin(clamp(g/(2.5+6.*r.x),0.,1.)*PI);float A=min(1.,g*.16)*PI*r.y;vec3 e=normalize(cross(U,d)+.001);vec3 m=U*cos(A)+cross(e,U)*sin(A);p=m*(1.005+h*(.15+.6*r.z));c=mix(ZAR,vec3(.5,.42,.4),smoothstep(.5,5.,g))*step(.01,u)*(.8*exp(-g*.10))*(.35+S);z=.011;}}
  if(id==20){if(s.w<.16){float j=floor(s.x*60.);vec4 o=h4(j+3.);float R=1.06+.10*o.x;float a=s.y*6.2831+floor(0.)+T*.25/R;a=floor(s.y*26.)/26.*6.2831+T*.2;p=vec3(cos(a),0,sin(a))*R;p.xy*=ob(o.y*2.6);p.xz*=ob(o.z*6.28);c=BIEL*.8;z=.0034;}
   else if(s.w<.18){float a=s.y*6.2831;p=vec3(cos(a),0,sin(a))*2.9;p.xy*=ob(.1);c=LILA*.45;z=.008;}
   else if(s.w<.30){float u=q;float b=r.x<.5?1.:-1.;float a=s.y*6.2831;float E=imp(u,1.5,11.);p=vec3(cos(a)*.36,b*.955,sin(a)*.36)*(1.02+.12*s.z*(.4+.6*vn(vec3(a*3.,T,b))));p.xy*=ob(.18*b);c=mix(vec3(.35,.95,.62),LILA,s.z)*E*.30;z=.016;}}
 }
 else if(id==22){ // chmury elektronowe i pył
  float j=floor(s.x*44.);vec4 H=h4(j*3.+21.);vec3 C=j<.5?vec3(0):(H.xyz-.5)*vec3(6.,4.4,6.)+normalize(H.xyz-.5)*.8;
  if(s.w<.4){p=C+kier(r.xy)*pow(r.z,.4)*(j<.5?.62:.30);c=mix(MORZE,LILA,r.x)*(j<.5?.40:.14);z=.014;}
  else{vec3 d=(s.xyz-.5)*7.;p=d+fala3(d,T*.2)*.3;float n=fbm(p*.8+3.);c=mix(STAL,RDZA,n)*smoothstep(.42,.7,n)*.6;z=.016+.01*r.x;}
  if(s.w>.88){p=kier(r.xy)*max(0.,q-1.2)*1.7*(.6+.4*r.z);c=ZAR*2.2*exp(-max(0.,q-1.2)*1.3)*step(1.2,q);z=.018;}
 }
 else if(id==24){ // dwa neurony i synapsa
  vec3 A=vec3(-1.5,.1,0),Bx=vec3(1.6,-.1,.1);float ti=q<8.?q*.42:-9.;float tl=fract(T*(.05+.16*S))*2.2;float B2=s.y<.5?0.:1.;vec3 O=B2<.5?A:Bx;
  if(s.w<.50){float n=floor(r.x*30.)+B2*40.;vec4 h=h4(n*5.+3.);vec3 d=normalize(kier(h.xy)+vec3(B2<.5?-.55:.25,0,0));float t=r.y;float g=floor(r.z*3.)-1.;vec3 e=normalize(cross(d,vec3(.2,.9,.4)));float L=.55+.75*h.z;p=O+d*(.16+L*t)+fala3(d*4.+n+t*2.,T*.15)*.14*t+e*g*max(0.,t-.45)*.55;
   float b=exp(-pow((t-(B2<.5?(ti*-3.+1.):(ti-1.25)*1.6))*5.,2.))+.6*exp(-pow((t-(B2<.5?1.-tl*2.:(tl-1.2)*1.4))*6.,2.))*S*1.4;c=mix(STAL,LILA,h.w)*(.42-.2*t)+mix(ZAR,BIEL,.4)*b*1.5;z=.011;}
  else if(s.w<.62){p=O+kier(r.xy)*(.24+.02*sin(r.x*30.))*pow(r.z,.25);c=LILA*(.35+.7*exp(-pow((B2<.5?ti:ti-1.3)*3.,2.)));z=.012;}
  else if(s.w<.84){float t=s.x;vec3 P=mix(A,vec3(.62,.04,0),t)+vec3(0,sin(t*6.)*.14,cos(t*5.)*.10*t);p=P+kier(r.xy)*.022;if(t>.93){p+=kier(r.xy)*.10*(t-.93)*14.;}float b=exp(-pow((t-ti)*15.,2.))+exp(-pow((t-tl)*18.,2.))*(.2+S);c=MORZE*.30+mix(BIEL,ZAR,.3)*b*2.2;z=.010+.012*b;}
  else if(s.w<.92){float u=clamp((ti-1.)*3.,0.,1.);float on=step(1.,ti)*step(ti,1.6);p=mix(vec3(.74,.04,0),vec3(.98,-.02,.02),clamp(u*1.3-r.x*.3,0.,1.))+(r.yzw-.5)*vec3(.05,.26,.26);c=RDZA*(.12+1.5*on);z=.010;}
  else{p=(s.xyz-.5)*7.;c=STAL*.16;z=.014;}
 }
 else if(id==25){ // dwie grupy neuronów ścigają się do progu
  vec3 a=oboma(q,S);float L=s.y<.5?0.:1.;float act=L>.5?a.x:a.y;vec3 K=L>.5?mix(STAL,MORZE,.7):ZAR;vec3 O=vec3(L>.5?.85:-.85,.1,.1);
  if(s.w<.30){p=krawedz(s.xz,T)*1.45;vec3 fw=normalize(p);c=mix(LILA,mix(ZAR,MORZE,S),a.z)*(.10+.25*a.z*step(.0,(S-.5)*p.x));z=.010;}
  else if(s.w<.55){float n=floor(s.x*130.);p=O+fib(n,130.)*(.30+.32*h4(n).x)+kier(r.xy)*.028;float w=h4(n+3.).y;float mi=.5+.5*sin(T*(3.+9.*w)+n);c=K*(.18+1.9*smoothstep(w*.8,w*.8+.25,act)*mi);z=.014;}
  else if(s.w<.84){float n=floor(s.x*130.),m=floor(r.x*130.);vec3 P=fib(n,130.)*(.30+.32*h4(n).x),Q=fib(m,130.)*(.30+.32*h4(m).x);float t=r.y;p=O+mix(P,Q,t)*(1.+.2*sin(t*PI));c=K*(.07+act*1.1*exp(-pow((t-fract(T*.7+r.z))*9.,2.)));z=.008;}
  else if(s.w<.93){float t=s.x;p=mix(vec3(0,.15,2.1),O,t)+vec3(0,.25*sin(t*PI),0)+(r.xyz-.5)*.06;float u=q<9.?fract(q*.9-t*1.2):fract(T*.2-t);c=BIEL*(.06+.8*smoothstep(.75,1.,u)*step(q,2.8));z=.010;}
  else{float t=s.x;bool win=(L>.5)==(S>=.5);p=O+vec3(0,-t*2.2,-t*.5)+(r.xyz-.5)*.10;c=K*1.8*a.z*(win?1.:0.)*exp(-pow((t-fract(q*.8))*3.,2.));z=.013;}
 }
 else if(id==27){ // sztuczna sieć: warstwy i przepływ sygnału
  float l=floor(s.x*5.);vec2 A=floor(r.xy*6.),Bv=floor(r.zw*6.);vec3 P=wezel(l,A,S),Q=wezel(l+1.,Bv,S);float t=s.y;float wg=h4(l*71.+A.x*13.+A.y*7.+Bv.x*3.+Bv.y).x;
  float fw=q<8.?q*1.9:-9.,bw=q<8.?5.-(q-3.2)*1.7:-9.;float x=l+t;float u=exp(-pow((x-fw)*3.,2.))+exp(-pow((x-bw)*3.,2.))*step(3.,q);float bg=exp(-pow((fract(T*.22+wg*7.)-t)*11.,2.));
  if(s.w<.80){p=mix(P,Q,t)+fala3(mix(P,Q,t)*2.,T*.3)*.05*S*sin(t*PI);vec3 K=mix(MORZE,LILA,wg);c=K*(.05+.10*step(.75,wg))+K*bg*.55*step(.45,wg)+mix(BIEL,q>3.&&bw<5.?ZAR:MORZE,.6)*u*.85*smoothstep(.3,.9,wg);z=.0075+.006*u;}
  else if(s.w<.94){p=P+kier(s.yz)*.075;c=mix(STAL,BIEL,.4)*.35;z=.009;}
  else{p=(s.xyz-.5)*8.;c=STAL*.2;z=.012;}
 }
 else if(id==28){ // rój kolektorów i sondy
  float j=floor(s.x*26.);vec4 H=h4(j*3.+1.);float R=.85+1.35*H.x;float n=floor(s.y*46.);float a=n/46.*6.2831+T*.32/pow(R,1.5);float jest=step(h4(j*50.+n).y,.06+.94*S);
  if(s.w<.70){vec3 o=vec3(cos(a),0,sin(a))*R;vec3 e=vec3(-sin(a),0,cos(a));o+=e*(r.x-.5)*.10+vec3(0,(r.y-.5)*.10,0);o.xy*=ob((H.y-.5)*2.9);o.xz*=ob(H.z*6.28);p=o;c=mix(RDZA,MORZE,H.w)*.75*jest;z=.0075;}
  else if(s.w<.80){float b=s.y*6.2831;vec3 o=vec3(cos(b),0,sin(b))*R;o.xy*=ob((H.y-.5)*2.9);o.xz*=ob(H.z*6.28);p=o;c=STAL*.20;z=.006;}
  else if(s.w<.90){float m=floor(s.x*44.);vec3 d=fib(m,44.);float u=max(0.,q)*.75*(.7+.6*h4(m).x);float x=r.x*r.x*.55;p=d*max(.3,1.2+u*u*.35+u*.6-x);c=mix(BIEL,MORZE,r.x)*(1.-r.x)*1.4*step(q,9.)*smoothstep(0.,.4,q);z=.009;}
  else{p=kier(s.xy)*(7.+5.*r.x);c=BIEL*.6;z=.012+.03*pow(r.z,6.);}
 }
 else if(id==29){ // zderzenie dwóch galaktyk
  float u=q<900.?clamp(q/14.,0.,1.):0.;float zd=step(.5,S);float G2=s.w<.5?-1.:1.;float R=.05+1.35*pow(s.x,.7);float a=floor(s.y*2.)*PI+log(R+.1)*3.1*G2+(r.x+r.y+r.z-1.5)*.8-T*.10*G2;bool J=s.y>.8;vec3 o=J?kier(r.xy)*.34*pow(r.z,1.4):vec3(cos(a)*R,(r.w-.5)*.07,sin(a)*R);o.yz*=ob(G2>0.?.75:-.25);
  float kx=2.3*(1.-2.*u),kz=.95+.25*sin(u*PI);if(zd>.5){float am=pow(1.-u,1.1),m=smoothstep(.12,.34,u);kx=mix(kx,2.3*cos(u*PI*2.3)*am,m);kz=mix(kz,1.1*sin(u*PI*2.3)*am,m);}vec3 O=vec3(kx,.12,kz)*G2;vec3 I=-O;p=O+o;vec3 D=I-p;float blis=exp(-dot(O,O)*.9);p+=D*blis*.40/(dot(D,D)+.5);p+=normalize(o+.001)*R*R*blis*.7*(J?0.:1.);
  vec3 el=kier(s.xy)*2.3*pow(s.z,1.5)*vec3(1.,.72,.85);p=mix(p,el,zd*smoothstep(.60,1.,u)*(.35+.65*r.x));bool H2=r.z>.93;c=(J?mix(BIEL,vec3(1.,.8,.6),.5)*.7:G2>0.?mix(STAL,MORZE,.4)*.62:mix(BIEL,LILA,.5)*.45);if(H2&&!J)c=RDZA*(.8+2.*blis);c=mix(c,vec3(1.,.82,.62)*.5,zd*smoothstep(.65,1.,u));z=H2?.019:.011;
 }
 else if(id==30){ // galaktyki odpływają za horyzont
  if(s.w<.66){float j=floor(s.x*300.);vec4 H=h4(j*3.+7.);float f=fract(uFaza*.10*(.35+1.8*S)+H.x);float R=.45*exp(2.75*f);vec3 d=kier(H.yz);float a=r.x*6.2831+r.y*3.;float g=(.03+.05*H.w)*sqrt(r.y);vec3 e=normalize(cross(d,vec3(.3,.8,.2))),h=cross(d,e);p=d*R+(e*cos(a)+h*sin(a)*.55)*g;float x=R/2.6;c=mix(mix(BIEL,STAL,.4),vec3(1.,.28,.12),smoothstep(.45,1.1,x))*smoothstep(0.,.12,f)*(1.-smoothstep(.95,1.45,x))*.85;z=.010;}
  else if(s.w<.78){float R=.34*pow(s.x,.7);float a=floor(s.y*2.)*PI+log(R+.04)*2.6+(r.x-.5)*1.2-T*.1;p=vec3(cos(a)*R,(r.y-.5)*.04,sin(a)*R);p.xy*=ob(.4);c=mix(BIEL,vec3(1.,.85,.65),.5)*.6;z=.009;}
  else if(s.w<.93){float m=floor(s.x*11.);float a=floor(s.y*84.)/84.*6.2831;if(m<6.){float la=(m-2.5)*.45;p=vec3(cos(a)*cos(la),sin(la),sin(a)*cos(la))*2.6;}else{p=vec3(cos(a),sin(a),0)*2.6;p.xz*=ob((m-6.)*.6283);}c=MORZE*.42;z=.009;}
  else{float m=floor(r.z*16.);vec3 d=fib(m,16.);float u=q<9.?q:99.;float R=2.6+1.9*exp(-u*.9)+.10*u*u*(.25+S)*.35;float x=(s.y-.5)*1.4,o=exp(-x*x*6.);p=d*(R+x*.5)+normalize(cross(d,vec3(.3,.9,.2)))*sin(x*16.)*.09*o;c=mix(BIEL,vec3(1.,.3,.15),smoothstep(0.,6.,u))*1.6*o*step(u,9.)*(1.-smoothstep(6.,9.,u));z=.012;}
 }
 else if(id==31){ // czarna dziura: dysk z ugięciem światła
  float ev=smoothstep(1.,7.,q)*(1.-smoothstep(10.,13.,q));vec3 fw=normalize(vec3(uVP[0].w,uVP[1].w,uVP[2].w)),pr=normalize(vec3(uVP[0].x,uVP[1].x,uVP[2].x)-fw*dot(vec3(uVP[0].x,uVP[1].x,uVP[2].x),fw)),gr=cross(pr,fw);if(gr.y<0.)gr=-gr;
  if(s.w<.72){float R=.88+1.9*pow(s.x,1.3);float a=s.y*6.2831+T*1.1/pow(R,1.5);p=vec3(cos(a)*R,(r.x-.5)*.03,sin(a)*R);float b=dot(p,fw);float sm=r.y<.62?1.:-.75;float lf=smoothstep(-.05,.7,b)*exp(-(R-.88)*.85);vec3 bok=pr*dot(p,pr);float bx=dot(p,pr)/ (R);vec3 lk=bok+gr*sm*sqrt(max(0.,1.-bx*bx))*(.80+.42*(R-.88));p=mix(p,lk,lf);float dop=1.+.65*dot(normalize(vec3(-sin(a),0,cos(a))),-pr);float pas=.55+.45*sin(R*23.+sin(a*3.)*.8);c=mix(BIEL,mix(ZAR,vec3(1.,.35,.12),smoothstep(1.,2.4,R)),smoothstep(.9,1.35,R))*(.10+1.0*S)*pas*dop*exp(-(R-.88)*.75)*(1.-ev);z=.0095;}
  else if(s.w<.80){float a=s.y*6.2831;p=(pr*cos(a)+gr*sin(a))*(.70+.012*r.x)*(1.-ev*.99);c=BIEL*(.10+.2*S)*(1.-ev);z=.007;}
  else if(s.w<.88){float u=q-7.;p=kier(r.xy)*max(0.,u)*2.2*(.5+.5*r.z);c=mix(BIEL,LILA,r.x)*2.6*step(0.,u)*exp(-max(0.,u)*1.2);z=.018;}
  else{p=kier(s.xy)*(4.+6.*r.x);c=vec3(1.,.36,.18)*.40*step(.55,r.y);z=.013+.02*pow(r.z,5.);}
 }
 else if(id==5){ // |ψ|² wodoru: położenia wylosował procesor, tu jest tylko barwa
  if(s.w<.95){p=aO.xyz;float b=.75+.25*sin(T*1.5+s.x*6.28);c=(aO.w>0.?vec3(.55,.42,1.):vec3(.12,.72,.86))*.62*b;z=.0125;}
  else{p=kier(s.xy)*.05*r.x;c=RDZA*1.0;z=.012;}}
 else if(id==7){ // obłok spływający na młodą gwiazdę
  vec3 d=kier(s.xy);float n=fbm(d*2.2+s.w*.6);float l=fract(s.z+T*.018);float R=.62+2.5*pow(1.-l,.8)*(.45+n);p=d*R;p.xz*=ob(T*.12/(R*.6)+2.*l);p.y*=.35+.65*smoothstep(.6,2.2,R);p+=fala3(p*2.,T*.3)*.10;
  c=mix(STAL,RDZA,smoothstep(.42,.62,n))*(.04+.62*pow(smoothstep(.40,.72,n),2.))*smoothstep(0.,.1,l)*smoothstep(.55,.95,R);z=.013+.018*r.x;}
 else if(id==11){ // para nad wodą, delikatnie
  float j=floor(s.x*3.);vec2 C=j<.5?vec2(1.5,-.5):j<1.5?vec2(-1.2,.8):vec2(-2.4,-1.8);float life=fract(s.y+T*(.05+.03*r.x));float sz=.10+.6*life;
  p=vec3(C.x,0,C.y)+vec3((r.x+r.y-1.)*sz,life*(.7+1.2*S),(r.z+r.w-1.)*sz);p.x+=life*life*1.2;p+=fala3(p*2.2+s.w*2.,T*.4)*.14*life;p.y+=teren(C);c=vec3(1.,.93,.90)*(.012+.03*S)*smoothstep(0.,.1,life)*pow(1.-life,1.3);z=.10+.22*life;}
 else if(id==15){ // wrzeciono podziałowe
  float w0=smoothstep(.20,.42,S)*(1.-smoothstep(.76,.88,S)),roz=smoothstep(.52,.74,S);float b=s.y<.5?-1.:1.;vec3 bieg=vec3(b*(.35+.60*smoothstep(.15,.42,S)),0,0);
  if(s.w<.62){float n=floor(r.x*40.);float a=n*2.399,g=.05+.36*h4(n).x;float t=r.y;vec3 K=vec3(b*(.05+.62*roz),cos(a)*g,sin(a)*g);p=mix(bieg,K,t);p.yz+=vec2(cos(a),sin(a))*sin(t*PI)*.14;p+=(r.zwx-.5)*.010;c=mix(vec3(.45,.95,.78),MORZE,t)*.75*w0;z=.0085;}
  else if(s.w<.80){vec3 d=fib(floor(r.x*40.),40.);p=bieg+d*(.10+.28*r.y);c=MORZE*.5*w0*(1.-r.y);z=.008;}
  else{p=(s.xyz-.5)*6.;c=STAL*.16;z=.012;}}
 else if(id==16){ // zawiesina w wodzie i smugi światła
  if(s.w<.75){p=(s.xyz-.5)*vec3(8.,4.6,8.);p.y=mod(p.y-T*.05+2.,4.4)-1.3;p.x+=.1*sin(T*.4+s.y*20.);c=vec3(.6,.9,1.)*.22*step(r.y,.45);z=.008+.010*r.x*r.x;}
  else{float j=floor(s.x*9.);vec4 H=h4(j+3.);p=vec3((H.x-.5)*7.+(r.x-.5)*.5,2.6-4.*r.y,(H.y-.5)*5.-1.5+(r.z-.5)*.5);p.x+=(2.6-p.y)*.28;c=vec3(.35,.75,.95)*.016*(1.-r.y)*(.6+.4*sin(T*.5+j));z=.22;}}
 else if(id==19){ // aktywność komórek jako warstwa na modelu kory
  float w=mix(.6934,1.,S);vec3 A=krawedz(s.xy,T);float f1=vn(A*2.6+vec3(T*.35,0,-T*.2));p=A*1.012*w;c=mix(ZAR,BIEL,f1)*.85*smoothstep(.60,.80,f1);z=.0105;if(s.w>.8){p=(s.xyz-.5)*7.;c=STAL*.14;z=.012;}}
 else if(id==23){ // mgiełka i zarodniki nad ziemią
  if(s.w<.35){float a=s.y*6.2831,Q=1.2+4.4*s.z;p=vec3(cos(a)*Q,-.45+.5*r.x,sin(a)*Q)+fala3(vec3(a,Q,1.),T*.15)*.3;c=vec3(.75,.9,.85)*.010;z=.30;}
  else{p=(s.xyz-vec3(.5,.22,.5))*vec3(7.,2.6,7.)+fala3(s.xyz*9.,T*.4)*.25;c=vec3(.95,1.,.75)*.40*(.4+.6*sin(T*2.+s.x*90.));z=.009;if(s.w>.62)c*=0.;}}
 else if(id==26){ // smugi pary
  float l=fract(s.y+T*.10);p=vec3(-2.0+.5*s.x,1.0+l*1.8,-.7+.4*r.x)+fala3(s.xyz*5.,T)*.2*l;c=BIEL*.0028*(1.-l);z=.10+.16*l;if(s.w>.5){p=(s.xyz-.5)*8.;c=STAL*.16;z=.012;}}
 else if(id==32){ // światło w plazmie i w gazie obojętnym
  float j=floor(s.x*34.);vec4 H=h4(j*3.+5.);float V=T*.55+H.w*9.;
  if(s.w<.70){float t=V*1.5-r.x*.75;float n=floor(t);vec3 A=(h4(j*11.+n).xyz-.5)*1.0,Bz=(h4(j*11.+n+1.).xyz-.5)*1.0;vec3 C=(H.xyz-.5)*vec3(5.2,3.8,5.2);vec3 zig=C+mix(A,Bz,fract(t));
   vec3 d=fib(j,34.);vec3 u=normalize(cross(d,vec3(.3,.9,.2)));float L=mod(V*1.4,7.)-3.5-r.x*.75;vec3 pr=C*.6+d*L+u*sin(r.x*26.)*.05;p=mix(zig,pr,S);c=mix(vec3(1.,.80,.55),vec3(1.,.93,.86),S)*(1.-r.x)*1.0;z=.0115;}
  else if(s.w<.88){float i=floor(s.y*130.);vec4 K=h4(i*5.+2.);vec3 P=(K.xyz-.5)*vec3(5.6,4.2,5.6)+fala3(K.xyz*9.,T*.35)*.14;float w=smoothstep(K.w*.7,K.w*.7+.3,S);p=P+kier(r.xy)*.17*pow(r.z,.5);c=MORZE*.34*w;z=.010;}
  else{p=(s.xyz-.5)*7.;float n=vn(p*.9+T*.15);c=ZAR*.10*(1.-S)*n;z=.16;}}
 else if(id==33){ // odległości od obserwatora
  float a=1.+S;float o=uX.x;vec3 O=mix(vec3(0),vec3(1.,0.,1.),o)*.62;
  if(s.w<.55){float j=floor(s.x*125.);vec3 g=vec3(mod(j,5.),mod(floor(j/5.),5.),floor(j/25.))-2.;vec3 P=(g*.62-O)*a;float t=floor(s.y*26.)/26.;p=P*t;float l=length(P);c=mix(MORZE,LILA,h4(j).x)*.30*step(h4(j+3.).y,.30);z=.0075;}
  else if(s.w<.80){vec3 g=floor(s.xyz*5.)-2.;float t=r.x*2.-1.;int k3=int(r.y*3.);if(k3==0)g.x=t*2.;else if(k3==1)g.y=t*2.;else g.z=t*2.;p=(g*.62-O)*a;c=STAL*.30;z=.0062;}
  else{p=(s.xyz-.5)*9.;c=STAL*.14;z=.012;}}
 else if(id==34){ // dwa stany wodoru: zgodne i przeciwne spiny
  float f=S>.5?smoothstep(1.2,2.4,min(q,60.)):0.;float el=s.x<.5?0.:1.;vec3 C=vec3(el<.5?-.55:.75,0,0);float kat=el<.5?0.:f*PI;vec3 n=vec3(0.,cos(kat),sin(kat));vec3 K=el<.5?RDZA:MORZE;
  if(s.w<.46){float t=r.x;vec3 e=vec3(1,0,0),g=cross(n,e);float a=r.y*6.2831;float w=t>.70?(1.-t)*.55:.028;p=C+n*(t*1.1-.55)+(e*cos(a)+g*sin(a))*w;c=K*(t>.70?1.1:.8);z=.011;}
  else if(s.w<.66){p=C+kier(r.xy)*(el<.5?.16:.42)*pow(r.z,.4);c=K*(el<.5?.5:.16);z=.013;}
  else if(s.w<.84){float u=q-2.0;float on=step(0.,u)*step(u,7.)*step(.5,S);vec3 d=fib(floor(r.z*16.),16.);float x=(s.y-.5)*2.6,o=exp(-x*x*2.2);p=d*(max(u,0.)*1.0+x*.5)+normalize(cross(d,vec3(.3,.9,.2)))*sin(x*8.)*.16*o;c=vec3(1.,.93,.85)*1.1*o*on*exp(-max(u,0.)*.3);z=.011;}
  else{p=(s.xyz-.5)*8.;c=STAL*.16;z=.012;}}
 else if(id==36){ // galaktyka, w której gasną gwiazdy
  float R=.12+2.4*pow(s.x,.62);float a=floor(s.y*2.)*PI+log(R+.12)*3.2+(r.x+r.y+r.z-1.5)*1.1-T*.04;p=vec3(cos(a)*R,(r.w-.5)*.16*(1.+.8*exp(-R)),sin(a)*R);if(s.w<.22){p=kier(s.xy)*.5*pow(s.z,1.4)*vec3(1.2,.6,1.);}
  float zy=.10+.95*pow(r.y,.55);float zga=smoothstep(zy-.06,zy+.02,S);float cz=smoothstep(.0,.75,S+.25*r.z);vec3 K=mix(mix(BIEL,vec3(.62,.78,1.),s.z),vec3(1.,.30,.14),cz);c=K*.40*(1.-zga);z=.0105;
  if(zga>.5){bool bk=r.x<.06;c=bk?vec3(.55,.72,1.)*.22:vec3(0);z=.0085;}}
 else if(id==37){ // otoczka odrzucona przez gwiazdę
  float w=uX.x;vec3 d=kier(s.xy);float n=fbm(d*(w>.5?3.4:1.7)+3.);float o=uX.y;float R=(w>.5?3.4:1.75)*pow(o,w>.5?.55:.8)*(.62+.75*n*(w>.5?1.25:.55))*(.86+.18*r.x);p=d*max(R,.05);if(w<.5)p.y*=1.25;p+=fala3(p*3.,T*.1)*.02;
  vec3 K=w>.5?mix(ZAR,mix(LILA,MORZE,r.y),smoothstep(.1,.8,o)):mix(vec3(.15,.85,.80),vec3(1.,.42,.30),smoothstep(.45,.62,n));c=K*(.10+1.1*pow(smoothstep(.38,.72,n),1.6))*smoothstep(0.,.06,o)*(1.-.75*smoothstep(.45,1.,o))*(w>.5?1.1:.8);z=.013+.012*r.y;
  if(s.w>.86){p=kier(s.xy)*(6.+6.*r.x);c=BIEL*.5;z=.012+.03*pow(r.z,6.);}}
}`;
const KULKI = `
void B(int id,float i,float k,float S,float q,float T,out vec3 p,out vec3 c,out float R){
 vec4 h=h4(i+1.);p=vec3(0);c=BIEL;R=0.;
 if(id==13){float u=imp(q,4.5,9.);float st=mod(i,2.)*2.-1.;vec3 O=vec3(st*u*1.05,0,0);float sk=1.-.22*u;
  if(i<1150.){bool z=i<650.;float n=z?650.:500.;float j=z?i:i-650.;vec3 d=fib(j,n);float f=1.+.05*S*sin(T*1.6+d.y*5.+d.x*3.);p=d*(z?1.46:1.26)*f;R=.047;c=z?mix(BIEL,LILA,.35):STAL*1.2;if(d.x>.08&&d.z>.08&&d.y>-.38)R*=smoothstep(.02,.3,u);p=p*sk+O;}
  else if(i<1370.){float t=(i-1150.)/220.;float a=t*70.;p=vec3(cos(a),sin(a*.31)*1.6,sin(a))*(.50+.2*sin(t*25.))+fala3(vec3(t*9.),T*.5)*.05;p=p*sk+O;R=.052;c=RDZA*1.2;}
  else if(i<1500.){p=kier(h.xy)*(.55+.55*h.z)+fala3(h.xyz*8.,T*.5)*.06;p=p*sk+O;R=.045;c=MORZE*1.35;}}
 else if(id==22){if(i<132.){float j=floor(i/3.),m=mod(i,3.);vec4 H=h4(j*3.+21.);vec3 C=j<.5?vec3(0):(H.xyz-.5)*vec3(6.,4.4,6.)+normalize(H.xyz-.5)*.8+fala3(H.xyz*9.,T*.4)*.15;float sc=j<.5?2.2:1.;float zl=j<.5?smoothstep(.1,1.2,q):step(H.w,.25+smoothstep(-.5,.3,k)*.8);float st=.19*(1.+.16*S*sin(T*9.+j+m*2.5))+ (1.-zl)*.75;float an=.912+.26*S*sin(T*6.+j);vec3 d=m<.5?vec3(0):vec3(m<1.5?sin(an):-sin(an),-cos(an),0.)*st;d.xy*=ob(H.x*6.28*step(.5,j)+.2*sin(T*.6+j));d.xz*=ob(H.y*6.28+T*.25);p=C+d*sc;R=(m<.5?.125:.078)*sc;c=m<.5?vec3(1.,.36,.28):BIEL;}else if(i<230.){p=(h.xyz-.5)*vec3(7.,5.,7.)+fala3(h.xyz*8.,T*(.4+S))*.35;p+=normalize(p)*.9;R=h.w<.8?.06:.11;c=h.w<.8?BIEL*.8:vec3(1.,.36,.28);}}
 else if(id==24){float ti=q<8.?q*.42:-9.;if(i<2.){p=i<.5?vec3(-1.5,.1,0):vec3(1.6,-.1,.1);R=.13;c=RDZA;}else if(i<14.){float t=(i-1.)/13.2;p=mix(vec3(-1.5,.1,0),vec3(.62,.04,0),t)+vec3(0,sin(t*6.)*.14,cos(t*5.)*.10*t);R=.062+.02*exp(-pow((t-ti)*9.,2.));c=mix(STAL,BIEL,.45+.5*exp(-pow((t-ti)*9.,2.)));}
  else if(i<64.){float u=clamp((ti-1.)*3.-h.x*.3,0.,1.);p=mix(vec3(.60,.04,0)+(h.xyz-.5)*.22,vec3(.97,-.02,.02)+(h.yzw-.5)*vec3(.03,.26,.26),u);R=.021;c=ZAR;}}
 else if(id==27){if(i<216.){float l=floor(i/36.),m=mod(i,36.);p=wezel(l,vec2(floor(m/6.),mod(m,6.)),S);float fw=q<8.?q*1.9:-9.,bw=q<8.?5.-(q-3.2)*1.7:-9.;float u=exp(-pow((l-fw)*2.5,2.))+exp(-pow((l-bw)*2.5,2.))*step(3.,q);R=.040+.022*u;c=mix(mix(MORZE,LILA,l/5.),BIEL,u*.8);}}
 else if(id==2){if(i<780.){float m=mod(i,3.),g=floor(i/3.);float neu=mod(g,2.);bool gora=neu<.5?m<1.5:m<.5;vec3 d=kier(h.xy);vec3 a=d*2.2*pow(h.z,.36)+fala3(d*5.+h.w*6.,T*(1.+2.2*S))*(.14+.2*S);vec4 H=h4(g*7.+3.);vec3 C=kier(H.xy)*2.3*pow(H.z,.36);float an=T*2.+m*2.094+g;vec3 b=C+vec3(cos(an),sin(an)*cos(g),sin(an)*sin(g))*.10;p=mix(b,a,smoothstep(.12,.6,S));R=.036;c=gora?vec3(.88,.40,.28):vec3(.16,.62,.78);}}
 else if(id==3){if(i<210.){float j=floor(i/3.),m=mod(i,3.);bool neu=mod(j,2.)>.5;bool gora=neu?m<.5:m<1.5;p=hadC(j)+kwark(j,m,T,S,q);R=j<2.?.055:.045;c=gora?vec3(.88,.40,.28):vec3(.16,.62,.78);}}
 else if(id==4){float P=S;if(i<120.){float j=floor(i/4.),m=mod(i,4.);vec4 H=h4(j*3.+9.);vec3 C=j<.5?vec3(0):(H.xyz-.5)*vec3(6.,4.6,6.)+normalize(H.xyz-.5)*.6;C+=j<.5?vec3(0):fala3(C,T*.6)*.2;vec3 t=m<.5?vec3(1,1,1):m<1.5?vec3(1,-1,-1):m<2.5?vec3(-1,1,-1):vec3(-1,-1,1);float w=j<.5?smoothstep(.25,.6,P):smoothstep(H.w*.75,H.w*.75+.25,P);vec3 wol=(h4(i*3.+77.).xyz-.5)*1.5+fala3(h.xyz*9.,T*1.2)*.22;t.xz*=ob(T*.7*w+j);p=C+mix(wol,t*(j<.5?.15:.058),w);R=j<.5?.22:.088;c=m<1.5?vec3(.95,.70,.34):vec3(.28,.52,.94);}
  else if(i<480.){p=(h.xyz-.5)*vec3(6.6,5.,6.6);p+=fala3(p*1.5+h.w*5.,T)*.25;p+=normalize(p+.001)*.75;bool neu=h.w>.93;R=.070*(neu?1.-smoothstep(.5,1.,P):1.);c=neu?vec3(.28,.52,.94):vec3(.95,.70,.34)*.9;}}
 else if(id==12){float P=46.;if(i<P*8.){float j=floor(i/8.),m=mod(i,8.);float y=(j-P*.5+.5)*.10;float a=y*6.283+T*.15;float b=m<4.?0.:1.;float u=m<4.?m:m-4.;float o=imp(q,2.5,7.)*smoothstep(-.6,2.3,y)*.75;a+=b*2.5;vec3 d=vec3(cos(a),0,sin(a));float rr=u<.5?.66:u<1.5?.52:u<2.5?.32:.13;p=d*(rr+o)+vec3(0,y,0);p+=fala3(p*3.+j,T)*.008;R=u<.5?.072:u<1.5?.06:.064;
   float zas=floor(h4(j*3.1).x*4.);if(b>.5)zas=zas<.5?1.:zas<1.5?0.:zas<2.5?3.:2.;vec3 Z=zas<.5?vec3(.95,.66,.26):zas<1.5?vec3(.16,.78,.88):zas<2.5?vec3(.58,.44,1.):vec3(.30,.84,.50);c=u<.5?BIEL:u<1.5?vec3(.62,.70,.82):Z;}}
 else if(id==15){if(i<384.){float ch=floor(i/96.),kop=floor(mod(i,96.)/48.),n=mod(i,48.);float t=n/47.*2.-1.;float jest=kop<.5?1.:smoothstep(.02,.13,S);float zw=smoothstep(.14,.32,S)*(1.-smoothstep(.84,.95,S));float ust=smoothstep(.32,.48,S),roz=smoothstep(.52,.74,S);float str=kop<.5?-1.:1.;
   vec4 H=h4(ch*9.+4.);float a0=ch*1.5708+.5;vec3 luz=vec3(sin(t*5.+ch*2.)+.6*sin(t*11.+ch),cos(t*6.3+ch*3.)+.5*cos(t*13.),sin(t*7.7+ch*1.3+1.)+.5*cos(t*9.))*.20+(H.xyz-.5)*.28+vec3(0,0,str*.018);
   vec3 sr=mix((H.xyz-.5)*.55,vec3(0,cos(a0)*.30,sin(a0)*.30),ust);float g=.25*abs(t);vec3 pal=vec3(str*(.028+.055*abs(t)),t*.23,.05*sin(t*3.));pal.yz*=ob(a0);pal.x-=str*g*.55*roz*(1.-smoothstep(.76,.9,S));vec3 zb=sr+pal;vec3 off=vec3(str*(.66*roz+.22*smoothstep(.84,1.,S)),0,0);vec3 luz2=luz*.62;p=mix(S>.6?luz2:luz,zb,zw)+off;
   R=mix(.020,.044,zw)*jest;c=ch<.5?vec3(.95,.66,.26):ch<1.5?vec3(.16,.78,.88):ch<2.5?vec3(.62,.46,1.):vec3(.93,.40,.48);}}
 else if(id==32){if(i<260.){float n=floor(i/2.);vec4 K=h4(n*5.+2.);vec3 P=(K.xyz-.5)*vec3(5.6,4.2,5.6)+fala3(K.xyz*9.,T*.35)*.14;float w=smoothstep(K.w*.7,K.w*.7+.3,S);if(mod(i,2.)<.5){p=P;R=.060;c=vec3(.95,.70,.34);}else{vec3 wol=(h.xyz-.5)*vec3(6.,4.4,6.)+fala3(h.xyz*11.,T*1.5)*.45;vec3 zw=P+(h.yzx-.5)*.14;p=mix(wol,zw,w);R=.034*(1.-.75*w);c=vec3(.20,.86,.93);}}}
 else if(id==33){if(i<125.){float a=1.+S;vec3 g=vec3(mod(i,5.),mod(floor(i/5.),5.),floor(i/25.))-2.;vec3 O=mix(vec3(0),vec3(1.,0.,1.),uX.x);p=(g-O)*.62*a;float A=i==62.?1.:0.,B2=(g.x==1.&&g.y==0.&&g.z==1.)?1.:0.;float ob2=mix(A,B2,uX.x);R=.052+.030*max(max(A,B2)*.6,ob2);c=mix(A+B2>.5?vec3(.20,.86,.93):vec3(.50,.62,.86),vec3(.98,.72,.24),ob2);}}
}`;
// Jeden program z wszystkimi scenami jest za duży dla słabszych układów graficznych.
// Dlatego z łańcucha „if (id == …)” zostaje tylko kształt bieżącej sceny.
export function wytnij(zrodlo, numery) {
  const pocz = zrodlo.search(/if\(id==/); let i = pocz, wynik = []; const ile = [];
  while (zrodlo.startsWith('if(id==', i)) {
    const kl = zrodlo.indexOf('){', i), nr = [...zrodlo.slice(i, kl).matchAll(/id==(\d+)/g)].map(m => +m[1]); let j = kl + 2, g = 1;
    while (g) { const z = zrodlo[j++]; if (z === '{') g++; else if (z === '}') g--; }
    ile.push(...nr); if (nr.some(n => numery.includes(n))) wynik.push(zrodlo.slice(i, j));
    const m = /^\s*else\s+(?=if\(id==)/.exec(zrodlo.slice(j, j + 40)); if (!m) { i = j; break; } i = j + m[0].length;
  }
  return { tekst: zrodlo.slice(0, pocz) + wynik.join('\n else ') + zrodlo.slice(i), ile };
}
export const ksztaltyCzastek = () => wytnij(CZASTKI, []).ile, ksztaltyKulek = () => wytnij(KULKI, []).ile;
export const PUNKTY_VS = n => WSPOLNE + 'layout(location=0) in vec4 aS; layout(location=1) in vec4 aW; layout(location=2) in vec4 aO;\n' + KSZTALTY + wytnij(CZASTKI, [n]).tekst + `
uniform float uPx,uJas; out vec3 vC;
float plec(vec3 p){return ${n}==19?smoothstep(-.02,.25,-dot(normalize(p+1e-4),normalize(vec3(uVP[0].w,uVP[1].w,uVP[2].w)))):1.;}
void main(){vec3 p,c;float z;G(${n},aS,aW,uK,uS,uQ,uT,p,c,z);c*=plec(p);vec4 q=uVP*vec4(p,1.);gl_Position=q;float px=z*uPx/max(q.w,.05)*2.6;float a=1.;if(px<1.6){a=px*px/2.56;px=1.6;}if(px>90.){px=90.;}
 gl_PointSize=px;vC=c*a*uJas*smoothstep(.05,.5,q.w);if(dot(c,c)<1e-5)gl_Position=vec4(2,2,2,1);}`;
export const PUNKTY_FS = `#version 300 es
precision mediump float;in vec3 vC;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;float a=exp(-r*3.2)-.04;o=vec4(vC*a,0.);}`;
export const KULKI_VS = n => WSPOLNE + KSZTALTY + wytnij(KULKI, [n]).tekst + `
layout(location=0) in vec2 aQ; uniform mat4 uV; uniform vec3 uR3,uU3; out vec2 vQ; out vec3 vC; out vec4 vP; out float vR;
void main(){float i=float(gl_InstanceID);vec3 p=vec3(0),c=vec3(0);float r=0.;B(${n},i,uK,uS,uQ,uT,p,c,r);
 if(r<.0005){gl_Position=vec4(2,2,2,1);return;}vQ=aQ;vC=c;vR=r;vP=uV*vec4(p,1.);gl_Position=uVP*vec4(p+(uR3*aQ.x+uU3*aQ.y)*r,1.);}`;
export const KULKI_FS = `#version 300 es
precision highp float;in vec2 vQ;in vec3 vC;in vec4 vP;in float vR;uniform vec2 uZ;uniform float uJas;out vec4 o;
void main(){float d=dot(vQ,vQ);float w=fwidth(d);float a=1.-smoothstep(1.-w*1.5,1.,d);if(a<.02)discard;float z=sqrt(max(0.,1.-d));vec3 n=vec3(vQ,z);
 float l=max(0.,dot(n,normalize(vec3(-.5,.75,.6))));float e=pow(1.-z,3.);float sp=pow(max(0.,dot(n,normalize(vec3(-.35,.55,.95)))),50.);
 vec3 c=vC*(.15+.95*l*l+.15*l)+vec3(.45,.75,1.)*e*.4+sp*.35;c*=exp(-max(0.,-vP.z-7.)*.05)*(.5+.5*uJas);
 float ez=vP.z+z*vR;gl_FragDepth=clamp((uZ.x*ez+uZ.y)/-ez*.5+.5,0.,1.);o=vec4(c*a,a);}`;
export const TLO_FS = WSPOLNE + `
in vec2 vQ; uniform mat3 uKam; uniform vec2 uTan; uniform vec3 uG,uD; uniform vec3 uTl; uniform float uT; out vec4 o; uniform vec2 uPrz;
void main(){vec3 d=normalize(uKam*vec3((vQ-uPrz)*uTan,-1.));float h=d.y;vec3 c=mix(uD,uG,smoothstep(-.18,.45,h));
 c*=.55+.75*exp(-dot(vQ-uPrz,vQ-uPrz)*1.3);
 if(uTl.x>.01){float n=fbm(d*2.2+vec3(uT*.01,0,0));c+=mix(vec3(.03,.10,.19),vec3(.13,.07,.24),smoothstep(.4,.7,n))*smoothstep(.42,.8,n)*uTl.x;}
 if(uTl.y>.01){float n=fbm(d*5.+3.)+.5*fbm(d*13.);c+=mix(vec3(.010,.026,.055),vec3(.055,.034,.10),smoothstep(.55,.95,n))*uTl.y;}
 if(uTl.z>.01){float n=fbm(vec3(d.xz/(abs(h)+.16)*.8+uT*.008,2.));c=mix(c,vec3(.80,.72,.74)*.42,smoothstep(.45,.75,n)*smoothstep(0.,.3,h)*uTl.z*.65);}
 o=vec4(c,0.);}`;
export const PELNY_VS = `#version 300 es
layout(location=0) in vec2 aQ;out vec2 vQ;void main(){vQ=aQ;gl_Position=vec4(aQ,.99999,1.);}`;
export const KULA_VS = `#version 300 es
precision highp float;layout(location=0) in vec2 aQ;uniform mat4 uVP;uniform vec3 uP,uR3,uU3,uE;uniform float uR,uH;out vec3 vW;
void main(){float d=distance(uP,uE);float s=uR*uH*d/sqrt(max(d*d-uR*uR,.02*uR*uR));vW=uP+(uR3*aQ.x+uU3*aQ.y)*s;gl_Position=uVP*vec4(vW,1.);}`;
// rodzaj: 0 Ziemia, 1 gwiazda, 2 skała, 3 planeta gazowa, 4 błona komórki, 5 czarny cień
export const KULA_FS = WSPOLNE + `
in vec3 vW; uniform vec3 uP,uE,uSl,uKol; uniform float uR,uT,uW,uLod,uNoc,uPyl; uniform int uRodz; uniform vec4 uZm; uniform vec3 uLad; uniform mat4 uVP; uniform sampler2D tZ,tL,tN; out vec4 o;
vec3 lod(sampler2D t,vec2 u){return textureLod(t,u,uLod).rgb;}
void main(){vec3 rd=normalize(vW-uE),oc=uE-uP;float b=dot(oc,rd),c=dot(oc,oc)-uR*uR,D=b*b-c;vec3 L=normalize(uSl);float ms=sqrt(max(0.,dot(oc,oc)-b*b));vec3 naj=normalize(oc-rd*b);
 float al=0.;vec3 C=vec3(0);gl_FragDepth=.99998;float px=fwidth(ms);float kraw=smoothstep(uR+px*.5,uR-px,ms);
 if(uRodz==1){float g=max(0.,ms/uR-1.);vec3 hc=uKol;float kor=exp(-g*3.2)*.55+exp(-g*11.)*.9;float pr=vn(naj*9.+vec3(0,uT*.15,0))*.6+vn(naj*23.)*.4;kor*=.45+1.0*pr;C+=hc*.62*kor*smoothstep(1.9,.9,g)*(1.-kraw);}
 if(uRodz==0){float g=max(0.,(ms-uR)/uR);float sl=smoothstep(-.35,.5,dot(naj,L));vec3 at=mix(vec3(.30,.52,.95),vec3(.95,.50,.28),clamp(uZm.x+uZm.w,0.,1.));at=mix(at,vec3(.5,.42,.36),uPyl*.7);C+=at*exp(-g*26.)*.75*sl*(1.-kraw);C+=ZAR*uZm.x*exp(-g*16.)*.35*(1.-kraw);}
 if(D>0.){float t=-b-sqrt(D);if(t<0.)discard;vec3 P=uE+rd*t;vec3 n=(P-uP)/uR;vec3 K;float df=dot(n,L);
  if(uRodz==4){float m=max(0.,dot(n,-rd));float f=fbm(n*3.+vec3(0,uT*.08,0));float e=pow(1.-m,2.2);K=uKol*(.05+e*1.1+.10*f)+vec3(1.)*pow(max(0.,dot(reflect(rd,n),L)),40.)*.35;float A=(.05+.72*e)*kraw;o=vec4(K*A*uW,A*uW);gl_FragDepth=.99998;return;}
  if(uRodz==5){K=vec3(0);}
  else if(uRodz==1){float m=max(0.,dot(n,-rd));float f=fbm(n*6.+vec3(0,uT*.10,uT*.07));float f2=vn(n*24.+vec3(uT*.35));float g3=1.-abs(2.*vn(n*11.+vec3(0,uT*.12,0))-1.);float pl=smoothstep(.70,.82,fbm(n*2.6+9.));K=uKol*(.42+.95*f*f+.22*f2+.30*g3*g3*g3)*(.30+.75*pow(m,.55))*2.3;K*=1.-.62*pl;K=K/(1.+.30*K);}
  else if(uRodz==2){float f=fbm(n*3.1)*.65+.35*fbm(n*11.);float kr=smoothstep(.52,.62,vn(n*6.+2.));K=uKol*(.35+.9*f)*(1.-.35*kr);vec3 e=vec3(.02,0,0);float gx=vn((n+e.xyy)*14.)-vn((n-e.xyy)*14.),gy=vn((n+e.yxy)*14.)-vn((n-e.yxy)*14.);vec3 nn=normalize(n+vec3(gx,gy,0)*.35);K*=.03+1.1*max(0.,dot(nn,L));K+=ZAR*uZm.x*smoothstep(.5,.7,f)*1.5;}
  else if(uRodz==3){float f=fbm(vec3(n.y*9.,n.y*3.+fbm(n*3.)*.8,1.));K=uKol*(.5+.9*f)*(.04+1.*max(0.,df));}
  else{vec2 u=vec2(atan(n.x,n.z)/(2.*PI)+.5,acos(clamp(n.y,-1.,1.))/PI);vec3 la=lod(tL,u);float M=dot(la.bgr,uLad);float sumL=uLad.x+uLad.y+uLad.z;
   float s1=fbm(n*4.),s2=fbm(n*13.+4.),sz=abs(n.y);float wcz=1.-clamp(sumL,0.,1.);M=mix(M,smoothstep(.56,.64,s1)*.9,wcz);float ld=smoothstep(.44,.56,M+(s2-.5)*.22*(1.-uLad.x));
   vec3 gleba=mix(mix(vec3(.10,.15,.05),vec3(.40,.28,.17),smoothstep(.12,.42,sz+(s1-.5)*.5)),vec3(.20,.22,.12),smoothstep(.5,.75,sz));gleba=mix(gleba,vec3(.34,.21,.15),wcz)*(.55+.9*s2);
   vec3 woda=mix(vec3(.008,.030,.065),vec3(.02,.15,.19),smoothstep(.08,.5,M));woda=mix(woda,vec3(.03,.085,.06)*(.7+.8*s1),uZm.z);K=mix(woda,gleba,ld);
   vec3 dz=lod(tZ,u);dz=pow(dz,vec3(1.35))*(.85+.35*s2);K=mix(K,dz,clamp(uLad.x,0.,1.));ld=mix(ld,smoothstep(.44,.56,la.b),uLad.x);
   float cz=smoothstep(1.02-uZm.y*1.15,1.1-uZm.y*1.15,sz+(s1-.5)*.35+(s2-.5)*.1);K=mix(K,mix(vec3(.26,.40,.56),vec3(.62,.70,.80),smoothstep(.32,.62,s2+(s1-.5)*.6)),cz);
   float lw=1.-abs(2.*fbm(n*3.4+vec3(0,uT*.02,0))-1.);lw=pow(lw,3.5);float la2=1.-abs(2.*fbm(n*9.-uT*.015)-1.);K=mix(K,vec3(.07,.045,.04)*(.5+s2),uZm.x);
   vec3 sw=vec3(1.,.90,.80);float dn=smoothstep(-.12,.28,df);float spec=pow(max(0.,dot(reflect(-L,n),-rd)),90.)*(1.-ld)*(1.-cz)*.28*(1.-uZm.x);
   vec3 nC=n;nC.xz*=ob(uT*.010);float ch=fbm(nC*vec3(3.2,5.2,3.2)+fbm(nC*2.2+uT*.01)*1.1);ch=smoothstep(.52,.80,ch)*.85*(1.-uZm.x*.8);
   vec3 KK=K*sw*(max(0.,df)*1.75+.012)+spec*sw*dn;KK=mix(KK,vec3(.92,.90,.90)*(max(0.,df)*1.15+.015),ch);
   KK+=vec3(1.,.78,.45)*pow(textureLod(tN,u,uLod).r,1.2)*1.7*uNoc*smoothstep(.10,-.16,df)*(1.-ch*.7);
   KK+=mix(vec3(1.,.28,.06),vec3(1.,.72,.3),lw)*(lw*1.5+la2*la2*la2*.35)*uZm.x*1.35;
   float fr=pow(1.-max(0.,dot(n,-rd)),3.2);vec3 at=mix(vec3(.28,.50,.95),vec3(.95,.48,.28),clamp(uZm.w+uZm.x*.6,0.,1.));at=mix(at,vec3(.42,.34,.30),uPyl*.8);KK+=at*fr*dn*.75+at*.05*dn;
   KK=mix(KK,KK*vec3(1.35,.85,.55)+vec3(.20,.085,.03)*max(0.,df),uZm.w*.75*(1.-uZm.x));
   KK=mix(KK,vec3(.20,.15,.13)*(max(0.,df)*1.0+.02)*(.7+.6*fbm(n*5.+uT*.05)),uPyl*.82);K=KK;}
  C=mix(C,K,kraw);al=kraw;vec4 q=uVP*vec4(P,1.);gl_FragDepth=clamp(q.z/q.w*.5+.5,0.,1.);}
 else if(dot(C,C)<1e-6)discard;
 o=vec4(C*uW,al*uW);}`;
export const SIATKA_VS = WSPOLNE + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aA; uniform mat4 uVP; uniform float uT,uS,uSk; uniform float uKat[6]; out vec3 vW,vN; out vec4 vC;
const vec2 KC[6]=vec2[6](vec2(0),vec2(1.353,.4925),vec2(-1.455,.84),vec2(1.793,-.2696),vec2(-1.9065,-.4004),vec2(.2292,-1.3));
void main(){vec3 p=aP,n=aN;int t=int(aA.x+.5);
 if(t==1){float f=uT*1.9+aA.w;float pu=sin(f-aA.y*1.2);vec3 c=vec3(aA.z,0,0);p.xz*=1.+.16*pu*aA.y;p.y*=1.-.07*pu;}                 // dzwon meduzy
 else if(t==2){int g=int(aA.y+.5);float c=cos(uKat[g]),s=sin(uKat[g]);p.xy=mat2(c,s,-s,c)*p.xy;n.xy=mat2(c,s,-s,c)*n.xy;p.xy+=KC[g];}   // koło zębate
 else if(t==3){p.x+=sin(uT*.9+aA.w+p.y*1.5)*aA.y;p.z+=cos(uT*.7+aA.w*1.7)*aA.y*.7;}                                              // kołysanie
 else if(t==4){float l=aA.y;float f=uT*1.9+aA.w;p.xz*=1.+.16*sin(f-1.2);p.x+=sin(l*2.6-f*.8+aA.z)*.10*l;p.z+=cos(l*2.2-f*.7+aA.z*1.7)*.10*l;} // parzydełka
 else if(t==5){float dz=smoothstep(.86,1.,uS);p.x+=sign(aA.y)*dz*.62;p+=vec3(sin(uT*.5+aA.w),cos(uT*.4+aA.w*2.),sin(uT*.3+aA.w*3.))*.02;}
 if(t==1||t==4){p=p*aC.a+vec3(0);}
 p*=uSk;vec3 o=vec3(0);if(t==1||t==4){float nr=floor(aA.w/10.);o=nr<.5?vec3(-.35,.62,0.):nr<1.5?vec3(1.75,1.45,-1.7):vec3(-2.1,1.75,-2.2);o.y+=sin(uT*.5+nr*2.)*.12;}p+=o;
 vW=p;vN=n;vC=vec4(aC.rgb,(t==1||t==4)?-1.:aC.a);gl_Position=uVP*vec4(p,1.);}`;
export const SIATKA_FS = `#version 300 es
precision highp float;in vec3 vW,vN;in vec4 vC;uniform vec3 uE,uD,uSl;uniform float uW,uMgla,uT,uWoda;out vec4 o;
void main(){vec3 v=normalize(uE-vW);vec3 n=normalize(vN);if(dot(n,v)<0.)n=-n;vec3 L=normalize(uSl);float l=max(0.,dot(n,L));float nie=.5+.5*n.y;float ob=pow(1.-max(0.,dot(n,v)),3.);
 bool szk=vC.a<0.;float po=szk?0.:vC.a;float sp=pow(max(0.,dot(n,normalize(L+v))),mix(18.,70.,po))*mix(.10,.65,po);
 vec3 c=vC.rgb*(vec3(.10,.13,.18)+nie*vec3(.16,.19,.23)+l*vec3(1.15,1.05,.92))+sp+ob*vec3(.16,.26,.36)*.5;
 if(uWoda>.5){vec2 k=vW.xz*2.2;float ka=pow(abs(sin(k.x+uT*.6+sin(k.y*1.3+uT*.4))*sin(k.y-uT*.5+sin(k.x*1.1))),3.);c*=vec3(.62,.95,1.1);c+=vC.rgb*vec3(.35,.75,.85)*ka*max(0.,n.y)*.55;}
 float a=1.;if(szk){c=vC.rgb*(.75+.9*l)+vec3(.55,.75,1.)*ob*1.1;a=.34+.55*ob;}
 float d=length(vW-uE);c=mix(c,uD*1.05,1.-exp(-d*d*uMgla));o=vec4(c*a*uW,a*uW);}`;
export const TEREN_VS = WSPOLNE + `
layout(location=0) in vec2 aQ; uniform mat4 uVP; out vec3 vW,vN;
void main(){float r=9.*pow(aQ.x,1.7),a=aQ.y*2.*PI;vec2 p=vec2(cos(a),sin(a))*r;float h=teren(p),e=.02+.012*r;vN=vec3(h-teren(p+vec2(e,0)),e*.9,h-teren(p+vec2(0,e)))/e;vW=vec3(p.x,h,p.y);gl_Position=uVP*vec4(vW,1.);}`;
export const TEREN_FS = WSPOLNE + `
in vec3 vW,vN; uniform vec3 uE,uD; uniform float uW,uT,uZ1,uLas; out vec4 o;
void main(){vec2 p=vW.xz;
 float f=fbm(vec3(p*5.,2.)),g=fbm(vec3(p*22.,3.));vec3 n=normalize(normalize(vN)+vec3(vn(vec3(p*34.,1.))-.5,0.,vn(vec3(p*34.,7.))-.5)*.55);vec3 c=mix(vec3(.30,.155,.12),vec3(.47,.27,.21),f)*(.55+.8*g);c=mix(c,mix(vec3(.045,.085,.04),vec3(.15,.20,.07),f)*(.5+.9*g),uLas);
 float r=40.*uLas+min(min(length(p),length(p-vec2(1.5,-.5))*1.6),min(length(p-vec2(-1.2,.8))*1.6,length(p-vec2(.7,1.4))*1.6));c=mix(c,vec3(.66,.60,.50)*(.6+.6*g),smoothstep(.75,.2,r+(f-.5)*.5)*.75);
 float wd=smoothstep(.17,.13,r+(g-.5)*.04);vec3 L=normalize(vec3(-.6,.55,.35));float l=max(0.,dot(n,L));c*=.10+1.15*l;c=mix(c,vec3(.05,.12,.13)+.25*pow(max(0.,1.-abs(normalize(uE-vW).y)),2.),wd);c+=ZAR*uZ1*smoothstep(.22,.05,r)*.8;
 float d=length(vW-uE);c=mix(c,uD*1.05,1.-exp(-d*d*(.011+.006*uLas)));float a=uW*smoothstep(9.,7.2,length(p));o=vec4(c*a,a);}`;
export const ROZM_FS = `#version 300 es
precision mediump float;in vec2 vQ;uniform sampler2D tA;uniform vec2 uKr;uniform float uPr;out vec4 o;
void main(){vec2 u=vQ*.5+.5;vec3 c=vec3(0);if(uPr>0.){vec3 a=texture(tA,u).rgb;a+=texture(tA,u+uKr).rgb+texture(tA,u-uKr).rgb+texture(tA,u+uKr.yx*vec2(1,-1)).rgb+texture(tA,u-uKr.yx*vec2(1,-1)).rgb;c=min(a*.2,vec3(6.));c*=smoothstep(.05,1.1,max(c.r,max(c.g,c.b)));}
 else{c=texture(tA,u).rgb*.204;c+=(texture(tA,u+uKr*1.407).rgb+texture(tA,u-uKr*1.407).rgb)*.304;c+=(texture(tA,u+uKr*3.294).rgb+texture(tA,u-uKr*3.294).rgb)*.094;}o=vec4(c,1.);}`;
export const KONIEC_FS = `#version 300 es
precision highp float;in vec2 vQ;uniform sampler2D tA,tB;uniform float uT,uBl,uJa;out vec4 o;
void main(){vec2 u=vQ*.5+.5;vec3 c=texture(tA,u).rgb+texture(tB,u).rgb*uBl;c*=1.-.22*dot(vQ,vQ)*.5;c*=uJa;c=1.-exp(-c*1.35);float l=dot(c,vec3(.3,.55,.15));c=pow(c,vec3(.86));c=max(c,vec3(.016,.027,.052));
 float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.022;o=vec4(c,1.);}`;
