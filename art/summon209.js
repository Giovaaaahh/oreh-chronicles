(() => {
"use strict";
/* Round 209 · the manga page of a summon, the drawing side (Three.js r128). One sheet of paper that bends, is torn and turns; on it the panels, each made
   from the game's own pictures in four steps the way a page is really made: pencil, ink (lines, blacks, screentone), wet ink that dries, colour. */
const TV9GL = (() => {
  const T = window.THREE;
  if (!T) return null;
  const V2 = (x = 0, y = 0) => new T.Vector2(x, y), V4 = (x = 0, y = 0, z = 0, w = 0) => new T.Vector4(x, y, z, w);
  const rgb = (hex) => { const c = new T.Color(hex); return new T.Vector3(c.r, c.g, c.b); };
  const blank = new T.DataTexture(new Uint8Array([236, 238, 242, 255]), 1, 1); blank.needsUpdate = true;
  /** What the whole page shares: the clock, the tremor of a drawn line, the mouse, and what is being done to the sheet. */
  const G = { uT: { value: 0 }, uB: { value: 0 }, uM: { value: V2() }, uBend: { value: 0 }, uCurl: { value: V4(0, 200, 0, 0) }, uSeen: { value: V4() }, uHole: { value: V4() }, uFl: { value: V4() }, uFl2: { value: 0 }, uPg: { value: V2(1, 1) }, uK: { value: 1 }, uDim: { value: 0 }, uTear: { value: new T.Vector3(0.66, 19, 0.62) }, uTl: { value: V4() }, uFall: { value: V4() }, uKeep: { value: 0 } };
  const NOISE = `
#define PI 3.14159265
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
  // the tear: a star of uneven teeth around a point; under zero is the hole. The flood: ink that runs out from a point.
  const SHEET = `
uniform float uT,uB,uBend,uFl2,uK,uDim,uKeep;uniform vec3 uTear;uniform vec4 uTl,uFall;uniform vec2 uM,uPg;uniform vec4 uCurl,uHole,uFl,uSeen;
float tooth(float i){return h21(vec2(mod(i+uTear.y,uTear.y),3.7));}
float holeS(vec2 p){vec2 d=p-uHole.xy;d.x*=uTear.x;float t=(atan(d.y,d.x)/6.2831853+.5)*uTear.y,i=floor(t),f=t-i,k=mix(tooth(i),tooth(i+1.),f);k=1.-.548*uTear.z+uTear.z*k+(vn(uTear.z<.5?normalize(d+.001)*13.:p*.021)-.5)*.1;return length(d)-uHole.z*k;}
float runS(vec2 p,float r){vec2 d=p-uFl.xy;return length(d*vec2(.8,1.))+(fbm(p*.0042+3.)-.5)*420.*uK+(vn(p*.021)-.5)*46.*uK-r;}`;
  const VS = `${NOISE}${SHEET}
uniform vec4 uR;uniform float uLift,uFlat;varying vec2 vUv,vP;varying vec3 vW,vN;
vec3 place(vec2 p,float l){
  vec3 q=vec3(p.x,-p.y,l);if(uFlat>.5)return q;
  if(uHole.w>0.&&uKeep<.5){float s=holeS(p),k=clamp(1.-s/(190.*uK),0.,1.);k*=k;vec2 d=normalize(p-uHole.xy+.01);q.z+=k*170.*uK*uHole.w;q.xy+=vec2(d.x,-d.y)*k*70.*uK*uHole.w;}
  if(abs(uBend)>1e-7){float a=p.x*uBend;q.x=sin(a)/uBend;q.z+=(1.-cos(a))/uBend;}
  if(uCurl.w>.5){vec2 n=vec2(cos(uCurl.z),sin(uCurl.z));float d=dot(q.xy,n)-uCurl.x,r=uCurl.y;
    if(d>0.){float a=min(d/r,PI);vec2 b=q.xy-n*d;q.xy=b+n*(r-l)*sin(a)-n*max(0.,d-PI*r);q.z=r-(r-l)*cos(a);}}
  return q;}
float lft(vec2 p){return uLift+(uTl.y>uTl.x?mix(uTl.z,uTl.w,smoothstep(uTl.x,uTl.y,p.x)):0.);}
void main(){vUv=vec2(uv.x,1.-uv.y);vP=uR.xy+vUv*uR.zw;float l0=lft(vP);vec3 q0=place(vP,l0);vec2 e=vec2(9.*uK,0.);vN=uFlat>.5?vec3(0.,0.,1.):mat3(modelMatrix)*cross(place(vP+e.yx,l0)-q0,place(vP+e.xy,l0)-q0);vec4 w=modelMatrix*vec4(q0,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const INK = `
varying vec2 vUv,vP;varying vec3 vW,vN;
uniform vec2 uQ[4];uniform float uFlat;
float quad(vec2 p){float d=-1e5;for(int i=0;i<4;i++){vec2 a=uQ[i],e=normalize(uQ[(i+1)&3]-a);d=max(d,dot(p-a,vec2(e.y,-e.x)));}return d;}
float quadPop(vec2 p){float d=-1e5;for(int i=1;i<4;i++){vec2 a=uQ[i],e=normalize(uQ[(i+1)&3]-a);d=max(d,dot(p-a,vec2(e.y,-e.x)));}return d;}
float lum(vec3 c){return dot(c,vec3(.3,.56,.14));}
float dots(vec2 p,float tone,float cell){vec2 g=mat2(.7071,.7071,-.7071,.7071)*p/cell;float c=length(fract(g)-.5),r=.74*sqrt(clamp(tone,0.,1.)),w=max(fwidth(g.x),.06);return step(.012,tone)*(1.-smoothstep(r-w,r+w,c));}
/* lines out of the picture itself (what is darker than its own surroundings), then solid blacks, then three screens of dots */
vec3 inkOf(float L,float L1,float L2,vec2 p,float cell){float ln=smoothstep(.03,.13,L1-L),bk=1.-smoothstep(.12,.2,mix(L,L1,.45)),t=mix(L1,L2,.35),q=t>.8?0.:t>.6?.18:t>.4?.42:.74;return vec3(ln,bk,dots(p,q,cell));}
float light(){vec3 n=normalize(vN);return abs(dot(n,normalize(vec3(-.32,.5,.95))));}
/* what lies under the sheet: seen through the hole or past the turned page, never beyond the sheet's own edges before that */
float seen(vec2 p){if(uSeen.w<.5)return 1.;vec2 a=uSeen.xy+(p-uSeen.xy)*uSeen.z/(uSeen.z-vW.z),e=abs(a)-uPg*.5;if(max(e.x,e.y)<0.)return 1.;float s=uSeen.w>2.?uCurl.y*.96-(dot(vec2(a.x,-a.y),vec2(cos(uCurl.z),sin(uCurl.z)))-uCurl.x):holeS(a);return smoothstep(2.*uK,-2.*uK,s);}
float shade(){float s=mix(.5,1.06,smoothstep(.25,.98,light()));if(uFall.w>0.){float d=dot(vec2(vP.x,-vP.y),vec2(cos(uFall.y),sin(uFall.y)))-uFall.x;s*=1.-uFall.w*smoothstep(uFall.z*2.8,uFall.z*.5,d);}return s;}`;
  const mat = (frag, uniforms, o = {}) => { const m = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: `${NOISE}${SHEET}${INK}\n${frag}`, uniforms: { ...G, uR: { value: V4(0, 0, 1, 1) }, uLift: { value: 0 }, uFlat: { value: 0 }, uQ: { value: [V2(), V2(), V2(), V2()] }, ...uniforms }, side: T.DoubleSide, extensions: { derivatives: true, shaderTextureLOD: true }, ...o }); return m; };
  const OVER = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };

  /* the desk: the game's own night page of manga, out of focus, with the sheet's shadow on it */
  const mDesk = () => mat(`uniform sampler2D t;uniform float uA,uIn;uniform vec4 uSh;
void main(){vec2 u=vUv-.5,s=vec2(1.);float ar=uR2.x/uR2.y;s=ar>uA?vec2(1.,uA/ar):vec2(ar/uA,1.);vec2 b0=vec2(.5+u.x*s.x,.5-u.y*s.y);vec3 c=vec3(0.);for(int i=0;i<16;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/16.)*.011;c+=textureLod(t,b0+vec2(cos(a),sin(a)*uA)*r,2.2).rgb;}c/=16.;c=c*.8+vec3(.012,.013,.02);
  vec2 d=abs(vP-uSh.xy)-uPg*.5*uSh.w;float sd=length(max(d,0.))+min(max(d.x,d.y),0.);c*=1.-.72*uIn*(1.-smoothstep(-20.,150.*uK*(1.+uSh.z),sd));
  gl_FragColor=vec4(c,1.);}`.replace("uniform vec4 uSh;", "uniform vec4 uSh;uniform vec2 uR2;"), { t: { value: blank }, uA: { value: 1.6 }, uIn: { value: 0 }, uSh: { value: V4(0, 0, 0, 1) }, uR2: { value: V2(1, 1) } });

  /* a figure (or a word): pencil first, then its lines, blacks and tones run over by the ink, then its own colours; a white contour, a shadow on the paper */
  const mFig = () => mat(`uniform sampler2D t;uniform vec4 uI,uFade,uSlit;uniform vec3 uC3;uniform vec2 uSz,uC;uniform float uPen,uFace,uInk,uCol,uOut,uSh,uPop,uSeed,uSpan,uA,uMask,uOver,uWord,uGl,uClip,uGhost;
void main(){
  if(uHole.w>0.&&holeS(vP)<4.*uK&&uFlat<.5&&uKeep<.5)discard;
  vec2 q=(vP-uI.xy)/uI.zw,jit=vec2(vn(vP*.02/uK+uB*3.),vn(vP*.02/uK+uB*5.+9.))-.5;vec2 b=vec2(q.x,1.-q.y);
  float lod=log2(max(length(dFdx(b*uSz)),1.)),box=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
  vec2 cb=clamp(b,.0015,.9985);vec4 s0=textureLod(t,cb,lod);float a=s0.a*box;vec3 k0=s0.rgb/max(s0.a,.004);
  vec4 s1=textureLod(t,cb,lod+2.2),s2=textureLod(t,cb,lod+4.);
  float L=lum(k0),L1=lum(s1.rgb/max(s1.a,.02)),L2=lum(s2.rgb/max(s2.a,.05));
  vec2 v=vP-uC;
  // the picture's own cut sides melt into dots instead of ending in a straight line
  float fd=1.,fw=mix(.09,.17,uOver);if(uFade.x>0.)fd=min(fd,smoothstep(0.,fw*uFade.x,q.x));if(uFade.y>0.)fd=min(fd,smoothstep(0.,fw*uFade.y,1.-q.x));fd=min(fd,mix(1.,smoothstep(0.,.05,q.y),uFade.z));fd=min(fd,mix(1.,smoothstep(0.,.12,1.-q.y),uFade.w));
  a*=fd>=1.?1.:dots(vP,fd*1.25,mix(6.,11.,uOver)*uK);
  // what only touches the picture's frame (a sleeve, the tip of a halo) ends softly, never on a ruler's line
  float sf=smoothstep(0.,.022,q.x)*smoothstep(0.,.022,1.-q.x);a*=sf;
  vec4 o=vec4(0.);
  float f=dot(v,normalize(vec2(1.,.55)))/uSpan*.5+(fbm(vP*.012/uK+uSeed)-.5)*.62+(vn(vP*vec2(.014,.12)/uK)-.5)*.1,x=uInk*2.1-1.05;
  float mL=smoothstep(f,f+.02,x+.17),mB=smoothstep(f,f+.03,x),mD=smoothstep(f,f+.05,x-.12);
  // pencil: the big shapes only, twice over, never still
  if(uPen>0.){vec2 pb=cb+jit*.006;vec2 pc=cb-jit.yx*.004;float p3=lum(textureLod(t,pb,lod+3.7).rgb),p1=lum(textureLod(t,pb,lod+2.1).rgb),a3=textureLod(t,pb,lod+3.).a,a4=textureLod(t,pc,lod+3.).a;float ln=smoothstep(.02,.12,p3-p1)*a3*uFace+max(smoothstep(.6,1.,4.*a3*(1.-a3)),.6*smoothstep(.6,1.,4.*a4*(1.-a4)));ln*=box*fd*(.35+.65*vn(vP*vec2(.5,.9)/uK));ln*=1.-mD;o=vec4(vec3(.33,.37,.47),1.)*clamp(ln,0.,1.)*.62*uPen;}
  // the shadow and the white contour fade before the picture's own frame: no straight side behind a hero
  float eg=smoothstep(.004,.075,q.x)*smoothstep(.004,.075,1.-q.x)*smoothstep(.002,.05,q.y)*smoothstep(.002,.05,1.-q.y);
  if(uInk>0.){
    if(uSh>0.){vec2 so=b+vec2(-.018,.012);float sh=textureLod(t,clamp(so,.0015,.9985),lod+4.4).a*eg*.5*uSh*mD;o=vec4(0.,0.,0.,sh)+o*(1.-sh);}
    float ou=smoothstep(.06,.4,textureLod(t,cb,lod+2.7).a)*box*fd*sf*mix(eg,1.,smoothstep(.3,.8,s1.a))*uOut*mD;o=vec4(vec3(.985),1.)*ou+o*(1.-ou);
    vec3 ik=inkOf(L,L1,L2,vP,5.4*uK);float ink=max(max(ik.x*mL,ik.y*mB),ik.z*mD*.94);vec3 c=mix(vec3(.972,.975,.985),vec3(.05,.052,.065),ink);
    if(uWord>.5)c=k0;
    float fc=length(v)/uSpan*.72+(fbm(vP*.009/uK+uSeed+5.)-.5)*.5,cx=uCol*1.75-.25,mc=smoothstep(fc,fc+.045,cx);c=mix(c,k0,mc);
    c=mix(c,c*mix(vec3(1.),uC3,.55),.6*smoothstep(.05,0.,abs(fc+.02-cx))*step(.02,uCol)*step(uCol,.98));
    float wet=smoothstep(.16,0.,x-f)*mB*step(uInk,.995);c+=wet*max(ik.y,ik.x)*(1.-mc)*.5*smoothstep(.45,.8,vn(vP*.03/uK+uT*2.));
    c+=uGl>0.?vec3(1.)*.55*smoothstep(.10,0.,abs(q.x+q.y*.25-uGl*1.6+.2))*smoothstep(.25,.8,L):vec3(0.);
    float al=a*max(mD,mL*ik.x);o=vec4(c,1.)*al+o*(1.-al);}
  if(uGhost>0.){float a5=0.;for(int i=0;i<6;i++){float g5=float(i)*1.0472;a5+=textureLod(t,cb+vec2(cos(g5),sin(g5))*exp2(lod+2.7)/uSz,lod+2.9).a;}a5*=box/6.;float e=smoothstep(.35,1.,4.*a5*(1.-a5));vec4 gs=vec4(vec3(.012,.013,.018)+uC3*e*(.8+.35*vn(vP*.02/uK+uT*3.)),1.)*max(smoothstep(.3,.6,a5),e*.85);o=mix(o,gs,uGhost);}
  float d=mix(quad(vP),quadPop(vP),step(.5,uPop)),aa=fwidth(vP.x)*.8+.01,m=mix(1.,smoothstep(aa,-aa,d+uClip),step(uMask,.5));if(uMask>.5&&uMask<1.5)m*=seen(vP);
  if(uMask>1.5)m=smoothstep(3.*uK,-3.*uK,runS(vP,uFl2));
  if(uSlit.w>0.){float y=vP.y-uSlit.x-(vP.x-uC.x)*uSlit.z;m*=smoothstep(uSlit.y-2.*uK,uSlit.y-3.5*uK,abs(y));}
  o*=m*uA;o.rgb*=mix(shade(),1.,uOver)*(1.-uDim*.72*(1.-uOver));if(o.a<.002)discard;gl_FragColor=o;}`, { t: { value: blank }, uI: { value: V4(0, 0, 1, 1) }, uFade: { value: V4() }, uSlit: { value: V4() }, uC3: { value: rgb("#14151a") }, uSz: { value: V2(1312, 2048) }, uC: { value: V2() }, uPen: { value: 0 }, uFace: { value: 1 }, uInk: { value: 0 }, uCol: { value: 0 }, uOut: { value: 0 }, uSh: { value: 0 }, uPop: { value: 0 }, uSeed: { value: 0 }, uSpan: { value: 1 }, uA: { value: 1 }, uMask: { value: 0 }, uOver: { value: 0 }, uWord: { value: 0 }, uGl: { value: 0 }, uClip: { value: 0 }, uGhost: { value: 0 } }, OVER);

  /* what the eye gets: a rush towards a point, one frame of pure black and white at the blow */
  const post = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, uZ: { value: 0 }, uP: { value: V2(0.5, 0.5) }, uI: { value: 0 }, uC3: { value: rgb("#ffffff") }, uV: { value: 0 }, uW: { value: V2() } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 vUv;uniform sampler2D t;uniform float uZ,uI,uV;uniform vec2 uP,uW;uniform vec3 uC3;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=vec3(0.);if(uZ>.001||dot(uW,uW)>1e-6){float j=h(gl_FragCoord.xy);for(int i=0;i<14;i++){float k=(float(i)+j)/14.;c+=texture2D(t,clamp(uP+(vUv-uP)*(1.-uZ*k)+uW*(k-.5),.001,.999)).rgb;}c/=14.;}else c=texture2D(t,vUv).rgb;
  if(uI>0.){float l=dot(c,vec3(.3,.56,.14)),b=1.-smoothstep(.42,.5,l);vec2 d=(vUv-uP)*vec2(1.9,1.);float r=length(d),a=atan(d.y,d.x)*26.,i=floor(a),f=fract(a);f=f*f*(3.-2.*f);float n=mix(h(vec2(i,2.)),h(vec2(mod(i+1.+82.,163.4)-82.,2.)),f),k=smoothstep(.0,.05,r-.16-.75*n*n);b=min(b,1.-k);c=mix(c,mix(vec3(.02),uC3*.93,b),uI);}
  vec2 q=vUv-.5;c*=1.-uV*smoothstep(.25,.85,dot(q,q)*2.2);gl_FragColor=vec4(c,1.);}` });

  const geo = new T.PlaneGeometry(1, 1, 110, 72), fine = new T.PlaneGeometry(1, 1, 220, 120);
  return { T, V2, V4, rgb, blank, G, geo, fine, mat, OVER, mDesk, mFig, post };
})();
/* Round 209 · one at a time: what the pages of «Uno alla volta» are made of, on top of TV9GL. A sheet that can be printed black, a panel with one move of
   the hero in black and white (their own artwork over a drawn ground of lines and screentone), the burst of colour under the sheet, the small panel of the end. */
(() => {
  if (!TV9GL) return;
  const { T, V2, V4, rgb, blank, mat, OVER } = TV9GL, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const FRONT = { ...OVER, side: T.FrontSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 };
  /* the lines of a manga: spikes that run to a point, or strokes that run along a direction; each with its own length, none a perfect copy */
  const LINES = `
float spikes(vec2 v,float n,float r0,float sd,float span){float l=length(v),r=l/span,a=(atan(v.y,v.x)/6.2831853+.5)*n,i=floor(a),f=abs(a-i-.5)*2.,h=h21(vec2(i,sd)),s=r0+(.75*h*h+.12*h21(vec2(i,sd+floor(uB*.34))))*(1.-r0*.4),w=clamp((r-s)*(1.6+h*1.4),0.,.94),aa=n*fwidth(vP.x)/(6.2831853*max(l,1.))*2.2;return w<=0.?0.:smoothstep(w+aa,w-aa,f);}
float strokes(vec2 v,float an,float cell,float sd,float span,float dens){float c=cos(an),s=sin(an);vec2 p=vec2(c*v.x+s*v.y,-s*v.x+c*v.y);float a=p.y/cell+vn(vec2(p.x*.0016/uK,sd))*.3,i=floor(a),f=abs(a-i-.5)*2.,h=h21(vec2(i,sd)),h2=h21(vec2(i+31.,sd)),x=p.x/span+(h2-.5)*1.7+.05*h21(vec2(i,floor(uB*.34))),e=smoothstep(-1.1,-.1,x)*smoothstep(1.25,.05,x),w=(.16+.8*h2*h2)*e*step(1.-dens,h),aa=fwidth(vP.x)/cell*2.2;return w<=.02?0.:smoothstep(w+aa,w-aa,f);}`;

  const mSheet = () => mat(`${LINES}
uniform float uBlk,uRay;uniform vec4 uRc;
void main(){float s=uHole.w>0.?holeS(vP)+(vn(vP*.35)-.5)*7.*uK:1e4;if(s<0.)discard;
  float g=vn(vP*.55/uK)*.6+vn(vP*vec2(.06,1.7)/uK)*.4;vec3 w=vec3(.925,.932,.948)*(.965+.055*g),k=vec3(.03,.032,.04)*(.7+.7*g)+vec3(.05)*smoothstep(.72,.95,fbm(vP*.007/uK));
  vec3 c=gl_FrontFacing?mix(w,k,uBlk):w*.9*(.93+.07*vn(vP*.012/uK));
  if(uRay<1.&&uBlk>.5&&gl_FrontFacing){vec2 v=vP-uRc.xy;float r0=.15+.45*uRay;c=mix(c,vec3(.94,.95,.97),max(spikes(v,96.,r0,uRc.z,uRc.w),spikes(v,38.,r0+.1,uRc.z+3.,uRc.w)));}
  float rim=1.-smoothstep(7.*uK,(12.+17.*vn(vP*.05))*uK,s);c=mix(c,vec3(1.)*(.88+.16*vn(vP*.8)),rim);c*=1.-.34*smoothstep(60.*uK,0.,s)*(1.-rim);
  c*=shade();gl_FragColor=vec4(c,1.);}`, { uBlk: { value: 0 }, uRay: { value: 1 }, uRc: { value: V4(0, 0, 0, 1000) } });

  /* one move of the hero, in ink: uKd 0 = spikes on white, 1 = strokes on black, 2 = white spikes that burst out of black */
  const mSpell = () => mat(`${LINES}
uniform sampler2D t;uniform vec4 uI;uniform vec3 uC3;uniform vec2 uC;uniform float uKd,uAn,uInk,uDraw,uHot,uBw,uSeed,uSpan,uGlow,uDimP,uLin,uBlk,uLv;
void main(){
  if(uHole.w>0.&&holeS(vP)<4.*uK&&uKeep<.5)discard;
  float bl=floor(uB*.34)*3.7,d=quad(vP)+(vn(vP*.018/uK+uSeed)-.5)*1.8*uK,aa=fwidth(vP.x)*.8+.01,in0=smoothstep(aa,-aa,d);if(in0<=0.)discard;
  vec2 v=vP-uC;vec3 W=vec3(.955,.96,.972)*(.97+.045*vn(vP*.6/uK)),K=vec3(.04,.042,.052);vec3 base=mix(W,K*.8,uBlk),c=base;
  if(uInk>0.){
    float r=length(v)/uSpan,L0=1.-uLin*.24,gk;
    if(uKd<.5){float l=max(spikes(v,150.,.44*L0,uSeed,uSpan),spikes(v,64.,.6*L0,uSeed+4.,uSpan));gk=max(l,dots(vP,clamp((r-.42)*.7,0.,.5),7.5*uK)*.86);}
    else if(uKd<1.5){float l=max(strokes(v,uAn,15.*uK,uSeed,uSpan*1.5,.4+.25*uLin),strokes(v,uAn,43.*uK,uSeed+7.,uSpan*1.7,.26));gk=1.-max(l,dots(vP,clamp(.5-r*.62,0.,.42),7.5*uK)*.9);}
    else{float l=max(1.-spikes(v,120.,.34,uSeed,uSpan)-spikes(v,48.,.5*L0,uSeed+9.,uSpan),0.);l*=smoothstep(1.5,.2,r);gk=1.-max(l*step(.5,l),dots(vP,clamp(.95-r*.8,0.,.5),8.*uK)*.0);}
    vec3 g=mix(W,K,gk);
    // the artwork: lines, blacks and three screens of dots taken from the picture itself, a white contour around it
    vec2 q=(vP-uI.xy)/uI.zw,b=vec2(q.x,1.-q.y),cb=clamp(b,.0015,.9985);float box=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.),lod=log2(max(length(dFdx(b*vec2(1312.,2048.))),1.));
    vec4 s0=textureLod(t,cb,lod),s1=textureLod(t,cb,lod+2.2),s2=textureLod(t,cb,lod+4.);float a=s0.a*box,L=lum(s0.rgb/max(s0.a,.004)),L1=lum(s1.rgb/max(s1.a,.02)),L2=lum(s2.rgb/max(s2.a,.05));L=pow(L,uLv);L1=pow(L1,uLv);L2=pow(L2,uLv);
    vec3 ik=inkOf(L,L1,L2,vP,5.6*uK);float ink=max(max(ik.x,ik.y),ik.z*.92);
    float ou=smoothstep(.05,.36,textureLod(t,cb,lod+2.9).a)*box;g=mix(g,vec3(.985),ou);g=mix(g,mix(vec3(.972,.975,.985),K,ink),a);
    float f=dot(v,normalize(vec2(1.,.55)))/uSpan*.5+(fbm(vP*.012/uK+uSeed)-.5)*.62+(vn(vP*vec2(.014,.12)/uK)-.5)*.1,x=uInk*2.1-1.05,m=smoothstep(f,f+.03,x);
    float wet=smoothstep(.16,0.,x-f)*m*step(uInk,.995);g+=wet*.4*smoothstep(.45,.8,vn(vP*.03/uK+uT*2.));c=mix(base,g,m);}
  c=mix(c,vec3(1.),uGlow*.9);
  float al=1.;if(uBw>0.){float bd=-1e5,s=0.;for(int i=0;i<4;i++){vec2 a=uQ[i],e=uQ[(i+1)&3]-a;float l=length(e),dd=dot(vP-a,vec2(e.y,-e.x)/l);if(dd>bd){bd=dd;s=(float(i)+clamp(dot(vP-a,e)/(l*l),0.,1.))*.25;}}
    float ln=smoothstep(-uBw-aa,-uBw+aa,d)*smoothstep(uDraw,uDraw-.01,s);c=mix(c,mix(mix(K,W,uBlk),uC3,uHot),ln);if(uBlk>.5&&uInk<=0.&&uGlow<.01)al=ln;}
  c*=shade();c*=1.-uDimP;gl_FragColor=vec4(c*in0,in0)*al;}`, { t: { value: blank }, uI: { value: V4(0, 0, 1, 1) }, uC3: { value: rgb("#14151a") }, uC: { value: V2() }, uKd: { value: 0 }, uAn: { value: 0 }, uInk: { value: 0 }, uDraw: { value: 0 }, uHot: { value: 0 }, uBw: { value: 5 }, uSeed: { value: 0 }, uSpan: { value: 600 }, uGlow: { value: 0 }, uDimP: { value: 0 }, uLin: { value: 0 }, uBlk: { value: 0 }, uLv: { value: 1 } }, FRONT);

  /* the colour of what you found: light that runs out from behind the hero, cut by ink spikes; in a panel (uPan 1) or under the torn sheet */
  const mBurst = () => mat(`${LINES}
uniform vec3 uC3,uC4,uC5;uniform vec2 uC;uniform float uSpan,uPan,uFlood,uSeed,uBw,uGold,uDimP,uHotB;
void main(){float aa=fwidth(vP.x)*.8+.01,d=quad(vP)+(vn(vP*.018/uK+uSeed)-.5)*1.8*uK,in0=uPan>.5?smoothstep(aa,-aa,d):1.;if(in0<=0.)discard;
  vec2 v=(vP-uC)*vec2(1.,.86),dir=normalize(v+.001);float r=length(v)/uSpan,st=vn(dir*8.+uSeed)*.5+vn(dir*23.+3.)*.3+vn(dir*61.)*.2,fl=vn(vec2(st*17.,log(r+.04)*3.4-uT*2.6)),k=r+(st-.5)*.55;
  vec3 c=mix(mix(uC3,vec3(1.),.8),uC3,smoothstep(.12,.46,k));c=mix(c,uC4,smoothstep(.42,1.2,k));c+=mix(uC3,vec3(1.),.35)*.34*smoothstep(.56,.86,fl)*smoothstep(1.35,.2,r);
  c=mix(c,mix(uC4,uC5,.4),dots(vP,clamp((k-.34)*.62,0.,.46),9.*uK)*.62*(1.-uGold));
  float sp=max(spikes(v,132.,.5,uSeed,uSpan),spikes(v,56.,.66,uSeed+5.,uSpan));c=mix(c,uC5*mix(1.,.75+.5*fl,uGold),sp);
  float fc=r*.72+(fbm(vP*.009/uK+uSeed+5.)-.5)*.42,m=smoothstep(fc,fc+.05,uFlood*1.9-.25);c=mix(vec3(.955,.96,.972)*(.97+.045*vn(vP*.6/uK)),c,m);
  if(uPan>.5&&uBw>0.)c=mix(c,vec3(.04,.042,.052),smoothstep(-uBw-aa,-uBw+aa,d));
  c*=shade();c*=1.-uDimP;gl_FragColor=vec4(c*in0,in0);}`, { uC3: { value: V3(1, 1, 1) }, uC4: { value: V3(0.8, 0.8, 0.8) }, uC5: { value: V3() }, uC: { value: V2() }, uSpan: { value: 700 }, uPan: { value: 1 }, uFlood: { value: 0 }, uSeed: { value: 0 }, uBw: { value: 5 }, uGold: { value: 0 }, uDimP: { value: 0 }, uHotB: { value: 0 } }, FRONT);

  /* the end: each result as a panel cut out of its own page, with its shadow on the desk */
  const mSnap = () => mat(`uniform sampler2D t;uniform vec4 uBg;uniform vec3 uC3;uniform float uBw,uA,uHov;
void main(){float aa=fwidth(vP.x)*.8+.01,d=quad(vP),in0=smoothstep(aa,-aa,d);vec2 b=(vP-uBg.xy)/uBg.zw;b.y=1.-b.y;vec3 c=texture2D(t,clamp(b,.001,.999)).rgb;
  c=mix(c,uC3,smoothstep(-uBw-aa,-uBw+aa,d));float sh=.6*(1.-smoothstep(-6.*uK,(30.+26.*uHov)*uK,quad(vP-vec2(7.,13.)*uK)));vec4 o=vec4(c*shade()*(1.+.06*uHov),1.)*in0+vec4(0.,0.,0.,sh)*(1.-in0);gl_FragColor=o*uA;}`, { t: { value: blank }, uBg: { value: V4(0, 0, 1, 1) }, uC3: { value: V3(1, 1, 1) }, uBw: { value: 5 }, uA: { value: 1 }, uHov: { value: 0 } }, { ...OVER, side: T.FrontSide });
  Object.assign(TV9GL, { V3, FRONT, mSheet, mSpell, mBurst, mSnap });
})();
/* Round 209 · «Uno alla volta» (the user, 31 Dec 2026: «Vorrei che venissero mostrati uno ad uno cosi la suspance rimane … quando trovo un SSR o superiore
   prima mi appaiono una alla volta le sue spell che creano lo sfondo una alla volta e poi la sua main»), PC only.
   What you drew is read like a manga: one result, one page, and what counts is always behind the page you turn. White pages for the common ones; a black
   page from SSR up: its empty frames are lit, the hero's moves slam into them one by one in black and white, and in the place left empty the paper is
   torn from below and the hero comes out in colour. While you wait, the corner of the page lifts by itself: under it is white, violet or black.
   Since round 213 (1 Jan 2027, «anche sul telefono porta le modifiche alle summon con le animazioni in stile manga») the same on a phone held upright, with a
   page of its own (S.tall): a strip with the moves at the top, under it a whole page for the best one, and the hero tears that one. */
window.UNO209 = (() => {
  const g = TV9GL;
  if (!g?.mSpell) return null;
  const { T, V2, V3, V4, rgb, G, blank } = g, A = 2048 / 1312;
  const RK = { N: 0, R: 0, SR: 1, SSR: 2, UR: 3, LR: 4, Z: 4 }, HUE = { N: "#14151a", R: "#14151a", SR: "#8a45ff", SSR: "#f2a30f", UR: "#ee2437", LR: "#e9b84c", Z: "#e9b84c" };
  const LOGO = { R: "art/ui/r", SR: "art/ui/sr208", SSR: "art/ui/ssr", UR: "art/ui/ur208", LR: "art/ui/lr208", Z: "art/ui/lr208" };
  // the light behind the hero: its colour, how it dies away, the ink of its spikes (LR: gold that cuts through black)
  const BUR = { R: ["#eef0f5", "#aeb3c0", "#14151a"], SR: ["#a45cff", "#30106e", "#0b0616"], SSR: ["#ffb41f", "#a24a00", "#160b02"], UR: ["#ff3040", "#6a0012", "#140206"], LR: ["#e6b545", "#100c07", "#f0c25a"] }; BUR.N = BUR.R; BUR.Z = BUR.LR;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const LN = (x) => x, EO = (x) => 1 - (1 - x) ** 4, EX = (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x)), EI = (x) => x * x * x, IQ = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2), IO = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2), BK = (x) => 1 + 2.1 * (x - 1) ** 3 + 1.1 * (x - 1) ** 2;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const HOME = { x: 0, y: 0, s: 1, rx: 0, ry: 0, rz: 0 }, HA = 1.9, SF = 1.03;
  let R = null, cv = null, rtA = null, scene = null, cam = null, qs = null, qc = null, S = null;
  const rar = (x) => x.h?.rarity ?? x.it?.rarity ?? "R", STAT = (it) => ({ atk: "ATK", def: "DEF", hp: "HP" })[it.stat] ?? String(it.stat).toUpperCase();

  /* ── pictures ── */
  /** How dark a move's picture is on the whole (measured once): it is opened up by that much before it is inked, or nothing of it would be left but black. */
  const OPEN9 = {"h-azure-tome":0.73,"h-dusk-katana":0.79,"h-ember-tome":0.82,"h-shrine-bell":0.95,"h-verdant-tome":0.8,"s-ana-arti":0.93,"s-ana-ult":0.85,"s-clea-giudizio":0.96,"s-clea-mano-nera":0.85,"s-clea-ordine":0.84,"s-clea-talent":0.75,"s-crystal-shard":0.82,"s-dalila-frusta":0.95,"s-dalila-hammer":0.9,"s-ektor-lance":0.7,"s-ektor-sweep":0.69,"s-elian-gaze":0.88,"s-elian-sky":0.92,"s-hela-fiamma":0.75,"s-hela-taglio":0.83,"s-hela-ult":0.88,"s-iris-grinder":0.77,"s-iris-ripper":0.75,"s-iris-vengeance":0.7,"s-johta-ashen-step":0.71,"s-johta-ember-power":0.7,"s-johta-five-suns":0.73,"s-kaori-high-kick":0.85,"s-lumina-feast":0.92,"s-lumina-lance":0.91,"s-lumina-last-light":0.8,"s-oreh-nihil":0.59,"s-oreh-shadow":0.83,"s-oreh-singularity":0.49,"s-reo-buio-spada":0.74,"s-reo-luce-sfera":0.78,"s-reo-luce-spada":0.73,"s-reo-profezione":0.89,"s-reo-scissione":0.72,"s-reo-spacca":0.91,"s-reo-tempo":0.69,"s-rin-crimson-sphere-1":0.8,"s-rin-crimson-sphere-2":0.8,"s-rin-crimson-sphere-3":0.76,"s-rin-ember-cut-1":0.8,"s-rin-ember-cut-2":0.75,"s-rin-ember-cut-3":0.72,"s-rin-talent":0.75,"s-rin-ult":0.69,"s-stranger-1":0.76,"s-stranger-2":0.76,"s-stranger-ult":0.76,"s-tachibana-queens-will-true":0.61,"s-tachibana-queens-will":0.91,"s-tachibana-royal-guard":0.46,"s-tachibana-true-form":0.65,"s-talon-coil":0.71,"s-talon-eclipse":0.64,"s-talon-heartseed":0.69,"s-ymir-raggio":0.81,"s-ymir-vipera":0.78,"s-zenith-blade":0.85,"s-zenith-ghosts":0.79};
  const TX = new Map();
  const pic = (key) => { let q = TX.get(key); if (!q) { q = source(key).then((src) => new Promise((ok) => { if (!src) { ok(null); return; } const im = new Image(); im.onload = async () => { try { await im.decode(); } catch { /* it draws anyway */ } const t = new T.Texture(im); Object.assign(t, { minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, anisotropy: 8, premultiplyAlpha: true, needsUpdate: true }); t.sz = [im.naturalWidth, im.naturalHeight]; ok(t); }; im.onerror = () => ok(null); im.src = src; })); TX.set(key, q); } return q; };
  /** A word as it is lettered in a manga: white, a thick black contour, its colour behind it. */
  const word = (lines, col, { size = 420, skew = -0.12, pad = 70 } = {}) => {
    const c = document.createElement("canvas"), x = c.getContext("2d"), F = (s) => `700 ${s}px Oswald, Impact, sans-serif`;
    let w = 0, h = pad; const L = lines.map(([t, k]) => { x.font = F(size * k); const m = x.measureText(t), a = m.actualBoundingBoxAscent; w = Math.max(w, m.width); h += a; const o = { t, k, y: h }; h += size * 0.12; return o; });
    c.width = Math.ceil(w + pad * 2 + Math.abs(skew) * h); c.height = Math.ceil(h + pad - size * 0.1);
    x.lineJoin = "miter"; x.miterLimit = 3; x.setTransform(1, 0, skew, 1, pad - skew * h, 0);
    for (const [dx, dy, fn] of [[size * 0.035, size * 0.04, () => { x.strokeStyle = x.fillStyle = col; }], [0, 0, () => { x.strokeStyle = "#0c0d12"; x.fillStyle = "#0c0d12"; }], [0, 0, null]]) for (const o of L) { x.font = F(size * o.k); fn?.(); if (fn) { x.lineWidth = size * 0.13 * Math.max(o.k, 0.5); x.strokeText(o.t, dx, o.y + dy); x.fillText(o.t, dx, o.y + dy); } else { x.fillStyle = "#fbfbfd"; x.fillText(o.t, 0, o.y); } }
    const t = new T.CanvasTexture(c); Object.assign(t, { minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, premultiplyAlpha: true }); t.sz = [c.width, c.height]; return t;
  };
  /** The name of a move on one line or two, whichever is squarer. */
  const two = (t) => { const w = t.split(" "); if (t.length < 12 || w.length < 2) return [t]; let best = [t], b = 99; for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(" "), w.slice(i).join(" ")], m = Math.max(l[0].length, l[1].length); if (m < b) { b = m; best = l; } } return best; };

  /** From the disk: is this picture there as data? (The list comes with the pictures.) */
  let list9 = null;
  const has9 = async (k) => { list9 ??= new Promise((ok) => { const e = document.createElement("script"); e.src = "art/draw209/list.js"; e.onload = () => ok(new Set((window.__HAVE209 ?? "").split(","))); e.onerror = () => ok(new Set()); document.head.append(e); }); return (await list9).has(k); };

  /* ── where things stand ── */
  const mixA = (a, b, k) => (Array.isArray(b) ? b.map((v, i) => mixA(a[i], v, k)) : lerp(a, b, k)), copyA = (a) => (Array.isArray(a) ? a.map(copyA) : a), at = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const cutV = (q, ws, gap, lean) => { const n = ws.length, sum = ws.reduce((a, b) => a + b, 0), wT = q[1][0] - q[0][0], out = []; let s = 0; const cuts = ws.slice(0, -1).map((w, i) => { s += w / sum; return [s + lean(i) / wT, s - lean(i) / wT]; }); for (let i = 0; i < n; i++) { const a = i ? cuts[i - 1] : [0, 0], b = i < n - 1 ? cuts[i] : [1, 1], g0 = i ? gap / 2 / wT : 0, g1 = i < n - 1 ? gap / 2 / wT : 0; out.push([at(q[0], q[1], a[0] + g0), at(q[0], q[1], b[0] - g1), at(q[3], q[2], b[1] - g1), at(q[3], q[2], a[1] + g0)]); } return out; };
  const cutH = (q, gap, lean) => { const hT = q[3][1] - q[0][1], a = 0.5 + lean / hT, b = 0.5 - lean / hT, d = gap / 2 / hT; return [[q[0], q[1], at(q[1], q[2], b - d), at(q[0], q[3], a - d)], [at(q[0], q[3], a + d), at(q[1], q[2], b + d), q[2], q[3]]]; };
  const inner = (q) => { const l = Math.max(q[0][0], q[3][0]), r = Math.min(q[1][0], q[2][0]), t = Math.max(q[0][1], q[1][1]), b = Math.min(q[2][1], q[3][1]); return { l, r, t, b, w: r - l, h: b - t, x: (l + r) / 2, y: (t + b) / 2 }; };
  const outer = (q) => { const l = Math.min(q[0][0], q[3][0]), r = Math.max(q[1][0], q[2][0]), t = Math.min(q[0][1], q[1][1]), b = Math.max(q[2][1], q[3][1]); return { l, r, t, b, w: r - l, h: b - t, x: (l + r) / 2, y: (t + b) / 2 }; };
  const boxQ = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  const head = (h) => window.T208._.headOf(h), meta = (h) => window.T208._.metaOf(h), cap = (px = 1312) => (px * 1.03) / (S?.tall ? Math.max(S.k, 1) : Math.min(window.devicePixelRatio || 1, 3)), cutTop = (h) => meta(h)[3] > 0.012;
  /* Where a picture is: online its own file; from the disk (the PC program) the graphics chip may read no file, so there each comes as data, a small script
     of its own in art/draw209 (strumenti/summon209-arte.cjs), as do the moves the game itself only has at half size. */
  const DISK = location.protocol === "file:", BIG = /^s-(rin|tachibana)-/, WAY = new Map(), ASK = new Map();
  const file = (a) => (/^(data|blob):/.test(a) ? `own-${a.length}-${a.slice(-24).replace(/\W/g, "")}` : a.split(/[?#]/)[0].split("/").pop().replace(/\.webp$/, ""));
  const key9 = (p, a) => { const k = `${p}-${file(a)}`; WAY.set(k, a); return k; };
  const data9 = (k) => { let q = ASK.get(k); if (!q) { q = new Promise((ok) => { const e = document.createElement("script"), end = () => { e.remove(); const d = window.__ART209?.[k] ?? ""; if (d) delete window.__ART209[k]; ASK.delete(k); ok(d); }; e.src = `art/draw209/${k}.js`; e.onload = e.onerror = end; document.head.append(e); }); ASK.set(k, q); } return q; };
  const source = async (k) => { if (k === "desk") return (await window.T208?._?.art8("talk-last-throne")) ?? ""; const a = WAY.get(k) ?? ""; if (/^(data|blob):/.test(a)) return a; if (DISK || BIG.test(k)) { const d = await data9(k); if (d) return d; } return DISK ? "" : a; };
  // two moves whose face stands lower than the game’s own focus point; one seen from nearer, or the straight end of its background shows
  const FACE = { "s-dalila-furia": [0.5, 0.54], "s-tachibana-royal-guard": [0.72, 0.42] }, NEAR = { "s-ektor-ult": 1.45 };
  /** Where the weight of a figure stands in its own picture, from left to right (measured). Its middle is halfway between that and the face: who leans to a side is centred with their body, not by the head alone. */
  const MASS = {"rin":0.575,"kaori":0.492,"dalila":0.517,"tachibana":0.565,"clea":0.502,"kayla":0.561,"sadara":0.498,"zenith":0.546,"ymir":0.531,"lilith":0.504,"iris":0.526,"alfael":0.505,"ana":0.522,"hela":0.529,"reo":0.585,"albert":0.482,"ektor":0.548,"paul":0.583,"crystal":0.527,"marea":0.555,"oreh":0.547,"johta":0.514,"stranger":0.542,"talon":0.585,"lumina":0.552,"fizz":0.491,"penny":0.502};
  const midOf = (h) => { const [x0, , x1] = head(h), f = ((x0 + x1) / 2 + (h.focus?.[0] ?? (x0 + x1) / 2)) / 2; return (f + (MASS[h.id] ?? f)) / 2; };
  /** The moves of who you found, the last one its best: name, picture, where the face is. A relic has none: three details of the object. */
  const kit = (h) => {
    if (h.relic180) { const k = key9("h", h.art); return [{ name: "", key: k, f: [0.5, 0.22], zoom: 1.5 }, { name: "", key: k, f: [0.5, 0.72], zoom: 1.5 }, { name: "", key: k, f: h.focus ?? [0.5, 0.5], zoom: 1 }]; }
    const l = (h.cards ?? []).map((c) => ({ name: c.name, key: key9("s", (c.arts ?? [c.art]).at(-1)), f: (c.foci ?? [c.focus]).at(-1) ?? [0.5, 0.28], zoom: 1 })).slice(0, 4);
    for (const c of l) c.f = FACE[c.key] ?? c.f, c.zoom = NEAR[c.key] ?? 1; if (h.id === "stranger") Object.assign(l[1] ?? {}, { flip: true, zoom: 1.3 }); if (h.ultArt) l.push({ name: h.ultimate?.name ?? "", key: key9("s", h.ultArt), f: h.ultFocus ?? [0.5, 0.28], zoom: NEAR[`s-${file(h.ultArt)}`] ?? 1 });
    return l;
  };
  /** The page: in the middle the place of the hero, on the left their best move, on the right the others. With five moves two stand in the middle, and are torn. */
  /** Upright: a strip at the top with the moves, under it one large panel: the place of a common hero, or from SSR up the best move, whole, which the hero tears. */
  const TOP9 = 0.285, upright = (P, n) => {
    const { W, H, u } = S, m = 13 * u, f = P.i % 2 ? 1 : -1, q = boxQ(W - 2 * m, H - 2 * m), hT = H - 2 * m, l = (9 * u * f) / hT, d = (6.5 * u) / hT, t = TOP9, k = Math.max(1, P.big ? n - 1 : n);
    const row = [q[0], q[1], at(q[1], q[2], t - d + l), at(q[0], q[3], t - d - l)], slot = [at(q[0], q[3], t + d - l), at(q[1], q[2], t + d + l), q[2], q[3]], c = cutV(row, Array(k).fill(1), 13 * u, (i) => ((i + P.i) % 2 ? -1 : 1) * 13 * u), side = c.map((_, i) => (i < k / 2 ? -1 : 1));
    return P.big ? { slot, q: n > 1 ? [...c, slot] : [slot], side: n > 1 ? [...side, 0] : [0] } : { slot, q: c, side };
  };
  const frames = (P, n) => {
    if (S.tall) return upright(P, n);
    const { W, H, u } = S, m = 20 * u, gap = 15 * u, f = P.i % 2 ? 1 : -1, cols = cutV(boxQ(W - 2 * m, H - 2 * m), P.big ? [0.315, 0.37, 0.315] : [0.3, 0.4, 0.3], gap, (i) => (i ? -1 : 1) * f * 40 * u), C = cutH(cols[1], gap, 20 * u * f), Rr = cutH(cols[2], gap, -20 * u * f);
    if (n >= 5) return { slot: cols[1], q: [C[0], C[1], Rr[0], Rr[1], cols[0]], side: [0, 0, 1, 1, -1] };
    return { slot: cols[1], q: [Rr[0], Rr[1], cols[0]], side: [1, 1, -1] };
  };
  /** A move's picture in its frame: always filled, the face high and whole, never past the picture's own pixels. */
  const fit = (sp, sz) => {
    const O = sp.O, a = sz[1] / sz[0], cover = Math.max(O.w * 1.05, (O.h * 1.02) / a); let w = Math.max(cover, Math.min(cover * sp.zoom, cap(sz[0]))); sp.a = a; sp.px = sz[0];
    const x = clamp(O.l + O.w * (sp.side < 0 ? 0.45 : sp.side > 0 ? 0.55 : 0.5) - sp.f[0] * w, O.r - w, O.l), fy = sp.f[1] * w * a, y = clamp(sp.zoom === 1 && fy <= O.h * 0.62 ? O.t - 1 : O.t + O.h * 0.47 - fy, O.b - w * a, O.t - 1);
    return { x, y, w };
  };
  /** The hero in the middle, whole head, as large as the picture allows; a side the picture itself cuts ends behind the edge of the place. */
  const poseUp = (P) => {
    const { W, H, u } = S, h = P.h, [x0, y0, x1, y1] = head(h), [, le, re] = meta(h), lim = P.big ? 0.055 : 0.012, cl = le > lim, cr = re > lim, ct = cutTop(h), q = P.fr.slot, top = Math.min(q[0][1], q[1][1]), I = P.big ? { l: -W / 2, r: W / 2 } : outer(q), em = 12 * u, zf = 84 * u, D = S.Z, wide = I.r - I.l + (cl ? em : 0) + (cr ? em : 0);
    // a picture that ends at the top in the middle of the hair is hung from the strip's own line; any other may put the head over it
    let w = ct ? (H / 2 - top + 4) / A : Math.min((H / 2 - top + H * 0.05) / ((1 - y0) * A), W * 1.05); if (cl || cr) w = Math.max(w, wide); w = Math.max(Math.min(w, cap(P.fz?.[0]) * 0.98), cl && cr ? I.r - I.l + 4 : 0);
    const mid = midOf(h); let x = clamp(-mid * w, I.l + 12 * u - x0 * w, Math.max(I.l + 12 * u - x0 * w, I.r - 12 * u - x1 * w)); if (cr) x = Math.max(x, I.r + Math.min(em, 2) - w); if (cl) x = Math.min(x, I.l - Math.min(em, 2));
    const y = ct ? top - 3 : H / 2 - w * A + 2, zl = cl && !P.big ? 6 * u : zf, zr = cr && !P.big ? 6 * u : zf, hx = x + ((x0 + x1) / 2) * w, z = lerp(zl, zr, clamp((hx + 170 * u) / (340 * u), 0, 1)), k = (D - z) / D;
    return { x: x * k, y: y * k, w: w * k, zl, zr, cl, cr, ct, mx: x + mid * w, h0: x + x0 * w, h1: x + x1 * w, hx, hy: y + ((y0 + y1) / 2) * w * A, hh: (y1 - y0) * w * A };
  };
  const pose = (P) => {
    if (S.tall) return poseUp(P);
    const { W, H, u } = S, h = P.h, [x0, y0, x1, y1] = head(h), [, le, re] = meta(h), cl = le > (P.big ? 0.055 : 0.012), cr = re > (P.big ? 0.055 : 0.012), I = P.big ? { l: -548 * u, r: 548 * u } : outer(P.fr.slot), most = cap(P.fz?.[0]) * 0.95, zc = -46 * u, zf = 84 * u, D = S.Z;
    let w = Math.min((H * 0.47) / ((y1 - y0) * A), most); w = Math.max(w, Math.min(most, (H * 0.97) / ((1 - y0) * A))); if (cl || cr) w = Math.max(w, Math.min(most, I.r - I.l + (cl && cr ? 150 : 90) * u));
    const mid = midOf(h), em = (P.big ? 40 : 14) * u; let x = clamp(-mid * w, I.l + 26 * u - x0 * w, Math.max(I.l + 26 * u - x0 * w, I.r - 26 * u - x1 * w)); if (cr) x = Math.max(x, I.r + em - w); if (cl) x = Math.min(x, I.l - em); if (cl && cr) x = clamp(x, I.r + em - w, I.l - em);
    const y = Math.max(cutTop(h) ? -H / 2 - 3 : -H / 2 + H * 0.045 - y0 * w * A, H / 2 - w * A + 2), zl = P.big ? (cl ? zc : zf) : cl ? 6 * u : zf, zr = P.big ? (cr ? zc : zf) : cr ? 6 * u : zf, hx = x + ((x0 + x1) / 2) * w, z = lerp(zl, zr, clamp((hx + 170 * u) / (340 * u), 0, 1)), k = (D - z) / D;
    return { x: x * k, y: y * k, w: w * k, zl, zr, cl, cr, mx: x + mid * w, h0: x + x0 * w, h1: x + x1 * w, hx, hy: y + ((y0 + y1) / 2) * w * A, hh: (y1 - y0) * w * A };
  };

  /* ── time: every move is a line in one list, so a click can hurry it, «Skip» can end it, a photo can stop it ── */
  const tw = (o, to, ms, e = EO, delay = 0) => new Promise((ok) => { if (!S || S.dead) { ok(); return; } const it = { o, to, ms: Math.max(1, ms), e, t: -delay, ok, from: null }; if (S.skip) { Object.assign(o, to); ok(); return; } S.tw = S.tw.filter((k) => !(k.o === o && Object.keys(to).some((n) => n in k.to) && (k.ok(), true))); S.tw.push(it); });
  const wait = (ms) => tw({}, {}, ms, LN);
  const step = (dt) => { S.t += dt; S.vd = dt; for (const k of [...S.tw]) { k.t += dt; if (k.t < 0) continue; if (!k.from) k.from = Object.fromEntries(Object.keys(k.to).map((n) => [n, copyA(k.o[n])])); const p = Math.min(1, k.t / k.ms), e = k.e(p); for (const n of Object.keys(k.to)) k.o[n] = p >= 1 ? copyA(k.to[n]) : mixA(k.from[n], k.to[n], e); if (p >= 1) { S.tw.splice(S.tw.indexOf(k), 1); k.ok(); } } };
  const flush = () => { for (const k of S.tw.splice(0)) { Object.assign(k.o, k.to); k.ok(); } };
  const quake = (px, ms) => { S.fx.quake = px * S.u; tw(S.fx, { quake: 0 }, ms, EO); };

  /* ── the 3D ── */
  let no9 = false;
  const start3 = () => {
    if (R) return true; if (no9) return false;
    try { cv = document.createElement("canvas"); cv.className = "t9-gl"; R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" }); } catch { return false; }
    { const g2 = R.getContext(), q = g2.getExtension("WEBGL_debug_renderer_info"); if (!R.capabilities.isWebGL2 || /swiftshader|basic render|llvmpipe|software/i.test(String(q ? g2.getParameter(q.UNMASKED_RENDERER_WEBGL) : "")) && !window.__GL209SOFT) { R.dispose(); R = null; no9 = true; return false; } }
    R.autoClear = false; R.sortObjects = true; qs = new T.Scene(); qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const m = new T.Mesh(new T.PlaneGeometry(2, 2), g.post); m.frustumCulled = false; qs.add(m);
    if (window.__GL209CHECK) R.debug.checkShaderErrors = true;
    cv.addEventListener("webglcontextlost", () => { R = null; const s = S; if (s) { s.lost = true; s.dead = true; for (const k of s.tw.splice(0)) k.ok(); s.go?.(); s.done9?.("lost"); } });
    return true;
  };
  /** A graphics chip that cannot keep up draws fewer points, never fewer things. */
  const SLOW = { k: 1, n: 0 };
  const size = () => {
    const d = Math.min(window.devicePixelRatio || 1, S.tall ? 3 : 2), most = S.tall ? (S.light ? 1.25e6 : 2.6e6) : 4.4e6, k = Math.min(d, Math.sqrt((most * SLOW.k) / (S.W * S.H))); S.k = k;
    R.setPixelRatio(1); R.setSize(Math.round(S.W * k), Math.round(S.H * k), false); cv.style.cssText = `width:${S.W}px;height:${S.H}px`;
    rtA?.dispose(); rtA = new T.WebGLMultisampleRenderTarget(cv.width, cv.height, { format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); rtA.samples = S.light ? 2 : 4;
    cam = new T.PerspectiveCamera(33, S.W / S.H, 40, 16000); S.Z = S.H / 2 / Math.tan((33 * Math.PI) / 360);
  };
  const setR = (m, x, y, w, h) => m.uniforms.uR.value.set(x, y, w, h), setQ = (m, q) => { for (let i = 0; i < 4; i++) m.uniforms.uQ.value[i].set(q[i][0], q[i][1]); };
  /** A page of its own: its sheet can bend, be torn and turn without the others. */
  const base = (i, black) => {
    const P = { i, grp: new T.Group(), ms: [], keys: new Set(), sp: [], dz: 0, st: { bend: 0, cu: 0, cx: 0, cr: 60, ca: 0, pk: 0, hr: 0, hw: 0, sf: SF, bz: 2, flood: 0, dim: 0, zl: 3, zr: 3, fk: 1, fdy: 0, fpen: 0, fink: 0, fcol: 0, ghost: 0, figA: 1, sh: 0, gl: 0, la: 0, nk: 1, ray: 1 } };
    P.gu = { uBend: { value: 0 }, uCurl: { value: V4(0, 200, 0, 0) }, uHole: { value: V4() }, uFl: { value: V4() }, uFl2: { value: 0 }, uSeen: { value: V4() }, uDim: { value: 0 }, uFall: { value: V4() }, uTear: { value: V3(S.ha, S.tall ? 31 : 46, 0.3) } };
    P.put = (m, role, geo = g.geo) => { Object.assign(m.uniforms, P.gu); const o = new T.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = role; o.userData.role = role; P.grp.add(o); P.ms.push(o); return o; };
    P.sheet = g.mSheet(); P.sheet.uniforms.uBlk.value = black ? 1 : 0; P.sm = P.put(P.sheet, 0, g.fine); P.grp.visible = false; scene.add(P.grp); S.pages.add(P); return P;
  };
  const burst = (P, r, q, pan) => { const m = g.mBurst(), B = BUR[r], U = m.uniforms, O = outer(q), { u } = S; U.uC3.value = rgb(B[0]); U.uC4.value = rgb(B[1]); U.uC5.value = rgb(B[2]); U.uGold.value = RK[r] === 4 ? 1 : 0; U.uSpan.value = Math.hypot(O.w, O.h) / 2; U.uSeed.value = P.i * 2.3 + 1.1; U.uPan.value = pan ? 1 : 0; U.uBw.value = 5 * u; U.uKeep = { value: 1 }; setQ(m, q); setR(m, O.l - 8 * u, O.t - 8 * u, O.w + 16 * u, O.h + 16 * u); P.burst = m; P.bo = P.put(m, 1); return m; };
  const letter = (t, role, P) => { const m = g.mFig(); Object.assign(m, g.FRONT); Object.assign(m.uniforms, { t: { value: t }, uWord: { value: 1 }, uInk: { value: 1 }, uCol: { value: 1 }, uSpan: { value: 4000 }, uA: { value: 0 }, uKeep: { value: 1 } }); m.uniforms.uSz.value.set(...t.sz); setQ(m, boxQ(S.W * 3, S.H * 3)); const o = P.put(m, role); return { m, o, a: t.sz[1] / t.sz[0] }; };
  /** Who is on the page: what is loaded, what stands where. Nothing is shown yet. */
  const page = async (i, light) => {
    const me = S, x = S.list[i], { W, H, u } = S, r = rar(x), k = RK[r], h = x.h ?? null, P = Object.assign(base(i, k >= 2 && h), { x, r, k, h, big: k >= 2 && !!h }), dead = () => S !== me || S.dead || P.gone;
    if (h) {
      const K = light ? [] : kit(h), F = (P.fr = frames(P, K.length || 3));
      P.sp = K.slice(0, F.q.length).map((c, j) => { const q = F.q[j], O = outer(q); return { ...c, j, q, O, I: inner(q), side: F.side[j], ult: j === K.length - 1, tall: O.h > O.w * 1.2, kd: j === K.length - 1 ? 2 : (j + (j > 1 ? 1 : 0)) % 2, s: { ink: 0, glow: 0, lin: 0.4, slide: 0, push: 1, draw: P.big ? 0 : 1, hot: P.big ? 1 : 0, z: 2.4, la: 0, wk: 1, dim: 0 } }; });
      const fk = key9("h", h.art), got = await Promise.all([pic(fk), ...P.sp.map((c) => pic(c.key))]); P.sp.forEach((c, j) => { if (!got[j + 1] && got[0]) { got[j + 1] = got[0]; c.f = h.focus ?? [0.5, 0.3]; } }); // (a move whose picture did not come: the hero again)
      P.keys.add(fk); P.sp.forEach((c) => P.keys.add(c.key)); if (dead()) return P;
      P.fz = got[0]?.sz; burst(P, r, P.big ? (S.tall ? boxQ(W * 1.3, S.hr * 2.6).map(([a, b]) => [a, b + S.hy]) : boxQ(1240 * u, H * 1.08)) : F.slot, !P.big); if (P.big) P.burst.uniforms.uSpan.value = S.tall ? S.hr * 1.02 : 830 * u;
      P.sp.forEach((c, j) => {
        const m = g.mSpell(), U = m.uniforms, O = c.O, t = got[j + 1]; c.p = fit(c, t?.sz ?? [1312, 2048]); U.t.value = t ?? blank; U.uLv.value = OPEN9[c.key] ?? 1; U.uC3.value = rgb(HUE[r]); U.uKd.value = c.kd; U.uAn.value = c.side < 0 ? -0.42 : 0.42; U.uSeed.value = i * 3.1 + j * 1.7 + 0.4; U.uBlk.value = P.big ? 1 : 0; U.uBw.value = (P.big ? 4.5 : 5) * u; U.uSpan.value = Math.hypot(O.w, O.h) / 2; U.uC.value.set(c.p.x + c.p.w * c.f[0], c.p.y + c.p.w * c.a * (c.f[1] + 0.05)); setQ(m, c.q); setR(m, O.l - 8 * u, O.t - 8 * u, O.w + 16 * u, O.h + 16 * u); c.m = m; c.o = P.put(m, 2 + j * 0.01); if (S.tall && P.big && c.side) m.uniforms.uKeep = { value: 1 }; // (upright the strip is never torn: the head stands against its line)
        if (P.big && c.name) { // the name of the move stands at the foot of the panel; where the face comes down to it, it goes on two lines beside the face, never on it
          const N9 = c.name.toUpperCase(), sp9 = N9.indexOf(" "), fx = c.p.x + c.p.w * c.f[0], fy = c.p.y + c.p.w * c.a * c.f[1], low = fy + c.p.w * 0.19 > c.I.b - (c.ult ? 210 : 165) * u, free = fx - c.p.w * 0.17 - c.I.l - 18 * u, w9 = N9.split(" "), L9 = low && w9.length > 2 ? w9.reduce((l, w) => { const k = l.at(-1); if (k && k.length + w.length < Math.max(...w9.map((q) => q.length)) + 3) l[l.length - 1] = `${k} ${w}`; else l.push(w); return l; }, []) : low && sp9 > 0 && N9.length < 12 ? [N9.slice(0, sp9), N9.slice(sp9 + 1)] : two(N9);
          const t2 = word(L9.map((l) => [l, 1]), c.ult ? HUE[r] : "#5d6270", { size: 210, pad: 40 }), w = (c.w = letter(t2, 6 + j * 0.01, P)), lh = (c.ult ? 128 : 96) * u * (t2.sz[1] / 290), ww = Math.min(c.I.w * 0.86, lh / w.a, low ? Math.max(free, c.I.w * 0.37) : 1e5), hh = ww * w.a; c.wr = { x: c.I.l + 18 * u, y: c.I.b - hh - 22 * u, w: ww, h: hh };
          if (S.tall && !c.side) { const z = nearOf(c) * 1.035; c.wr.x = Math.max(c.wr.x, 12 - W / 2 / z); c.wr.y = Math.min(c.wr.y, O.y - O.h * 0.115 + (H / 2 - S.sb - 66) / z - hh); } } // (the best move is seen from near: its name stays on the screen, over the buttons)
      });
      if (P.big && P.sp.length < 5 && !S.tall) { const m = g.mSpell(), O = outer(F.slot); m.uniforms.uC3.value = rgb(HUE[r]); m.uniforms.uBlk.value = 1; m.uniforms.uHot.value = 1; m.uniforms.uBw.value = 4.5 * u; setQ(m, F.slot); setR(m, O.l - 8 * u, O.t - 8 * u, O.w + 16 * u, O.h + 16 * u); P.empty = m; P.st.draw = 0; P.put(m, 1.9); }
      const m = g.mFig(), U = m.uniforms, f = (P.f = pose(P)), [x0, y0, x1, y1] = head(h); Object.assign(m, g.FRONT); U.t.value = got[0] ?? blank; if (got[0]) U.uSz.value.set(...got[0].sz); P.fa = got[0] ? got[0].sz[1] / got[0].sz[0] : A; U.uC3.value = rgb(HUE[r]); U.uOut.value = 1; U.uSeed.value = i * 1.9 + 0.7; U.uSpan.value = Math.hypot(W, H) * 0.3; U.uKeep = { value: 1 }; U.uTl = { value: V4(-170 * u, 170 * u, 0, 0) }; P.fc = [(x0 + x1) / 2, (y0 + y1) / 2]; U.uC.value.set(f.x + f.w * P.fc[0], f.y + f.w * P.fa * P.fc[1]); P.fig = m; P.fo = P.put(m, 5); P.noFig = !got[0]; side(P, true);
      const nt = word([[h.name.toUpperCase(), 1]], HUE[r], { size: 460, pad: 80 }), w = (P.w = letter(nt, 8, P)), lw = S.tall ? Math.min(W * 0.9, 104 / w.a) : Math.min(W * 0.34, (H * 0.18) / w.a), zk = (S.Z - 100 * u) / S.Z; P.wr = { x: (-W / 2 + W * (S.tall ? 0.018 : 0.024)) * zk, y: (H / 2 - (S.tall ? S.sb + 124 : H * 0.105) - lw * w.a) * zk, w: lw * zk, h: lw * w.a * zk };
    } else {
      const q = boxQ(W - 40 * u, H - 40 * u), it = x.it; burst(P, k ? r : "R", q, true); P.fr = { slot: q };
      const t = it ? word([[STAT(it), 1], [`+${it.pct}%`, 0.66]], k ? HUE[r] : it.rarity === "R" ? "#c98a55" : "#9aa3b3", { size: 420, pad: 80 }) : word([["STAR DUST", 0.62], [`+${x.dust}`, 1]], "#e9b84c", { size: 420, pad: 80 }), w = (P.w = letter(t, 8, P)), lw = Math.min(W * (S.tall ? 0.78 : 0.4), (H * 0.6) / w.a), zk = (S.Z - 100 * u) / S.Z; P.wr = { x: (-lw / 2) * zk, y: (-lw * w.a * 0.52) * zk, w: lw * zk, h: lw * w.a * zk };
    }
    if (dead()) return P;
    // the graphics chip takes the pictures one by one, so the page being looked at never waits
    for (const o of P.ms) { const t = o.material.uniforms.t?.value; if (t && t !== blank && !t.up9) { R.initTexture(t); t.up9 = true; await sleep(12); if (dead()) return P; } }
    P.ok = true; return P;
  };
  /** Where the figure may be drawn: over the whole page, but not past the place's edge on a side its picture cuts. */
  const side = (P, slot) => { const q = P.fr.slot, B = boxQ(S.W * SF, S.H * SF), f = P.f;
    if (S.tall) { const kz = (z) => (S.Z - z) / S.Z, m = (q[1][1] - q[0][1]) / (q[1][0] - q[0][0]), xl = slot && f.cl ? q[0][0] : B[0][0] * 1.1, xr = slot && f.cr ? q[1][0] : B[1][0] * 1.1, yt = (x) => (f.ct ? q[0][1] + (x - q[0][0]) * m : B[0][1] * 1.1), a = kz(f.zl), b = kz(f.zr); setQ(P.fig, [[xl * a, yt(xl) * a], [xr * b, yt(xr) * b], [xr, B[2][1] * 1.1], [xl, B[3][1] * 1.1]]); return; }
    setQ(P.fig, [slot && f.cl ? q[0] : B[0], slot && f.cr ? q[1] : B[1], slot && f.cr ? q[2] : B[2], slot && f.cl ? q[3] : B[3]]); };
  const gone = (P) => { if (!P || P.gone) return; P.gone = true; S?.pages.delete(P); scene?.remove(P.grp); for (const o of P.ms) { const t = o.material.uniforms.t?.value; if (t?.isCanvasTexture) t.dispose(); o.material.dispose(); } for (const k of P.keys) if (!S || ![...S.pages].some((q) => q.keys.has(k)) && !S.want?.has(k)) { TX.get(k)?.then((t) => t?.dispose()); TX.delete(k); } };

  /** Everything the choreography changed on one page goes to its shaders. */
  const paint = (P, top) => {
    const s = P.st, { u } = S, D = S.Z, U = P.gu, cx = s.cx + (s.pk ? Math.sin(S.t / 620) * 9 * u * s.pk : 0); if (P.lay) { P.grp.position.set(P.lay.x, -P.lay.y, P.lay.z); P.grp.rotation.set(P.lay.rx, P.lay.ry, P.lay.rz); } else { P.grp.position.set(0, 0, -P.dz); P.grp.rotation.set(0, 0, 0); } P.grp.scale.setScalar((D + P.dz) / D);
    U.uBend.value = s.bend; U.uCurl.value.set(cx, s.cr, s.ca, s.cu); U.uHole.value.set(0, S.hy, s.hr, s.hw); U.uFall.value.set(0, 0, 0, 0); P.sheet.uniforms.uRay.value = s.ray;
    const pw = S.W * s.sf, ph = S.H * s.sf; setR(P.sheet, -pw / 2, -ph / 2, pw, ph); for (const o of P.ms) o.renderOrder = o.userData.role + (top ? 100 : 0);
    if (P.burst) { P.burst.uniforms.uLift.value = s.bz; P.burst.uniforms.uFlood.value = s.flood; P.burst.uniforms.uC.value.set(P.f ? P.f.hx * 0.7 : 0, P.f ? (S.tall ? P.f.hy + P.f.hh * 0.3 : P.f.hy * 0.5) : 0); P.bo.visible = !P.big || s.hw > 0.01 && s.bz < 0; }
    if (P.empty) P.empty.uniforms.uDraw.value = s.draw * 1.02;
    for (const c of P.sp) { c.o.visible = !P.plain; const m = c.m.uniforms, q = c.s, w = c.p.w * q.push, fx = c.p.x + c.p.w * c.f[0], fy = c.p.y + c.p.w * c.a * c.f[1], a = c.kd === 1 ? m.uAn.value : -1.2, mx = S.mx * S.fx.look * 6 * u; const ix = fx - c.f[0] * w - Math.cos(a) * q.slide * 84 * u + mx; m.uI.value.set(c.flip ? ix + w : ix, fy - c.f[1] * w * c.a - Math.sin(a) * q.slide * 84 * u, c.flip ? -w : w, w * c.a); m.uInk.value = q.ink; m.uGlow.value = q.glow; m.uLin.value = q.lin; m.uDraw.value = q.draw * 1.02; m.uHot.value = q.hot; m.uLift.value = q.z; m.uDimP.value = Math.max(s.dim, q.dim);
      if (c.w) { const on = q.la > 0; c.w.o.visible = on; if (on) { const n = c.w.m.uniforms, r = c.wr, k = q.wk; n.uLift.value = 26 * u; n.uA.value = q.la; const X = r.x - r.w * (k - 1) * 0.3, Y = r.y - r.h * (k - 1) * 0.6; setR(c.w.m, X, Y, r.w * k, r.h * k); n.uI.value.set(X, Y, r.w * k, r.h * k); } } }
    if (P.fig) { const F = P.fig.uniforms, f = P.f, w = f.w * s.fk, x = f.x - (w - f.w) * P.fc[0], y = f.y - (w - f.w) * P.fa * Math.min(P.fc[1] + 0.12, 0.5) + s.fdy, pd = 0.03 * w; P.fo.visible = !P.noFig && s.figA > 0 && (s.fpen + s.fink + s.ghost > 0); setR(P.fig, x - pd, y - pd, w + 2 * pd, w * P.fa + 2 * pd); F.uI.value.set(x, y, w, w * P.fa); F.uTl.value.z = s.zl; F.uTl.value.w = s.zr; F.uPen.value = s.fpen; F.uInk.value = s.fink; F.uCol.value = s.fcol; F.uGhost.value = s.ghost; F.uA.value = s.figA; F.uSh.value = s.sh; F.uGl.value = s.gl; }
    if (P.w) { P.w.o.visible = s.la > 0; if (s.la > 0) { const n = P.w.m.uniforms, r = P.wr, k = s.nk, X = r.x - r.w * (k - 1) * (P.h ? 0.2 : 0.5), Y = r.y - r.h * (k - 1) * (P.h ? 0.7 : 0.5); n.uLift.value = s.nz ?? 100 * u; n.uA.value = s.la; setR(P.w.m, X, Y, r.w * k, r.h * k); n.uI.value.set(X, Y, r.w * k, r.h * k); } }
    if (P.sum) for (const c of P.cells) { const m = c.m.uniforms; m.uLift.value = 2 + c.s.z; m.uHov.value = c.s.hov; m.uA.value = c.s.a; c.o.visible = c.s.a > 0; }
  };
  const look = (c, sx = 0, sy = 0) => { const D = S.Z / c.s, e = new T.Euler(c.rx, c.ry, c.rz, "ZXY"), v = new T.Vector3(0, 0, D).applyEuler(e); cam.position.set(c.x + sx / c.s + v.x + S.mx * S.fx.look * 30, -c.y + sy / c.s + v.y - S.my * S.fx.look * 18, v.z); cam.quaternion.setFromEuler(e); cam.updateMatrixWorld(); };
  const draw = () => {
    const { c, u, fx } = S; G.uT.value = S.t / 1000; G.uB.value = Math.floor(S.t / 125) % 512;
    const old = S.old, cur = S.cur, top = old ?? cur, under = old ? cur : top?.st.cu ? S.nxt : null; for (const P of S.pages) P.grp.visible = P === top || (P === under && !!P.ok);
    if (top) paint(top, true); if (under?.ok) { paint(under, false); const s = top.st; under.gu.uFall.value.set(s.cx, s.ca, Math.max(s.cr, 70 * u), 0.62 * s.cu); }
    const qk = fx.quake, sx = qk ? (Math.sin(S.t * 0.093) + Math.sin(S.t * 0.171 + 1)) * qk * 0.5 : 0, sy = qk ? (Math.sin(S.t * 0.117 + 2) + Math.sin(S.t * 0.203)) * qk * 0.5 : 0; look(c, sx, sy);
    const ds = S.desk.uniforms; ds.uIn.value = fx.sheet; ds.uSh.value.set((top?.grp.position.x ?? 0) * 1.02 + 24 * u, -(top?.grp.position.y ?? 0) * 1.02 + 30 * u, clamp((top?.grp.position.z ?? 0) / 700, 0, 2), top?.sum ? 0 : 1); if (top?.sum) ds.uIn.value = 0;
    // how far the camera moved since the last picture is how much the picture is blurred
    const l = S.lc ?? c, k = clamp(12 / Math.max(S.vd ?? 16, 4), 0.3, 3), P = g.post.uniforms, w = P.uW.value; w.set(clamp((-(c.x - l.x) * c.s * k) / S.W, -0.075, 0.075), clamp(((c.y - l.y) * c.s * k) / S.H, -0.1, 0.1)); if (w.length() < 0.0016) w.set(0, 0); S.lc = { x: c.x, y: c.y };
    P.t.value = rtA.texture; P.uZ.value = fx.zoom; P.uP.value.set(fx.zx, 1 - fx.zy); P.uI.value = fx.imp; P.uV.value = fx.vig;
    R.setRenderTarget(rtA); R.setClearColor(0x08090d, 1); R.clear(); R.render(scene, cam); R.setRenderTarget(null); R.render(qs, qc); S.drawn++;
    if (S.caps) S.caps.style.transform = `translate(${(S.W / 2 - c.x * c.s).toFixed(2)}px, ${(S.H / 2 - c.y * c.s).toFixed(2)}px) scale(${c.s.toFixed(5)})`;
  };
  const loop = (now) => {
    if (!S || S.dead) return; S.raf = requestAnimationFrame(loop);
    if (now - (S.last ?? -99) < 5.4) return;
    const dt = Math.min(48, now - (S.last ?? now)); S.last = now; if (S.manual) return;
    if (S.on9 && S.was9 && dt > 25) { if (++SLOW.n > 22 && SLOW.k > 0.34) { SLOW.n = 0; SLOW.k *= 0.68; size(); } } else if (SLOW.n > 0) SLOW.n -= 0.5;
    S.mx += (S.tx - S.mx) * Math.min(1, dt / 160); S.my += (S.ty - S.my) * Math.min(1, dt / 160); step(dt * (S.ctx.speed ?? 1) * (S.fast ?? 1));
    // at rest a page is redrawn as a hand would, a few times a second: the light behind a hero and a lifted corner never stop
    const live = S.tw.length || Math.abs(S.tx - S.mx) + Math.abs(S.ty - S.my) > 0.004 || S.cur?.st.pk || (S.cur?.big && !S.cur.sum), tick = Math.floor(S.t / 125); if (live || tick !== S.tick) { S.tick = tick; draw(); S.was9 = live; } else S.was9 = false;
  };

  /* ── the small pictures of the end, taken from the pages themselves ── */
  const layoutUp = (list) => {
    const { W, u } = S, n = list.length, rows = [], per = n < 5 ? Math.min(n, 2) : 3, rn = Math.ceil(n / per), gap = 13 * u, top = S.top - S.H / 2, hT = S.bot - S.top, rh = Math.min((hT - gap * (rn - 1)) / rn, W * 0.62), t0 = top + (hT - rh * rn - gap * (rn - 1)) / 2, out = new Array(n), wt = (x) => (x.h ? [0.98, 1.06, 1.22, 1.28, 1.34][RK[rar(x)]] : 0.88); let at0 = 0;
    for (let i = 0; i < rn; i++) { const k = Math.ceil((n - at0) / (rn - i)); rows.push(Array.from({ length: k }, (_, j) => at0 + j)); at0 += k; }
    rows.forEach((ids, j) => { const t = t0 + j * (rh + gap), l = -W / 2 + 10, q = [[l, t], [-l, t], [-l, t + rh], [l, t + rh]]; (ids.length > 1 ? cutV(q, ids.map((i) => wt(list[i])), gap, (i) => ((i + j) % 2 ? -1 : 1) * 11 * u) : [q]).forEach((c, k) => { out[ids[k]] = { q: c, O: outer(c), I: inner(c) }; }); });
    return out;
  };
  const layout = (list) => {
    if (S.tall) return layoutUp(list);
    const { W, H, u } = S, n = list.length, top = Math.max(84, 96 * u + 4), bot = H - 72 - 100, box = [[-W / 2 + 56 * u, top - H / 2], [W / 2 - 56 * u, top - H / 2], [W / 2 - 56 * u, bot - H / 2], [-W / 2 + 56 * u, bot - H / 2]], gap = 16 * u, out = new Array(n), both = (h) => { const [, l, r] = meta(h); return l > 0.012 && r > 0.012; }, wt = (x) => (x.h ? (RK[rar(x)] < 2 && both(x.h) ? 0.9 : [0.96, 1.08, 1.34, 1.42, 1.5][RK[rar(x)]]) : 0.8); // (a picture cut on both sides gets a narrower place, which it can fill)
    const half = Math.ceil(n / 2), rows = n < 5 ? [[...Array(n).keys()]] : [[...Array(half).keys()], [...Array(n - half).keys()].map((i) => i + half)], hT = box[3][1] - box[0][1], rh = (hT - gap * (rows.length - 1)) / rows.length;
    rows.forEach((ids, j) => { const t = box[0][1] + j * (rh + gap), q = [[box[0][0], t], [box[1][0], t], [box[1][0], t + rh], [box[0][0], t + rh]]; cutV(q, ids.map((i) => wt(list[i])), gap, (i) => ((i + j) % 2 ? -1 : 1) * 15 * u).forEach((c, k) => { out[ids[k]] = { q: c, O: outer(c), I: inner(c) }; }); });
    return out;
  };
  const fin = (P) => { const s = P.st, { u } = S; P.sp.forEach((c) => Object.assign(c.s, { ink: 1, glow: 0, lin: 0.25, slide: 0, push: 1, draw: 1, hot: 0, z: 2.4, la: 0 })); Object.assign(s, { flood: 1, fpen: 0, fink: 1, fcol: 1, ghost: 0, fk: 1, fdy: 0, figA: 1, sh: 1, la: 1, nk: 1, dim: P.big ? 0.22 : 0, sf: SF, draw: 1 }); if (P.f) { s.zl = P.f.zl; s.zr = P.f.zr; if (P.big) side(P, false); } if (P.big) Object.assign(s, { hr: S.hr, hw: 0.5, bz: -190 * u }); };
  const snap = (P) => {
    const c = S.L[P.i]; if (!c || !P.ok || P.gone || S.sn[P.i] || S.n === 1) return; const { W, H, k } = S, ar = c.O.w / c.O.h, s = P.st; let rw, rh, x = 0, y = 0;
    if (P.h && S.tall) { // upright: head and shoulders, as large as the panel is wide
      rh = P.f.hh * 1.66; rw = rh * ar; if (rw > W * 0.97) { rw = W * 0.97; rh = rw / ar; } x = clamp((P.f.mx + P.f.hx) / 2 + W / 2 - rw / 2, 0, W - rw); y = clamp(P.f.hy + H / 2 - rh * 0.435, P.f.ct ? Math.max(P.fr.slot[0][1], P.fr.slot[1][1]) + H / 2 + 3 : 0, H - rh);
      if (!P.big) { const q = boxQ(W * 1.3, H * 1.3); setQ(P.burst, q); setR(P.burst, q[0][0], q[0][1], W * 1.3, H * 1.3); P.burst.uniforms.uSpan.value = Math.hypot(rw, rh) * 0.72; setQ(P.fig, q); P.plain = true; }
    } else if (P.h) { rh = Math.min(H, Math.max(P.f.hh * 1.75, H * 0.8)); rw = rh * ar; { const e = rw * 0.05, lo = P.f.h1 + e - rw / 2, hi = P.f.h0 - e + rw / 2, c = lo < hi ? clamp((P.f.mx + P.f.hx) / 2, lo, hi) : P.f.hx; x = clamp(c, -W / 2 + rw / 2, W / 2 - rw / 2) + W / 2 - rw / 2; } if (!P.big) { const z = (S.Z / (S.Z - P.f.zl)), a = P.f.x * z + W / 2, b = (P.f.x + P.f.w) * z + W / 2; { // a side the picture itself cuts stays outside the small panel, and the figure in its middle: a wide panel looks closer instead of showing where the picture ends
        const c0 = x + rw / 2, hh = P.f.hh, two = P.f.cl && P.f.cr; let mw = rw; if (P.f.cr) mw = Math.min(mw, 2 * (b - 8 - c0)); if (P.f.cl) mw = Math.min(mw, 2 * (c0 - a - 8)); mw = Math.max(mw, Math.min(rh, hh * 1.45) * ar); if (two) mw = Math.max(Math.min(mw, b - a - 16), Math.min(rh, hh * 1.16) * ar);
        if (mw < rw) { rw = mw; rh = rw / ar; x = c0 - rw / 2; y = clamp(P.f.hy + H / 2 - rh * 0.45, 0, H - rh); }
        if (P.f.cr) x = Math.min(x, b - rw - 8); if (P.f.cl) x = Math.max(x, a + 8); } const q = boxQ(W * 1.3, H * 1.3); setQ(P.burst, q); setR(P.burst, q[0][0], q[0][1], W * 1.3, H * 1.3); P.burst.uniforms.uSpan.value = Math.hypot(rw, rh) * 0.72; setQ(P.fig, q); P.plain = true; } } else { rw = P.wr.w * 1.22; rh = rw / ar; if (rh < P.wr.h * 1.16) { rh = P.wr.h * 1.16; rw = rh * ar; } x = W / 2 - rw / 2; y = H / 2 - rh * 0.47; if (S.tall) { rh = Math.max(rh, P.wr.h * 1.9); rw = rh * ar; x = W / 2 - rw / 2; y = H / 2 - rh * 0.355; } const q = boxQ(rw * 1.3, rh * 1.3); setQ(P.burst, q); setR(P.burst, q[0][0], q[0][1], rw * 1.3, rh * 1.3); P.burst.uniforms.uSpan.value = Math.hypot(rw, rh) * 0.62; s.sf = 2.4; }
    const t = new T.WebGLMultisampleRenderTarget(Math.round(c.O.w * k), Math.round(c.O.h * k), { format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); t.samples = 4;
    const keep = { mx: S.mx, my: S.my, la: s.la, cu: s.cu, dz: P.dz, v: [...S.pages].map((q) => [q, q.grp.visible]) }; S.mx = S.my = 0; if (P.h) s.la = 0; s.cu = 0; P.dz = 0; for (const q of S.pages) q.grp.visible = q === P; S.dm.visible = false; const p0 = P.grp.position.clone(); P.grp.position.set(0, 0, 0); paint(P, true); look(HOME); cam.setViewOffset(W, H, x, y, rw, rh); R.setRenderTarget(t); R.setClearColor(0x08090d, 1); R.clear(); R.render(scene, cam); R.setRenderTarget(null); cam.clearViewOffset(); if (P.plain) { P.plain = false; const O = outer(P.fr.slot); setQ(P.burst, P.fr.slot); setR(P.burst, O.l - 8 * S.u, O.t - 8 * S.u, O.w + 16 * S.u, O.h + 16 * S.u); P.burst.uniforms.uSpan.value = Math.hypot(O.w, O.h) / 2; side(P, true); }
    Object.assign(S, { mx: keep.mx, my: keep.my }); s.la = keep.la; s.cu = keep.cu; P.dz = keep.dz; P.grp.position.copy(p0); keep.v.forEach(([q, v]) => { q.grp.visible = v; }); S.dm.visible = true; S.sn[P.i] = t; S.sumP?.fill(P.i);
  };
  const summary = () => {
    const P = base(S.n, true); P.sum = true; P.sm.visible = false; P.ok = true; P.cells = S.list.map((x, i) => { const L = S.L[i], m = g.mSnap(), U = m.uniforms, r = rar(x), k = RK[r], { u } = S; setQ(m, L.q); setR(m, L.O.l - 50 * u, L.O.t - 50 * u, L.O.w + 100 * u, L.O.h + 110 * u); U.uBg.value.set(L.O.l, L.O.t, L.O.w, L.O.h); U.uC3.value = rgb(k ? HUE[r] : "#f4f5f8"); U.uBw.value = (k >= 2 ? 8 : k ? 6 : 4.5) * u; return { i, m, o: P.put(m, 2 + i * 0.01), s: { z: 0, hov: 0, a: 0 } }; });
    P.fill = (i) => { const c = P.cells[i]; if (!S.sn[i] || c.full) return; c.full = true; c.m.uniforms.t.value = S.sn[i].texture; if (P.shown) { c.s.z = 120 * S.u; tw(c.s, { a: 1 }, 110, LN); tw(c.s, { z: 0 }, 340, EX); } else c.s.a = 1; }; S.list.forEach((_, i) => P.fill(i)); S.sumP = P; return P;
  };
  /** The pages that «Skip» passed over: made out of sight, photographed, thrown away. */
  const work = () => { const me = S, left = () => { for (let i = 0; i < me.n; i++) if (!me.sn[i] && me.cur?.i !== i && me.old?.i !== i && !me.tried?.has(i) && (me.jumpAll || i < me.passed)) return i; return -1; }; return (me.working ??= (async () => { await null; me.tried = new Set(); for (let i = left(); i >= 0 && S === me && !me.dead; i = left()) { me.tried.add(i); const nx = me.nxt?.i === i && me.nxt.ok ? me.nxt : null, P = nx ?? await page(i, true); if (S !== me || me.dead) return; if (P.ok) { fin(P); snap(P); } if (nx) me.nxt = null; gone(P); await sleep(0); } me.working = null; })()); };

  /* ── what is written ── */
  const say = (t) => { S.key.querySelector("span").textContent = t; S.key.classList.toggle("is-on", !!t); };
  const count = (i) => { S.no9.textContent = S.n > 1 && i >= 0 && i < S.n ? `${i + 1} / ${S.n}` : ""; };
  const plate = (P) => {
    const { x, h, r } = P, el = S.who; count(P.i); el.style.setProperty("--rc", HUE[r]);
    const tag = x.admin ? "Only for show" : x.it ? "In your bag" : x.dust ? "Star dust" : x.isNew ? (h.relic180 ? "New relic" : "New hero") : x.copy ? "One more copy" : x.coin ? `A copy: +${x.coinN ?? 1} coin` : "A copy";
    el.style.setProperty("--nt", `${(S.H / 2 - (P.wr.y * S.Z) / (S.Z - 100 * S.u)).toFixed(0)}px`); el.innerHTML = `<p class="u9-r">${LOGO[r] && h ? `<img src="${LOGO[r]}${S.W * (window.devicePixelRatio || 1) > 1500 ? "" : "-m"}.webp" alt="${r}">` : ""}</p><p class="u9-l"><span class="u9-t${x.isNew ? " is-new" : ""}">${tag}</span>${h ? `${h.relic180 ? `<span>${esc(h.epithet)}</span>` : `<span class="t9-w-e"><img src="art/ui/el-${h.attr}.webp" alt="">${esc(S.o.element(h))} ${esc(h.role ?? "")}</span><span>${esc(h.epithet)}</span>`}` : `<span>${esc(x.it?.bname ?? x.it?.name ?? "Star dust")}</span>`}</p>`;
    el.classList.toggle("is-gear", !h); el.classList.add("is-on"); S.live.textContent = h ? `${h.name}, ${h.rarity}. ${tag}. ${P.i + 1} of ${S.n}.` : `${x.it?.name ?? "Star dust"}. ${P.i + 1} of ${S.n}.`;
    const E = "cubic-bezier(0.16, 1, 0.3, 1)"; el.querySelector(".u9-r img")?.animate([{ opacity: 0, transform: "scale(1.7) rotate(6deg)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 130, easing: E, fill: "backwards" }); el.querySelectorAll("p > span").forEach((e, i) => e.animate([{ opacity: 0, transform: `translateX(-40px)` }, { opacity: 1, transform: "none" }], { duration: 340, delay: 220 + i * 60, easing: E, fill: "backwards" }));
  };
  const name = (P, px = 7) => { const s = P.st, me = S; s.la = 1; s.nk = 1.75; s.nz = undefined; tw(s, { nk: 1 }, 270, EX); wait(110).then(() => S === me && !S.skip && quake(px, 260)); plate(P); };

  /* ══ a common page: the moves are already there, the hero is inked and takes colour ══ */
  const plain = async (P) => {
    const s = P.st, { fx } = S; if (!P.h) { tw(s, { flood: 1 }, 380, LN); await wait(70); s.nk = 1.9; name(P, P.k ? 12 : 8); await wait(P.k ? 520 : 330); return; }
    P.sp.forEach((c, j) => { c.s.slide = 0.7; tw(c.s, { ink: 1 }, P.k ? 340 : 300, LN, j * (P.k ? 120 : 60)); tw(c.s, { slide: 0 }, 620, EX, j * (P.k ? 120 : 60)); }); s.zl = P.f.zl; s.zr = P.f.zr; s.fk = 1.07; s.fpen = 1; tw(s, { fk: 1 }, 900, EX); tw(s, { fink: 1 }, P.k ? 460 : 340, LN, P.k ? 200 : 40); tw(s, { fpen: 0 }, 300, LN, 260); tw(s, { sh: 1 }, 400, LN, 260);
    tw(s, { flood: 1 }, P.k ? 560 : 440, LN, P.k ? 460 : 150); tw(s, { fcol: 1 }, P.k ? 620 : 460, LN, P.k ? 540 : 230); await wait(P.k ? 500 : 400); if (P.k) { quake(11, 380); Object.assign(fx, { zx: 0.5, zy: 0.36, zoom: 0.16 }); tw(fx, { zoom: 0 }, 420); await wait(240); }
    name(P, P.k ? 9 : 5); await wait(P.k ? 620 : 380);
  };

  /* ══ from SSR up ══ */
  /** How near a move is seen: upright until it fills the screen; never past its picture's own pixels. */
  const nearOf = (c) => Math.min(S.tall ? (c.side ? clamp((S.W * 0.86) / c.O.w, 1.3, 2.7) : 1.2) : c.ult ? (c.tall ? 1.3 : 1.42) : 1.56, (cap(c.px) / c.p.w) * 0.99);
  const beat = async (P, c, j) => {
    const { u, c: C } = S, s = c.s, O = c.O, near = nearOf(c), me = S, up = S.tall && c.side ? Math.max(O.y, (S.H / near) * 0.4 - S.H / 2) : 0, y0 = up ? up + O.h * 0.06 : c.tall ? O.y + O.h * 0.1 : O.y + O.h * 0.05, y1 = up ? up - O.h * 0.04 : c.tall ? O.y - O.h * 0.115 : O.y - O.h * 0.03, rz = (S.tall ? 0.7 : 1) * [-0.045, 0.04, -0.035, 0.05, 0.02][j % 5];
    tw(C, { x: O.x * 0.97, y: y0, s: near, rz, ry: c.side * -0.07, rx: 0.03 }, j ? 340 : 520, IO); await wait(j ? 215 : 380); if (S !== me) return;
    // the blow: the panel falls on the page from above, ink runs over it
    P.sheet.uniforms.uRc.value.set(O.x, O.y, j * 5.3 + P.i, Math.hypot(S.W, S.H) * 0.62); wait(120).then(() => { if (S === me) { P.st.ray = 0; tw(P.st, { ray: 1 }, c.ult ? 900 : 640, LN); } });
    Object.assign(s, { z: 230 * u, slide: 1, push: 1.2, lin: 1, draw: 1, glow: 0.85 }); tw(s, { z: 2.4 }, 170, EI); tw(s, { ink: 1 }, c.ult ? 230 : 250, LN, 40); tw(s, { slide: 0 }, 760, EX, 60); tw(s, { push: 1 }, 820, EX, 60); tw(s, { glow: 0 }, 260, EO, 120); await wait(165); if (S !== me) return;
    quake(c.ult ? 24 : 14, c.ult ? 520 : 380); Object.assign(S.fx, { zx: 0.5, zy: 0.42, zoom: c.ult ? 0.3 : 0.14 }); tw(S.fx, { zoom: 0 }, 420); if (c.ult) { S.fx.imp = 1; tw(S.fx, { imp: 0 }, 1, LN, 70); } tw(s, { hot: 0 }, 500, LN, 200);
    tw(C, { y: y1, s: near * 1.035, rz: rz * 0.4 }, c.ult ? 1150 : 900, EO, 40); await wait(150); if (S !== me) return;
    if (c.w) { s.la = 1; s.wk = 1.8; tw(s, { wk: 1 }, 240, EX); } tw(s, { lin: 0.45 }, 700); await wait(c.ult ? 900 : 640);
  };
  const star = async (P) => {
    const me = S, { u, c, fx, ctx } = S, s = P.st, ok = () => S === me && !S.dead; document.documentElement.dataset.t9 = "star"; s.sf = 1.9; fx.look = 0;
    // 1 · a black page, and only the frames of what is missing
    tw(fx, { vig: 0.5 }, 300); P.sp.forEach((q, j) => tw(q.s, { draw: 1 }, 460, IO, j * 90)); if (P.empty) tw(s, { draw: 1 }, 460, IO, 270); tw(c, { s: 1.05 }, 700, LN); await wait(560); if (!ok()) return;
    // 2 · the moves, one by one
    for (const [j, q] of P.sp.entries()) { await beat(P, q, j); if (!ok()) return; }
    // 3 · you step back: everything is there but one
    tw(c, { ...HOME }, 620, IO); await wait(430); if (!ok()) return; const F = P.f; side(P, true);
    P.sp.forEach((q) => { tw(q.s, { la: 0 }, 240, LN); if (!q.side) tw(q.s, { dim: 0.86 }, 420, LN); }); Object.assign(s, { zl: 4 * u, zr: 4 * u, fk: 0.97 }); tw(s, { ghost: 1 }, 260, LN); tw(s, { fk: 1 }, 800, LN); tw(c, { s: 1.045 }, 760, LN); quake(4, 700); await wait(P.k > 2 ? 760 : 580); if (!ok()) return;
    s.sf = SF; s.hr = 2 * u; s.hw = 0.001; tw(s, { hw: 1.25 }, 190, EI); tw(fx, { quake: 9 * u }, 190, EI); await wait(190); if (!ok()) return;
    // 4 · the paper is torn from below, and they come out in colour
    ctx.calm(); S.fast = 1; side(P, false); P.sp.forEach((q) => { tw(q.s, { la: 0 }, 90, LN); q.s.lin = 1; tw(q.s, { lin: 0.25 }, 1400, EO); });
    Object.assign(s, { ghost: 0, fpen: 0, fink: 1, fcol: 0, zl: -70 * u, zr: -70 * u, bz: -190 * u, flood: 1, fk: 0.86, sh: 0, hr: 120 * u, hw: 1 }); Object.assign(fx, { zx: clamp(0.5 + F.hx / S.W, 0.3, 0.7), zy: S.tall ? clamp(0.5 + F.hy / S.H, 0.3, 0.6) : 0.36, zoom: 0.4, imp: 1 }); tw(fx, { zoom: 0 }, 520, EO); tw(fx, { imp: 0 }, 1, LN, 90); quake([0, 0, 20, 26, 34][P.k], 700);
    const full = S.hr; tw(s, { hr: full * 0.78 }, 150, EX).then(() => ok() && tw(s, { hr: full }, 460, BK)); tw(c, { s: 1.09, rz: 0.012 }, 130, EO).then(() => ok() && tw(c, { ...HOME }, 820, IO)); await wait(130); if (!ok()) return;
    tw(s, { zl: F.zl, zr: F.zr }, 420, EO); tw(s, { fk: 1.035 }, 260, EX).then(() => ok() && tw(s, { fk: 1 }, 520, IO)); tw(s, { fcol: 1 }, 620, LN, 60); tw(s, { sh: 1 }, 300, LN, 200); tw(s, { hw: 0.5 }, 620, EO, 200); tw(s, { dim: 0.22 }, 700, LN, 160); tw(fx, { vig: 0.3 }, 700); await wait(470); if (!ok()) return;
    name(P, 13); await wait(620); if (!ok()) return; s.gl = 0.01; tw(s, { gl: 1 }, 760, LN).then(() => { s.gl = 0; }); tw(c, { s: 1.022 }, 7000, EO); await wait(240);
  };

  /* ══ the page is turned ══ */
  const corner = (ca) => (S.W * SF * Math.cos(ca) + S.H * SF * Math.abs(Math.sin(ca))) / 2;
  const peek = () => { const P = S.cur, s = P.st, { u } = S; if (!S.nxt?.ok || s.cu || S.auto || S.old) return; S.nxt.dz = 240 * u; Object.assign(s, { cu: 1, ca: -0.7, cr: 54 * u, cx: corner(-0.7) + 6 * u, pk: 0 }); tw(s, { cx: corner(-0.7) - 236 * u }, 620, EO); tw(s, { pk: 1 }, 700, LN, 500); };
  const turn = async (N) => {
    const me = S, P = S.cur, s = P.st, { u, c, fx } = S, ok = () => S === me && !S.dead; snap(P); S.who.classList.remove("is-on"); say(""); document.documentElement.dataset.t9 = N.big ? "star" : "draw";
    if (!s.cu) Object.assign(s, { cu: 1, ca: -0.7, cr: 54 * u, cx: corner(-0.7) + 6 * u }); s.pk = 0; N.dz = 240 * u; N.st.sf = SF; S.old = P; S.cur = N; S.nxt = null; S.no = N.i; count(N.i);
    tw(fx, { look: 0 }, 160); tw(c, { ...HOME }, 260, EO); tw(fx, { vig: 0.22 }, 300); if (P.fig) { P.fig.uniforms.uSh.value = 0; tw(s, { zl: P.big && P.f.cl ? -7 * u : 4, zr: P.big && P.f.cr ? -7 * u : 4, sh: 0, bz: P.big ? -3 : 2, hw: P.big ? 0.02 : 0, fk: P.f.w ? s.fk : 1 }, 130, EO); } s.nz = 100 * u; tw(s, { nz: 6 }, 130, EO);
    const ms = N.big ? 1020 : N.sum ? 820 : 660, ca = -0.2, r = 210 * u, end = -corner(ca) - r * 1.3; tw(s, { ca, cr: r }, ms * 0.8, IQ); const all = tw(s, { cx: end }, ms, N.big ? IO : IQ); await (N.big ? all : wait(ms * 0.6)); if (!ok()) return;
    const swap = () => { if (!ok() || S.old !== P) return; S.old = null; gone(P); tw(N, { dz: 0 }, 240, IO); }; if (N.big) swap(); else all.then(swap);
  };
  /** The page after this one is made while you look at this one. */
  const ahead = (i) => { if (i >= S.n || S.nxt?.i === i) return; const me = S, P = { i, wait: null }; S.want = new Set(S.list[i]?.h ? [key9("h", S.list[i].h.art), ...kit(S.list[i].h).map((c) => c.key)] : []); P.wait = page(i).then((q) => { if (S !== me || me.dead) return null; if (me.nxt === P) me.nxt = q; P.page = q; return q; }); S.nxt = P; return P; };
  const next = async (i) => { const me = S; let q = S.nxt; if (q && q.i !== i) { const z = q; S.nxt = null; Promise.resolve(z.wait ?? z).then((p) => { if (S === me && p && p !== S.cur) { if (S.sn[p.i] === undefined && p.ok && p.i < S.passed) { fin(p); snap(p); } gone(p); } }); q = null; } q ??= ahead(i); return q.wait ? await q.wait : q; };

  /* ══ your hand ══ */
  const HOLD = (P) => (!P ? 900 : [620, 1050, 2600, 3000, 3400][P.k] * (P.h ? 1 : 0.8));
  const hurry = () => { S.ctx.fast(); S.fast = 1.9; };
  const reading = async () => {
    const me = S, ok = () => S === me && !S.dead;
    for (;;) {
      // a page is finished: it waits for you (or, on Auto, for a while)
      const last = S.no >= S.n - 1; S.busy = false; if (S.jump == null) {
        tw(S.fx, { look: 1 }, 600); if (!last) wait(S.no < 0 ? 60 : 420).then(() => { if (ok() && !S.busy) peek(); }); if (S.n > 1 || S.no < 0) say(`${S.tall ? "Tap" : "Click"} ${last ? "to see them all" : "to turn the page"}`);
        await new Promise((go) => { S.go = go; if (S.auto || (last && S.n === 1)) wait(last && S.n === 1 ? 1500 : HOLD(S.cur.x ? S.cur : null)).then(() => { if (S === me && (S.auto || S.n === 1)) go(); }); }); if (!ok()) return; S.go = null;
      }
      S.busy = true; const j = S.jump ?? S.no + 1; S.jump = null; if (last && j >= S.n && S.n === 1) break;
      if (j >= S.n) { S.passed = S.n; S.jumpAll = true; const P = S.sumP ?? summary(); if (S.sn.filter(Boolean).length < S.n - 1) { snap(S.cur); work(); await sleep(0); } if (!ok()) return; S.o.skipOff(); S.o.acts([]); await turn(P); break; }
      if (j > S.no + 1) S.passed = Math.max(S.passed, j);
      const N = await next(j); if (!ok() || !N) return; if (!N.ok) { gone(N); continue; }
      await turn(N); if (!ok()) return; const nx = wait(N.big ? 5200 : 200).then(() => ok() && S.cur === N && ahead(j + 1)); await (N.big ? star(N) : plain(N)); if (!ok()) return; if (S.skip) { flush(); fin(N); } S.ctx.calm(); S.fast = 1; if (!S.nxt) ahead(j + 1); void nx; if (S.passed) work();
    }
    S.busy = true; await finish(); S?.done9?.();
  };
  const hand = (ctx) => new Promise((done) => {
    const me = S; if (!S || S.lost) { done("lost"); return; } S.done9 = done;
    const push = () => { if (S !== me || S.over) return; if (S.busy) hurry(); else S.go?.(); };
    S.push = push; ctx.flow.tap = ctx.flow.stage = push;
    ctx.flow.all = () => { if (S !== me || S.over) return; S.auto = !S.auto; S.o.acts([[S.auto ? "Auto: on" : "Auto", "all", S.auto ? "" : "gm-btn--ghost"]]); if (S.auto && !S.busy) { const P = S.cur, n = S.no; wait(HOLD(P.x ? P : null) * 0.6).then(() => { if (S === me && S.auto && S.no === n && !S.busy) S.go?.(); }); } };
    // «Skip» goes to the next one worth waiting for, or to the end
    ctx.flow.skip = async () => {
      if (S !== me || S.over || S.skip) return; let j = S.list.findIndex((x, i) => i > S.no && x.h && RK[rar(x)] >= 2); if (j < 0) j = S.n; S.jump = j; if (j >= S.n) { S.over = true; S.o.skipOff(); S.o.acts([]); }
      if (!S.busy) { S.go?.(); return; } S.skip = true; for (let i = 0; i < 80 && S === me && S.busy && S.jump === j; i++) { flush(); await sleep(0); } if (S === me) S.skip = false;
    };
    reading();
  });

  /* ══ the first sheet comes down: a page of lines that run to a point where there is nothing yet ══ */
  const cover = () => {
    const { W, H, u, list } = S, P = base(-1, false), best = Math.max(...list.map((x) => (x.h ? RK[rar(x)] : 0))), r = S.n > 1 && best >= 2 ? ["R", "SR", "SSR", "UR", "LR"][best] : "R", m = burst(P, "R", boxQ(W - 40 * u, H - 40 * u), true); P.ok = true; P.k = 0; P.fr = { slot: null }; P.tell = r;
    m.uniforms.uSpan.value = Math.hypot(W, H) * 0.4; m.uniforms.uSeed.value = 3.3; return P;
  };
  /** The phone's «Light» version: the same pages with fewer points. */
  const MODE9 = () => !!window.__light196;
  const open = async (ctx, list, o) => {
    if (S) close(); if (!start3()) return null;
    const root = ctx.root, tel = !window.T208?.on && !!window.TEL199?.on, box = tel ? root.closest(".gm-stage") : null, fit9 = () => { const b = box.getBoundingClientRect(); root.style.cssText = `--l9:${b.left}px;--t9:${b.top}px;--w9:${b.width}px;--h9:${b.height}px`; }, edge = { top: 0, bot: 0, sb: 0 };
    if (tel) { // the whole screen of the phone; what its own edges and the game's two bars take is read from them
      fit9(); root.classList.add("is-tel9"); const b = box.getBoundingClientRect(), hud = box.parentElement?.querySelector(".gm-hud"), nav = box.querySelector(".n199"), p = document.createElement("i"); p.className = "u9-edge"; root.append(p); edge.sb = parseFloat(getComputedStyle(p).paddingBottom) || 0; p.remove();
      edge.top = Math.max(60, (hud?.getBoundingClientRect().bottom ?? 0) - b.top + 10); edge.bot = b.height - (nav?.offsetHeight || 66 + edge.sb) - (list.length > 1 ? (b.width < 428 ? 168 : 142) : 126);
    }
    const W = root.clientWidth, H = root.clientHeight, tall = tel && H > W * 1.2;
    if (tel && !tall) { root.classList.remove("is-tel9"); root.style.cssText = ""; return null; }
    const u9 = tall ? Math.min(W / 900, H / 1700) : Math.min(W / 2540, H / 1318), sh9 = (1 - TOP9) * (H - 26 * u9), hr9 = tall ? sh9 * 0.46 : 470 * u9 * HA;
    S = { ctx, o, W, H, tall, tel, fit9, ...edge, light: tall && MODE9(), hy: tall ? H / 2 - 13 * u9 - sh9 * 0.455 : 0, hr: hr9, ha: tall ? hr9 / (W * 0.47) : HA, u: u9, list, n: list.length, tw: [], t: 0, drawn: 0, mx: 0, my: 0, tx: 0, ty: 0, c: { ...HOME }, pages: new Set(), sn: [], no: -1, passed: 0, cur: null, old: null, nxt: null, busy: true, auto: false, fx: { quake: 0, zoom: 0, zx: 0.5, zy: 0.5, imp: 0, vig: 0.22, sheet: 0, look: 0 } };
    scene = new T.Scene(); G.uK.value = S.u; G.uPg.value.set(W * SF, H * SF); const { u } = S, me = S;
    S.el = document.createElement("div"); S.el.className = "t9 u9"; S.caps = document.createElement("div"); S.caps.className = "t9-caps is-away"; S.who = document.createElement("div"); S.who.className = "u9-who";
    S.key = document.createElement("button"); S.key.type = "button"; S.key.className = "u9-key"; S.key.innerHTML = "<span></span>"; S.no9 = document.createElement("p"); S.no9.className = "u9-no"; S.live = document.createElement("p"); S.live.className = "u9-live"; S.live.setAttribute("aria-live", "polite");
    S.el.append(cv, S.caps, S.who, S.no9, S.key, S.live); root.append(S.el); root.classList.add("is-t9", "is-u9"); S.key.addEventListener("click", (e) => { e.stopPropagation(); S?.push?.(); });
    S.move = (e) => { if (!S) return; const r = S.el.getBoundingClientRect(); S.tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1); S.ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1); }; root.addEventListener("pointermove", S.move);
    S.ro = new ResizeObserver(() => { if (S !== me) return; if (S.tel) S.fit9(); const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return; const k = Math.min(w / W, h / H); S.el.style.cssText = w === W && h === H ? "" : `right:auto;bottom:auto;width:${W}px;height:${H}px;left:${((w - W * k) / 2).toFixed(1)}px;top:${((h - H * k) / 2).toFixed(1)}px;transform-origin:0 0;transform:scale(${k.toFixed(4)})`; root.classList.toggle("is-fit9", w !== W || h !== H); }); S.ro.observe(root); if (box) S.ro.observe(box);
    size(); S.L = layout(list); S.desk = g.mDesk(); setR(S.desk, -W * 1.5, -H * 1.5, W * 3, H * 3); Object.assign(S.desk.uniforms.uFlat, {}); S.desk.uniforms.uFlat = { value: 1 }; S.desk.uniforms.uLift.value = -330 * u; S.desk.uniforms.uR2.value.set(W * 3, H * 3); S.dm = new T.Mesh(g.geo, S.desk); S.dm.frustumCulled = false; scene.add(S.dm);
    const dk = await pic("desk"); if (S !== me) return null; if (dk) { S.desk.uniforms.t.value = dk; S.desk.uniforms.uA.value = dk.sz[0] / dk.sz[1]; }
    if (DISK) { const all = await Promise.all([...new Set(list.filter((x) => x.h).map((x) => key9("h", x.h.art)))].slice(0, 12).map((k) => (/^(data|blob):/.test(WAY.get(k)) ? "x" : has9(k)))); if (S !== me || all.includes(false)) return null; }
    const P = (S.cur = cover()), first = ahead(0); await Promise.race([first.wait, sleep(1200)]); if (S !== me || S.dead) return null;
    // every kind of drawing is prepared once out of sight, so no page waits for the graphics chip later
    { const Z = base(-9, true), q = boxQ(200, 200); for (const m of [g.mSpell(), g.mBurst(), g.mFig(), g.mSnap()]) { setQ(m, q); setR(m, -100, -100, 200, 200); if (m.uniforms.uGhost) Object.assign(m, g.FRONT); Z.put(m, 3); } Z.grp.visible = P.grp.visible = true; look(HOME); R.setRenderTarget(rtA); R.render(scene, cam); R.setRenderTarget(null); gone(Z); }
    const slots = buttons(); const s = P.st, c = S.c, W0 = { x: 760 * u, y: 1750 * u, z: 620 * u, rx: -0.75, ry: 0.32, rz: -0.42 };
    P.lay = W0; s.bend = 0.0007 / u; Object.assign(c, { ...HOME, rx: 0.4, s: 0.62 }); document.documentElement.dataset.t9 = "draw"; S.el.classList.add("is-on"); S.raf = requestAnimationFrame(loop); wait(700).then(() => { if (S === me) S.on9 = true; });
    tw(S.fx, { sheet: 1 }, 700, EO, 120); tw(W0, { x: 0, y: 0 }, 860, EO); tw(W0, { z: 0 }, 920, IO); tw(W0, { rx: 0, ry: 0, rz: 0 }, 880, EO); tw(s, { bend: 0 }, 980, EO, 120); tw(c, { rx: 0.16, s: 0.9 }, 620, EO); await wait(610); if (S !== me) return null;
    wait(150).then(() => S === me && quake(6, 280)); tw(c, { ...HOME }, 760, IO); tw(s, { flood: 1 }, 700, LN, 160); await wait(620); if (S !== me) return null; P.lay = null;
    // from SSR up somewhere in the pages, the lines already know
    if (P.tell !== "R") { const B = BUR[P.tell], U = P.burst.uniforms; U.uC3.value = rgb(B[0]); U.uC4.value = rgb(B[1]); U.uC5.value = rgb(B[2]); U.uGold.value = P.tell === "LR" ? 1 : 0; s.flood = 0; tw(s, { flood: 1 }, 520, LN); quake(9, 420); await wait(300); if (S !== me) return null; }
    slots.t209 = true; slots.acts = S.n > 1 ? [["Auto", "all", "gm-btn--ghost"]] : []; if (S.n > 1) S.key.focus({ preventScroll: true }); return slots;
  };
  const buttons = () => S.list.map((x, i) => {
    const b = document.createElement("button"), { O, I, q } = S.L[i], r = rar(x), { u } = S; b.type = "button"; b.className = `sm8-c t9-p u9-p${RK[r] >= 2 && x.h ? " is-star" : ""}`; b.style.cssText = `left:${O.l}px;top:${O.t}px;width:${O.w}px;height:${O.h}px;--rc:${HUE[r]};--fs:${(S.tall ? clamp((I.w - 10) / (x.h ? ({ SSR: 4.6, SR: 3.7, R: 2.9 }[r] ?? 3.5) + 1.5 + 0.57 * Math.max(...x.h.name.split(" ").map((w) => w.length)) : 1.2 + 0.5 * (x.it?.bname ?? x.it?.name ?? "Star dust").length), x.h ? 9 : 10.5, 16) : clamp(I.w * 0.066, 14, 32) * Math.min(1, 9.5 / Math.max(...(x.h?.name ?? x.it?.bname ?? x.it?.name ?? "dust").split(" ").map((w) => w.length)))).toFixed(1)}px;--k9:${clamp(u * 1.2, 0.84, 1.2).toFixed(3)};--cr:${(O.r - Math.min(q[1][0], q[2][0]) + 16 * u).toFixed(1)}px;--cb:${(16 * u).toFixed(1)}px;--cl:${(Math.max(q[3][0], q[0][0]) - O.l + 16 * u).toFixed(1)}px`;
    b.style.clipPath = `polygon(${q.map(([a, c]) => `${(a - O.l).toFixed(1)}px ${(c - O.t).toFixed(1)}px`).join(",")})`;
    b.setAttribute("aria-label", x.h ? `${x.h.name}, ${x.h.rarity}${x.admin ? "" : x.isNew ? ", new" : x.copy ? ", a copy kept" : ", a copy"}` : `${x.it?.name ?? "Star dust"}, ${r}`);
    b.innerHTML = `<span class="t9-cap${x.h ? "" : " is-gear"}" style="left:${(Math.max(q[3][0], q[0][0]) - O.l + 16 * u).toFixed(1)}px;right:${(O.r - Math.min(q[1][0], q[2][0]) + 16 * u).toFixed(1)}px;bottom:${(16 * u).toFixed(1)}px">${x.h ? `${LOGO[r] ? `<img src="${LOGO[r]}-m.webp" alt="${r}">` : ""}<b>${esc(x.h.name)}</b>` : `<b>${esc(x.it?.bname ?? x.it?.name ?? "Star dust")}</b>`}</span>`;
    Object.assign(b, { _x: x, _i: i }); S.caps.append(b); b.addEventListener("pointerenter", () => { const c = S?.sumP?.cells[i]; if (c) tw(c.s, { hov: 1, z: 14 * u }, 180); }); b.addEventListener("pointerleave", () => { const c = S?.sumP?.cells[i]; if (c) tw(c.s, { hov: 0, z: 0 }, 240); }); return b;
  });

  /* ══ the end ══ */
  const finish = async () => {
    const me = S, { u, W, H } = S; S.over = true; S.ctx.flow = {}; say(""); S.o.acts([]); S.o.skipOff(); S.no9.textContent = ""; S.key.hidden = true;
    if (S.n === 1) { const top = S.tall ? S.top : 96 * u + 4, bot = S.tall ? S.bot : H - 72 - 96, s = Math.min((bot - top) / H, (W - (S.tall ? 24 : 72)) / W), P = S.cur; P.st.cu = 0; if (P.big && !S.tall) { const q = boxQ(1240 * u, H * SF - 4 * u); P.burst.uniforms.uPan.value = 1; P.burst.uniforms.uBw.value = 0; setQ(P.burst, q); setR(P.burst, q[0][0], q[0][1], 1240 * u, H * SF); tw(P.st, { bz: -5 * u }, 420); } if (P.big && S.tall) { const t = S.hy - S.hr * 1.3, q = [[13 * u - W / 2, t], [W / 2 - 13 * u, t], [W / 2 - 13 * u, H / 2 - 13 * u], [13 * u - W / 2, H / 2 - 13 * u]]; P.burst.uniforms.uPan.value = 1; P.burst.uniforms.uBw.value = 0; setQ(P.burst, q); setR(P.burst, q[0][0], t, W - 26 * u, q[2][1] - t); tw(P.st, { bz: -5 * u }, 420); } S.who.classList.remove("is-on"); document.documentElement.dataset.t9 = "end"; tw(S.fx, { look: 0 }, 300); await tw(S.c, { x: 0, y: -((top + bot) / 2 - H / 2) / s, s }, 900, IO); if (S !== me) return; const b = S.caps.firstElementChild; b.style.cssText += `;left:${-W / 2}px;top:${-H / 2}px;width:${W}px;height:${H}px;clip-path:none;--fs:30px;--cr:36px;--cb:30px;--cl:36px`; b.querySelector(".t9-cap").style.visibility = "hidden"; if (S.tall) b.classList.add("is-one9"); S.caps.classList.remove("is-away"); b.dataset.up = "1"; b.classList.add("is-up", "is-said"); S.o.said(b); S.el.classList.add("is-done"); return; }
    const P = S.cur; P.shown = true; P.cells.forEach((c, i) => { if (c.full) { c.s.z = 46 * u; tw(c.s, { z: 0 }, 460, BK, 90 + i * 34); } }); document.documentElement.dataset.t9 = "end"; await Promise.all([wait(420), work()]); if (S !== me) return; S.caps.classList.remove("is-away");
    for (const b of S.caps.children) { b.dataset.up = "1"; b.classList.add("is-up"); wait(b._i * 45).then(() => { if (S !== me) return; b.classList.add("is-said"); S.o.said(b); const c = b.querySelector(".sm8-chip"), n = b.querySelector(".t9-cap"), O = S.L[b._i].O; if (c && S.tall) { const h = S.list[b._i].h, t = h && head(h); c.classList.toggle("is-l9", !h || (t[0] + t[2]) / 2 >= midOf(h)); if (S.list[b._i].dust) c.style.display = "none"; } else if (c && n) { const l = n.lastElementChild; if (n.offsetLeft + l.offsetLeft + l.offsetWidth + 8 > O.w - parseFloat(b.style.getPropertyValue("--cr")) - c.offsetWidth) c.classList.add("is-up9"); b.style.setProperty("--ch", `${n.offsetHeight}px`); } }); }
    await wait(360); if (S !== me) return; S.el.classList.add("is-done");
  };
  const close = () => {
    if (!S) return; const s = S; S = null; s.dead = true; cancelAnimationFrame(s.raf); delete document.documentElement.dataset.t9; s.ro?.disconnect(); s.ctx.root.classList.remove("is-t9", "is-u9", "is-fit9", "is-tel9"); if (s.tel) s.ctx.root.style.cssText = ""; s.ctx.root.removeEventListener("pointermove", s.move);
    const el = s.el; el.classList.remove("is-on"); s.go?.(); for (const k of s.tw) k.ok(); setTimeout(() => { if (cv.parentNode === el) cv.remove(); el.remove(); }, 0);
    for (const P of [...s.pages]) { P.gone = true; for (const o of P.ms) { const t = o.material.uniforms.t?.value; if (t?.isCanvasTexture) t.dispose(); o.material.dispose(); } } for (const t of s.sn) t?.dispose(); for (const q of TX.values()) q.then((t) => t?.dispose()); TX.clear();
  };
  /* On a phone the programs of the graphics chip are made while the player looks at the summon’s page. Made at the first tap they held the phone
     still for a second. Each is handed to the chip and left alone until the chip says it is ready (asking sooner would stop everything and wait);
     only then Three.js gets it, as if it had made it. One of each stays, or it would be made again. */
  const KEPT = [], SKIP9 = ["compileShader", "attachShader", "bindAttribLocation", "linkProgram", "deleteProgram"]; let prep9 = null;
  const prep = () => (prep9 ??= (async () => {
    const rest = (ms = 30) => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(() => setTimeout(ok, ms), { timeout: 900 }) : setTimeout(ok, ms + 110))); await rest(900); if (S || !start3()) return; /* (after the page’s own entrance) */
    const gl = R.getContext(), par = gl.getExtension("KHR_parallel_shader_compile"), chk = R.debug.checkShaderErrors, one = (m) => { const sc = new T.Scene(); sc.add(new T.Mesh(g.geo, m)); R.compile(sc, qc); };
    const as = (o, f) => { Object.assign(gl, o); R.debug.checkShaderErrors = false; try { f(); } finally { for (const k of Object.keys(o)) delete gl[k]; R.debug.checkShaderErrors = chk; } };
    for (const mk of [g.mDesk, g.mSheet, g.mBurst, g.mSpell, () => Object.assign(g.mFig(), g.FRONT), g.mSnap, () => g.post.clone()]) {
      await rest(); if (S || !R) return; let p = null; const no = () => {};
      if (par) { as({ createProgram: () => (p = WebGL2RenderingContext.prototype.createProgram.call(gl)), getProgramParameter: () => 0, deleteProgram: no }, () => { const m = mk(); one(m); m.dispose(); });
        for (let i = 0; i < 160 && !S && R && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR); i++) await new Promise((ok) => setTimeout(ok, 50)); if (S || !R) return; }
      const m = mk(); if (p) as({ createProgram: () => p, ...Object.fromEntries(SKIP9.map((k) => [k, no])) }, () => one(m)); else one(m); KEPT.push(m);
    }
  })().catch(() => {}));
  return { open, hand, close, kept: () => KEPT.length, programs: () => R?.info.programs?.length ?? 0, on: () => !!(window.T208?.on || window.TEL199?.on), ok: () => start3(), warm: () => { if (!S) pic("desk"); if (!window.T208?.on && window.TEL199?.on) prep(); },
    /** One finished page at once, for the photos. */
    async still(i) { S.over = true; const P = await page(i); fin(P); if (S.nxt?.ok) gone(S.nxt); gone(S.cur); Object.assign(S, { old: null, nxt: null, cur: P, tw: [] }); S.c = { ...HOME }; say(""); document.documentElement.dataset.t9 = "star"; draw(); plate(P); },
    hold(on = true) { if (S) S.manual = on; }, step(ms) { for (let t = 0; t < ms; t += 16) step(Math.min(16, ms - t)); draw(); }, get s() { return S; } };
})();
})();
