// Glass colours, window shapes, lead geometry and finding the panes.
"use strict";
const $=i=>document.getElementById(i),TAU=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const GLASS=[['Ruby','#c4122f'],['Garnet','#7a0f2c'],['Coral','#f2643f'],['Amber','#f59a14'],['Honey','#a85a14'],['Straw','#fbdc6e'],['Moss','#6c8f22'],['Emerald','#0b8f50'],['Teal','#087f8a'],['Aqua','#86d8d6'],['Sky','#5fa6ea'],['Cobalt','#1a3cc0'],['Midnight','#1a1f6b'],['Violet','#5a28a4'],['Lilac','#b48be0'],['Rose','#f284ab'],['Clear','#eef3ea']];
const G=Object.fromEntries(GLASS.map(g=>[g[0],g[1]]));
const TEX=['Clear','Hammered','Streaky','Opal','Reeded'];
const SHAPES={arch:{n:'Arch',W:1,H:1.6},round:{n:'Round',W:1.3,H:1.3},wide:{n:'Wide',W:1.5,H:1.1}};
const LEADS=[['Fine',.014],['Medium',.021],['Bold',.032]];
const SYM=[[0,'Off'],[1,'Mirror'],[4,'4'],[6,'6'],[8,'8'],[12,'12']];
const M=.02; // inset of the outer frame

/* ---------- pattern geometry ---------- */
function outline(c,s){const{W,H}=SHAPES[s];c.beginPath();
 if(s==='round')c.arc(W/2,H/2,W/2-M,0,TAU);
 else if(s==='wide')c.rect(M,M,W-2*M,H-2*M);
 else{const R=W-2*M,y=M+R*Math.sin(Math.PI/3);c.moveTo(M,H-M);c.lineTo(M,y);c.arc(W-M,y,R,Math.PI,Math.PI*4/3);c.arc(M,y,R,-Math.PI/3,0);c.lineTo(W-M,H-M);c.closePath()}}
function images(s,sh){const{W,H}=SHAPES[sh],a=[p=>p];
 if(s===1)a.push(p=>[W-p[0],p[1]]);
 for(let k=1;s>1&&k<s;k++){const c=Math.cos(k*TAU/s),d=Math.sin(k*TAU/s);a.push(([x,y])=>{x-=W/2;y-=H/2;return[W/2+x*c-y*d,H/2+x*d+y*c]})}
 return a}
const ring=(x,y,r)=>Array.from({length:65},(_,i)=>[x+r*Math.cos(i*TAU/64),y+r*Math.sin(i*TAU/64)]);
const lines=(st,sh)=>images(st.s,sh).map(f=>(st.c?ring(...st.c):st.p).map(f));
function drawLead(c,d){const w=LEADS[d.lw][1],N=6,all=d.strokes.flatMap(s=>lines(s,d.shape).map(p=>({p,c:!!s.c})));
 c.lineCap=c.lineJoin='round';
 for(let i=0;i<N;i++){const k=1-i/N,v=Math.round(255*Math.sqrt(1-Math.pow(1-(i+1)/N,2)*.85));c.strokeStyle=c.fillStyle=`rgb(${v},${v},${v})`;
  c.lineWidth=w*k;for(const l of all){c.beginPath();l.p.forEach((q,j)=>j?c.lineTo(...q):c.moveTo(...q));c.stroke()}
  for(const l of all)if(!l.c)for(const q of[l.p[0],l.p[l.p.length-1]]){c.beginPath();c.arc(...q,w*.78*k,0,TAU);c.fill()}
  c.lineWidth=.045*k;outline(c,d.shape);c.stroke()}}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function leadCanvas(d,L){const{W,H}=SHAPES[d.shape],k=L/Math.max(W,H),c=canvas(Math.round(W*k),Math.round(H*k)),x=c.getContext('2d',{willReadFrequently:true});
 x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.setTransform(k,0,0,k,0,0);
 // clip lead to the window, frame included
 x.save();const o=canvas(c.width,c.height),y=o.getContext('2d');y.setTransform(k,0,0,k,0,0);drawLead(y,d);
 const m=canvas(c.width,c.height),z=m.getContext('2d');z.setTransform(k,0,0,k,0,0);z.lineWidth=.045;outline(z,d.shape);z.fill();z.stroke();
 y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='destination-in';y.drawImage(m,0,0);
 x.setTransform(1,0,0,1,0,0);x.drawImage(o,0,0);x.restore();
 return c}
/* finds every closed pane: flood fill between leads, deepest point, and nearest pane under each lead pixel */
function build(d,L){const{W,H}=SHAPES[d.shape],k=L/Math.max(W,H),w=Math.round(W*k),h=Math.round(H*k),N=w*h,lc=leadCanvas(d,L);
 const px=lc.getContext('2d').getImageData(0,0,w,h).data,cv=new Float32Array(N),lab=new Int32Array(N).fill(-1);
 const ic=canvas(w,h),ix=ic.getContext('2d',{willReadFrequently:true});ix.setTransform(k,0,0,k,0,0);outline(ix,d.shape);ix.fill();const ins=ix.getImageData(0,0,w,h).data;
 for(let i=0;i<N;i++)cv[i]=ins[i*4+3]<128?1:clamp(px[i*4]/120,0,1);
 const di=new Float32Array(N);for(let i=0;i<N;i++)di[i]=cv[i]>.5?0:1e6;
 for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++)if(di[i])di[i]=Math.min(di[i],di[i-1]+1,di[i-w]+1,di[i-w-1]+1.41,di[i-w+1]+1.41);
 for(let y=h-2;y>0;y--)for(let x=w-2,i=y*w+x;x>0;x--,i--)if(di[i])di[i]=Math.min(di[i],di[i+1]+1,di[i+w]+1,di[i+w+1]+1.41,di[i+w-1]+1.41);
 const panes=[],q=new Int32Array(N);
 for(let s=0;s<N;s++)if(di[s]&&lab[s]<0){let a=0,b=0,best=s;const id=panes.length;lab[s]=id;q[b++]=s;
  while(a<b){const i=q[a++];if(di[i]>di[best])best=i;for(const j of[i-1,i+1,i-w,i+w])if(j>=0&&j<N&&di[j]&&lab[j]<0){lab[j]=id;q[b++]=j}}
  if(b<14||di[best]<1.5)for(let m=0;m<b;m++){lab[q[m]]=-2}else panes.push({x:(best%w+.5)/k,y:((best/w|0)+.5)/k,a:b/k/k})}
 const near=lab.slice();let a=0,b=0;for(let i=0;i<N;i++)if(near[i]>=0)q[b++]=i;else near[i]=-1;
 while(a<b){const i=q[a++],x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<N&&near[j]<0){near[j]=near[i];q[b++]=j}}
 return{W,H,k,w,h,N,cv,lab,near,panes}}
const paneAt=(b,x,y)=>{x=Math.floor(x*b.k);y=Math.floor(y*b.k);return x<0||y<0||x>=b.w||y>=b.h?-1:b.lab[y*b.w+x]};
const DEF=()=>({c:G.Clear,t:0});
function dress(b,d,prev){ // carry glass over from the old layout, else from saved seeds
 const n=b.panes.length;b.glass=Array(n);
 if(prev&&prev.N===b.N&&prev.w===b.w){const v=Array.from({length:n},()=>new Map());for(let i=0;i<b.N;i++){const l=b.lab[i],o=prev.near[i];if(l>=0&&o>=0)v[l].set(o,(v[l].get(o)||0)+1)}
  v.forEach((m,i)=>{let bk=-1,bv=0;m.forEach((c,k)=>{if(c>bv){bv=c;bk=k}});if(bk>=0)b.glass[i]={...prev.glass[bk]}})}
 else for(const[x,y,c,t]of d.panes){const i=paneAt(b,x,y);if(i>=0)b.glass[i]={c,t}}
 for(let i=0;i<n;i++)b.glass[i]||=DEF();return b}
const seeds=b=>b.panes.map((p,i)=>[+p.x.toFixed(4),+p.y.toFixed(4),b.glass[i].c,b.glass[i].t]);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
