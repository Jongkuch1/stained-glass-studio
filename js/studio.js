// State, drawing tools, controls, undo and saving.
"use strict";
/* ---------- state ---------- */
let doc,B,view='window',tool='paint',glass={c:G.Ruby,t:0},sym=0,sun={u:.36,v:.85},sky='Sun',haze=55,past=[],future=[],flatC;
let room=1,quality=1,dirty=true,anim=0,playing=0,drag=null,hover=null;
const SKY={Sun:0,Cloud:1,Moon:.25};
const calm=matchMedia('(prefers-reduced-motion:reduce)');
function upload(lead){const{w,h,N}=B,C=new Uint8Array(N*4),X=new Uint8Array(N*4),Tt=new Uint8Array(N*4),cs=B.glass.map(g=>rgb(g.c));
 for(let i=0,j=0;i<N;i++,j+=4){const l=B.near[i],c=l<0?[238,243,234]:cs[l],g=l<0?{t:0}:B.glass[l],k=Math.pow(1-B.cv[i],.4545)*(g.t===3?.8:1);
  for(let m=0;m<3;m++){C[j+m]=c[m];X[j+m]=c[m]*k}C[j+3]=X[j+3]=Tt[j+3]=255;Tt[j]=g.t*63.75;const p=B.panes[l]||{x:0,y:0};Tt[j+1]=rnd(p.x,p.y)*255;Tt[j+2]=rnd(p.y,p.x+3)*255}
 if(!gl){flatC=canvas(w,h);const im=new ImageData(new Uint8ClampedArray(X.buffer),w,h);for(let i=0;i<N;i++)if(B.near[i]<0)im.data[i*4+3]=0;flatC.getContext('2d').putImageData(im,0,0);return}
 const put=(i,f,d)=>{gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,f,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d)};
 put(0,gl.SRGB8_ALPHA8,C);put(1,gl.RGBA8,Tt);put(3,gl.SRGB8_ALPHA8,X);gl.generateMipmap(gl.TEXTURE_2D);
 if(lead){gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,leadCanvas(doc,1536));gl.generateMipmap(gl.TEXTURE_2D)}}
function rebuild(keep){const prev=keep?B:null;B=dress(build(doc,640),doc,prev);doc.panes=seeds(B);hover=null;upload(true);want()}
function mark(){past.push(JSON.stringify(doc));if(past.length>80)past.shift();future=[]}
function step(a,b){if(!a.length)return;b.push(JSON.stringify(doc));doc=JSON.parse(a.pop());rebuild();sync();store()}
function lightColour(){const v=sun.v;if(sky==='Moon')return[.2,.3,.52];if(sky==='Cloud')return[.72,.78,.86];const t=clamp(v*1.5,0,1);return[1.05,mix(.5,.95,t),mix(.2,.84,t)]}
function camera(){const a=stage.clientWidth/Math.max(1,stage.clientHeight),{W,H}=SHAPES[doc.shape],base=2.2-H;
 const h0=Math.max(H/2+.15,(W/2+.08)/a),h1=Math.max(1.8,(W/2+.2)/a),k=room*room*(3-2*room);
 return{hh:mix(h0,h1,k),cy:mix(base+H/2-.05,2.42-h1,k),a,W,H,base}}
const toScreen=(p,c=camera())=>{const x=p[0]-c.W/2,y=c.base+c.H-p[1],w=stage.clientWidth,h=stage.clientHeight;return[(x/(c.hh*c.a)+1)*w/2,(1-(y-c.cy)/c.hh)*h/2]};
const toPanel=(x,y,c=camera())=>{const w=stage.clientWidth,h=stage.clientHeight;return[(x/w*2-1)*c.hh*c.a+c.W/2,c.base+c.H-(c.cy+(1-y/h*2)*c.hh)]};
function render(w,h){const c=camera();
 if(!gl){const k=toScreen([0,0],c),m=toScreen([c.W,c.H],c);ox.drawImage(flatC,k[0],k[1],m[0]-k[0],m[1]-k[1]);return}
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);const f=(n,...v)=>gl['uniform'+v.length+'f'](U(n),...v);
 f('R',w,h);f('S',c.W,c.H);f('Hot',.5+sun.u*.5,1-sun.v);f('V',0,c.cy,c.hh*c.a,c.hh);f('Lc',...lightColour());f('Room',room);f('Shape',{arch:0,round:1,wide:2}[doc.shape]);f('Haze',haze/50);f('Soft',SKY[sky]);f('Base',c.base);
 gl.drawArrays(gl.TRIANGLES,0,3)}
let last=0,running=false;
function want(){dirty=true;if(!running){running=true;last=0;requestAnimationFrame(frame)}}
function frame(t){const dt=last?Math.min(100,t-last):16;const live=anim||playing||drag?.sun;
 if(last&&live){if(t-last>42)quality=Math.max(.4,quality*.88);else if(t-last<20)quality=Math.min(1,quality*1.02)}
 last=t;const goal=view==='window'?1:0;
 if(room!==goal){anim=1;room=calm.matches?goal:goal>room?Math.min(goal,room+dt/900):Math.max(goal,room-dt/650)}else anim=0;
 if(playing){const n=dt/9000;playing+=n;setTime(Math.min(1,playing-1));if(playing>=2)stop()}
 const busy=anim||playing||drag?.sun,q=busy?quality:1;
 const d=Math.min(devicePixelRatio||1,1.6)*q,W=stage.clientWidth,H=stage.clientHeight;dirty=false;
 paintOver();if(W&&H)render(Math.max(1,Math.round(W*d)),Math.max(1,Math.round(H*d)));if(!gl)paintOver(true);
 if(busy||dirty)requestAnimationFrame(frame);else running=false}

/* ---------- overlay: preview, guides, highlights ---------- */
function path(p,c,close){ox.beginPath();p.forEach((q,i)=>{const s=toScreen(q,c);i?ox.lineTo(...s):ox.moveTo(...s)});if(close)ox.closePath()}
function paintOver(keep){const d=devicePixelRatio||1,W=stage.clientWidth,H=stage.clientHeight;if(ov.width!==Math.round(W*d)||ov.height!==Math.round(H*d)){ov.width=Math.round(W*d);ov.height=Math.round(H*d)}
 ox.setTransform(d,0,0,d,0,0);if(!keep)ox.clearRect(0,0,W,H);const c=camera(),u=W/(2*c.hh*c.a);ox.lineCap=ox.lineJoin='round';
 if(view!=='bench'||room>.02)return;
 if(sym&&tool!=='paint'&&tool!=='erase'){ox.setLineDash([3,7]);ox.lineWidth=1.5;ox.strokeStyle='#fffc';const n=sym===1?2:sym,R=sym===1?1:.8;for(let k=0;k<n;k++){const a=k*TAU/n-Math.PI/2;path([[c.W/2,c.H/2],[c.W/2+R*Math.cos(a),c.H/2+R*Math.sin(a)]],c);ox.strokeStyle='#0009';ox.lineWidth=3;ox.stroke();ox.strokeStyle='#fffd';ox.lineWidth=1.3;ox.stroke()}ox.setLineDash([])}
 if(drag?.st){const w=Math.max(3,LEADS[doc.lw][1]*u);for(const l of lines(drag.st,doc.shape)){path(l,c);ox.lineWidth=w+3;ox.strokeStyle='#fffb';ox.stroke();ox.lineWidth=w;ox.strokeStyle='#26242a';ox.stroke()}}
 if(hover?.stroke){for(const l of lines(hover.stroke,doc.shape)){path(l,c);ox.lineWidth=LEADS[doc.lw][1]*u+6;ox.strokeStyle='#ff4d4dcc';ox.stroke()}}
 if(hover?.snap&&!drag?.free){const s=toScreen(hover.snap,c);ox.beginPath();ox.arc(...s,8,0,TAU);ox.lineWidth=4;ox.strokeStyle='#000a';ox.stroke();ox.lineWidth=2;ox.strokeStyle='#fff';ox.stroke()}}

/* ---------- editing ---------- */
const reach=()=>15*2*camera().hh/stage.clientHeight;
function snap(p,skip){const r=reach(),{W,H}=SHAPES[doc.shape];let b=null,bd=r;const t=q=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;b=q}};
 if(sym)t([W/2,H/2]);for(const s of doc.strokes){if(!s.c)for(const l of lines(s,doc.shape)){t(l[0]);t(l[l.length-1])}else for(const f of images(s.s,doc.shape))t(f([s.c[0],s.c[1]]))}
 if(b)return b.slice();
 const n=Math.ceil(r*B.k),cx=Math.floor(p[0]*B.k),cy=Math.floor(p[1]*B.k);let m=1e9;
 for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++){const d=x*x+y*y,X=cx+x,Y=cy+y;if(d<m&&d<=n*n&&X>=0&&Y>=0&&X<B.w&&Y<B.h&&B.lab[Y*B.w+X]<0){m=d;b=[(X+.5)/B.k,(Y+.5)/B.k]}}
 if(b){// step to the middle of the lead so the join is solid
  const v=[b[0]-p[0],b[1]-p[1]],l=Math.hypot(...v),w=LEADS[doc.lw][1]*.45;return l>1e-4?[b[0]+v[0]/l*w,b[1]+v[1]/l*w]:p.slice()}
 if(sym===1&&Math.abs(p[0]-W/2)<r*.6)return[W/2,p[1]];return null}
function smooth(p){const keep=(a,e)=>{if(a.length<3)return a;const[x,y]=a[0],[X,Y]=a[a.length-1],L=Math.hypot(X-x,Y-y)||1e-6;let m=0,mi=0;for(let i=1;i<a.length-1;i++){const d=L<1e-5?Math.hypot(a[i][0]-x,a[i][1]-y):Math.abs((a[i][0]-x)*(Y-y)-(a[i][1]-y)*(X-x))/L;if(d>m){m=d;mi=i}}return m<e?[a[0],a[a.length-1]]:[...keep(a.slice(0,mi+1),e).slice(0,-1),...keep(a.slice(mi),e)]};
 const k=keep(p,.006),o=[k[0]];if(k.length<3)return k;for(let i=0;i<k.length-1;i++){const a=k[i-1]||k[i],b=k[i],c=k[i+1],d=k[i+2]||c;for(let s=1;s<=6;s++){const t=s/6;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}}return o}
const round=p=>p.map(q=>q.map(v=>+v.toFixed(4)));
function nearStroke(p){let b=null,bd=reach()*1.1;for(const s of doc.strokes)for(const l of lines(s,doc.shape))for(let i=1;i<l.length;i++){const[a,c]=[l[i-1],l[i]],dx=c[0]-a[0],dy=c[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(a[0]+dx*t-p[0],a[1]+dy*t-p[1]);if(d<bd){bd=d;b=s}}return b}
let painted=false;
function paintAt(p,once){const ids=new Set(images(view==='bench'?sym:0,doc.shape).map(f=>paneAt(B,...f(p))).filter(i=>i>=0));if(!ids.size)return false;
 const ch=[...ids].filter(i=>B.glass[i].c!==glass.c||B.glass[i].t!==glass.t);if(!ch.length)return true;if(!painted){mark();painted=true}
 for(const i of ch)B.glass[i]={...glass};doc.panes=seeds(B);upload(false);want();return true}
function pos(e){const r=stage.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
stage.addEventListener('pointerdown',e=>{if(e.button||drag)return;stage.setPointerCapture(e.pointerId);const s=pos(e),p=toPanel(...s);painted=false;
 if(view==='window'){drag={id:e.pointerId,s,p,maybe:1};return}
 if(tool==='paint'){drag={id:e.pointerId,paint:1};paintAt(p);return}
 if(tool==='erase'){const st=nearStroke(p);if(st){mark();doc.strokes=doc.strokes.filter(x=>x!==st);rebuild(true);done()}else say('Touch a lead line to remove it.');return}
 const a=snap(p)||p;drag={id:e.pointerId,a,free:tool==='free',pts:[a],s,st:null};want()});
stage.addEventListener('pointermove',e=>{const s=pos(e),p=toPanel(...s);
 if(!drag){if(view!=='bench')return;hover=tool==='erase'?{stroke:nearStroke(p)}:tool==='paint'?null:{snap:snap(p)};stage.style.cursor=tool==='paint'?'pointer':'crosshair';want();return}
 if(e.pointerId!==drag.id)return;
 if(drag.maybe&&Math.hypot(s[0]-drag.s[0],s[1]-drag.s[1])>6){drag.maybe=0;drag.sun=1;stop()}
 if(drag.sun){const{W,H}=SHAPES[doc.shape];sun={u:clamp((p[0]/W-.5)*2,-1,1),v:clamp(1-p[1]/H,0,1)};syncSun();want();return}
 if(drag.paint)return void paintAt(p);
 if(!drag.a)return;
 const b=snap(p);hover={snap:b};
 if(tool==='line'){let q=b||p;if(!b&&e.shiftKey){const dx=p[0]-drag.a[0],dy=p[1]-drag.a[1],l=Math.hypot(dx,dy),a=Math.round(Math.atan2(dy,dx)/(Math.PI/12))*Math.PI/12;q=[drag.a[0]+l*Math.cos(a),drag.a[1]+l*Math.sin(a)]}drag.st={p:[drag.a,q],s:sym}}
 else if(tool==='circle')drag.st={c:[...drag.a,Math.hypot(p[0]-drag.a[0],p[1]-drag.a[1])],s:sym};
 else{for(const c of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const q=toPanel(...pos(c)),l=drag.pts[drag.pts.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>.004)drag.pts.push(q)}drag.st={p:drag.pts,s:sym}}
 want()});
function up(e){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;hover=null;want();if(e.type==='pointercancel')return;
 if(d.maybe){if(paintAt(d.p))done();return}
 if(d.sun)return store();if(d.paint)return void(painted&&done());if(!d.st)return;
 let st=d.st;if(st.c){if(st.c[2]<.02)return;st.c=st.c.map(v=>+v.toFixed(4))}
 else{let p=st.p;if(d.free){const l=p[p.length-1],len=p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0);if(len<.03)return;
   if(len>.15&&Math.hypot(l[0]-p[0][0],l[1]-p[0][1])<reach()*1.4)p=[...p,p[0]];else{const e2=snap(l);if(e2)p=[...p,e2]}p=smooth(p)}
  if(p.length<2||Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])<.02&&p.length===2)return;st={p:round(p),s:st.s}}
 const n=B.panes.length;mark();doc.strokes.push(st);rebuild(true);done();const m=B.panes.length-n;
 say(m>0?`${m} new ${m===1?'pane':'panes'}. Choose Paint to fill ${m===1?'it':'them'}.`:'Join this line to another lead or the frame to close a pane.')}
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('pointerleave',()=>{if(!drag&&hover){hover=null;want()}});
function done(){sync();store()}

/* ---------- controls ---------- */
const I={line:'<path d="M5 19 19 5"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/>',free:'<path d="M3 16c4-12 8-10 8-3s4 8 10-6"/>',circle:'<circle cx="12" cy="12" r="8"/>',paint:'<path d="M5 12 12 4l7 8-7 7zM5 12h14M20 16c2 3 1 5 0 5s-2-2 0-5"/>',erase:'<path d="m4 15 9-10 7 6-8 9H8zM9 10l7 6"/>'};
const TOOLS=[['line','Line','l'],['free','Freehand','f'],['circle','Circle','c'],['paint','Paint','p'],['erase','Remove','e']];
const HINT={line:'Drag to lay a straight lead. Ends snap to other leads.',free:'Draw any curve. Close the shape to make a pane.',circle:'Drag out from the centre to draw a circle.',paint:'Tap a pane to set your glass. Drag to fill several.',erase:'Tap a lead line to remove it.'};
let sayT;function say(t){$('hint').textContent=t||(view==='window'?'Drag the light to move the sun. Tap a pane to change its glass.':HINT[tool]);$('hint').className='';clearTimeout(sayT);sayT=setTimeout(()=>$('hint').className='off',5000)}
const seg=(id,list,fn)=>{$(id).innerHTML=list.map(([v,n,t])=>`<button data-k="${v}"${t?` title="${t}"`:''}>${n}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(b)fn(b.dataset.k)}};
const press=(id,v,k='k')=>$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset[k]===String(v)));
$('tools').innerHTML=TOOLS.map(([k,n,s])=>`<button data-k="${k}" title="${n} (${s.toUpperCase()})"><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>${n}</button>`).join('');
$('tools').onclick=e=>{const b=e.target.closest('button');if(b)pick(b.dataset.k)};
function pick(t){tool=t;hover=null;setView('bench')}
function setView(v){view=v;if(v==='bench')stop();stage.style.cursor=v==='window'?'grab':'crosshair';sync();say();store();want()}
$('views').onclick=e=>{const b=e.target.closest('button');if(b)setView(b.dataset.v)};
seg('syms',SYM,v=>{sym=+v;done();want()});
seg('leads',LEADS.map((l,i)=>[i,l[0]]),v=>{if(+v===doc.lw)return;mark();doc.lw=+v;rebuild(true);done()});
seg('texs',TEX.map((t,i)=>[i,t]),v=>{glass.t=+v;done()});
seg('skies',Object.keys(SKY).map(k=>[k,k]),v=>{sky=v;setView('window')});
seg('shapes',Object.entries(SHAPES).map(([k,s])=>[k,s.n]),v=>{if(v===doc.shape)return;mark();const a=SHAPES[doc.shape],b=SHAPES[v],dx=(b.W-a.W)/2,dy=(b.H-a.H)/2,m=q=>[q[0]+dx,q[1]+dy];
 doc.strokes=doc.strokes.map(s=>s.c?{c:[...m(s.c),s.c[2]],s:s.s}:{p:s.p.map(m),s:s.s});doc.panes=doc.panes.map(p=>[...m(p),p[2],p[3]]);doc.shape=v;rebuild();done()});
$('glass').innerHTML=GLASS.map(([n,c])=>`<button data-k="${c}" style="background:${c}" aria-label="${n}" title="${n}"></button>`).join('')+'<label id="own" title="Mix your own"><span>Mix</span><input type="color" id="mixc" value="#ff7a59" aria-label="Mix your own colour"></label>';
$('glass').onclick=e=>{const b=e.target.closest('button');if(b){glass.c=b.dataset.k;tool='paint';done();say()}};
$('mixc').oninput=e=>{glass.c=e.target.value;tool='paint';done()};
const T0=5.5,T1=18.5;
function setTime(t){sun={u:-.95+1.9*t,v:.06+.86*Math.sin(Math.PI*t)};syncSun()}
function syncSun(){const t=(sun.u+.95)/1.9;$('time').value=clamp(t,0,1)*1000;let h=mix(T0,T1,clamp(t,0,1))+(sky==='Moon'?12:0);h%=24;const m=Math.floor(h%1*60/5)*5;$('clock').textContent=`${(Math.floor(h)+11)%12+1}:${String(m).padStart(2,'0')} ${h<12?'am':'pm'}`}
$('time').oninput=e=>{stop();setTime(e.target.value/1000);if(view!=='window')setView('window');want()};$('time').onchange=()=>store();
$('haze').oninput=e=>{haze=+e.target.value;if(view!=='window')setView('window');want()};$('haze').onchange=()=>store();
function stop(){if(playing){playing=0;$('play').textContent='Play the day';store()}}
$('play').onclick=()=>{if(playing)return stop();playing=1;$('play').textContent='Stop';if(view!=='window')setView('window');want()};
$('undo').onclick=()=>step(past,future);$('redo').onclick=()=>step(future,past);
$('clear').onclick=()=>{if(!doc.strokes.length)return;mark();doc.strokes=[];doc.panes=[];rebuild();tool='line';setView('bench');say('Lines cleared. Undo brings them back.')};
const MOODS=[['Ruby','Amber','Straw','Coral','Garnet','Rose'],['Cobalt','Sky','Aqua','Midnight','Teal','Clear'],['Ruby','Cobalt','Straw','Emerald','Midnight','Amber'],['Violet','Rose','Lilac','Sky','Midnight','Straw'],['Emerald','Moss','Straw','Teal','Aqua','Honey']];let mood=0;
$('shuffle').onclick=()=>{mark();const m=MOODS[mood++%MOODS.length].map(n=>G[n]),{W,H}=SHAPES[doc.shape],k=Math.random()*99;
 // panes that match by size and distance from the centre get matching glass, so symmetry survives
 const key=new Map();B.panes.forEach((p,i)=>{const r=Math.round(Math.hypot(p.x-W/2,p.y-H/2)*16),a=Math.round(Math.log(p.a)*2),id=r+':'+a;if(!key.has(id))key.set(id,[m[Math.floor(rnd(r+k,a)*m.length)],Math.floor(rnd(a+k,r)*5)]);const[c,t]=key.get(id);B.glass[i]={c,t}});
 doc.panes=seeds(B);upload(false);want();done()};
addEventListener('keydown',e=>{if(/^(input|textarea)$/i.test(e.target.tagName)&&e.target.type!=='range')return;const k=e.key.toLowerCase();
 if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();return k==='y'||e.shiftKey?step(future,past):step(past,future)}
 if(e.ctrlKey||e.metaKey||e.altKey)return;if(k==='escape'&&drag){drag=null;return want()}
 const t=TOOLS.find(t=>t[2]===k);if(t)pick(t[0]);else if(k==='w')setView('window');else if(k==='b')setView('bench')});
function sync(){const a=$('app');a.dataset.view=view;a.dataset.tool=tool;press('views',view,'v');press('tools',view==='bench'?tool:'');press('syms',sym);press('leads',doc.lw);press('texs',glass.t);press('skies',sky);press('shapes',doc.shape);press('glass',glass.c);
 const g=GLASS.find(g=>g[1]===glass.c);$('own').className=g?'':'on';if(!g)$('mixc').value=glass.c;$('own').style.background=$('mixc').value;$('gname').textContent=g?g[0]:'Your mix';$('undo').disabled=!past.length;$('redo').disabled=!future.length;$('haze').value=haze;syncSun()}

/* ---------- starts, saving ---------- */
$('starts').innerHTML=Object.entries(START).map(([k,s])=>`<button data-k="${k}"><canvas width="10" height="10" aria-hidden="true"></canvas>${s.n}</button>`).join('');
$('starts').onclick=e=>{const b=e.target.closest('button');if(!b)return;mark();doc=starter(b.dataset.k);rebuild();if(b.dataset.k==='blank'){tool='line';setView('bench')}done()};
function thumbs(){for(const b of $('starts').children){const d=starter(b.dataset.k),s=dress(build(d,360),d),c=b.firstChild;c.width=s.w;c.height=s.h;const x=c.getContext('2d'),im=x.createImageData(s.w,s.h),cs=s.glass.map(g=>rgb(g.c));
 const{W,H}=SHAPES[d.shape];for(let i=0;i<s.N;i++){const l=s.lab[i],p=l>=0?cs[l]:[24,22,26];im.data.set(p,i*4);im.data[i*4+3]=255}x.putImageData(im,0,0);x.globalCompositeOperation='destination-in';x.setTransform(s.k,0,0,s.k,0,0);outline(x,d.shape);x.lineWidth=.045;x.fill()}}
const KEY='stained-glass-studio';
const state=()=>({v:1,doc,view,tool,glass,sym,sun,sky,haze});
function store(){try{localStorage.setItem(KEY,JSON.stringify(state()))}catch{}}
function start(d){if(!d||!d.doc){try{d=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{d={}}}
 if(d.doc&&SHAPES[d.doc.shape]&&Array.isArray(d.doc.strokes)){doc=d.doc;view=d.view==='bench'?'bench':'window';tool=d.tool||tool;glass=d.glass||glass;sym=d.sym||0;sun=d.sun||sun;sky=d.sky in SKY?d.sky:sky;haze=d.haze??haze}else doc=starter('valley');
 room=view==='window'?1:0;initGL();if(!gl){$('hint').hidden=false}rebuild();setView(view);if(!gl)say('This browser cannot draw the light (WebGL 2 is off), so the window shows flat.');
 new ResizeObserver(want).observe(stage);setTimeout(thumbs,60)}
start();
$('save').onclick=()=>{
 const w=stage.clientWidth,h=stage.clientHeight,k=Math.min(3,2400/Math.max(w,h));if(gl)render(Math.round(w*k),Math.round(h*k));
 (gl?cv:ov).toBlob(b=>{want();if(!b)return say('The picture could not be saved.');const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='stained-glass.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);say('Picture saved to your downloads.')},'image/png')};
