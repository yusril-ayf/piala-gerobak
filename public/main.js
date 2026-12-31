{const T=THREE,$=i=>document.getElementById(i),stage=$('stage'),lerp=(a,b,k)=>a+(b-a)*k;
const byId=Object.fromEntries(TEAMS.map(t=>[t.id,t]));
let sv={};try{sv=JSON.parse(localStorage.getItem('pg1')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('pg1',JSON.stringify(sv))}catch(e){}};
sv.me=byId[sv.me]?sv.me:'bakso';sv.op=byId[sv.op]?sv.op:'jamu';sv.lv=sv.lv||'mudah';sv.fd=sv.fd||'rumput';sv.cu=sv.cu||'sore';sv.gq=sv.gq||'auto';
// ---------- ukuran panggung (selalu mendatar; di HP tegak panggung diputar)
let W=960,H=540,rot=false,U=15;const coarse=matchMedia('(pointer:coarse)').matches;let touch=coarse;stage.classList.toggle('touch',touch);
let rnd;try{rnd=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){
 // perangkat tanpa WebGL: beri tahu, jangan biarkan layar kosong
 stage.style.cssText='inset:0;transform:none;display:grid;place-items:center;padding:24px;background:#2a1216';stage.innerHTML='<div style="max-width:30em;text-align:center"><h1 style="font-size:2.4em;margin-bottom:.5em">Piala Gerobak</h1><p style="font-size:1.1em">Browser ini belum bisa menampilkan grafis 3D. Coba buka dengan Chrome, Edge, atau Safari versi terbaru, dan pastikan akselerasi hardware menyala.</p></div>';throw e}
rnd.shadowMap.enabled=true;rnd.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,16/9,.5,400);let dpr=1,lvl=0;
const LV=[1.75,1.25,1,.75];
function fit(){const w=innerWidth,h=innerHeight;rot=touch&&h>w*1.05;let a=rot?h:w,b=rot?w:h;if(!rot){if(a/b<1.5)b=Math.round(a/1.6);}if(a/b>2.4)a=Math.round(b*2.4);W=a;H=b;U=Math.min(W/64,H/36);
 stage.style.cssText=`width:${W}px;height:${H}px;font-size:${U}px;transform:translate(-50%,-50%)${rot?' rotate(90deg)':''}`;dpr=Math.min(devicePixelRatio||1,LV[lvl]);rnd.setPixelRatio(dpr);rnd.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();fx&&(fx.m.uniforms.h.value=H*dpr/(2*Math.tan(cam.fov*Math.PI/360)))}
const pt=e=>{const x=e.clientX,y=e.clientY,cx=innerWidth/2,cy=innerHeight/2;return rot?[(y-cy)+W/2,-(x-cx)+H/2]:[x-cx+W/2,y-cy+H/2]};
let fx=null;fit();addEventListener('resize',fit);
// ---------- dunia
const hemi=new T.HemisphereLight('#fff','#777',1),sun=new T.DirectionalLight('#fff',2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-36,right:36,top:26,bottom:-24,near:1,far:110});sun.shadow.bias=-.0015;sun.shadow.normalBias=.04;scene.add(hemi,sun,sun.target);
let w,acts=[],ball,ballM,plain=new T.MeshPhongMaterial({shininess:70,specular:'#777'}),glow,decoy=[],ring,arrow,zoneM=[],blob,wallM=[],portraits=[];
const WEA={sore:{h:['#ffd9b8','#6a5a48',1.7],s:['#ffc98a',2.7],p:[26,24,-16],f:'#e9a377',g:'#7d8f45'},malam:{h:['#8ea6ff','#3a3f55',1.35],s:['#fff0cf',2.1],p:[-14,34,14],f:'#1b2350',g:'#33523a'},hujan:{h:['#d5e2ea','#5d6a5c',2.0],s:['#e6eef5',1.2],p:[10,36,12],f:'#93a4ad',g:'#587a4a'}};
const texC={};function setEnv(){const k=sv.cu,E=WEA[k];const p='p'+sv.fd,s='s'+k;w.pitch.material.map=texC[p]=texC[p]||Art.pitchTex(sv.fd);w.pitch.material.needsUpdate=true;w.pitch.material.color.set(k==='hujan'?'#c9d2d0':'#fff');w.sky.material.map=texC[s]=texC[s]||Art.skyTex(k);w.sky.material.needsUpdate=true;
 hemi.color.set(E.h[0]);hemi.groundColor.set(E.h[1]);hemi.intensity=E.h[2];sun.color.set(E.s[0]);sun.intensity=E.s[1];sun.position.set(...E.p);scene.fog=new T.Fog(E.f,62,170);w.gMat.color.set(E.g);w.rain.visible=k==='hujan';w.bulbs.visible=k==='malam';w.signMat.emissive=new T.Color(k==='malam'?'#666':k==='sore'?'#9a9a9a':'#333');w.signMat.emissiveMap=w.signMat.map;w.signMat.needsUpdate=true;stage.style.background=E.f}
function build(){w=Art.world(TEAMS);scene.add(w.grp);fx=new Art.Fx();scene.add(fx.o);
 for(let i=0;i<12;i++){const a=new Art.Actor();acts.push(a);scene.add(a.g)}
 ball=new T.Mesh(new T.SphereGeometry(.42,18,14),ballM=new T.MeshLambertMaterial({map:Art.ballTex()}));ball.castShadow=true;scene.add(ball);
 const gm=new T.MeshBasicMaterial({transparent:true,opacity:.35,depthWrite:false});glow=new T.Mesh(new T.SphereGeometry(.95,16,12),gm);scene.add(glow);
 for(let i=0;i<2;i++){const d=new T.Mesh(ball.geometry,plain);d.visible=false;scene.add(d);decoy.push(d)}
 ring=new T.Mesh(new T.RingGeometry(.72,.95,28),new T.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.95,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;scene.add(ring);
 arrow=new T.Mesh(new T.ConeGeometry(.3,.5,4),new T.MeshBasicMaterial({color:'#ffd23f'}));arrow.rotation.x=Math.PI;scene.add(arrow);
 const sc=document.createElement('canvas');sc.width=sc.height=64;{const x=sc.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.72,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}const soft=new T.CanvasTexture(sc);
 for(let i=0;i<14;i++){const z=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false}));z.rotation.x=-Math.PI/2;z.position.y=.02+i*.002;z.visible=false;scene.add(z);zoneM.push(z)}
 blob=new T.InstancedMesh(new T.CircleGeometry(.8,16),new T.MeshBasicMaterial({color:'#000',transparent:true,opacity:.3,depthWrite:false}),13);blob.frustumCulled=false;scene.add(blob);
 for(let s=0;s<2;s++){const g=new Art.Geo();g.add(Art.box(.7,3.4,8.6),'#c97f24',0,1.7,0).add(Art.box(.8,3,8.1),'#f0bd52',0,1.75,0);for(let i=0;i<16;i++)g.add(Art.sph(.17,7,5),i%3?'#5a2e10':'#fff0c0',(i%2?.42:-.42),.8+(i*7%5)*.5,-3.6+i*.48);const m=new T.Mesh(g.build(),Art.mat);m.castShadow=true;m.visible=false;scene.add(m);wallM.push(m)}
 setEnv()}
function makePortraits(){const cs=[],a=acts[0],S=new T.Scene(),h=new T.HemisphereLight('#fff','#a98',2.2),d=new T.DirectionalLight('#fff3dc',2.2);d.position.set(3,5,6);S.add(h,d);const pc=new T.PerspectiveCamera(30,1,.1,50);pc.position.set(1.1,2.7,6.1);pc.lookAt(0,2.05,0);scene.remove(a.g);S.add(a.g);rnd.setPixelRatio(1);rnd.setSize(176,176,false);rnd.setClearColor('#000',1);
 for(const t of TEAMS){a.set(t,0,0);a.g.position.set(0,0,0);a.g.rotation.y=.35;S.background=new T.Color(t.c).lerp(new T.Color('#fff'),.25);rnd.render(S,pc);const c=document.createElement('canvas');c.width=c.height=176;c.getContext('2d').drawImage(rnd.domElement,0,0);cs.push(c)}
 S.remove(a.g);scene.add(a.g);fit();return cs}
// ---------- masukan
const key={},press={};const inp={x:0,z:0,sprint:false,pass:false,shoot:false,shootDown:false,skill:false};
const KM={KeyJ:'pass',KeyZ:'pass',KeyK:'shoot',KeyX:'shoot',Space:'shoot',KeyL:'skill',KeyC:'skill',ShiftLeft:'sprint',ShiftRight:'sprint',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d'};
addEventListener('keydown',e=>{const k=KM[e.code];if(mode==='play'&&!paused&&k){e.preventDefault();if(!e.repeat)press[k]=1;key[k]=1}if((e.code==='Escape'||e.code==='KeyP')&&mode==='play'){e.preventDefault();$('help').classList.contains('on')?0:setPause(!(paused||menuOpen))}});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)key[k]=0});
const ptr={};let jx=0,jz=0,jb=null;const TB=[['tj','pass'],['tk','shoot'],['tl','skill']];
function tbHit(x,y){let b=null,bd=1e9;const R=stage.classList;for(const[id,k]of TB){const el=$(id),cx=el.offsetLeft+el.offsetWidth/2,cy=el.offsetTop+el.offsetHeight/2,d=Math.hypot(x-cx,y-cy)-el.offsetWidth/2;if(d<bd){bd=d;b=[id,k]}}return bd<U*2.2?b:null}
const joy=(x,y)=>{const R=U*5;let dx=(x-jb[0])/R,dy=(y-jb[1])/R,m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}if(m<.14)dx=dy=0;jx=dx;jz=dy;$('nub').style.transform=`translate(${dx*U*4}px,${dy*U*4}px)`};
stage.addEventListener('pointerdown',e=>{Snd.resume();if(e.pointerType==='touch'&&!touch){touch=true;stage.classList.add('touch');fit()}if(mode!=='play'||paused||menuOpen||e.pointerType!=='touch'||e.target.closest('button'))return;const[x,y]=pt(e);if(x<W*.45){if(jb)return;const J=$('joy');const h=J.offsetWidth/2;jb=[Math.max(h,x),Math.min(H-h,Math.max(h,y))];J.style.left=jb[0]-h+'px';J.style.bottom=H-jb[1]-h+'px';ptr[e.pointerId]='joy';joy(x,y)}else{const b=tbHit(x,y);if(b){ptr[e.pointerId]=b;press[b[1]]=1;key['t'+b[1]]=1;$(b[0]).classList.add('dn')}}});
addEventListener('pointermove',e=>{if(ptr[e.pointerId]==='joy')joy(...pt(e))});
const up=e=>{const p=ptr[e.pointerId];if(!p)return;delete ptr[e.pointerId];if(p==='joy'){jb=null;jx=jz=0;$('nub').style.transform='';$('joy').style.left=$('joy').style.bottom=''}else{key['t'+p[1]]=0;$(p[0]).classList.remove('dn')}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('contextmenu',e=>e.preventDefault());
function readInput(){let x=(key.r?1:0)-(key.l?1:0),z=(key.d?1:0)-(key.u?1:0);if(x&&z){x*=.707;z*=.707}let sp=!!key.sprint;if(jb){x=jx;z=jz;sp=Math.hypot(jx,jz)>.93}inp.x=x;inp.z=z;inp.sprint=sp;inp.pass=!!press.pass;inp.shootDown=!!press.shoot;inp.shoot=!!(key.shoot||key.tshoot);inp.skill=!!press.skill;for(const k in press)press[k]=0}
// ---------- layar
let mode='title',paused=false,M=null,cupMode=false,online=false,gid=0,active='me',time=0,ended=0;const mods=['help','pause','res','cup','onl'];
const show=m=>{mode=m;stage.classList.toggle('net',online);$('sy').classList.toggle('on',online&&m!=='title');$('sy').classList.toggle('pl',m==='play');$('sm').classList.remove('on');$('wt').style.display='none';for(const i of['title','sel'])$(i).classList.toggle('on',i===m);$('hud').classList.toggle('on',m==='play');$('bp').style.display=m==='play'?'':'none';$('bf').style.display=m==='play'?'none':'';$('bs').style.display=m==='title'?'':'none';if(m==='sel')$('bf').style.display='none';mods.forEach(i=>$(i).classList.remove('on'));Snd.music(true);if(m!=='play')Snd.crowd(.02);for(const a of acts)a.cheer=0;for(const z of zoneM)z.visible=false;wallM.forEach(x=>x.visible=false)};
const setPause=v=>{paused=v&&!online;menuOpen=v;$('pause').classList.toggle('on',v);$('bgq').textContent=sv.gq==='auto'?'Grafis: otomatis':'Grafis: ringan';for(const k in key)key[k]=0;if(!online){Snd.crowd(v?0:.09);Snd.music(!v)}};
const on=(i,f)=>$(i).addEventListener('click',()=>{Snd.resume();Snd.fx('click');f()});
const pan=(el,t,l)=>{const v=x=>Math.round((x-.9)/.2*100)+'%';el.innerHTML=`<small>${l}</small><h2>${t.name}</h2><div class="bar">Lari<span style="--w:${v(t.spd)}"></span></div><div class="bar">Tendang<span style="--w:${v(t.pow)}"></span></div><div class="bar">Tahan<span style="--w:${v(t.def)}"></span></div><i><b>${t.atk.n}</b>${t.atk.d}</i><i><b>${t.dfn.n}</b>${t.dfn.d}</i>`};
const LVN={mudah:'Mudah',sedang:'Sedang',sulit:'Sulit'},FDN={rumput:'Rumput',tanah:'Tanah merah'},CUN={sore:'Senja',malam:'Malam',hujan:'Hujan'};
let menuOpen=false;
function drawSel(){if(online)return drawRoom();$('bgo').textContent='Main!';$('pa').classList.remove('rdy');$('pb').classList.remove('rdy');$('vs').textContent='lawan';for(const i of['olv','ofd','ocu'])$(i).style.display='';const a=byId[sv.me],b=byId[sv.op];pan($('pa'),a,'Timmu');$('pb').style.display=$('vs').style.display=cupMode?'none':'';pan($('pb'),b,'Lawan');$('pa').classList.toggle('act',active==='me');$('pb').classList.toggle('act',active==='op');[...$('cards').children].forEach((c,i)=>{c.classList.toggle('me',TEAMS[i].id===sv.me);c.classList.toggle('op',!cupMode&&TEAMS[i].id===sv.op)});
 $('olv').innerHTML='<small>Tingkat</small>'+LVN[sv.lv];$('ofd').innerHTML='<small>Lapangan</small>'+FDN[sv.fd];$('ocu').innerHTML='<small>Cuaca</small>'+CUN[sv.cu];acts[0].set(a,1,0);acts[1].set(b,1,0);save()}
const cyc=(k,o)=>()=>{const l=Object.keys(o);if(online&&(Net.me.r||(Net.opp&&!Net.isHost)))return;sv[k]=l[(l.indexOf(sv[k])+1)%l.length];if(k!=='lv')setEnv();drawSel()};
on('olv',cyc('lv',LVN));on('ofd',cyc('fd',FDN));on('ocu',cyc('cu',CUN));on('pa',()=>{active='me';drawSel()});on('pb',()=>{if(online)return;active='op';drawSel()});
const pick=id=>{if(online){if(Net.me.r)return;sv.me=id;Snd.fx(id);return drawSel()}const o=active==='me'?'op':'me';if(!cupMode&&sv[o]===id)sv[o]=sv[active];sv[active]=id;Snd.fx(id);if(!cupMode&&active==='me')active='op';drawSel()};
function toTitle(){show('title');M=null;tint(false);TEAMS.forEach((t,i)=>acts[i].set(t,1,0))}
on('bq',()=>{online=false;cupMode=false;active='me';show('sel');drawSel()});on('bc',()=>{online=false;cupMode=true;active='me';if(sv.cup&&!sv.cup.done){show('sel');drawSel();drawCup()}else{show('sel');drawSel()}});on('bback',()=>{if(online)quitNet();toTitle()});
const KT=()=>touch?[['Kiri','Geser untuk lari, dorong penuh untuk sprint','Sama'],['Oper','Oper ke arah gerakmu','Ganti pemain'],['Tembak','Tahan supaya lebih keras','Rebut bola'],['Jurus','Jurus menyerang','Jurus bertahan']]:[['Panah / WASD','Lari','Lari'],['Shift','Sprint','Sprint'],['J / Z','Oper ke arah gerakmu','Ganti pemain'],['K / X / Spasi','Tahan supaya tembakan lebih keras','Rebut bola'],['L / C','Jurus menyerang','Jurus bertahan'],['P / Esc','Jeda','Jeda']];
const help=()=>{$('kt').innerHTML='<span></span><span>Saat membawa bola</span><span>Saat bertahan</span>'+KT().map(r=>`<b>${r[0]}</b><span>${r[1]}</span><span>${r[2]}</span>`).join('');$('help').classList.add('on')};
on('bh',help);on('bh2',help);on('bhx',()=>$('help').classList.remove('on'));
on('bs',()=>{$('bs').textContent='Suara: '+(Snd.toggle()?'nyala':'mati')});
on('bf',()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p&&p.catch&&p.catch(()=>{});p&&p.then&&p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{}))}catch(e){}});
on('bp',()=>setPause(true));on('bres',()=>setPause(false));on('bquit',()=>{setPause(false);if(online){quitNet();return toTitle()}if(cupMode){show('sel');drawSel();drawCup()}else toTitle()});
on('bgq',()=>{sv.gq=sv.gq==='auto'?'ringan':'auto';save();setQ(sv.gq==='ringan'?2:0);$('bgq').textContent=sv.gq==='auto'?'Grafis: otomatis':'Grafis: ringan'});
function setQ(l){lvl=l;sun.castShadow=l<2;fit()}
on('bgo',()=>{if(online){if(!Net.opp)return;Net.me.r=Net.me.r?0:1;drawSel();return tryStart()}if(cupMode){newCup();drawCup()}else start(sv.me,sv.op)});
addEventListener('blur',()=>{for(const k in key)key[k]=0});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play'&&!paused&&!ended&&!online)setPause(true);if(document.hidden)Snd.music(false)});
// ---------- online
const mc=()=>{const l='abcdefghjkmnpqrstuvwxyz';let s='';for(let i=0;i<5;i++)s+=l[Math.random()*l.length|0];return s};
function quitNet(){Net.leave();online=false;stage.classList.remove('net');Net.me=null}
function drawRoom(){const a=byId[sv.me],o=Net.opp,b=o&&byId[o.tm],me=Net.me;me.tm=sv.me;if(!o||Net.isHost){me.fd=sv.fd;me.cu=sv.cu}else if(o.fd!==sv.fd||o.cu!==sv.cu){sv.fd=o.fd;sv.cu=o.cu;setEnv()}
 pan($('pa'),a,'Kamu, '+(me.n||'Pemain'));$('pb').style.display=$('vs').style.display='';$('vs').textContent=o?'lawan':'';if(o){pan($('pb'),b,'');$('pb').firstChild.textContent='Lawan, '+o.n}else $('pb').innerHTML='<h2>Menunggu lawan…</h2><i>Pertandingan bisa dimulai begitu lawan masuk ke ruang ini.</i>';
 $('pa').classList.add('act');$('pb').classList.remove('act');$('pa').classList.toggle('rdy',!!me.r);$('pb').classList.toggle('rdy',!!(o&&o.r));[...$('cards').children].forEach((c,i)=>{c.classList.toggle('me',TEAMS[i].id===sv.me);c.classList.toggle('op',!!o&&TEAMS[i].id===o.tm)});
 $('olv').style.display='none';$('ofd').innerHTML='<small>Lapangan</small>'+FDN[sv.fd];$('ocu').innerHTML='<small>Cuaca</small>'+CUN[sv.cu];$('bgo').textContent=!o?'Menunggu…':me.r?'Batal siap':'Siap!';
 const R=$('rm');R.textContent=Net.code==='umum'?'Ruang umum':'Kode ruang: ';if(Net.code!=='umum'){const e=document.createElement('b');e.textContent=Net.code;R.append(e)}
 acts[0].set(a,1,0);if(b)acts[1].set(b,1,0);save()}
function tryStart(){const o=Net.opp;if(!online||!o||!Net.isHost||mode!=='sel'||!Net.me.r||!o.r)return;gid=Net.me.g=Net.me.g+1;Net.me.G=null;start(sv.me,o.tm)}
Net.pre=me=>{if(M&&online&&mode==='play'&&!M.guest)me.G=Net.encode(M);else if(!M||mode!=='play')me.G=null};
Net.onchange=(k,msg)=>{if(k==='err'){online=false;$('om').textContent=msg;$('oq').disabled=$('oj').disabled=false;return}if(k==='join…'){$('om').textContent='Menghubungkan…';$('oq').disabled=$('oj').disabled=true;return}
 if(k==='on'){$('om').textContent='';$('oq').disabled=$('oj').disabled=false;online=true;cupMode=false;gid=0;show('sel');return drawSel()}
 if(!online)return;if(k==='drop'||k==='left'){const w0=mode;if(k==='drop')quitNet();M=null;if(k==='left'){show('sel');drawSel();bubble('Lawan keluar dari ruang')}else{toTitle();$('onl').classList.add('on');$('om').textContent='Sambungan terputus. Coba masuk lagi.'}return}
 if(k==='join'){gid=Net.isHost?Net.me.g:0;Snd.fx('full');bubble(Net.opp.n+' masuk!')}
 if(mode==='sel')drawSel();const o=Net.opp;if(!Net.isHost&&o.g>gid){gid=o.g;if(k==='join')return;show('sel');start(sv.me,o.tm)}else tryStart()};
let bbT=0;const bubble=t=>{$('bb').textContent=t;$('bb').style.display='block';clearTimeout(bbT);bbT=setTimeout(()=>$('bb').style.display='none',2600)};
Net.onsay=t=>{Snd.fx('trap');bubble(Net.opp.n+': '+t)};
$('sm').innerHTML=Net.SAY.map((t,i)=>`<button id="sy${i}">${t}</button>`).join('');Net.SAY.forEach((t,i)=>on('sy'+i,()=>{Net.say(i);bubble('Kamu: '+t);$('sm').classList.remove('on')}));on('sb2',()=>$('sm').classList.toggle('on'));
const enter=code=>{const n=Net.clean($('onm').value);if(!n){$('om').textContent='Isi nama panggilan dulu.';return $('onm').focus()}sv.nick=n;save();Net.join(code,{n,tm:sv.me,fd:sv.fd,cu:sv.cu})};
on('bo',()=>{$('onm').value=sv.nick||'';if(!$('okd').value)$('okd').value=sv.code||mc();$('om').textContent='';$('onl').classList.add('on')});on('ox',()=>{if(Net.st==='on…'){Net.leave();$('oq').disabled=$('oj').disabled=false}$('onl').classList.remove('on')});on('oq',()=>enter('umum'));
$('of').addEventListener('submit',e=>{e.preventDefault();Snd.resume();const c=$('okd').value.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12);if(c.length<3||c==='umum'){$('om').textContent='Kode minimal 3 huruf atau angka.';return}sv.code=c;enter(c)});
// ---------- piala
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function newCup(){const o=shuf(TEAMS.map(t=>t.id).filter(i=>i!==sv.me)).slice(0,7);o.splice(Math.random()*8|0,0,sv.me);sv.cup={me:sv.me,r:[o],sc:[],done:0};save()}
const RN=['Perempat final','Semifinal','Final'];
function drawCup(){const c=sv.cup,rd=c.r.length-1;let h='';for(let k=0;k<3;k++){h+='<div>';for(let i=0;i<4>>k;i++){const t=c.r[k]||[],s=(c.sc[k]||[])[i];h+='<div class="mt">'+[0,1].map(j=>{const id=t[i*2+j];if(!id)return'<span>menunggu</span>';const lose=s&&c.r[k+1]&&c.r[k+1][i]!==id;return`<span class="${lose?'x':''} ${id===c.me?'u':''}" style="--k:${byId[id].c}">${byId[id].name}<em style="font-style:normal">${s?s[j]:''}</em></span>`}).join('')+'</div>'}h+='</div>'}
 const ch=c.r[3]&&byId[c.r[3][0]];h+=`<div style="place-items:center;align-content:center;text-align:center"><svg viewBox="0 0 80 90" width="100%" style="max-width:9em"><path d="M18 8h44v22c0 16-9 26-22 28C27 56 18 46 18 30z" fill="#ffc72e"/><path d="M50 8h12v22c0 14-7 23-17 27 4-9 5-30 5-49z" fill="#e39a12"/><path d="M18 14H6c0 16 6 24 16 25M62 14h12c0 16-6 24-16 25" fill="none" stroke="#e39a12" stroke-width="5"/><path d="M36 57h8v12h-8z" fill="#e39a12"/><path d="M24 69h32v13H24z" fill="#8d1226"/></svg><div class="d" style="font-size:1.9em">${ch?ch.name+' juara':'Piala Gerobak'}</div></div>`;
 $('cb').innerHTML=h;const inn=c.r[rd].includes(c.me);const won=ch&&ch.id===c.me;c.done=ch||!inn?1:0;save();$('ct').textContent=won?'Kamu juara!':!inn||ch?'Perjalanan berhenti di sini':RN[rd];
 $('cr').innerHTML=c.done?'<button class="btn" id="cn">Piala baru</button><button class="btn b" id="cq">Menu utama</button>':'<button class="btn" id="cn">Main '+RN[rd].toLowerCase()+'</button><button class="btn b" id="cq">Simpan dan keluar</button>';
 $('cup').classList.add('on');on('cn',()=>{$('cup').classList.remove('on');if(c.done){sv.me=c.me;show('sel');drawSel()}else{const i=c.r[rd].indexOf(c.me);start(c.me,c.r[rd][i^1])}});on('cq',toTitle)}
function cupResult(){const c=sv.cup,rd=c.r.length-1,t=c.r[rd],nx=[],sc=[];for(let i=0;i<t.length;i+=2){const a=t[i],b=t[i+1];if(a===c.me||b===c.me){const w0=M.winner(),me=w0===0;const s=M.score.slice();const P=M.pen?M.pen.k.map(k=>k.reduce((x,y)=>x+y,0)):null;const f=j=>P?`${s[j]} (${P[j]})`:s[j];nx.push(me?c.me:a===c.me?b:a);sc.push(a===c.me?[f(0),f(1)]:[f(1),f(0)])}else{let x=Math.random()*4|0,y=Math.random()*4|0;if(x===y)Math.random()<.5?x++:y++;nx.push(x>y?a:b);sc.push([x,y])}}c.sc[rd]=sc;c.r.push(nx);save()}
// ---------- pertandingan
// kedua pemain memilih tim yang sama: lawan memakai seragam kebiruan
const mat2=Art.mat.clone();mat2.onBeforeCompile=Art.mat.onBeforeCompile;mat2.color.set('#7f9dff');
function tint(v){for(let i=5;i<10;i++){const a=acts[i],m=v?mat2:Art.mat;for(const x of[a.b,...a.a,...a.l])x.material=m}}
function start(a,b){M=new Match({teams:[byId[a],byId[b]],diff:sv.lv,len:120,hum:[true,online]});M.guest=online&&!Net.isHost;Net.reset();if(online)setPauseUi();M.ps.forEach((p,i)=>acts[i].set(p.T,p.i,p.gk));tint(a===b);show('play');ended=0;paused=false;for(const k in press)press[k]=0;$('na').textContent=byId[a].name;$('nb').textContent=byId[b].name;$('na').style.background=byId[a].c;$('nb').style.background=a===b?'#4a5fa8':byId[b].c;$('pk').style.display='none';$('sb').style.display='';Snd.crowd(.09);cp.set(0,9,26);hudS={};ban('Siap…',online?'Kamu ('+byId[a].name+') lawan '+Net.opp.n:byId[a].name+' lawan '+byId[b].name,'#8d1226',1.6)}
const setPauseUi=()=>{menuOpen=false;$('pause').classList.remove('on')};
let banT=0;function ban(t,s,k,d){const b=$('ban');b.classList.remove('on');void b.offsetWidth;b.style.setProperty('--k',k||'#8d1226');b.children[0].textContent=t;b.children[1].textContent=s||'';b.classList.add('on');banT=d||1.4}
let shake=0,skCam=0,hudS={},trailC=null,bs=1,flash=0;
const GOALT=['GOOOL!','Mantap, gol!','Laris manis!','Gol, borong!'];
function events(){for(const e of M.ev){const p=e.p,S=Snd.fx;switch(e.t){
 case'kick':S('kick',e.v);if(e.k){trailC=p.T;shake=.35}else trailC=null;fx.burst(M.ball.x,.3,M.ball.z,5,3,sv.fd==='tanah'?'#c98a5b':'#a8c46a',{s0:.3,l:.4});break;
 case'trap':S('trap');trailC=null;break;case'bounce':S('bounce',e.v);break;case'board':S('board',e.v);fx.burst(M.ball.x,M.ball.y,M.ball.z,5,3,'#fff3d0',{s0:.25,l:.35});break;case'post':S('post');shake=.3;break;
 case'slide':S('slide');fx.burst(p.x,.2,p.z,9,3.5,sv.fd==='tanah'?'#d39a6c':'#b7cf7c',{s0:.55,s1:.9,l:.5,al:.5,gr:2});break;case'steal':S('steal');fx.burst(p.x,1,p.z,8,4,['#fff','#ffd23f'],{s0:.3});break;case'block':S('block');break;
 case'hit':S('hit');fx.burst(p.x,1.6,p.z,9,4,e.kind==='ice'?['#dff6ff','#8fdcff']:['#ffd23f','#fff'],{s0:.4});break;
 case'save':S('save');shake=.25;if(M.state!=='pen')ban('Ditepis!','','#0e8c9b',.8);break;case'whistle':S('whistle',1);break;
 case'puff':fx.burst(e.x,1,e.z,22,6,['#fff',M.sk.p.T.c2,M.sk.p.T.c],{s0:1.1,s1:.4,l:.7,gr:-1});break;
 case'skill':S(p.T.id);ban(e.sk.n,'',p.T.c,1.05);shake=.2;for(let i=0;i<26;i++){const a=i/26*6.28;fx.add(p.x+Math.cos(a)*1.5,.2,p.z+Math.sin(a)*1.5,-Math.sin(a)*5,3+Math.random()*4,Math.cos(a)*5,.95,.6,.1,i%3?p.T.c:p.T.c2,.95,-1)}fx.burst(p.x,1.6,p.z,18,5,p.T.food,{s0:.55,s1:.35,l:1});break;
 case'goal':{S(e.s?'lose':'goal');Snd.crowd(.4);setTimeout(()=>Snd.crowd(.09),2500);shake=.6;const t=M.teams[e.s];ban(e.s?'Kebobolan':GOALT[Math.random()*4|0],t.name+(M.score[e.s]>1?' sudah '+M.score[e.s]+' gol':' mencetak gol'),t.c,2.6);acts.forEach((a,i)=>a.cheer=M.ps[i]&&M.ps[i].s===e.s?3.2:0);for(let k=0;k<4;k++)fx.burst(M.ball.x-Math.sign(M.ball.x)*2,2,(k-1.5)*2.4,22,9,['#d7263d','#ffd23f','#fff8ea','#12a5b5',t.food],{s0:.4,s1:.3,l:1.8,vy:5});break}
 case'ready':acts.forEach(a=>a.cheer=0);break;
 case'pen':ban('Adu penalti','Tiga tendangan, lalu siapa salah kalah','#8d1226',2);$('pk').style.display='flex';break;
 case'penres':S(e.ok===(e.s===0)?'goal':'lose');ban(e.ok?'Masuk!':'Gagal!','',M.teams[e.s].c,1.3);break;
 case'end':S('whistle',3);ended=1.6;break}}M.ev.length=0}
function finish(){const w0=M.winner(),st=M.stats,P=M.pen?M.pen.k.map(k=>k.reduce((a,b)=>a+b,0)):null,tt=st[0].own+st[1].own||1;$('rt').textContent=w0===0?'Dagangan laris, menang!':'Kalah, besok jualan lagi';const pc=Math.round(st[0].own/tt*100);
 $('rb').innerHTML=`<p class="d" style="font-size:3.2em;margin:0 0 .35em">${M.teams[0].name} ${M.score[0]} - ${M.score[1]} ${M.teams[1].name}</p>${P?`<p>Adu penalti ${P[0]} - ${P[1]}</p>`:''}<div class="sts">${[['Tembakan',st[0].shot,st[1].shot],['Penyelamatan kiper',st[0].save,st[1].save],['Rebut bola',st[0].steal,st[1].steal],['Penguasaan bola',pc+'%',100-pc+'%']].map(r=>`<span>${r[1]}</span><b>${r[0]}</b><span>${r[2]}</span>`).join('')}</div>`;
 if(online){Net.me.r=0;$('rr').innerHTML='<button class="btn" id="ra">Tanding ulang</button><button class="btn b" id="rs">Ganti tim</button><button class="btn b" id="rq">Keluar ruang</button>';on('ra',()=>{Net.me.r=1;show('sel');drawSel();tryStart()});on('rs',()=>{show('sel');drawSel()});on('rq',()=>{quitNet();toTitle()})}else if(cupMode){cupResult();$('rr').innerHTML='<button class="btn" id="ra">Lihat bagan</button>';on('ra',()=>{show('sel');drawSel();drawCup()})}else{$('rr').innerHTML='<button class="btn" id="ra">Tanding ulang</button><button class="btn b" id="rs">Ganti tim</button><button class="btn b" id="rq">Menu utama</button>';on('ra',()=>start(sv.me,sv.op));on('rs',()=>{active='me';show('sel');drawSel()});on('rq',toTitle)}
 $('res').classList.add('on');acts.forEach((a,i)=>a.cheer=i<10&&M.ps[i].s===w0?99:0)}
const set=(k,v,f)=>{if(hudS[k]!==v){hudS[k]=v;f(v)}};
function hud(){set('sc',M.score[0]+' - '+M.score[1],v=>$('sc').textContent=v);const mn=Math.min(90,Math.floor(M.t/M.len*90));set('tm',M.state==='pen'?'PEN':mn+"'",v=>$('tm').textContent=v);
 const mt=Math.round(M.meter[0]),b=M.ball,at=b.own&&b.own.s===0,T0=M.teams[0];set('mf',mt,v=>$('mf').style.transform=`scaleX(${v/100})`);set('full',mt>=100,v=>{$('mt').classList.toggle('full',v);$('tl').classList.toggle('full',v);if(v)Snd.fx('full')});
 const nm=M.state==='pen'?(M.pen.turn?(touch?'Geser kiri atau kanan untuk loncat':'Tahan kiri atau kanan untuk loncat'):(touch?'Geser arah, lalu Tembak':'Tahan arah, lalu tembak (K)')):mt>=100?(at?T0.atk.n:T0.dfn.n)+(touch?' siap!':' siap, tekan L'):(at?T0.atk.n:T0.dfn.n);set('mn',nm,v=>$('mn').textContent=v);
 set('sf',Math.round(M.stam*40),v=>$('sf').style.transform=`scaleX(${v/40})`);set('lab',at?1:0,v=>{$('tj').firstChild.textContent=v?'Oper':'Ganti';$('tk').firstChild.textContent=v?'Tembak':'Rebut'});
 if(M.state==='pen')set('pk',JSON.stringify(M.pen.k),()=>[0,1].forEach(s=>{const k=M.pen.k[s];$(s?'pkb':'pka').innerHTML=M.teams[s].name+Array.from({length:Math.max(3,k.length)},(_,i)=>`<i class="${k[i]==null?'':k[i]?'y':'n'}"></i>`).join('')}));
 const c=$('chg');if(M.charge>=0&&M.ctrl){v3.set(M.ctrl.x,3.6,M.ctrl.z).project(cam);c.style.display='block';c.style.transform=`translate(${(v3.x*.5+.5)*W-U*2.75}px,${(-v3.y*.5+.5)*H}px)`;c.firstChild.style.transform=`scaleX(${M.charge})`}else c.style.display='none'}
// ---------- kamera & gambar
const v3=new T.Vector3(),cp=new T.Vector3(0,9,30),cl2=new T.Vector3(0,1,0),tp=new T.Vector3(),tl=new T.Vector3(),ZC={bakso:'#c77f45',eskrim:'#c9f1ff',cilok:'#a85f2a',gorengan:'#e8b93a',sate:'#d8d2c8',siomay:'#ffffff',cendol:'#7a3d14'};
const mtx=new T.Matrix4(),qf=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)),v1=new T.Vector3(),vs=new T.Vector3();
function camera(dt){let k=4;if(mode==='title'){const a=Math.sin(time*.12)*.22;tp.set(Math.sin(a)*24,4.6,6+Math.cos(a)*20);tl.set(0,3.2,4);k=2}
 else if(mode==='sel'){tp.set(0,3.6,21.5);tl.set(0,.55,8);k=5}
 else{const b=M.ball,s=M.state;if(s==='skill'){const p=M.sk.p;tp.set(p.x+p.fx*2+3.4,2.7,p.z+7.5);tl.set(p.x,1.9,p.z);k=9}
  else if(s==='goal'&&M.st<2.7&&M.goalBy){const p=M.goalBy;tp.set(p.x-p.dir*2+2,3,p.z+9.5);tl.set(p.x,1.7,p.z);k=5}
  else if(s==='pen'||(s==='end'&&M.pen)){tp.set(F.HL-20.5,4.2,2.6);tl.set(F.HL,1.3,0);k=5}
  else{const bx=T.MathUtils.clamp(b.x,-20,20);tp.set(bx*.93,12.6,27+b.z*.22);tl.set(bx*.97+(b.own?b.own.dir*1.5:0),.6,b.z*.42-1.6);k=4.2}}
 const q=1-Math.exp(-k*dt);cp.lerp(tp,q);cl2.lerp(tl,q);cam.position.copy(cp);if(shake>0){shake-=dt;const m=shake*.5;cam.position.x+=(Math.random()-.5)*m;cam.position.y+=(Math.random()-.5)*m}cam.lookAt(cl2)}
const idle={vx:0,vz:0,kick:0,tack:0,rec:0,dive:0,stun:0,dash:0};let cat={x:-10,z:-13,t:0,tx:12,tz:-12};
function doCat(dt){const c=cat;c.t-=dt;if(c.t<=0){c.t=2+Math.random()*5;c.tx=Math.random()*50-25;c.tz=Math.random()<.35?Math.random()*20-10:(Math.random()<.5?-14:14)}let sp=2.2;if(mode==='play'){const b=M.ball;if(Math.hypot(b.x-c.x,b.z-c.z)<4){c.tx=c.x+(c.x-b.x)*3;c.tz=c.z+(c.z-b.z)*3;sp=8}}const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz);if(d>.3){c.x+=dx/d*sp*dt;c.z+=dz/d*sp*dt;w.cat.rotation.y=Math.atan2(dx,dz)}c.x=T.MathUtils.clamp(c.x,-27,27);c.z=T.MathUtils.clamp(c.z,-15,15);w.cat.position.set(c.x,d>.3?Math.abs(Math.sin(time*(sp*3)))*.12:0,c.z);w.cat.visible=mode!=='sel'&&!(mode==='play'&&M.state==='pen')}
let emT=0;
function draw(dt){time+=dt;w.uT.value=time;w.uJ.value=mode==='play'&&M.state==='goal'?.75:.14;const pl=mode==='play';doCat(dt);
 for(const a of acts)if(a.cheer>0)a.cheer-=dt;
 if(pl){const n=M.state==='skill'?dt*.25:dt;for(let i=0;i<12;i++){const a=acts[i],p=M.ps[i];a.g.visible=!!p;if(p){a.g.scale.setScalar(1);a.pose(p,n,time)}}}
 else for(let i=0;i<12;i++){const a=acts[i],sel=mode==='sel';a.g.visible=sel?i<(cupMode||(online&&!Net.opp)?1:2):true;if(!a.g.visible)continue;const x=sel?(cupMode?0:i?1.95:-1.95):(i-5.5)*2.25,z=sel?8:6-Math.abs(i-5.5)*.42;a.g.scale.setScalar(sel?1.2:1.05);const t=sel?Math.sin(time*.8)*.55+(cupMode?.2:i?-.35:.35):-(i-5.5)*.03;a.pose(Object.assign({},idle,{x,z,fx:Math.sin(t),fz:Math.cos(t)}),dt,time);if(!sel&&!a.cheer&&Math.random()<dt*.05)a.cheer=1.2}
 // bola
 ball.visible=glow.visible=pl;let bx=0,bz=0;decoy.forEach(d=>d.visible=false);
 if(pl){const b=M.ball,sh=b.shot;ball.position.set(b.x,b.y+.07,b.z);const sp=Math.hypot(b.vx,b.vz);if(sp>.2){v1.set(b.vz,0,-b.vx).normalize();ball.rotateOnWorldAxis(v1,sp*dt/.42)}bx=b.x;bz=b.z;
  const sk=sh&&sh.k;bs=lerp(bs,sk?1.45:1,Math.min(1,dt*10));ball.scale.setScalar(bs);ball.material=sk&&trailC?plain:ballM;if(sk&&trailC)plain.color.set(trailC.food);glow.visible=!!sk;if(sk){glow.position.copy(ball.position);glow.material.color.set(b.last.T.c);glow.scale.setScalar(1.1+Math.sin(time*30)*.12)}
  if(sk==='split')decoy.forEach((d,i)=>{const o=(i?1:-1)*Math.min(3.4,sh.t*9);d.visible=true;d.scale.setScalar(1.45);d.position.set(b.x,b.y,b.z+o)});
  emT-=dt;if(emT<=0){emT=.018;
   if(sk){const t=b.last.T;for(let i=0;i<2;i++)fx.add(b.x,b.y+.1,b.z,(Math.random()-.5)*2,Math.random()*2,(Math.random()-.5)*2,.5,sk==='fire'?1.3:.85,.1,sk==='fire'?(Math.random()<.5?'#ff5a1c':'#ffd23f'):sk==='freeze'?(Math.random()<.5?'#dff6ff':'#7fd6ff'):Math.random()<.5?t.c:t.food,.85,sk==='fire'?-4:2)}
   else if(sp>19&&!b.own)fx.add(b.x,b.y,b.z,0,0,0,.25,.6,.1,'#ffffff',.4,0);
   for(const p of M.ps){const t=p.T;if(p.dash>0)fx.add(p.x,.8+Math.random(),p.z,-p.dir*2,1,0,.6,1.3,.4,p.dk==='steam'?'#ffffff':t.c,.6,-1);if(M.boost[p.s]>0&&Math.random()<.35)fx.add(p.x,.4,p.z,0,2.5,0,.5,.4,.1,Math.random()<.5?'#f4d35e':'#6bdc7c',.9,-2);if(p.froz>0&&Math.random()<.4)fx.add(p.x+Math.random()-.5,1+Math.random()*1.4,p.z+.5,0,.5,0,.6,.45,.1,'#c9f1ff',.9,0);else if(p.stun>0&&p.stunK==='dizzy'&&Math.random()<.5){const a=time*9+p.i;fx.add(p.x+Math.cos(a)*.75,3.3,p.z+Math.sin(a)*.75,0,.2,0,.35,.32,.15,'#ffd23f',1,0)}}
   for(const z of M.zones){if(z.k==='slip'&&Math.random()<.8)continue;const a=Math.random()*6.28,r=Math.sqrt(Math.random())*z.r,t=M.teams[z.s];if(Math.random()<.75)fx.add(z.x+Math.cos(a)*r,.4,z.z+Math.sin(a)*r,0,1.6+Math.random(),0,1.1,1.7,2.4,z.k==='puff'?(t.id==='jamu'?'#f0c24a':'#ffffff'):ZC[t.id]||'#fff',.34,-.3)}}
  zoneM.forEach((m,i)=>{const z=M.zones[i];m.visible=!!z;if(z){m.position.x=z.x;m.position.z=z.z;m.scale.setScalar(z.r);m.material.color.set(ZC[M.teams[z.s].id]||M.teams[z.s].c2);m.material.opacity=Math.min(.7,z.t*.6)}});
  wallM.forEach((m,s)=>{const t=M.wall[s];m.visible=t>0;if(t>0){m.position.set((s?1:-1)*(F.HL-2.6),0,0);const k=Math.min(1,(8-t)*4,t*3);m.scale.set(1,Math.max(.01,k),1)}});
  const c=M.ctrl,vis=c&&M.state!=='end'&&M.state!=='goal'&&!(M.state==='pen'&&M.pen.ph!=='aim');ring.visible=arrow.visible=!!vis;if(vis){ring.position.x=c.x;ring.position.z=c.z;arrow.position.set(c.x,4.05+Math.sin(time*6)*.12,c.z);const f=M.meter[0]>=100;ring.scale.setScalar(f?1.15+Math.sin(time*10)*.12:1)}}
 else ring.visible=arrow.visible=false;
 blob.visible=!sun.castShadow;if(blob.visible)for(let i=0;i<13;i++){let ok=i<12?acts[i].g.visible:pl;v1.set(i<12?acts[i].g.position.x:bx,.03,i<12?acts[i].g.position.z:bz);vs.setScalar(ok?(i<12?1:.5):0.0001);blob.setMatrixAt(i,mtx.compose(v1,qf,vs))}blob.instanceMatrix.needsUpdate=true;
 if(Math.random()<dt*9&&sv.cu!=='hujan'){const c=w.carts[Math.random()*6|0];fx.add(c[0],3,c[1]+.6,.4,1.3,0,1.8,.9,2.2,'#ffffff',.22,-.2)}
 fx.step(dt);camera(dt);if(pl){const f=M.state==='skill'?M.sk.p:M.state==='goal'&&M.st<2.7?M.goalBy:null;if(f)M.ps.forEach((p,i)=>{if(p!==f&&p.z>f.z+.3&&Math.abs(p.x-(f.x+cam.position.x)/2)<4)acts[i].g.visible=false})}rnd.render(scene,cam)}
let last=0,fa=16,ft=0;
function frame(t){requestAnimationFrame(frame);const raw=t-last;last=t;const dt=Math.min(.034,Math.max(.001,raw/1000));
 if(raw<200){fa=fa*.95+raw*.05;ft+=raw;if(ft>2200){if(fa>21&&lvl<3&&!document.hidden){setQ(lvl+1);fa=16}ft=0}}
 if(!hold){tick(dt);if(!paused)draw(dt)}}
let hold=false;
function tick(dt){if(mode==='play'&&!paused){readInput();if(menuOpen){inp.x=inp.z=0;inp.sprint=inp.pass=inp.shoot=inp.shootDown=inp.skill=false}if(!ended){if(!online)M.step(dt,inp);else if(M.guest){const I=Net.me.I||[0,0,0,0,0,0,0];Net.me.I=[+inp.x.toFixed(2),+inp.z.toFixed(2),inp.sprint?1:0,inp.shoot?1:0,I[4]+(inp.pass?1:0),I[5]+(inp.shootDown?1:0),I[6]+(inp.skill?1:0)];Net.apply(M,dt,inp)}else if(Net.lag()<6000){M.step(dt,inp,Net.remote(M.state==='pen'));Net.log(M)}if(online)set('wt',Net.lag()>2500,v=>$('wt').style.display=v?'block':'none');events()}else if(ended>0){ended-=dt;if(ended<=0){ended=-1;finish()}}hud()}
 if(banT>0){banT-=dt;if(banT<=0)$('ban').classList.remove('on')}}
async function boot(){try{await Promise.race([document.fonts.load('40px "Lilita One"'),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 build();const ps=makePortraits();$('cards').innerHTML=TEAMS.map(t=>`<button style="--k:${t.c}" aria-label="${t.name}"><b>${t.name}</b></button>`).join('');[...$('cards').children].forEach((c,i)=>{c.prepend(ps[i]);c.addEventListener('click',()=>{Snd.resume();pick(TEAMS[i].id)})});
 if(sv.gq==='ringan')setQ(2);toTitle();rnd.compile(scene,cam);$('load').remove();$('mainbtn').style.visibility='';requestAnimationFrame(t=>{last=t;frame(t)});
 window.PG={start,tick,toTitle,set hold(v){hold=v},Net,inp,get M(){return M},rnd,key,press,acts,sv,setEnv,draw,get lvl(){return lvl}}}
setTimeout(boot,30)}
