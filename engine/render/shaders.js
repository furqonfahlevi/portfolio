import { N0 as MOST, Z } from '../scene/building.js'; // Home has the most walls that stand at the same time
export const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
export const FS = `#version 300 es
precision highp float;
uniform vec2 uR,uJ;uniform vec3 uC,uF,uX,uU,uFig,uSeed;uniform float uf,uS,uOn,uPool,uLow,uAB,uSpread;
uniform vec4 uP[${MOST}],uReach[${MOST}],uFloor[${MOST}];uniform float uH[${MOST}],uRise[${MOST}],uPlan;uniform int uSeen,uFrom,uFlat; // the walls, see in-view.js
uniform vec3 uD[7];uniform vec4 uW[7];uniform int uN;uniform float uLit;uniform float uNight,uSplit,uIn,uWy[7],uHush[7];uniform vec2 uHere;uniform sampler2D uPage;uniform vec4 uSheet;uniform vec2 uGap;uniform float uRows,uPen;uniform float uSet;uniform highp sampler2DArray uArt;uniform sampler2D uG,uE,uMA,uMB;
uniform vec3 uLA,uAx,uAy,uAz,uLB,uBx,uBy,uBz;uniform float uAf,uBf;out vec4 o;
const vec2 CO=vec2(-2.12,-1.12);const float K=.42; // the corner he stands in is a real corner of the plan
float h2(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float bx(vec3 ro,vec3 iv,vec3 a,vec3 b,out vec3 n){vec3 t0=(a-ro)*iv,t1=(b-ro)*iv,mi=min(t0,t1),ma=max(t0,t1);float q=max(max(mi.x,mi.y),mi.z),w=min(min(ma.x,ma.y),ma.z);n=step(vec3(q),mi)*-sign(iv);return q<=w&&w>0.?q:-1.;}
float shade(vec3 p,vec3 to){vec3 n,d=to-p;float l=length(d);d/=l;vec3 iv=1./d;for(int i=0;i<uN;i++){if(uH[i]<.01)continue;vec4 w=uP[i];float s=bx(p,iv,vec3(w.x,0,w.y),vec3(w.z,uH[i],w.w),n);if(s>.0005&&s<l)return 1.;}return 0.;}
float ln(float d,float w,float px){float e=max(w,px*.6);return (1.-smoothstep(e-px*.5,e+px*.5,abs(d)))*min(1.,w/e);}
float plas(vec2 u,float px){return .62+.14*(vn(u*1.1+40.)-.5)+.07*(vn(u*3.1+40.)-.5)+.05*(vn(u*9.+90.)-.5)+.05*(vn(u*70.+900.)-.5)*smoothstep(.02,.004,px);}
float HS=0.;float shad(sampler2D m,vec3 p,vec3 L,vec3 x,vec3 y,vec3 z,float f){vec3 d=p-L;float w=dot(d,z);vec2 u=vec2(dot(d,x),dot(d,y))/w*f*.5+.5;HS=w>0.?max(textureLod(m,u,1.).r-1.,0.):0.;return w>0.&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.?textureLod(m,u,1.).r:0.;}
float veil(vec3 p,vec3 L,float wide){vec3 d=L-p,iv=1./d;float l=length(d),s=0.;for(int i=uFrom;i<uN;i++){vec4 w=uReach[i];if(p.x<w.x||p.z<w.y||p.x>w.z||p.z>w.w)continue;w=uP[i];vec3 A=vec3(w.x,-9,w.y),B=vec3(w.z,uH[i],w.w),a=(A-p)*iv,b=(B-p)*iv,lo=min(a,b);float t=max(max(lo.x,lo.y),lo.z);if(t*l<.0005||t>1.)continue;
 vec3 q=p+t*d,far=mix(q-A,B-q,step(0.,d)),near=mix(B-q,q-A,step(0.,d)),in_=step(vec3(t),lo),e=.5*wide*t*(1.+abs(d)*dot(abs(iv),in_))+1e-5,c=max(smoothstep(-e,e,mix(far,min(far,near),step(lo,vec3(0)))),in_);s+=c.x*c.y*c.z;}return min(s,1.);}
// is there nothing of him in what a lamp sees within r of a point? The map holds smaller and smaller versions of itself: one look at the right one tells
bool clear(sampler2D m,vec3 p,vec3 L,vec3 x,vec3 y,vec3 z,float f,float r){vec3 d=p-L;float w=dot(d,z);if(w<=r)return w<-r;vec2 u=vec2(dot(d,x),dot(d,y))/w*f*.5,a=abs(u);float e=r*(f*.5+max(a.x,a.y))/(w-r);return max(a.x,a.y)>.5+e||textureLod(m,u+.5,ceil(log2(e*2048.+8.))).r==0.;}
// how much of a lamp reaches a point of the stone: a small turning disc of looks, wider when what stands in the way is far
float reach(sampler2D m,vec3 p,vec3 L,vec3 x,vec3 y,vec3 z,float f,float w){vec3 d=p-L;float k=dot(d,z),r=length(d)-length(vec3(uFig.x,.59,uFig.z)-L);vec2 u=vec2(dot(d,x),dot(d,y))/k*f*.5+.5;float e=f*.5/k,o=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),a=(o+uSeed.x)*6.2832,c=fract(o*7.3+uSeed.y),B=0.,n=0.,s=0.;
 for(int i=0;i<4;i++){float t=a+float(i)*1.5708;vec2 g=textureLod(m,u+vec2(cos(t),sin(t))*e*w*(.3+.23*float(i)),0.).rg;float q=r-g.y/clamp(g.x,.01,1.);if(g.x>.5&&q>.012+w*(.3+.23*float(i))){B+=q;n++;}}
 if(n<.5)return 1.;float R=clamp(B/n*.2,.009,w);
 for(int i=0;i<8;i++){float t=a+float(i)*2.399963;vec2 g=textureLod(m,u+vec2(cos(t),sin(t))*e*R*sqrt((float(i)+c)/8.),0.).rg;s+=g.x>.5&&r-g.y/clamp(g.x,.01,1.)>.012+R*sqrt((float(i)+c)/8.)?0.:1.;}return s/8.;}
void main(){vec2 q=(gl_FragCoord.xy+uJ-uR*.5)/uS;vec3 rd=normalize(uF*uf+uX*q.x+uU*q.y),iv=1./rd,n=vec3(0),nn;float t=1e5;int m=0;
 for(int i=0;i<uSeen;i++){vec4 w=uP[i];float s=bx(uC,iv,vec3(w.x,0,w.y),vec3(w.z,uH[i],w.w),nn);if(s>0.&&s<t){t=s;n=nn;m=1;}}
 if(rd.y<0.){float s=-uC.y/rd.y;if(s<t){t=s;n=vec3(0,1,0);m=3;}}
 vec4 g=texelFetch(uG,ivec2(gl_FragCoord.xy),0);if(g.a>0.&&g.a<t){t=g.a;n=normalize(g.xyz);m=4;}
 if(m==0){o=vec4(0,0,0,1);return;}
 vec3 p=uC+rd*t,sun=normalize(uLB-vec3(uHere.x,0,uHere.y));float L=uLit>=1.?1.:smoothstep(0.,1.,uLit*5.5-.5*length(p-vec3(uFig.x,.9,uFig.z))),px=t/(uf*uS),far=length(p.xz-uHere),P=1.-smoothstep(uPool*.62,uPool,far),amb=.42,v,nl=max(0.,dot(n,sun));
 if(m==4){vec4 E=texelFetch(uE,ivec2(gl_FragCoord.xy),0);float ao=E.r,gl=E.g,face=max(0.,(E.a-.51)/.49),line=E.a<.505?E.a*2.:0.;vec3 eye=-rd,a=normalize(uLA-p),b=uOn>.5?sun:normalize(uLB-p),Q=p+n*.006;
  float ra=uOn<1.?reach(uMA,Q,uLA,uAx,uAy,uAz,uAf,.06):0.,rb=reach(uMB,Q,uLB,uBx,uBy,uBz,uBf,.06);
  // marble lets a little light through: the turn into shade is soft, and the shade is never dead
  vec2 c=vec2(dot(n,a),dot(n,b)),D=max(vec2(0),(c+.22)/1.22);D*=D*(1.35-.35*D);D*=mix(vec2(.0),vec2(1),vec2(ra,rb));D+=.05*max(vec2(0),(c+.7)/1.7)*ao;
  // the face takes both lamps as one broad light
  if(uOn<1.){float q=max(0.,(dot(n,normalize(a+b*.8))+.45)/1.45);D=mix(D,vec2(q*sqrt(q)*.50)*(vec2(.25)+.75*vec2(ra,rb)),face*(1.-uOn));}
  vec2 S=pow(max(vec2(0),vec2(dot(n,normalize(a+eye)),dot(n,normalize(b+eye)))),vec2(mix(9.,34.,gl)))*vec2(ra,rb)*step(vec2(0),c)*mix(.02,.17,gl);
  float hol=ao*mix(.62,1.,ao),up=.62+.38*n.y,base=E.b*2.;
  float l1=(.14*hol+1.4*uAB*dot(D,vec2(1)))*base+3.4*uAB*(S.x+S.y),l2=((.05+amb)*.55*up*hol+2.75*D.y+.16*ao*max(0.,dot(n,uX*.8-uF*.4+uU*.3)))*base+3.2*S.y;l2*=mix(1.,.42,uNight);
  v=mix(.60*l1,.62*l2,uOn);float dk=1.-smoothstep(.05,.5,D.y);v=mix(v,mix(v*.66,v+.34,dk),line);v*=.62+.38*smoothstep(0.,.35,p.y);
  o=vec4(vec3(v*L),1);return;}
 // works: one wall splits the room. The developer's side is lit, the architect's stays a drawing; past the end of the wall the edge of the light goes soft
 float night=uNight;if(uSplit>0.){float w=.02+.3*max(0.,15.6-p.z);night*=1.-smoothstep(-w,w,p.x-34.+(n.z<-.5&&p.z<17.?.3:0.));}
 vec2 uv=abs(n.x)>.5?p.zy:abs(n.y)>.5?p.xz:p.xy;float al=plas(m==1?uv/K:uv,px);
 // shadows, measured on a small ring around the point so their edge has the same width on wall and floor
 vec3 e1=abs(n.x)>.5?vec3(0,0,1):vec3(1,0,0),e2=abs(n.y)>.5?vec3(0,0,1):vec3(0,1,0);float ra=max(.011,2.2*px),rb=.008+.012*far,ca=0.,cb=0.;float ha=0.,hb=0.;vec3 Q=p+n*.002;
 if(!clear(uMA,Q,uLA,uAx,uAy,uAz,uAf,ra)||!clear(uMB,Q,uLB,uBx,uBy,uBz,uBf,rb))for(int i=0;i<12;i++){float k=(float(i)+uSeed.x)*.5236;vec3 d=e1*cos(k)+e2*sin(k);ca+=shad(uMA,Q+d*ra,uLA,uAx,uAy,uAz,uAf);ha+=HS;cb+=shad(uMB,Q+d*rb*(i%2==0?1.:.5),uLB,uBx,uBy,uBz,uBf);hb+=HS;}
 ha/=12.;hb/=12.;ca-=ha*12.;cb-=hb*12.;
 ca/=12.;cb/=12.;float edge=smoothstep(.3,.8,1.-abs(2.*ca-1.)),wa=0.,wb=0.;ca=smoothstep(.3,.7,ca);edge=max(edge,smoothstep(.3,.8,1.-abs(2.*ha-1.)));cb*=1.-.85*smoothstep(.3,.7,hb);
 if(uAB>0.&&m==3){wa=shade(Q,uLA+(uSeed-.5)*.1);}
 if(m==3||uOn>0.)wb=veil(Q,uLB,uSpread);
 if(m==1&&n.z>-.5)ca=edge=0.;if(m==1&&n.x>-.5&&uOn<=0.)cb=0.;
 if(uSet>0.){if(p.x>CO.x+.02)cb=0.;if(p.z>CO.y+.02)ca=edge=0.;} // seen from further back, his shadows end at the corner: the walls stand in the way
 float sa=max(ca,wa),dark,L1,l=0.,gr=0.,ao=1.;
 if(m==1){float u=(n.z<-.5?CO.x-p.x:n.x<-.5?CO.y-p.z:9.)/K,Y=p.y/K-.22;L1=1.25*exp(-pow((u-2.)/mix(3.4,9.,uLow),2.)-pow((Y-2.4)/mix(3.,9.,uLow),2.))+.16*smoothstep(7.4,5.,Y);L1*=.82+.18*clamp(u/.7,0.,1.);if(n.y>.5)L1=1.3;amb*=.5+.5*clamp(p.y/3.,0.,1.);
  vec2 c=vec2(u*K,p.y)*8.;c=abs(c-floor(c+.5))/8.;gr=max(ln(c.x,.0019,px),ln(c.y,.0019,px));dark=ca;}
 else{al*=.62;L1=.16+1.15*P;float pw=px/max(-rd.y,.25),line=1e3,wall=1e3,door=1e3;
  for(int i=0;i<uFlat;i++){vec4 w=uFloor[i];vec2 e=max(w.xy-p.xz,p.xz-w.zw);float d=e.x>0.&&e.y>0.?length(e):max(e.x,e.y);line=min(line,abs(d));wall=min(wall,max(d,0.)+uRise[i]);}
  ao=1.-.5*exp(-wall*1.1);
  for(int i=0;i<7;i++){vec2 e=(p.xz-uD[i].xy)*vec2(uD[i].z,1);if(e.x>0.&&e.y>0.)door=min(door,abs(length(e)-1.6));}
  l=max(uPlan*ln(line,.035,pw),.6*ln(door,.022,pw));
  vec2 c=abs(p.xz-floor(p.xz+.5)),f=p.xz*8.;f=abs(f-floor(f+.5))/8.;float in_=step(abs(p.x),9.)*step(${Z}.,p.z)*step(p.z,${Z + 32}.);gr=max(max(ln(c.x,.012,pw),ln(c.y,.012,pw))*in_,.6*max(ln(f.x,.0022,pw),ln(f.y,.0022,pw)));
  amb*=ao;dark=max(sa,1.-P);}
 // one rule: where the light does not reach, the drawing shows; where it does, things are built
 L1*=mix(1.,.42,sa)*mix(1.,.17,max(cb,wb*.5));
 float L2=(.05+amb)*mix(.34,1.,P)+1.5*nl*P*(1.-max(cb,wb));
 float see=max(dark*(1.-cb*(1.-uOn)),max(uOn*.75*(1.-uIn),night));
 float lit=mix(1.,.2,night)*(m==3?mix(1.,.5,uIn):1.),glow=0.,slab=0.;vec3 pic=vec3(0);
 if(m==1&&uIn>0.)for(int i=0;i<7;i++){vec4 w=uW[i];vec3 d=p-vec3(w.x,uWy[i],w.y);if(abs(dot(d,n))>.03||abs(d.x)+abs(d.z)>2.9)continue;
  vec2 a=vec2(d.z*n.x-d.x*n.z,d.y)/vec2(4.6,2.5875)+.5;float line=w.z,rv=w.w,e=px/4.6;vec2 b=min(a,1.-a),s=min(a-vec2(.012,-.03),vec2(1.012,.97)-a);
  vec3 c=-log(1.-.97*textureLod(uArt,vec3(a.x,1.-a.y,i),max(0.,log2(px*278.))).rgb)/1.15;float in2=smoothstep(-e,e,min(b.x,b.y));
  if(line>.5)glow+=in2*c.r*(1.-uHush[i])*(1.-smoothstep(rv*1.1-.1,rv*1.1,a.x))+in2*.16*exp(-pow((a.x-rv*1.1+.05)*60.,2.))*step(.001,rv)*step(rv,.999);
  else{float up=step(.001,rv)*(1.-smoothstep(rv-e,rv+e,a.y));if(in2*up>slab){slab=in2*up;pic=c*.92+.02;}lit*=1.-.55*smoothstep(-.012,.012,min(s.x,s.y))*step(a.y,rv)*step(.001,rv);}}
 L2*=lit;v=al*mix(L1*.74,L2*.7,uOn)*mix(1.-.17*l,1.,see)+see*(l*.62+gr*mix(.17,.09,step(2.5,float(m))))+edge*mix(.95,.0,uOn)*step(.01,uAB)*(m==3?P:1.);
 // a page of code lies on the right wall, folds at its foot and runs on over the floor. It shows only inside the developer's shadow
 if(cb>.7&&uAB>0.){vec3 D=uF*uf+uX*q.x+uU*q.y,dx=(uX-D*dot(n,uX)/dot(n,D))*px,dy=(uU-D*dot(n,uU)/dot(n,D))*px;
  vec2 at=vec2(CO.y-p.z,CO.x-p.x-p.y);float z=1.,h=1./(uSheet.w*uRows),e=uSheet.y+ceil((-.19-uSheet.y)/h)*h;if(m==3&&at.y<e){z=.8;at=vec2(uSheet.x+(at.x-.655)*z,e+(at.y-e)*z);} // behind the wall the page goes on, larger, because it is read from high above; the seam is a row edge under the wall
  vec2 c=(at-uSheet.xy)*uSheet.zw,k=floor(c*vec2(96,uRows));
  float ink=textureGrad(uPage,c,vec2(-dx.z,-dx.x-dx.y)*uSheet.zw*z*.7,vec2(-dy.z,-dy.x-dy.y)*uSheet.zw*z*.7).r;
  ink*=step(0.,k.x)*step(k.x,(uPen-k.y)*18.)*(1.-uGap.y*step(4.,k.x)*step(uGap.x,k.y)); // what is written so far; from the headline down only the numbers go on
  v+=1.5*ink*al/(m==1?.62:.38)*smoothstep(.7,1.,cb)*(1.-ca)*uAB*(1.-smoothstep(.008,.02,px));}
 vec3 V=mix(vec3(v+glow),pic,slab);if(m==3)V*=1.-.6*smoothstep(26.,56.,t);
 o=vec4(mix(vec3(m==3?0.:min(1.,edge*2.5)*1.7),V,L),1);}`;
// The figure: once into a picture of its surface directions, and once as seen from each light.
export const GV = `#version 300 es
in vec3 a,b;in vec4 e;in vec3 k;in vec2 u;out vec2 vU;out vec3 vM;out vec4 vE;out vec3 vK;uniform vec3 uC,uF,uX,uU,uFig;uniform vec2 uR,uJ;uniform float uf,uS;out vec3 vN;out vec4 vP;
const float s=.65625,r=.70710678;vec3 w(vec3 v){return vec3(v.x*r-v.z*r,v.y,-v.x*r-v.z*r);}
void main(){vec3 p=w(a)*s+vec3(uFig.x,.7*s+uFig.y,uFig.z),d=p-uC,c=vec3(dot(d,uX),dot(d,uU),dot(d,uF));vN=normalize(b);vM=a;vE=e;vK=k;vU=u;vP=vec4(p.y,d);gl_Position=vec4((c.xy*uf*uS-uJ*c.z)/uR*2.,(c.z*100.05-10.)/99.95,c.z);}`;
export const GF = `#version 300 es
precision highp float;in vec3 vN,vM;in vec4 vP,vE;in vec3 vK;in vec2 vU;uniform sampler2D uMap;uniform float uSoft;layout(location=0)out vec4 o;layout(location=1)out vec4 E;
float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+17.3),h1(p+41.7));}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f*=f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(h1(i),h1(i+e.yxx),f.x),mix(h1(i+e.xyx),h1(i+e.yyx),f.x),f.y),mix(mix(h1(i+e.xxy),h1(i+e.yxy),f.x),mix(h1(i+e.xyy),h1(i+e.yyy),f.x),f.y),f.z);}
vec3 gn(vec3 p){vec2 e=vec2(.35,0);float c=vn(p);return vec3(vn(p+e.xyy)-c,vn(p+e.yxy)-c,vn(p+e.yyx)-c)/.35;}
vec3 w(vec3 v){const float r=.70710678;return vec3(v.x*r-v.z*r,v.y,-v.x*r-v.z*r);}
// one pass of the tooth chisel: a small field of parallel grooves laid on the form; returns the change of direction, and in w how far the tool has been there
vec4 gradina(vec3 p,vec3 n,vec3 way,float size,float s,vec3 px,vec3 py,float seed){vec3 g=p/size+seed,i=floor(g-.5),c=vec3(0),id=c;float d=9.;for(int k=0;k<8;k++){vec3 q=i+vec3(k&1,k>>1&1,k>>2),j=q+.5+(h3(q)-.5)*.7;float e=dot(g-j,g-j);if(e<d){d=e;c=(j-seed)*size;id=q;}}
 vec3 R=h3(id+3.1),t=normalize(way+(R-.5)*vec3(1.7,.9,1.));s*=mix(.75,1.7,R.z);vec3 N0=normalize(floor(n*1.4+.5)+n*.02);t=normalize(t-N0*dot(t,N0));vec3 b=cross(N0,t),q=p-c;float u=dot(q,b)+.002*(vn(p*14.)-.5),v=dot(q,t),W=s*5.,k=floor(u/W+R.x),r=h1(id+k*7.7),x=(u/s+r)*6.28318;
 float in_=smoothstep(.0,.25,fract(u/W+R.x))*smoothstep(1.,.75,fract(u/W+R.x)),len=smoothstep(-.62,-.5,v/size*mix(1.,2.1,R.x)+(r-.5)*.5)*smoothstep(.62,.35,v/size*mix(1.,2.1,R.x)+(r-.5)*.5),a=mix(.2,1.2,R.y)*(.35+.65*h1(id+floor(x/6.28318)))*len*(1.-smoothstep(.25,.6,(abs(dot(px,b))+abs(dot(py,b)))/s));
 return vec4(b*(sin(x)*(.6+.4*cos(x)))*a*mix(.6,1.,in_),r);}
// a few veins, the same ones through the skin and through the raw block
float vein(vec3 p){vec3 q=p+.16*vec3(vn(p*3.1),vn(p*3.1+9.),.5)+.022*vn(p*17.);float a=abs(dot(q,vec3(.50,.80,.33))-.62),b=abs(dot(q,vec3(.62,.70,-.2))+.16);if(min(a,b)>.08)return 0.;float k=vn(p*4.5+3.);return exp(-a*a*1.8e4)*.8*smoothstep(.15,.5,k)+exp(-a*a*9e2)*.25+exp(-b*b*3.5e4)*.6*smoothstep(.6,.4,k)+exp(-b*b*1.2e3)*.18;}
void main(){if(vP.x<0.)discard;vec3 n=normalize(vN),p=vM,g=vec3(0),px=dFdx(p),py=dFdy(p);float s=length(fwidth(p)),ao=vE.r,fin=vE.g,cut=vE.b,line=0.,alb=1.,gloss,fine=1.-smoothstep(.004,.02,s),raw=1.-fin;
 // tooth chisel, two directions; whole strokes are polished away one by one
 float k1=0.,k2=0.;if(fin<.99&&cut<.99){float worn=mix(smoothstep(.40,.62,vn(p*7.+2.)),1.,raw*raw);vec4 A=gradina(p,n,vec3(-.55,-1.,.1),.13,.0125,px,py,0.),B=gradina(p,n,vec3(.75,-.8,.1),.10,.0115,px,py,5.3);k1=smoothstep(.0,.12,A.w*.8+.1-fin)*(1.-cut)*worn;k2=smoothstep(.0,.12,B.w*.8+.1-fin)*(1.-cut)*step(.6,B.w)*worn;g+=A.xyz*mix(.40,.55,raw)*k1+B.xyz*.32*k2;}
 // hair: the carved strands, from the map. While the camera moves it is read a little softer than the size on screen asks for: calmer. Grooves seen end-on, at the edge of the head, would pile up black, so they fade there. It holds slopes along the two ways of its own plane; where the stone is still raw they are not cut yet
 {vec4 T=texture(uMap,vU,uSoft);vec2 t=(T.rg*255.-128.)/127.*1.25*smoothstep(.1,.8,fin),ux=dFdx(vU),uy=dFdy(vU);vec3 r1=cross(py,n),r2=cross(n,px);float d=sign(dot(px,r1));vec3 A=(ux.x*r1+uy.x*r2)*d,B=(ux.y*r1+uy.y*r2)*d;
  g+=(A*t.x/max(length(A),1e-9)+B*t.y/max(length(B),1e-9));ao*=T.b;alb*=mix(1.,T.a,smoothstep(.02,.4,-dot(w(n),normalize(vP.yzw))));}
 gloss=fin*(1.-max(k1,k2))*(1.-.6*vE.a)*(1.-.75*vK.z);alb*=(1.-.05*(vn(p*3.+7.)-.5))*(1.+.07*vE.a);alb*=1.-.24*vein(p)*(1.-.35*vK.z);
 if(cut>.01)g+=gn(p*9.)*.035*cut;if(raw>.01){g+=(gn(p*55.)*.5+(fine>.01?gn(p*130.)*.5*fine:vec3(0)))*.15*raw*(1.-.8*cut)*(1.-.8*vK.z);alb*=1.-.10*raw*(vn(p*38.)*.6+vn(p*90.)*.4)-.2*raw*(1.-cut)*(1.-.6*vK.z)-.14*cut;}
{float c=cos(-0.10471975511965977),s=sin(-0.10471975511965977);vec3 d=vec3(p.x*c-p.z*s,p.y+.8,p.x*s+p.z*c),fw=fwidth(d);bool front=abs(n.z)>.7;vec2 ax=vec2(-.1392,.9903),q=d.xy-vec2(.06,1.06);float l=0.;
  #define LINE(x,w) {float e=max(.0017,(w)*.6);l=max(l,(1.-smoothstep(e,e*2.,abs(x)))*min(1.,.0034/e*.75+.25));}
  LINE(d.y-1.27,fw.y) LINE(d.y-.80,fw.y) LINE(d.y-.33,fw.y)
  if(front){LINE(d.x-.06,fw.x) LINE(dot(q,vec2(ax.y,-ax.x)),fw.x) LINE(dot(q,ax),fw.y) LINE(dot(d.xy-vec2(-.62,.27),vec2(-.4695,.8829))+.11,fw.y)} else LINE(d.z+.05,fw.z)
  line=l*smoothstep(.55,.95,cut)*(.6+.4*vn(p*60.));}
 n=normalize(n+g);o=vec4(w(n),length(vP.yzw));E=vec4(ao,gloss,alb*.5,vK.z>.02?.51+.49*vK.z:line*.5);}`;
export const MF = `#version 300 es
precision highp float;in vec4 vP,vE;uniform vec3 uC,uFig;uniform vec2 uPh;out vec4 o;void main(){if(vP.x<0.)discard;if(uPh.x>0.){o=vec4(uPh.x*(1.+vE.x),uPh.y,0,1);return;}o=vec4(1,length(vP.yzw)-length(vec3(uFig.x,.59,uFig.z)-uC),0,1);}`;
export const OUT = `#version 300 es
precision highp float;uniform sampler2D uT;uniform vec2 uR;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uR;vec3 v=texture(uT,u).rgb;float g=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));o=vec4((28.+224.*(1.-exp(-v*1.15))+g-.5)/255.*vec3(1,1,.99),1);}`;
