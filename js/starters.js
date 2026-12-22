// The ready-made windows: Valley, Rose, Fish and Blank.
"use strict";
/* ---------- starting windows ---------- */
const curve=(f,n=28)=>Array.from({length:n+1},(_,i)=>f(i/n));
const bez=(a,b,c)=>curve(t=>[0,1].map(i=>(1-t)*(1-t)*a[i]+2*t*(1-t)*b[i]+t*t*c[i]));
const inside=(g,x,y)=>{let r=false;for(let i=0,j=g.length-1;i<g.length;j=i++)if((g[i][1]>y)!==(g[j][1]>y)&&x<(g[j][0]-g[i][0])*(y-g[i][1])/(g[j][1]-g[i][1])+g[i][0])r=!r;return r};
const cut=(pts,gs)=>{const o=[];let r=[];for(const p of pts){if(gs.some(g=>inside(g,...p))){if(r.length>3)o.push(r);r=[]}else r.push(p)}if(r.length>3)o.push(r);return o.map(r=>r.filter((_,i)=>i%6===0||i===r.length-1))};
const rnd=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7+7)*43758.5;return s-Math.floor(s)};
const START={
valley:{n:'Valley',f(){const S=[],P=(p,s=0)=>S.push({p,s}),sx=.5,sy=.76;
 const h1=x=>.93-.1*Math.sin(x*4.2+.5)-.03*Math.sin(x*11),h2=x=>1.07+.09*Math.sin(x*4.4+.4),h3=x=>1.3-.11*Math.sin(x*3.3-.5);
 const rl=y=>.5+.13*Math.sin((y-1)*9)-(y-.95)*.16,rr=y=>rl(y)+.03+(y-.95)*.42;
 const hill=[...curve(t=>[t,h1(t)]),[1,1.7],[0,1.7]],river=[...curve(t=>[rl(mix(.98,1.62,t)),mix(.98,1.62,t)]),...curve(t=>[rr(mix(1.62,.98,t)),mix(1.62,.98,t)])];
 for(const r of[.15,.3])cut(curve(t=>[sx+r*Math.cos(t*TAU),sy+r*Math.sin(t*TAU)],240),[hill]).forEach(p=>P(p));
 for(let i=0;i<13;i++){const a=Math.PI*(1.04-i*1.08/12);cut(curve(t=>[sx+Math.cos(a)*mix(.15,1.1,t),sy-Math.sin(a)*mix(.15,1.1,t)],200),[hill]).forEach(p=>P([p[0],p[p.length-1]]))}
 P(curve(t=>[t,h1(t)]));
 for(const h of[h2,h3])cut(curve(t=>[t,h(t)],240),[river]).forEach(p=>P(p));
 const y0=h1(.52);P(curve(t=>{const y=mix(y0,1.6,t);return[rl(y),y]}));P(curve(t=>{const y=mix(y0,1.6,t);return[rr(y),y]}));
 for(const y of[1.12,1.27,1.43])P([[rl(y),y],[rr(y+.03),y+.03]]);
 for(const[x,a,b]of[[.2,h1,h2],[.82,h1,h2],[.16,h2,h3],[.8,h2,h3],[.18,h3,()=>1.6]])P([[x,a(x)],[x+.05,b(x+.05)]]);
 return{shape:'arch',lw:1,strokes:S,color(p){const d=Math.hypot(p.x-sx,p.y-sy),a=Math.atan2(sy-p.y,p.x-sx),i=Math.floor((a+.13)/(Math.PI*1.08/12));
  if(p.y<h1(p.x)){if(d<.15)return[G.Amber,1];if(d<.3)return[i%2?G.Straw:'#ffc04a',0];return[[G.Coral,G.Rose,'#e84a55',G.Lilac][(i+40)%4],2]}
  if(p.x>rl(p.y)&&p.x<rr(p.y))return[[G.Aqua,G.Sky,'#3d86d8',G.Aqua][Math.floor(p.y*7)%4],4];
  if(p.y<h2(p.x))return[p.x<.21||p.x>.84?G.Violet:G.Cobalt,2];if(p.y<h3(p.x))return[p.x<.19||p.x>.83?'#0a6a70':G.Teal,0];return[p.x<.2?G.Moss:G.Emerald,1]}}}},
rose:{n:'Rose',f(){const c=.65,S=[],pol=(r,a)=>[c+r*Math.cos(a),c+r*Math.sin(a)],u=TAU/12;
 for(const r of[.1,.3,.47])S.push({c:[c,c,r],s:0});
 S.push({p:[pol(.1,0),pol(.3,0)],s:12},{p:bez(pol(.3,0),pol(.43,u*.12),pol(.47,u/2)),s:12},{p:bez(pol(.3,0),pol(.43,-u*.12),pol(.47,-u/2)),s:12});
 S.push({c:[...pol(.547,0),.066],s:12},{p:[pol(.47,u/2),pol(.64,u/2)],s:12},{c:[c,c,.045],s:0},{p:bez(pol(.1,u/2),pol(.2,u*.12),pol(.235,u/2)),s:12},{p:bez(pol(.1,u/2),pol(.2,u*.88),pol(.235,u/2)),s:12});
 return{shape:'round',lw:0,strokes:S,color(p){const x=p.x-c,y=p.y-c,r=Math.hypot(x,y),i=Math.round(Math.atan2(y,x)/u*2+24)%24,o=i%2;
  if(r<.045)return[G.Straw,1];if(r<.1)return[G.Ruby,0];if(r<.3){return p.a<.0068&&r<.235&&o?[G.Amber,1]:[G.Cobalt,2]}
  if(r<.47)return o?[i%4===1?G.Ruby:'#e0334a',2]:[G.Sky,0];
  if(Math.abs(r-.547)<.03&&!o)return[i%4?G.Straw:G.Amber,1];return[r<.547?G.Midnight:G.Violet,0]}}}},
fish:{n:'Fish',f(){const S=[],P=(p,s=0)=>S.push({p,s}),A=[.26,.57],B=[1.03,.52];
 const U=t=>[mix(A[0],B[0],t),mix(A[1],B[1],t)-.2*Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),.8)],D=t=>[mix(A[0],B[0],t),mix(A[1],B[1],t)+.19*Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),.8)];
 const up=curve(U,40),dn=curve(D,40),t1=bez(B,[1.12,.3],[1.36,.24]),t2=bez([1.36,.24],[1.2,.52],[1.34,.84]),t3=bez([1.34,.84],[1.14,.76],B),f1=[...bez(U(.28),[.6,.12],[.98,.2]),...bez([.98,.2],[.84,.3],U(.82))],f2=bez(D(.42),[.72,.95],D(.8)).map(p=>p);
 const body=[...up,...dn.slice().reverse()],tail=[...t1,...t2,...t3],mask=[body,tail,[...f1],[...f2],ring(.13,.36,.05),ring(.2,.22,.034),ring(.11,.13,.025)];
 [up,dn,t1,t2,t3,f1,f2].forEach(p=>P(p));
 P(bez(U(.27),[U(.27)[0]+.1,.55],D(.27)));for(const t of[.46,.64,.81])P(bez(U(t),[U(t)[0]+.09,.54],D(t)));
 P(curve(t=>[mix(.51,1.03,t),.55-.02*Math.sin(t*6)-t*.03]));S.push({c:[.4,.52,.032],s:0});
 P([U(.6),[.86,.2]]);P(bez(B,[1.15,.5],[1.26,.53]));
 for(let i=0;i<5;i++)cut(curve(t=>[t*1.5,.13+i*.21+.035*Math.sin(t*9+i*1.7)],400),mask).forEach(p=>P(p));
 [.2,.52,.83,1.14,1.35].forEach((x,i)=>cut(curve(t=>[x+.05*Math.sin(t*7+i*2),t*1.1],300),mask).forEach(p=>P(p)));
 S.push({c:[.13,.36,.05],s:0},{c:[.2,.22,.034],s:0},{c:[.11,.13,.025],s:0});
 return{shape:'wide',lw:1,strokes:S,color(p){const h=inside(body,p.x,p.y),x=p.x,y=p.y;
  if(Math.hypot(x-.4,y-.52)<.033)return[G.Midnight,0];
  if(h){if(x<.5)return[G.Amber,1];return[(Math.floor((x-.42)/.15)+(y>.545?1:0))%2?G.Coral:G.Straw,1]}
  if(inside(f1,x,y)||inside(f2,x,y)||inside(tail,x,y))return[y>.53?G.Ruby:'#e63a3a',4];
  for(const c of[[.13,.36,.05],[.2,.22,.034],[.11,.13,.025]])if(Math.hypot(x-c[0],y-c[1])<c[2])return[G.Clear,3];
  const w=[[G.Aqua,G.Sky],[G.Sky,'#2f86c8'],[G.Teal,G.Sky],['#1f6fc4',G.Teal],[G.Cobalt,'#0b5f86'],[G.Midnight,G.Cobalt]][clamp(Math.floor((y+.08)/.21),0,5)];return[w[Math.floor(x*3.2+y*2)%2],2]}}}},
blank:{n:'Blank',f:()=>({shape:'arch',lw:1,strokes:[],color:()=>[G.Clear,0]})}};
const cache={};
function starter(k){if(!cache[k]){const{color,...d}=START[k].f();const b=build(d,640);b.glass=b.panes.map(p=>{const[c,t]=color(p);return{c,t}});d.panes=seeds(b);cache[k]=JSON.stringify(d)}return JSON.parse(cache[k])}
