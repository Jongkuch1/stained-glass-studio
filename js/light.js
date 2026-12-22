// WebGL 2 shaders: the glass, the stone room, the beams and the light on the floor.
"use strict";
/* ---------- renderer ---------- */
const VS=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0,1);}`;
const FS=`#version 300 es
precision highp float;precision highp int;out vec4 O;
uniform vec2 R,S,Hot;uniform vec4 V;uniform vec3 Lc;uniform float Room,Shape,Haze,Soft,Base;uniform sampler2D tC,tT,tL,tX;
const vec3 E=vec3(0,1.15,3.4);
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+37.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p),b=vec2(0);float d=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=g+.15+.7*h2(i+g)-f;float e=dot(r,r);if(e<d){d=e;b=r;}}return vec3(b,d);}
float sd(vec2 p){float m=.0;if(Shape>1.5){vec2 d=abs(p-S*.5)-S*.5+m;return length(max(d,0.))+min(max(d.x,d.y),0.);}
 if(Shape>.5)return length(p-S*.5)-S.x*.5+m;
 float w=S.x,y=.02+(w-.04)*.8660;float d;if(p.y>y)d=abs(p.x-w*.5)-w*.5;else d=max(length(p-vec2(w-.02,y)),length(p-vec2(.02,y)))-w+.02;
 return max(d,p.y-S.y);}
vec3 T(vec2 w,float lod){vec2 u=vec2(w.x+S.x*.5,Base+S.y-w.y)/S;vec2 e=smoothstep(vec2(-.06),vec2(.02),u)*smoothstep(vec2(1.06),vec2(.98),u);if(e.x*e.y<=0.)return vec3(0);return textureLod(tX,u,lod).rgb*e.x*e.y;}
vec3 glass(vec2 p){vec2 u=p/S;vec3 c=texture(tC,u).rgb;vec4 q=texture(tT,u);float ty=floor(q.r*4.+.5),a=q.g*6.283;vec2 o=p*mat2(cos(a),sin(a),-sin(a),cos(a))+q.gb*19.;
 float th=1.+.35*(q.b-.5),milk=.0,sp=1.;vec2 n=vec2(0);
 float w0=fbm(o*vec2(5.,9.));n=vec2(vn(o*14.)-.5,vn(o*14.+9.)-.5)*.1;th+=(w0-.45)*.8;
 if(ty<.5){vec3 b=vor(o*13.);float k=h1(floor(o*13.)+3.);float r=sqrt(b.z);if(k>.72)sp+=smoothstep(.09,.06,r)*.5-smoothstep(.12,.09,r)*smoothstep(.05,.09,r)*.7;}
 else if(ty<1.5){vec3 b=vor(o*30.);n+=b.xy*.42;sp+=(.32-b.z)*.7+dot(b.xy,vec2(-.5,-.7))*.55;}
 else if(ty<2.5){float f=fbm(o*vec2(3.,11.)+fbm(o*4.)*2.6);th+=(f-.47)*4.2;milk=smoothstep(.52,.78,f)*.2;}
 else if(ty<3.5){milk=.3+.2*fbm(o*6.);th=.75;n*=.1;}
 else{float s=sin(o.x*150.);n.x+=s*.3;sp+=s*.24+.1*cos(o.x*75.);}
 vec2 v=(p+n*.35-Hot*S);float r=dot(v,v);float dif=ty>2.5&&ty<3.5?.5:1.;
 float sun=exp(-r*26.*dif*dif)*5.*dif+exp(-r*4.)*1.+.3+.25*(1.-u.y);
 sun=mix(sun,1.15,Soft);sun=mix(1.25-.25*length(u-.5),sun,Room);
 vec3 lt=mix(vec3(1),Lc,Room);
 vec3 t=pow(max(c,.004),vec3(max(th,.6)));t=mix(t,(c*.6+.4)*dot(c,vec3(.35,.45,.2))*1.5+.05*c,milk);
 float edge=textureLod(tL,u,4.).r;return t*lt*sun*max(sp,.15)*(1.-.55*edge);}
vec3 stone(vec2 p,out float g){float r=floor(p.y/.3);p.x+=mod(r,2.)*.31+r*.07;vec2 i=vec2(floor(p.x/.62),r),f=vec2(fract(p.x/.62)*.62,fract(p.y/.3)*.3);vec2 e=min(f,vec2(.62,.3)-f);g=smoothstep(.002,.012,min(e.x,e.y)+.004*(vn(p*40.)-.5));
 return vec3(.46,.42,.42)*(.72+.28*h1(i+.5)+.5*(fbm(p*7.)-.5)+.12*(vn(p*90.)-.5))*mix(.45,1.,g);}
void main(){vec2 nd=gl_FragCoord.xy/R*2.-1.;vec2 q=V.xy+nd*V.zw;vec3 Q=vec3(q,0),rd=Q-E,col=vec3(0);float tH=1.;vec2 sl=vec2(-(Hot.x-.5)*1.9,-(.5+.8*(1.-Hot.y)));
 vec3 avg=textureLod(tX,vec2(.5),9.).rgb*Lc;float pw=1.+2.4*(1.-Soft);
 if(q.y>0.){vec2 p=vec2(q.x+S.x*.5,Base+S.y-q.y);float d=sd(p);
  if(d<0.){vec2 u=p/S,px=vec2(.0016)/S;float h=textureLod(tL,u,0.).r,cv=max(smoothstep(.12,.42,h),smoothstep(-.022,-.017,d));
   vec3 g=cv<1.?glass(p):vec3(0);
   float hx=textureLod(tL,u+vec2(px.x,0),1.).r-textureLod(tL,u-vec2(px.x,0),1.).r,hy=textureLod(tL,u+vec2(0,px.y),1.).r-textureLod(tL,u-vec2(0,px.y),1.).r;
   vec3 n=normalize(vec3(-hx,-hy,.42));float li=max(dot(n,normalize(vec3(-.5,-.75,.55))),0.);
   vec3 le=vec3(.13,.135,.15)*(.25+.55*li)+vec3(.5,.52,.56)*pow(li,14.)*.5;le*=mix(1.,.33,Room)*(.8+.4*vn(p*60.));
   vec3 hal=(textureLod(tX,u,3.).rgb*.16+textureLod(tX,u,5.).rgb*.2)*mix(vec3(1),Lc,Room);
   col=mix(g,le,cv)+hal*(cv*.55+.25);}
  else{float g;vec3 st=stone(q,g);float re=smoothstep(.115,.105,d);vec2 ge=vec2(sd(p+vec2(.01,0))-sd(p-vec2(.01,0)),sd(p+vec2(0,.01))-sd(p-vec2(0,.01)));vec2 u=clamp((p-normalize(ge+1e-5)*(d+.07))/S,.03,.97);
   vec3 near=(textureLod(tX,u,4.).rgb+textureLod(tX,u,6.).rgb)*mix(vec3(1),Lc,Room);
   col=st*(vec3(.075,.07,.085)*mix(1.,.5,Room)+avg*.55*exp(-q.y*.9)*pw*.22*Room+near*.3*exp(-d*7.));
   col=mix(col,(st*.4+.22)*(near*(1.-d*5.)*.95+.02),re);col*=1.-.55*smoothstep(.02,.0,abs(d-.115));}}
 else{tH=E.y/(E.y-q.y);vec3 P=E+rd*tH;vec2 f=P.xz;f.x+=floor(f.y/.55)*.37;vec2 id=floor(f/vec2(.8,.55)),c=fract(f/vec2(.8,.55))*vec2(.8,.55);vec2 e=min(c,vec2(.8,.55)-c);float g=smoothstep(.0,.012,min(e.x,e.y)-.003);
  vec3 st=vec3(.55,.5,.49)*(.75+.25*h1(id+3.)+.45*(fbm(P.xz*5.)-.5))*mix(.4,1.,g);
  vec2 w=P.xy-sl*P.z;float lod=1.2+P.z*.75+Soft*4.;vec3 L=(T(w,lod)*.75+T(w,lod+2.)*.35)*Lc*pw*1.5/(1.+P.z*.12);
  col=st*(vec3(.03,.028,.036)+avg*.22+L);
  float zr=P.z*E.y/E.y;vec2 rw=vec2(P.x-rd.x/rd.z*P.z,P.y+rd.y/rd.z*P.z);rw+=(vec2(vn(P.xz*22.),vn(P.xz*22.+7.))-.5)*.07*P.z;
  float fr=.05+.4*pow(1.-clamp(-rd.y/length(rd),0.,1.),4.);col+=T(rw,2.+P.z*1.4)*Lc*fr*1.1*(.55+.45*g);
  col*=mix(.45,1.,smoothstep(0.,.35,P.z));}
 if(Room>.01&&Haze>0.){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+.35*h1(gl_FragCoord.xy));j=fract(j);vec3 s=vec3(0);const int N=44;float z=E.z;
  for(int i=0;i<N;i++){float t=mix(.3,tH,(float(i)+j)/float(N));vec3 P=E+rd*t;vec2 w=P.xy-sl*P.z;s+=T(w,1.6+P.z*.9+Soft*3.)*(.7+.6*vn(P.xy*3.+P.z*2.))*exp(-P.z*.3)*smoothstep(.0,1.1,P.z);}
  col+=s/float(N)*length(rd)*.2*Haze*Lc*pw*.5*Room;}
 vec2 vg=nd*vec2(.62,.55);col*=1.-.45*Room*dot(vg,vg);
 col=1.-exp(-col*1.75);col=pow(col,vec3(.4545));col+=(h1(gl_FragCoord.xy)-.5)/160.;O=vec4(col,1);}`;
const cv=$('gl'),ov=$('over'),ox=ov.getContext('2d'),stage=$('stage');
let gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'}),U,tx;
function initGL(){if(!gl)return;try{const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(pr,o)}
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);gl.bindVertexArray(gl.createVertexArray());
 U=n=>gl.getUniformLocation(pr,n);tx=['tC','tT','tL','tX'].map((n,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(U(n),i);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i<1?gl.LINEAR:i<2?gl.NEAREST:gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,i===1?gl.NEAREST:gl.LINEAR);return t});
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)}catch(e){console.error(e);gl=null}}
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{initGL();upload(true);want()});
