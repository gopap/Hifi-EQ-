const $=id=>document.getElementById(id);
const IC={play:'<path d="M8 5v14l11-7z"/>',pause:'<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>',prev:'<path d="M6 5h2v14H6zM20 5v14L9 12z"/>',next:'<path d="M16 5h2v14h-2zM4 5v14l11-7z"/>',shuf:'<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',rep:'<path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'};
const ic=(n,s)=>'<svg class="i'+(s?' s':'')+'" viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>';
$('shuf').innerHTML=ic('shuf',1);$('prev').innerHTML=ic('prev');$('next').innerHTML=ic('next');$('rep').innerHTML=ic('rep',1);$('play').innerHTML=ic('play');

const F=[31,62,125,250,500,1000,2000,4000,8000,16000],LBL=['31','62','125','250','500','1k','2k','4k','8k','16k'];
const PRE={'Flat':[0,0,0,0,0,0,0,0,0,0],'Castor: Tight bass':[-3,-3,-2,-1,0,0,0,0,0,0],'Castor: Smooth treble':[0,0,0,0,0,0,-1,-2,-3,-2],'Castor: Clarity':[-1,-1,-1,0,0,1,1,1,1,0],'Castor: Warm vocals':[1,1,1,1,1,0,-1,-1,-2,-2],'Castor: Late night':[4,3,1,0,0,0,0,1,2,1],'Castor: Detail':[0,0,0,0,0,0,0,1,2,2],'Calm V-shape':[-3,-3,-2,0,1,1,0,-2,-2,0],'Bass boost':[5,4,3,1,0,0,0,0,0,0],'Vocal':[-2,-1,0,1,2,3,3,1,0,-1],'Warm':[2,2,1,0,0,-1,-1,-2,-2,-3],'Bright':[-1,-1,0,0,0,1,2,3,4,3]};
let g=Array(10).fill(0),pre=0,shuffle=false,rep=0,tn={b:0,v:0,t:0};
try{const s=JSON.parse(localStorage.getItem('iemeq')||'null');if(s&&s.g&&s.g.length===10){g=s.g.map(Number);pre=Number(s.pre)||0;if(s.tn)tn={b:+s.tn.b||0,v:+s.tn.v||0,t:+s.tn.t||0}}
const p=JSON.parse(localStorage.getItem('iemprefs')||'null');if(p){shuffle=!!p.shuffle;rep=p.rep|0}}catch(e){}
const save=()=>{try{localStorage.setItem('iemeq',JSON.stringify({g,pre,tn}));localStorage.setItem('iemprefs',JSON.stringify({shuffle,rep}))}catch(e){}};

const ctx=new(window.AudioContext||window.webkitAudioContext)();
const audio=new Audio();audio.preload='auto';
const src=ctx.createMediaElementSource(audio);
const filters=F.map((f,i)=>{const b=ctx.createBiquadFilter();b.type=i===0?'lowshelf':i===9?'highshelf':'peaking';b.frequency.value=f;b.Q.value=1.1;b.gain.value=g[i];return b});
const trim=ctx.createGain(),lim=ctx.createDynamicsCompressor();
lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=0.003;lim.release.value=0.15;
let node=src;filters.forEach(f=>{node.connect(f);node=f});node.connect(trim);trim.connect(lim);lim.connect(ctx.destination);

const outs=[],ins=[];
F.forEach((f,i)=>{const d=document.createElement('div');d.className='band';
d.innerHTML='<output></output><input class="v" type="range" min="-12" max="12" step="0.5" aria-label="'+LBL[i]+' Hz gain"><label>'+LBL[i]+'</label>';
const inp=d.querySelector('input');inp.addEventListener('input',()=>{g[i]=+inp.value;update()});
outs.push(d.querySelector('output'));ins.push(inp);$('bands').appendChild(d)});
Object.keys(PRE).forEach(n=>{const o=document.createElement('option');o.value=o.textContent=n;$('chips').appendChild(o)});const cu=document.createElement('option');cu.value='';cu.textContent='Custom';cu.hidden=true;$('chips').appendChild(cu);$('chips').addEventListener('change',e=>{if(PRE[e.target.value]){g=PRE[e.target.value].slice();update()}});
const WB=[1,1,.8,.4,0,0,0,0,0,0],WV=[0,0,0,0,.4,.8,1,.6,0,0],WT=[0,0,0,0,0,0,0,.4,.8,1],tin={},tout={};
[['b','Bass'],['v','Vocals'],['t','Treble']].forEach(([k,n])=>{const r=document.createElement('div');r.className='pre';r.innerHTML='<label>'+n+'</label><input type="range" min="-6" max="6" step="0.5" aria-label="'+n+'"><output></output>';const i=r.querySelector('input');i.addEventListener('input',()=>{tn[k]=+i.value;update()});tin[k]=i;tout[k]=r.querySelector('output');$('tone').appendChild(r)});
$('pre').value=pre;$('pre').addEventListener('input',e=>{pre=+e.target.value;update()});
$('reset').onclick=()=>{g=Array(10).fill(0);pre=0;tn={b:0,v:0,t:0};$('pre').value=0;update()};
const fmt=v=>(v>0?'+':v<0?'\u2212':'')+Math.abs(v).toFixed(v%1?1:0);
function update(){
 const ef=g.map((v,i)=>v+tn.b*WB[i]+tn.v*WV[i]+tn.t*WT[i]),mx=Math.max(0,...ef);
 g.forEach((v,i)=>{filters[i].gain.value=ef[i];ins[i].value=v;outs[i].textContent=fmt(v)});
 for(const k of ['b','v','t']){tin[k].value=tn[k];tout[k].textContent=fmt(tn[k])+' dB'}
 trim.gain.value=Math.pow(10,(pre-mx)/20);
 $('preo').textContent=fmt(pre)+' dB';
 $('head').textContent='Headroom: '+(mx?'\u2212'+mx.toFixed(1)+' dB applied automatically to avoid clipping':'0 dB');
 {const m=Object.keys(PRE).find(n=>PRE[n].every((v,i)=>v===g[i]));$('chips').value=m||''}
 draw();save();
}
const cv=$('curve'),c2=cv.getContext('2d'),N=200,fr=new Float32Array(N),mag=new Float32Array(N),ph=new Float32Array(N);
for(let i=0;i<N;i++)fr[i]=20*Math.pow(1000,i/(N-1));
function draw(){
 const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;
 const dpr=window.devicePixelRatio||1;
 if(cv.width!==w*dpr||cv.height!==h*dpr){cv.width=w*dpr;cv.height=h*dpr}
 c2.setTransform(dpr,0,0,dpr,0,0);c2.clearRect(0,0,w,h);
 const cs=getComputedStyle(document.documentElement),line=cs.getPropertyValue('--line'),acc=cs.getPropertyValue('--acc'),mute=cs.getPropertyValue('--mute');
 const R=15,Y=d=>h/2-(d/R)*(h/2-10),X=f=>26+(Math.log10(f/20)/3)*(w-30);
 c2.font='11px "Instrument Sans",sans-serif';c2.fillStyle=mute;c2.strokeStyle=line;c2.lineWidth=1;
 [-12,-6,0,6,12].forEach(d=>{c2.beginPath();c2.moveTo(26,Y(d));c2.lineTo(w,Y(d));c2.stroke();c2.fillText(d,2,Y(d)+4)});
 [100,1000,10000].forEach(f=>{c2.beginPath();c2.moveTo(X(f),4);c2.lineTo(X(f),h-4);c2.stroke();c2.fillText(f>=1000?f/1000+'k':f,X(f)+3,h-3)});
 const tot=new Float32Array(N);
 filters.forEach(f=>{f.getFrequencyResponse(fr,mag,ph);for(let i=0;i<N;i++)tot[i]+=20*Math.log10(mag[i])});
 c2.beginPath();for(let i=0;i<N;i++){const x=X(fr[i]),y=Y(Math.max(-R,Math.min(R,tot[i])));i?c2.lineTo(x,y):c2.moveTo(x,y)}
 c2.strokeStyle=acc;c2.lineWidth=2.5;c2.lineJoin='round';c2.stroke();
}
window.addEventListener('resize',draw);$('eqd').addEventListener('toggle',draw);

const dbp=new Promise((res,rej)=>{try{const r=indexedDB.open('iemplayer',1);r.onupgradeneeded=()=>r.result.createObjectStore('s',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
const dbx=(mode,fn)=>dbp.then(d=>new Promise((res,rej)=>{const t=d.transaction('s',mode),r=fn(t.objectStore('s'));t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)})).catch(()=>null);
let songs=[],cur=-1,url=null;
const t=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const hue=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return h};

function meta(blob){return new Promise(res=>{const a=new Audio(),u=URL.createObjectURL(blob);let d=0;const end=v=>{if(d)return;d=1;clearTimeout(tm);res(isFinite(v)?v:0);URL.revokeObjectURL(u);a.removeAttribute('src')};const tm=setTimeout(()=>end(0),4000);a.preload='metadata';a.onloadedmetadata=()=>end(a.duration);a.onerror=()=>end(0);a.src=u})}
let seq=0;const aurl={};
const artUrl=s=>s.art?(aurl[s.id]||(aurl[s.id]=URL.createObjectURL(s.art))):null;
const rd=async(f,a,b)=>new Uint8Array(await f.slice(a,b).arrayBuffer());
const u32=(d,o)=>((d[o]<<24)|(d[o+1]<<16)|(d[o+2]<<8)|d[o+3])>>>0;
const ss=(d,o)=>(d[o]<<21)|(d[o+1]<<14)|(d[o+2]<<7)|d[o+3];
const tag=(d,o)=>String.fromCharCode(d[o],d[o+1],d[o+2],d[o+3]);
const img=d=>d&&d.length>100?new Blob([d],{type:d[0]===0x89?'image/png':'image/jpeg'}):null;
async function id3(f){
 const h=await rd(f,0,10);if(tag(h,0).slice(0,3)!=='ID3'||h[3]<3)return null;
 const v=h[3],d=await rd(f,10,10+ss(h,6));let o=0;
 if(h[5]&64)o=v===4?ss(d,0):u32(d,0)+4;
 while(o+10<d.length&&d[o]){
  const s=v===4?ss(d,o+4):u32(d,o+4);
  if(tag(d,o)==='APIC'){
   const b=d.subarray(o+10,o+10+s),e=b[0];let i=1;while(i<b.length&&b[i])i++;i+=2;
   if(e===1||e===2){while(i<b.length&&!(b[i]===0&&b[i+1]===0))i++;i+=2}else{while(i<b.length&&b[i])i++;i++}
   return img(b.subarray(i));
  }
  o+=10+s;
 }
 return null;
}
async function flac(f){
 if(tag(await rd(f,0,4),0)!=='fLaC')return null;
 let o=4;
 for(;;){
  const bh=await rd(f,o,o+4);if(bh.length<4)return null;
  const last=bh[0]&128,t=bh[0]&127,len=(bh[1]<<16)|(bh[2]<<8)|bh[3];o+=4;
  if(t===6){
   const d=await rd(f,o,o+len);let i=4;i+=4+u32(d,i);i+=4+u32(d,i)+16;
   const n=u32(d,i);i+=4;return img(d.subarray(i,i+n));
  }
  o+=len;if(last)return null;
 }
}
async function m4a(f){
 if(tag(await rd(f,4,8),0)!=='ftyp')return null;
 let o=0;
 while(o<f.size){
  const bh=await rd(f,o,o+8);let s=u32(bh,0);
  if(s===1)s=u32(await rd(f,o+8,o+16),4);
  if(s<8)return null;
  if(tag(bh,4)==='moov'){
   const d=await rd(f,o,o+Math.min(s,16e6));
   for(let i=0;i<d.length-24;i++){if(tag(d,i)==='covr'){const ds=u32(d,i+4);return img(d.subarray(i+20,i+4+ds))}}
   return null;
  }
  o+=s;
 }
 return null;
}
async function getArt(f){for(const fn of [id3,flac,m4a]){try{const r=await fn(f);if(r)return r}catch(e){}}return null}
const AUD=/\.(mp3|m4a|aac|flac|wav|ogg|oga|opus|weba|wma)$/i;
async function addFiles(fs){
 const bz=$('busy');
 const tot=fs.length;fs=fs.filter(f=>(f.type||'').startsWith('audio/')||AUD.test(f.name)).sort((a,b)=>(a.webkitRelativePath||a.name).localeCompare(b.webkitRelativePath||b.name,undefined,{numeric:true}));
 if(!fs.length){bz.textContent='No songs found in that selection.';return}
 for(let i=0;i<fs.length;i++){
  const f=fs[i];bz.textContent='Adding '+(i+1)+' of '+fs.length+'\u2026';
  const [dur,art]=await Promise.all([meta(f),getArt(f)]);
  const rec={id:Date.now()+Math.random().toString(36).slice(2,6),name:f.name.replace(/\.[^.]+$/,''),blob:f,art,dur,o:Date.now()*1000+(seq++%1000)};
  songs.push(rec);await dbx('readwrite',s=>s.put(rec));
  if(cur<0)playAt(0,false);else if(i%5===4||i===fs.length-1)render();
 }
 bz.textContent=tot>fs.length?'Skipped '+(tot-fs.length)+' files that aren\u2019t audio.':'';
}
for(const id of ['file'])$(id).addEventListener('change',e=>{const fs=[...e.target.files];e.target.value='';addFiles(fs)});
async function init(){
 const all=await dbx('readonly',s=>s.getAll());
 if(all){songs=all.sort((a,b)=>a.o-b.o)}
 render();
}
function render(){
 const ul=$('list');ul.textContent='';
 songs.forEach((s,i)=>{
  const li=document.createElement('li');if(i===cur)li.className='on';
  const b=document.createElement('button');b.className='pick';
  b.innerHTML='<span class="th"></span><span class="n"></span><span class="d">'+t(s.dur)+'</span>';const th=b.firstChild,au=artUrl(s);if(au)th.style.backgroundImage='url('+au+')';else{th.style.backgroundColor='hsl('+hue(s.name)+' 38% 32%)';th.textContent=([...s.name.trim()][0]||'\u266B').toUpperCase()}b.children[1].textContent=s.name;
  b.onclick=()=>playAt(i,true);
  const r=document.createElement('button');r.className='rm';r.setAttribute('aria-label','Remove '+s.name);r.innerHTML=ic('trash',1);
  r.onclick=()=>removeAt(i);
  li.append(b,r);ul.appendChild(li)});
 $('pl').textContent='Playlist ('+songs.length+')';
 $('empty').style.display=songs.length?'none':'block';
 const on=songs.length>0;['prev','next','play','seek'].forEach(k=>$(k).disabled=!on);
}
function removeAt(i){
 const s=songs[i];dbx('readwrite',st=>st.delete(s.id));songs.splice(i,1);if(aurl[s.id]){URL.revokeObjectURL(aurl[s.id]);delete aurl[s.id]}
 if(i===cur){audio.pause();audio.removeAttribute('src');cur=-1;showNow(null);if(songs.length)playAt(Math.min(i,songs.length-1),false)}
 else if(i<cur)cur--;
 render();
}
function showNow(s){
 $('title').textContent=s?s.name:'No song playing';
 $('sub').textContent=s?(cur+1)+' of '+songs.length:'Add songs to start';
 const a=$('art'),u=s&&artUrl(s);a.style.backgroundColor=s?'hsl('+hue(s.name)+' 38% 32%)':'#4B5D5A';a.style.backgroundImage=u?'url('+u+')':'';a.classList.toggle('has',!!u);a.textContent=u?'':s?([...s.name.trim()][0]||'\u266B').toUpperCase():'\u266B';
 if('mediaSession' in navigator){try{navigator.mediaSession.metadata=s?new MediaMetadata({title:s.name,artist:'IEM Player',artwork:u?[{src:u}]:[]}):null}catch(e){}}
}
async function playAt(i,go){
 if(i<0||i>=songs.length)return;
 cur=i;const s=songs[i];
 if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(s.blob);audio.src=url;
 showNow(s);render();
 if(go){try{await ctx.resume();await audio.play()}catch(e){$('sub').textContent='This file can\u2019t be played in your browser'}}
}
function nextIdx(){
 if(songs.length<2)return rep?cur:-1;
 if(shuffle){let n;do{n=Math.floor(Math.random()*songs.length)}while(n===cur);return n}
 if(cur+1<songs.length)return cur+1;
 return rep?0:-1;
}
function next(auto){
 if(auto&&rep===2){audio.currentTime=0;audio.play();return}
 const n=nextIdx();if(n<0){$('play').innerHTML=ic('play');return}
 playAt(n,true);
}
function prev(){
 if(audio.currentTime>3||songs.length<2){audio.currentTime=0;return}
 playAt((cur-1+songs.length)%songs.length,true);
}
$('play').onclick=async()=>{
 if(cur<0)return playAt(0,true);
 try{await ctx.resume()}catch(e){}
 if(audio.paused)audio.play().catch(()=>{});else audio.pause();
};
$('next').onclick=()=>next(false);$('prev').onclick=prev;
function paintToggles(){
 $('shuf').setAttribute('aria-pressed',String(shuffle));
 $('rep').setAttribute('aria-pressed',String(rep>0));
 $('rep').setAttribute('aria-label',['Repeat off','Repeat all','Repeat one'][rep]);
 $('rep').innerHTML=ic('rep',1)+(rep===2?'<span style="position:absolute;font-size:10px;font-weight:600;margin:-26px 0 0 12px">1</span>':'');
 $('rep').style.position='relative';
}
$('shuf').onclick=()=>{shuffle=!shuffle;paintToggles();save()};
$('rep').onclick=()=>{rep=(rep+1)%3;paintToggles();save()};
audio.addEventListener('play',()=>$('play').innerHTML=ic('pause'));
audio.addEventListener('pause',()=>$('play').innerHTML=ic('play'));
audio.addEventListener('ended',()=>next(true));
audio.addEventListener('loadedmetadata',()=>{$('seek').max=audio.duration;$('dur').textContent=t(audio.duration);if(songs[cur]&&!songs[cur].dur){songs[cur].dur=audio.duration;render()}});
let seeking=false;
audio.addEventListener('timeupdate',()=>{if(!seeking)$('seek').value=audio.currentTime;$('cur').textContent=t(audio.currentTime)});
$('seek').addEventListener('input',()=>{seeking=true;$('cur').textContent=t(+$('seek').value)});
$('seek').addEventListener('change',()=>{audio.currentTime=+$('seek').value;seeking=false});
if('mediaSession' in navigator){try{
 navigator.mediaSession.setActionHandler('play',()=>audio.play());
 navigator.mediaSession.setActionHandler('pause',()=>audio.pause());
 navigator.mediaSession.setActionHandler('previoustrack',prev);
 navigator.mediaSession.setActionHandler('nexttrack',()=>next(false));
}catch(e){}}
paintToggles();update();init();
