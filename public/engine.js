// Aturan main, fisika bola, dan kecerdasan lawan. Tidak menyentuh grafis sama sekali.
const F={HL:36,HW:20,GW:3.9,GH:3.1};
const HOME=[[-34.8,0],[-18,-8.5],[-18,8.5],[-4,1.5],[11,-2.5]];
const DIFF={mudah:{spd:.87,think:.42,tackle:.4,save:.8,shoot:.5,trap:.3},sedang:{spd:.96,think:.26,tackle:.62,save:1,shoot:.75,trap:.7},sulit:{spd:1.03,think:.16,tackle:.85,save:1.1,shoot:1,trap:1}};
const cl=(v,a,b)=>v<a?a:v>b?b:v, hy=Math.hypot, R=Math.random;
const SHOTS={split:1,pierce:1,freeze:1,lob:1,fire:1,curve:1,meteor:1,burst:1};
const NOIN={x:0,z:0,sprint:false,pass:false,shoot:false,shootDown:false,skill:false,act:false,trap:false,sel:0};
const TIMERS=['stun','froz','kick','imm','cd','rec','dive','poke','root','rev','small','big','panic'];
class Match{
 // humans: sisi (0/1) tiap pemain manusia. Pemain pertama = yang memegang layar ini.
 constructor(o){
  this.teams=o.teams;this.H=(o.humans||(o.human===false?[]:[0])).map(s=>({s,c:null,st:1,ch:-1,ct:0,cyc:[],cyT:0,in:NOIN,tg:null,off:0}));
  this.diff=DIFF[o.diff||'sedang'];this.len=o.len||150;this.needWinner=o.needWinner!==false;
  this.t=0;this.score=[0,0];this.meter=[35,35];this.tr=[1,1];this.ev=[];this.zones=[];this.wall=[0,0];this.boost=[0,0];this.clone=null;this.web=null;this.stats=[{shot:0,save:0,steal:0,own:0},{shot:0,save:0,steal:0,own:0}];
  this.ps=[];
  for(let s=0;s<2;s++)for(let i=0;i<5;i++){const p={s,i,dir:s?-1:1,gk:!i,x:0,z:0,vx:0,vz:0,fx:s?-1:1,fz:0,tack:0,dash:0,think:0,mx:0,mz:0,T:o.teams[s]};for(const k of TIMERS)p[k]=0;this.ps.push(p)}
  this.ball={x:0,y:.35,z:0,vx:0,vy:0,vz:0,own:null,lock:null,lockT:0,shot:null,last:null};
  this.kickoff(0);
 }
 get ctrl(){return this.H[0]?this.H[0].c:this.ps[4]}get charge(){return this.H[0]?this.H[0].ch:-1}get stam(){return this.H[0]?this.H[0].st:1}
 team(s){return this.H.filter(h=>h.s===s&&!h.off)}
 hum(s){return this.H.some(h=>h.s===s&&!h.off)}
 by(p){return this.H.find(h=>h.c===p&&!h.off)}
 emit(t,d){this.ev.push(Object.assign({t},d))}
 mates(s){return this.ps.filter(p=>p.s===s)}
 foes(s){return this.ps.filter(p=>p.s!==s)}
 clear(p){for(const k of TIMERS)p[k]=0;p.tack=p.dash=p.vx=p.vz=0;p.slipz=null}
 place(s0){for(const p of this.ps){const h=HOME[p.i];p.x=cl(h[0],-F.HL+1,-3)*p.dir;p.z=h[1];if(p.i===4){p.x=-3.6*p.dir;p.z=p.s===s0?0:2.5}this.clear(p);p.fx=p.dir;p.fz=0}}
 kickoff(s){this.place(s);const b=this.ball,p=this.ps[s*5+4];p.x=-.9*p.dir;Object.assign(b,{x:0,y:.35,z:0,vx:0,vy:0,vz:0,own:p,shot:null,lockT:0,last:p});
  this.zones=this.zones.filter(z=>z.k==='trap');this.wall=[0,0];this.boost=[0,0];this.clone=this.web=null;for(const q of[0,1])this.team(q).forEach((h,i)=>{h.c=this.ps[q*5+4-i];h.ch=-1;h.ct=0;h.cyc=[]});this.state='kick';this.st=1.3;this.emit('ready')}
 // ---- status pemain
 loose(p){const b=this.ball;if(b.own===p){b.own=null;b.vx=(R()-.5)*6;b.vz=(R()-.5)*6;b.vy=3;b.lock=p;b.lockT=.6;b.shot=null}}
 hit(p,t,kind){if(p.imm>0||p.big>0||(p.dash>0&&p.dk==='sub'))return;if(p.gk)t*=.45;p.stun=Math.max(p.stun,t);p.stunK=kind;p.stT=p.stun;if(kind==='ice')p.froz=t;p.panic=0;this.loose(p);this.emit('hit',{p,kind})}
 // efek tanpa menjatuhkan: root (lengket), rev (arah terbalik), small (menciut), panic (lari tanpa arah)
 curse(p,k,t){if(p.imm>0||p.big>0||p.gk)return;p[k]=Math.max(p[k],t);if(k==='panic')this.loose(p);this.emit('hit',{p,kind:k})}
 assign(p){const l=this.team(p.s);if(!l.length||this.by(p))return;let h=null,bd=1e9;for(const q of l){const d=q.c?hy(q.c.x-p.x,q.c.z-p.z):0;if(d<bd){bd=d;h=q}}h.c=p;h.ch=-1}
 give(p){const b=this.ball;if(b.own===p)return;const prev=b.last;b.own=p;b.shot=null;b.vy=0;b.last=p;p.hold=0;this.web=null;if(!p.gk)p.imm=Math.max(p.imm,.45);
  if(prev&&prev.s!==p.s){this.stats[p.s].steal++;this.meter[p.s]=Math.min(100,this.meter[p.s]+5)}
  if(!p.gk)this.assign(p);for(const h of this.H)h.ch=-1;this.emit('trap',{p})}
 // ---- oper & tembak
 kickBall(p,vx,vy,vz,lock=.35){const b=this.ball;b.own=null;b.vx=vx;b.vy=vy;b.vz=vz;b.lock=p;b.lockT=lock;b.last=p;p.kick=.3;const m=hy(vx,vz)||1;p.fx=vx/m;p.fz=vz/m}
 bestMate(p,ix,iz,far){let best=null,bs=-1e9;const w=p.gk?13:8,op=far?24:13;for(const q of this.mates(p.s)){if(q===p||q.gk||q.stun>0||q.panic>0)continue;
   const dx=q.x-p.x,dz=q.z-p.z,d=hy(dx,dz);if(d<3)continue;let sc=-Math.abs(d-op)*.12;
   if(ix||iz)sc+=(dx*ix+dz*iz)/d*w;else sc+=dx*p.dir*.18;
   if(!far)for(const e of this.ps)if(e.s!==p.s){const t=cl(((e.x-p.x)*dx+(e.z-p.z)*dz)/(d*d),0,1),ds=hy(p.x+dx*t-e.x,p.z+dz*t-e.z);if(ds<2)sc-=(2-ds)*(ix||iz?.8:1.6)}
   if(sc>bs){bs=sc;best=q}}return best}
 pass(p,ix=0,iz=0,h=null,far=false){const q=this.bestMate(p,ix,iz,far);if(!q)return;const d=hy(q.x-p.x,q.z-p.z),v=far?cl(d*.78+4,11,27):cl(d*.95+9,13,28),t=d/v*1.15;
  const tx=cl(q.x+q.vx*t*.8,-F.HL+1,F.HL-1),tz=cl(q.z+q.vz*t*.8,-F.HW+1,F.HW-1),dx=tx-p.x,dz=tz-p.z,m=hy(dx,dz)||1;
  this.kickBall(p,dx/m*v,far?9*m/v*1.02:d>19?5:.5,dz/m*v);this.ball.shot=null;if(h&&!this.by(q))h.c=q;this.emit('kick',{p,v:far?.7:.4})}
 shoot(p,pw,aim,sk){const b=this.ball,g=F.HL*p.dir,keep=this.ps[(1-p.s)*5],hu=this.hum(p.s);
  let tz=aim==null?(keep.z>0?-1:1)*(1.6+R()*1.9):aim*3.3;const d=hy(g-p.x,tz-p.z);
  tz+=(R()-.5)*2*(hu?.35:.8)*(d/14);
  let v=(21+pw*11)*p.T.pow*(p.small>0?.72:1)*(p.big>0?1.22:1),vy=1.5+pw*4.2+R()*1.1;if(pw>.93)vy+=1.6;
  const k=sk&&sk.k;if(k==='pierce'){v=43;vy=1.4}if(k==='fire'){v=36;vy=2.4}if(k==='freeze'){v=29;vy=2.6}if(k==='split'){v=30;vy=2.4}if(k==='curve'){v=27;vy=2.2}if(k==='burst'){v=30;vy=2.4}
  if(k==='lob'){v=cl(d*1.05,11,24);const t=d/v;vy=(1.9+9*t*t)/t}
  if(!k&&d>16)vy=Math.max(vy,9*d/v*.8);
  const dx=g-p.x,dz=tz-p.z,m=hy(dx,dz)||1;
  if(k==='meteor')this.kickBall(p,dx/m*3,17,dz/m*3,1);else this.kickBall(p,dx/m*v,vy,dz/m*v,.5);
  b.shot={s:p.s,k,t:0,z0:dz/m*v,tz,roll:0,react:.13+R()*.12,fool:k==='split'&&R()<.62?(tz>0?-2.6:2.6):null,err:(R()-.5)*1.6};
  this.stats[p.s].shot++;this.emit('kick',{p,v:.6+pw*.4,shot:1,k})}
 // ---- merebut bola: rebut (cepat, aman) dan tekel (jauh, menjatuhkan, berisiko)
 toBall(p,r){const b=this.ball,dx=b.x-p.x,dz=b.z-p.z,d=hy(dx,dz);if(d<r){p.fx=dx/(d||1);p.fz=dz/(d||1)}}
 busy(p){return p.tack>0||p.rec>0||p.stun>0||p.cd>0||p.poke>0||p.panic>0||p.root>0}
 grab(p){if(this.busy(p))return;this.toBall(p,4);p.poke=.24;p.cd=.6;p.tried=0;this.emit('poke',{p})}
 tackle(p){if(this.busy(p))return;this.toBall(p,6.5);p.tack=.44;p.cd=1.3;p.tried=0;this.emit('slide',{p})}
 // ---- jebakan
 setTrap(p){const s=p.s;if(this.tr[s]<1||p.stun>0||this.state!=='play')return false;this.tr[s]-=1;const mine=this.zones.filter(z=>z.k==='trap'&&z.s===s);if(mine.length>=3)this.zones.splice(this.zones.indexOf(mine[0]),1);
  this.zones.push({x:cl(p.x-p.fx*1.3,-F.HL+2,F.HL-2),z:cl(p.z-p.fz*1.3,-F.HW+1,F.HW-1),r:1.35,t:25,s,k:'trap'});this.emit('settrap',{p});return true}
 spring(z,q){const s=z.s,k=this.teams[s].trap.k,b=this.ball,had=b.own===q;this.emit('sprung',{x:z.x,z:z.z,s});this.meter[s]=Math.min(100,this.meter[s]+8);
  if(k==='slip')this.hit(q,1.3,'slip');else if(k==='freeze')this.hit(q,1.8,'ice');else if(k==='launch')this.hit(q,1.3,'air');else if(k==='sleep')this.hit(q,2.2,'sleep');else if(k==='flat')this.hit(q,1.8,'flat');
  else if(k==='bomb'){for(const e of this.foes(s))if(hy(e.x-z.x,e.z-z.z)<4.2)this.hit(e,1.15,'air')}
  else if(k==='root')this.curse(q,'root',2.4);else if(k==='rev')this.curse(q,'rev',3.6);else if(k==='small')this.curse(q,'small',5);else if(k==='panic')this.curse(q,'panic',2.3);
  else if(k==='slow'){this.zones.push({x:z.x,z:z.z,r:4.2,t:4,s,k:'slow'})}
  else if(k==='snatch'){this.hit(q,.8,'dizzy');if(had){let n=null,bd=1e9;for(const m of this.mates(s))if(!m.gk&&m.stun<=0){const d=hy(m.x-q.x,m.z-q.z);if(d<bd){bd=d;n=m}}if(n){b.x=n.x;b.z=n.z;b.y=.35;b.lockT=0;this.give(n);n.imm=.9;this.emit('puff',{x:n.x,z:n.z,s})}}}}
 // ---- jurus
 skill(p){const s=p.s;if(this.meter[s]<100||p.stun>0||p.panic>0||this.state!=='play')return false;const b=this.ball;
  const at=b.own===p,mine=b.own&&b.own.s===s;if(mine&&!at)return false;if(b.own&&b.own.gk)return false;
  const sk=at?p.T.atk:p.T.dfn;if(at&&SHOTS[sk.k]&&F.HL-p.x*p.dir>38)return false;
  this.meter[s]=0;this.state='skill';this.st=.95;this.sk={p,sk,at};for(const h of this.H)h.ch=-1;this.emit('skill',{p,sk,at});return true}
 fire(){const {p,sk,at}=this.sk,s=p.s,k=sk.k,b=this.ball,foes=this.foes(s),near=(x,z,r)=>foes.filter(q=>hy(q.x-x,q.z-z)<r),puff=(x,z)=>this.emit('puff',{x,z,s}),zone=(kk,x,z,r,t,o)=>this.zones.push(Object.assign({x,z,r,t,s,k:kk},o));p.imm=0;
  if(at&&b.own!==p)return;
  if(SHOTS[k]){const h=this.by(p),iz=h?h.in.z:0;this.shoot(p,.7,h&&Math.abs(iz)>.3?Math.sign(iz):null,sk);return}
  const byBall=foes.filter(q=>!q.gk).sort((a,c)=>hy(a.x-b.x,a.z-b.z)-hy(c.x-b.x,c.z-b.z)),own=b.own&&b.own.s!==s?b.own:byBall[0];
  switch(k){
   // menyerang
   case'speed':this.boost[s]=6;break;
   case'whistle':for(const q of foes)this.hit(q,1.7,'dizzy');break;
   case'slick':case'steam':case'spin':p.dash=k==='spin'?1.2:1.05;p.dk=k;p.imm=1.4;p.zt=0;break;
   case'sub':p.dash=1.25;p.dk='sub';p.imm=1.5;p.zt=0;puff(p.x,p.z);break;
   case'blink':puff(p.x,p.z);p.x=cl(p.x+p.dir*13,-F.HL+4,F.HL-5.5);p.z*=.8;p.imm=1;for(const q of near(p.x,p.z,3))if(!q.gk)this.hit(q,.8,'dizzy');puff(p.x,p.z);break;
   case'panic':for(const q of near(p.x,p.z,17))this.curse(q,'panic',2.6);break;
   case'giant':p.big=6;break;
   case'shuffle':{const l=foes.filter(q=>!q.gk),pos=l.map(q=>[q.x,q.z]),k0=1+(R()*3|0);l.forEach((q,i)=>{puff(q.x,q.z);[q.x,q.z]=pos[(i+k0)%l.length];this.hit(q,1.1,'dizzy')});break}
   case'lasso':for(const q of foes){const f=(q.x-p.x)*p.dir;if(!q.gk&&f>-1&&f<18){puff(q.x,q.z);q.x=cl(q.x-p.dir*(f+7),-F.HL+2,F.HL-2);this.hit(q,1,'slip')}}break;
   case'clone':this.clone={p,t:5,a:[1,1]};p.imm=.6;break;
   // bertahan
   case'wall':this.wall[s]=8;break;
   case'pull':if(b.own){b.own.stun=.5;b.own.stunK='dizzy';b.own=null}puff(b.x,b.z);b.lockT=0;b.x=p.x+p.fx;b.z=p.z+p.fz;b.y=.35;this.give(p);p.imm=1;break;
   case'charge':if(b.own)this.hit(b.own,.9,'dizzy');p.x=cl(b.x-p.dir*.6,-F.HL+1,F.HL-1);p.z=b.z;b.lockT=0;this.give(p);p.dash=.45;p.dk='run';p.imm=1.1;puff(p.x,p.z);break;
   case'push':for(const q of near(b.x,b.z,11))if(!q.gk){this.hit(q,.9,'dizzy');q.vx=-q.dir*20;q.vz*=.3}break;
   case'stun':for(const q of near(b.x,b.z,6))this.hit(q,1.5,'dizzy');zone('puff',b.x,b.z,5.5,1.2);break;
   case'slip':zone('slip',b.x,b.z,5,3.5);for(const q of near(b.x,b.z,5))this.hit(q,1.15,'slip');break;
   case'slow':zone('slow',b.x,b.z,11,5);break;
   case'ice':zone('ice',b.x,b.z,13,5.5);if(own)this.hit(own,.7,'slip');break;
   case'confuse':zone('puff',b.x,b.z,8,3);for(const q of near(b.x,b.z,9))this.curse(q,'rev',3.4);break;
   case'root':zone('puff',b.x,b.z,5,2.4);for(const q of near(b.x,b.z,6.5))this.curse(q,'root',2.6);if(own)this.loose(own);break;
   case'sleep':zone('puff',b.x,b.z,6,1.6);for(const q of near(b.x,b.z,7))this.hit(q,2.1,'sleep');break;
   case'launch':puff(b.x,b.z);for(const q of near(b.x,b.z,6.5))this.hit(q,1.35,'air');break;
   case'fence':zone('fence',-p.dir*(F.HL-10.5),0,1,8);if(own&&(own.x+p.dir*(F.HL-10.5))*p.dir<0)this.hit(own,1,'dizzy');break;
   case'shrink':for(const q of foes)this.curse(q,'small',6);if(own)this.loose(own);break;
   case'drain':{const m=Math.min(70,this.meter[1-s]);this.meter[1-s]-=m;this.meter[s]=Math.min(90,m+15);if(own)this.hit(own,1.2,'dizzy');puff(b.x,b.z);break}
   case'web':if(b.own)this.loose(b.own);b.vx=b.vz=b.vy=0;b.y=.5;b.shot=null;b.lockT=0;this.web={s,t:3.2};break;
   case'swap':{const o=own||p,x=p.x,z=p.z;puff(x,z);puff(o.x,o.z);p.x=o.x;p.z=o.z;o.x=x;o.z=z;if(b.own===o||hy(b.x-p.x,b.z-p.z)<2){b.own=null;b.lockT=0;b.x=p.x;b.z=p.z;b.last=o;this.give(p);p.imm=1}this.hit(o,.7,'dizzy');break}
   case'tie':{const[a,c]=byBall;if(a&&c){const x=(a.x+c.x)/2,z=(a.z+c.z)/2;puff(a.x,a.z);puff(c.x,c.z);a.x=x-.6;c.x=x+.6;a.z=c.z=z;this.hit(a,2,'slip');this.hit(c,2,'slip')}break}
   case'flat':if(own)this.hit(own,2.3,'flat');for(const q of near(b.x,b.z,4))if(q!==own)this.hit(q,1.2,'flat');break;
   case'roll':zone('roll',cl(b.x-p.dir*11,-F.HL+2,F.HL-2),b.z,2.2,2.6,{vx:p.dir*17});break}}
 // ---- langkah waktu. inps: masukan tiap manusia, urutannya sama dengan H
 step(dt,inps){if(!Array.isArray(inps))inps=[inps];this.H.forEach((h,i)=>h.in=!h.off&&inps[i]||NOIN);const st=this.state;
  if(st==='kick'){this.st-=dt;if(this.st<=0){this.state='play';this.emit('whistle')}return}
  if(st==='skill'){this.st-=dt;if(this.st<=0){this.state='play';this.fire()}return}
  if(st==='goal'){this.st-=dt;this.ballPhys(dt);for(const p of this.ps){p.vx*=.9;p.vz*=.9;p.x+=p.vx*dt;p.z+=p.vz*dt}
   if(this.st<=0){if(this.t>=this.len)this.finish();else this.kickoff(1-this.scorer)}return}
  if(st==='pen')return this.penStep(dt);
  if(st==='end')return;
  this.t+=dt;const b=this.ball;
  if(this.t>=this.len&&!(b.shot&&b.shot.t<1.6)){this.finish();return}
  for(let s=0;s<2;s++){this.meter[s]=Math.min(100,this.meter[s]+dt*4.2);this.tr[s]=Math.min(2,this.tr[s]+dt/13);this.wall[s]=Math.max(0,this.wall[s]-dt);this.boost[s]=Math.max(0,this.boost[s]-dt)}
  if(b.own)this.stats[b.own.s].own+=dt;
  if(this.web&&(this.web.t-=dt)<=0)this.web=null;
  if(this.clone){const c=this.clone;c.t-=dt;if(c.t<=0||b.own!==c.p||!(c.a[0]||c.a[1]))this.clone=null}
  this.zoneStep(dt);
  for(const h of this.H){h.did=0;if(!h.off)this.pickCtrl(h,dt)} // satu tekanan tombol hanya dipakai sekali per langkah
  for(const p of this.ps)this.think(p,dt);
  for(const p of this.ps)this.move(p,dt);
  for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const a=this.ps[i],c=this.ps[j];if(a.dash>0&&a.dk==='sub'||c.dash>0&&c.dk==='sub')continue;const mn=a.big>0||c.big>0?1.7:1.05,dx=c.x-a.x,dz=c.z-a.z,d=hy(dx,dz);if(d<mn&&d>.001){const k=(mn-d)/2/d;a.x-=dx*k;a.z-=dz*k;c.x+=dx*k;c.z+=dz*k;if(a.s!==c.s){if(a.big>0&&!c.gk&&c.stun<=0)this.hit(c,1,'slip');if(c.big>0&&!a.gk&&a.stun<=0)this.hit(a,1,'slip')}}}
  this.ballPhys(dt);this.contacts(dt)}
 zoneStep(dt){for(const z of[...this.zones]){z.t-=dt;if(z.vx){z.x+=z.vx*dt;if(Math.abs(z.x)>F.HL-1)z.t=0;const b=this.ball;if(!b.own&&hy(b.x-z.x,b.z-z.z)<z.r){b.vx=z.vx*1.25;b.vy=4;b.shot=null}for(const q of this.foes(z.s))if(q.stun<=0&&hy(q.x-z.x,q.z-z.z)<z.r+.4)this.hit(q,1.5,'flat')}
   if(z.k==='fence')for(const q of this.foes(z.s))if(!q.gk&&q.stun<=0&&Math.abs(q.x-z.x)<.8&&!(q.dash>0&&q.dk==='sub')){this.hit(q,1,'dizzy');q.vx=-q.dir*16}
   if(z.k==='trap'&&z.t<24.4)for(const q of this.foes(z.s))if(!q.gk&&q.stun<=0&&q.imm<=0&&q.big<=0&&!(q.dash>0&&q.dk==='sub')&&hy(q.x-z.x,q.z-z.z)<z.r){z.t=0;this.spring(z,q);break}}
  this.zones=this.zones.filter(z=>z.t>0);if(this.zones.length>18)this.zones=this.zones.slice(-18)}
 finish(){if(this.score[0]===this.score[1]&&this.needWinner){this.startPen();return}this.state='end';this.emit('end')}
 // ---- memilih pemain
 cand(h){const s=h.s,c=h.c,b=this.ball,l=this.mates(s).filter(p=>!p.gk&&p!==c&&p.stun<=0&&!this.by(p));if(!l.length)return null;const m=hy(h.in.x,h.in.z);
  if(m>.35&&c){let best=null,bs=.25;for(const p of l){const dx=p.x-c.x,dz=p.z-c.z,d=hy(dx,dz)||1,k=(dx*h.in.x+dz*h.in.z)/d/m-d*.012;if(k>bs){bs=k;best=p}}if(best)return best}
  l.sort((a,q)=>hy(a.x-b.x,a.z-b.z)-hy(q.x-b.x,q.z-b.z));return l.find(p=>!h.cyc.includes(p))||l[0]}
 swap(h){const q=this.cand(h);if(!q)return;if(h.cyT<=0)h.cyc=[];h.cyc.push(h.c);if(h.cyc.length>2)h.cyc.shift();h.cyT=2;h.c=q;h.ct=3;this.emit('swap',{p:q})}
 pickCtrl(h,dt){const b=this.ball,s=h.s;h.ct-=dt;h.cyT-=dt;if(h.cyT<=0)h.cyc=[];if(!h.c)h.c=this.ps[s*5+4];const m=hy(h.in.x,h.in.z),ix=m>.3?h.in.x/m:0,iz=m>.3?h.in.z/m:0;
  if(b.own&&b.own.s===s){if(!b.own.gk)this.assign(b.own);h.tg=b.own===h.c||b.own.gk?this.bestMate(b.own,ix,iz):null;return}
  if(h.in.sel){const q=this.ps[s*5+cl(h.in.sel|0,1,4)];if(q!==h.c&&!this.by(q)){h.c=q;h.ct=3;this.emit('swap',{p:q})}}
  const c=h.c,px=b.x+b.vx*.25,pz=b.z+b.vz*.25,D=p=>hy(p.x-px,p.z-pz);let q=null,bd=1e9;for(const p of this.mates(s)){if(p.gk||p.stun>0)continue;const d=D(p);if(d<bd){bd=d;q=p}}
  if(q&&q!==c&&!this.by(q)&&h.ct<=0&&!m&&(c.stun>0||bd+4<D(c))&&!this.team(s).some(o=>o!==h&&D(o.c)<bd+3))h.c=q;
  else if(q&&q!==c&&!this.by(q)&&h.ct<=0&&bd+9<D(c)&&!this.team(s).some(o=>o!==h&&D(o.c)<bd+3))h.c=q;
  h.tg=this.cand(h)}
 think(p,dt){for(const k of TIMERS)if(p[k]>0)p[k]-=dt;
  if(p.tack>0){p.tack-=dt;if(p.tack<=0)p.rec=.62}
  p.mx=p.mz=0;p.run=0;if(p.stun>0||p.rec>0||p.tack>0||p.poke>0)return;
  if(p.panic>0){const a=this.t*4.5+p.i*1.7;p.mx=Math.cos(a);p.mz=Math.sin(a*1.3);p.run=1;return}
  if(p.gk)this.keeper(p,dt);else if(p.dash>0)this.dashStep(p,dt);else{const h=this.by(p);if(!h)this.ai(p,dt);else if(!h.did){h.did=1;this.humanDrive(p,dt,h)}}
  if(p.rev>0){p.mx*=-1;p.mz*=-1}if(p.root>0&&p.dash<=0)p.mx=p.mz=0}
 dashStep(p,dt){const h=this.by(p);p.dash-=dt;p.zt-=dt;p.mx=p.dir;p.mz=h?h.in.z*(p.dk==='sub'?1:.7):-p.z*.05;
  if(p.dk==='slick'&&p.zt<=0){p.zt=.15;this.zones.push({x:p.x,z:p.z,r:1.8,t:3,s:p.s,k:'slip'})}
  if(p.dk==='steam'&&p.zt<=0){p.zt=.24;this.zones.push({x:p.x,z:p.z,r:3.6,t:2.6,s:p.s,k:'slow'})}
  if(p.dk!=='run'&&p.dk!=='sub')for(const q of this.ps)if(q.s!==p.s&&!q.gk&&hy(q.x-p.x,q.z-p.z)<(p.dk==='spin'?2.8:1.6)&&q.stun<=0)this.hit(q,1.2,p.dk==='spin'?'air':'dizzy');
  if(F.HL-p.x*p.dir<6)p.dash=0;
  if(p.dash<=0&&p.dk==='sub'){this.emit('puff',{x:p.x,z:p.z,s:p.s});for(const q of this.foes(p.s))if(!q.gk&&hy(q.x-p.x,q.z-p.z)<3.4)this.hit(q,1.2,'air')}}
 humanDrive(p,dt,h){const inp=h.in,b=this.ball,has=b.own===p,m=hy(inp.x,inp.z);
  if(m>.15){const k=Math.max(1,m);p.mx=inp.x/k;p.mz=inp.z/k}
  const run=inp.sprint&&m>.3&&h.st>.02;p.run=run?1:0;h.st=cl(h.st+(run?-dt*.15:dt*.16),0,1);
  if(inp.skill)if(this.skill(p))return;
  if(inp.trap)this.setTrap(p);
  const ix=m>.3?inp.x/m:0,iz=m>.3?inp.z/m:0;
  if(has){if(inp.pass){this.pass(p,ix,iz,h);return}if(inp.act){this.pass(p,ix,iz,h,true);return}
   if(inp.shootDown)h.ch=0;if(h.ch>=0){h.ch=Math.min(1,h.ch+dt*1.5);if(!inp.shoot||h.ch>=1){const c=h.ch;h.ch=-1;this.shoot(p,c,Math.abs(inp.z)>.3?Math.sign(inp.z)*Math.min(1,Math.abs(inp.z)+.2):null)}}}
  else{h.ch=-1;const mate=b.own&&b.own.s===p.s;if(mate)return;if(inp.pass)this.swap(h);else if(inp.shootDown)this.grab(p);else if(inp.act)this.tackle(p)}
  // bantu kejar operan bila pemain tidak memberi arah
  if(m<=.15&&!has&&!b.own&&b.last&&b.last.s===p.s){const dx=b.x+b.vx*.2-p.x,dz=b.z+b.vz*.2-p.z,d=hy(dx,dz);if(d>.4){p.mx=dx/d;p.mz=dz/d}}}
 ai(p,dt){const b=this.ball,hum=this.hum(p.s),D=hum?DIFF.sedang:this.diff,go=(x,z,s=1)=>{const dx=x-p.x,dz=z-p.z,d=hy(dx,dz);if(d>.3){const k=Math.min(1,d/1.5)*s;p.mx=dx/d*k;p.mz=dz/d*k}};
  p.think-=dt;const tick=p.think<=0;if(tick)p.think=D.think*(.7+R()*.6);
  if(b.own===p){const bx=p.x*p.dir,dg=hy(F.HL-bx,p.z);let near=1e9;for(const q of this.ps)if(q.s!==p.s&&!q.gk){const f=(q.x-p.x)*p.dir;const d=hy(q.x-p.x,q.z-p.z);if(f>-1&&d<near)near=d}
   if(tick){const sk=p.T.atk;if(this.meter[p.s]>=100&&!hum&&R()<.5){if(SHOTS[sk.k]?dg<21:(near<6&&bx>-12)){if(this.skill(p))return}}
    if(!hum&&near<4&&this.tr[p.s]>=1&&R()<.12*D.trap)this.setTrap(p);
    if(dg<17&&R()<D.shoot*(dg<11?.8:.33)){this.shoot(p,.35+R()*.5,null);return}
    if(near<2.7&&R()<.42||p.root>0){this.pass(p,0,0,null,R()<.2);return}p.wz=(R()-.5)*1.3}
   let mx=1*p.dir,mz=-p.z*.03*(bx>10?2.4:.6)+(p.wz||0)*.5;for(const q of this.ps)if(q.s!==p.s){const dx=p.x-q.x,dz=p.z-q.z,d=hy(dx,dz);if(d<4.5){mx+=dx/d*(4.5-d)*.22;mz+=(dz/d||.3)*(4.5-d)*.4}}
   const m=hy(mx,mz)||1;p.mx=mx/m;p.mz=mz/m;p.run=near>4&&bx<22?1:0;return}
  const att=b.own&&b.own.s===p.s,ctl=this.team(p.s).map(h=>h.c),order=this.mates(p.s).filter(q=>!q.gk&&q.stun<=0).sort((a,c)=>hy(a.x-b.x,a.z-b.z)-hy(c.x-b.x,c.z-b.z)),rk=order.indexOf(p);
  if(!b.own&&!(this.web&&this.web.s!==p.s)){if(rk===0||(rk===1&&hum)){const t=cl(hy(b.x-p.x,b.z-p.z)/14,0,.7);go(b.x+b.vx*t*.7,b.z+b.vz*t*.7);p.run=1;return}}
  else if(b.own&&!att&&!b.own.gk){
   if(tick&&this.meter[p.s]>=100&&!hum&&rk===0&&b.x*p.dir<-6&&R()<.3){if(this.skill(p))return}
   if(tick&&!hum&&rk<=1&&this.tr[p.s]>=1&&hy(b.x-p.x,b.z-p.z)>4&&b.x*p.dir<8&&R()<.05*D.trap)this.setTrap(p);
   let ox=b.x,oz=b.z;const c=this.clone;if(c&&c.p===b.own){const w=(p.i+(p.i>>1))%3;if(w&&c.a[w-1]){oz=cl(b.z+(w===1?4.5:-4.5),-F.HW+1,F.HW-1)}}
   if(rk===0&&!hum||(hum&&rk===0&&!ctl.some(c=>c&&hy(c.x-b.x,c.z-b.z)<7))){go(ox-p.dir*.5+b.own.vx*.18,oz+b.own.vz*.18);p.run=hy(ox-p.x,oz-p.z)>4?1:0;
    if(tick){const d=hy(b.x-p.x,b.z-p.z);if(d<2&&R()<D.tackle*.6)this.grab(p);else if(d>1.6&&d<4&&R()<D.tackle*.16)this.tackle(p)}return}
   if(rk===1){go(ox-p.dir*5,oz*.7,.95);return}}
  const h=HOME[p.i],bx=b.x*p.dir;let x=h[0]+bx*.55+(att?9:-3),z=h[1]*(att?1.25:.75)+b.z*.28+Math.sin(this.t*.7+p.i*2)*1.6;
  if(att&&b.own.gk)x=h[0]+6+(p.i>2?6:0);else if(att&&p.i===4)x=Math.max(x,Math.min(bx+9,F.HL-6));
  go(cl(x,-F.HL+3,F.HL-4)*p.dir,cl(z,-F.HW+1.5,F.HW-1.5),.92);p.run=att&&bx>-10?1:0}
 keeper(p,dt){const b=this.ball,hs=this.team(p.s),D=hs.length?DIFF.sedang:this.diff,gx=-p.dir*(F.HL-.9);
  if(b.own===p){p.hold+=dt;p.ax=p.dir;p.az=0;
   if(!hs.length){if(p.hold>.9)this.pass(p);return}
   // manusia memilih arah operan kiper: Oper = bola datar, Tembak atau Lambung = tendangan jauh
   for(const h of hs){const m=hy(h.in.x,h.in.z),ix=m>.3?h.in.x/m:0,iz=m>.3?h.in.z/m:0;if(m>.3){p.ax=ix;p.az=iz}else if(h.tg){const d=hy(h.tg.x-p.x,h.tg.z-p.z)||1;p.ax=(h.tg.x-p.x)/d;p.az=(h.tg.z-p.z)/d}
    if(p.hold>.3&&(h.in.pass||h.in.act||h.in.shootDown)){this.pass(p,ix,iz,h,!h.in.pass);return}}
   if(p.hold>6)this.pass(p,0,0,hs[0]);return}
  const sh=b.shot,inc=!b.own&&b.vx*p.dir<-9;let tx=gx,tz=cl(b.z*.25,-2.7,2.7),sp=.75;
  if(inc&&sh&&sh.s!==p.s){if((sh.t-(sh.t0||0))>sh.react*(sh.k==='pierce'?1.4:1)){const t=(gx-b.x)/b.vx;let z=b.z+b.vz*t;if(sh.k==='curve'&&t>.22)z-=b.vz*.4*t+Math.sign(b.vz||1)*2;if(sh.fool!=null)z=sh.fool;z+=sh.err*(sh.k?.6:.45);tz=cl(z,-F.GW,F.GW);sp=1.12*D.save;if(Math.abs(tz-p.z)>1.3&&t<.42&&p.dive<=0){p.dive=.6;p.dz=Math.sign(tz-p.z);this.emit('dive',{p})}}}
  else if(!b.own&&hy(b.x-gx,b.z)<7&&!(this.web&&this.web.s!==p.s)){tx=b.x;tz=b.z;sp=1}
  else if(b.own&&b.own.s!==p.s&&hy(b.x-gx,b.z)<8){tx=gx+(b.x-gx)*.35;tz=b.z*.5;sp=.95}
  const dx=tx-p.x,dz=tz-p.z,d=hy(dx,dz);if(d>.12){const k=Math.min(1,d/.6)*sp;p.mx=dx/d*k;p.mz=dz/d*k}}
 move(p,dt){const b=this.ball;let v=(p.gk?7.4:8.1)*p.T.spd*(this.hum(p.s)?1:this.diff.spd);if(p.run)v*=1.25;if(b.own===p)v*=.93;if(this.boost[p.s]>0)v*=1.36;if(p.small>0)v*=.66;if(p.big>0)v*=1.08;if(p.panic>0)v*=.9;if(p.dash>0)v=p.dk==='sub'?16:18;
  let sl=1,ice=0;for(const z of this.zones)if(z.s!==p.s&&!p.gk&&(z.k==='slow'||z.k==='ice'||z.k==='slip')&&hy(z.x-p.x,z.z-p.z)<z.r){if(z.k==='slow')sl=.42;else if(z.k==='ice')ice=1;else if(p.stun<=0&&p.imm<=0&&hy(p.vx,p.vz)>2&&p.slipz!==z){p.slipz=z;this.hit(p,.95,'slip')}}
  v*=sl;
  let tx=p.mx*v,tz=p.mz*v,a=ice?1.1:11;if(p.tack>0){tx=p.fx*14;tz=p.fz*14;a=30}else if(p.poke>0){tx=p.fx*9.5;tz=p.fz*9.5;a=24}else if(p.stun>0||p.rec>0){tx=tz=0;a=p.stunK==='slip'?2.2:4.5}
  const k=1-Math.exp(-a*dt);p.vx+=(tx-p.vx)*k;p.vz+=(tz-p.vz)*k;p.x=cl(p.x+p.vx*dt,-F.HL+.5,F.HL-.5);p.z=cl(p.z+p.vz*dt,-F.HW+.5,F.HW-.5);
  if(p.gk){if(b.own===p){p.fx=p.ax||p.dir;p.fz=p.az||0;if(b.own===p&&!p.ax&&p.az)p.fx=0}else{const dx=b.x-p.x,dz=b.z-p.z,d=hy(dx,dz)||1;p.fx=dx/d;p.fz=dz/d}}
  else{const s=hy(p.mx,p.mz);if(s>.1&&p.tack<=0){const q=1-Math.exp(-14*dt);p.fx+=(p.mx/s-p.fx)*q;p.fz+=(p.mz/s-p.fz)*q;const m=hy(p.fx,p.fz)||1;p.fx/=m;p.fz/=m}}}
 ballPhys(dt){const b=this.ball;if(b.lockT>0)b.lockT-=dt;
  if(b.own){const p=b.own,k=1-Math.exp(-22*dt),o=(p.gk?.55:.82)*(p.big>0?1.7:1);b.x+=(p.x+p.fx*o-b.x)*k;b.z+=(p.z+p.fz*o-b.z)*k;b.y+=((p.gk?1.3:.35)-b.y)*k;b.vx=p.vx;b.vz=p.vz;b.vy=0;b.x=cl(b.x,-F.HL+.3,F.HL-.3);return}
  if(this.web){b.vx=b.vz=b.vy=0;b.y+=(.6-b.y)*.2;return}
  const sh=b.shot;if(sh){sh.t+=dt;const gx=F.HL*(sh.s?-1:1);if(sh.k==='curve')b.vz=sh.z0+Math.cos(sh.t*9)*13;
   if(sh.k==='meteor'&&!sh.t0&&sh.t>.8&&sh.tz!=null){sh.t0=sh.t;const dx=gx-b.x,dz=sh.tz-b.z,m=hy(dx,dz)||1,t=m/38;b.vx=dx/t;b.vz=dz/t;b.vy=(1.1-b.y)/t+9*t;this.emit('kick',{p:b.last,v:1,shot:1,k:'meteor'})}
   if(sh.k==='burst'&&!sh.bo&&Math.abs(gx-b.x)<6.5){sh.bo=1;this.emit('boom',{x:b.x,z:b.z,s:sh.s});for(const q of this.foes(sh.s))if(hy(q.x-b.x,q.z-b.z)<6.5)if(!q.gk||R()<.6)this.hit(q,q.gk?1.1:1.3,'air')}
   if(sh.k==='freeze')for(const q of this.ps)if(q.s!==sh.s&&q.stun<=0&&hy(q.x-b.x,q.z-b.z)<(q.gk?2.6:3.6))q.gk?(q.stun=.35,q.froz=.8,q.stunK='ice'):this.hit(q,1.8,'ice');
   if(hy(b.vx,b.vz)<8&&(sh.k!=='meteor'||sh.t0))b.shot=null}
  b.vy-=18*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const inG=Math.abs(b.x)>F.HL;
  if(b.y<.35){b.y=.35;if(b.vy<-2.5){b.vy*=-.52;this.emit('bounce',{v:-b.vy})}else b.vy=0}
  const f=Math.exp(-(b.y<.4?.72:.1)*dt);b.vx*=f;b.vz*=f;
  if(this.state==='goal'||inG&&Math.abs(b.z)<F.GW&&b.y<F.GH){const lx=F.HL+1.9;if(Math.abs(b.x)>lx){b.x=Math.sign(b.x)*lx;b.vx*=-.12;b.vz*=.3}if(inG&&Math.abs(b.z)>F.GW-.3){b.z=Math.sign(b.z)*(F.GW-.3);b.vz*=-.2}if(inG&&b.y>F.GH-.3){b.y=F.GH-.3;b.vy=-1}}
  else{if(inG){b.x=Math.sign(b.x)*F.HL;b.vx*=-.62;b.shot=null;const pst=Math.abs(b.z)<F.GW+.5&&b.y<F.GH+.5;this.emit(pst?'post':'board',{v:Math.abs(b.vx)})}
   if(Math.abs(b.z)>F.HW){b.z=Math.sign(b.z)*F.HW;b.vz*=-.65;this.emit('board',{v:Math.abs(b.vz)})}}
  for(let s=0;s<2;s++)if(this.wall[s]>0){const wx=-(s?-1:1)*(F.HL-2.6);if(Math.abs(b.x-wx)<.8&&Math.abs(b.z)<F.GW+1&&b.y<4&&b.vx*(s?-1:1)<0){b.vx*=-.7;b.shot=null;this.emit('board',{v:20})}}}
 contacts(dt){const b=this.ball;
  if(!b.own){
   if(Math.abs(b.x)>F.HL+.25&&Math.abs(b.z)<F.GW&&b.y<F.GH){const s=b.x>0?0:1;this.score[s]++;this.scorer=s;this.meter[1-s]=Math.min(100,this.meter[1-s]+30);this.state='goal';this.st=3.4;
     const who=b.last&&b.last.s===s?b.last:null;this.goalBy=who;this.emit('goal',{s,p:who});return}
   const v=hy(b.vx,b.vz),sh=b.shot;
   for(const p of this.ps){if(p.stun>0||p.panic>0||(p===b.lock&&b.lockT>0)||(this.web&&this.web.s!==p.s))continue;const d=hy(p.x-b.x,p.z-b.z);
    if(p.gk){const s=sh&&sh.s!==p.s;const reach=s?(p.dive>0?1.75:1.25):1.3;
     if(Math.abs(b.x-p.x)<.9&&Math.abs(b.z-p.z)<reach&&b.y<2.75){
      if(!s){if(v<30||p.s!==(b.last&&b.last.s))this.give(p);return}
      if(sh.roll)continue;sh.roll=1;const D=this.hum(p.s)?1:this.diff.save;let pr=(.93-(v-22)*.012)*Math.min(1.05,D)*p.T.def;if(sh.k==='fire')pr=.42;if(sh.k==='pierce'||sh.k==='meteor')pr=.5;if(sh.k==='freeze')pr*=.6;
      if(R()<pr){this.stats[p.s].save++;this.meter[p.s]=Math.min(100,this.meter[p.s]+8);this.emit('save',{p});
       if(v>25){b.vx*=-.35;b.vz=(R()<.5?-1:1)*(7+R()*5);b.vy=4;b.shot=null;b.lock=p;b.lockT=.25}else this.give(p);return}
      if(sh.k==='fire'){p.stun=1;p.stunK='dizzy'}}}
    else if(d<(v>20?.85:1.1)*(p.big>0?1.5:1)&&b.y<2){if(sh){if(['pierce','fire','lob','meteor'].includes(sh.k))continue;if(sh.s===p.s)continue;b.vx*=-.25;b.vz=b.vz*.4+(R()-.5)*8;b.vy=3;b.shot=null;b.lock=p;b.lockT=.2;this.emit('block',{p});return}
     this.give(p);return}}}
  else{const o=b.own;
   if(this.clone){const c=this.clone;for(const p of this.foes(o.s))if(!p.gk&&p.stun<=0)for(let i=0;i<2;i++)if(c.a[i]&&hy(p.x-o.x,p.z-cl(o.z+(i?-4.5:4.5),-F.HW+1,F.HW-1))<1.3){c.a[i]=0;this.emit('puff',{x:p.x,z:p.z,s:o.s});this.hit(p,.9,'dizzy')}}
   for(const p of this.ps){if(p.s===o.s||p.stun>0||p.panic>0||p.gk&&o.gk)continue;const d=Math.min(hy(p.x-o.x,p.z-o.z),hy(p.x-b.x,p.z-b.z)+.2);
    if(o.gk||o.imm>0||o.dash>0||o.big>0)continue;const hu=this.hum(p.s),ea=hu?1:.45+.5*this.diff.tackle;
    if(p.poke>0&&d<1.6&&!p.tried){p.tried=1;const front=-(o.fx*(o.x-p.x)+o.fz*(o.z-p.z))/(hy(o.x-p.x,o.z-p.z)||1);if(R()<(.62+.14*front)*ea*p.T.def){p.poke=0;o.stun=.4;o.stunK='dizzy';b.last=o;b.own=null;this.give(p);p.imm=.7;this.emit('steal',{p});return}p.rec=.2;p.poke=0}
    else if(p.tack>0&&d<1.75&&!p.tried){p.tried=1;const behind=(o.fx*(o.x-p.x)+o.fz*(o.z-p.z))/(hy(o.x-p.x,o.z-p.z)||1);
     if(behind>.7&&R()<.45){p.tack=0;p.stun=1.8;p.stunK='dizzy';o.imm=1.4;this.meter[o.s]=Math.min(100,this.meter[o.s]+12);this.emit('foul',{p});continue}
     if(R()<.92*ea*p.T.def){this.hit(o,1.1,'slip');b.own=null;b.shot=null;b.last=p;b.lock=o;b.lockT=1;b.vx=p.fx*8;b.vz=p.fz*8;b.vy=2;this.stats[p.s].steal++;this.meter[p.s]=Math.min(100,this.meter[p.s]+8);this.emit('steal',{p});return}}
    else if(p.gk&&d<1.5){b.last=o;this.give(p);return}
    else if(p.tack<=0&&p.poke<=0&&d<1.05&&R()<dt*(hu?.7:.9)){b.last=o;b.own=null;this.give(p);return}}}}
 // ---- adu penalti: semua tendangan ke gawang kanan, kamera di belakang penendang
 startPen(){this.state='pen';this.zones=[];this.clone=this.web=null;this.pen={turn:0,k:[[],[]],ph:'aim',t:0};this.emit('pen');this.penSet()}
 penSet(){const P=this.pen,b=this.ball;P.ph='aim';P.t=0;P.lane=null;P.wait=1.3+R()*.7;P.sh=this.ps[P.turn*5+4-(P.k[P.turn].length%4)];P.gk=this.ps[(1-P.turn)*5];
  this.ps.forEach((p,i)=>{this.clear(p);p.x=F.HL-26+(i%5)*1.6;p.z=p.s?11:-11;p.fx=1;p.fz=0});
  Object.assign(P.gk,{x:F.HL-.7,z:0,fx:-1,fz:0});Object.assign(P.sh,{x:F.HL-13.4,z:.0});Object.assign(b,{own:null,shot:null,x:F.HL-12,y:.35,z:0,vx:0,vy:0,vz:0});
  // dua orang setim bergantian menendang dan menjaga gawang
  const n=P.k[P.turn].length,a=this.team(P.turn),d=this.team(1-P.turn);P.hS=a[n%a.length]||null;P.hK=d[n%d.length]||null;for(const h of a)h.c=P.sh;for(const h of d)h.c=P.gk;for(const h of this.H)h.tg=null;this.emit('penaim')}
 penStep(dt){const P=this.pen,b=this.ball,ln=v=>v>.3?1:v<-.3?-1:0,hS=P.hS&&!P.hS.off?P.hS:null,hK=P.hK&&!P.hK.off?P.hK:null;P.t+=dt;for(const p of this.ps){if(p.kick>0)p.kick-=dt}
  if(P.ph==='aim'){P.aim=hS?ln(hS.in.x):0;if(hS?(P.t>.4&&hS.in.shootDown)||P.t>7:P.t>P.wait){const l=hS?P.aim:[-1,0,1][R()*3|0];P.lane=l;P.gl=hK?null:[-1,0,1][R()*3|0];P.ph='fly';P.t=0;P.sh.x+=.7;P.miss=R()<.05;
    const tz=l*(P.miss?4.5:2.9)+(R()-.5)*.5;b.vx=27;b.vz=tz/(12/27);b.vy=5.6+R()*1.5;P.sh.kick=.3;this.emit('kick',{p:P.sh,v:1,shot:1})}}
  else{ b.vy-=18*dt;b.x+=b.vx*dt;b.y=Math.max(.35,b.y+b.vy*dt);b.z+=b.vz*dt;
   if(P.ph==='fly'){if(P.gl==null&&P.t>.2)P.gl=hK?ln(hK.in.x):0;if(P.gl!=null){if(P.gl&&P.gk.dive<=0){P.gk.dive=1;P.gk.dz=P.gl}P.gk.z+=(P.gl*2.7-P.gk.z)*(1-Math.exp(-11*dt))}
    if(b.x>F.HL-1){const sv=!P.miss&&P.gl===P.lane&&R()<.88;P.ok=!sv&&!P.miss;P.ph='res';P.t=0;if(sv){b.vx=-7;b.vz*=.5;b.vy=4;this.emit('save',{p:P.gk})}else if(P.miss){b.vx=-9;this.emit('post',{v:20})}
     P.k[P.turn].push(P.ok?1:0);this.emit('penres',{ok:P.ok,s:P.turn})}}
   else{if(P.ok&&b.x>F.HL+1.8){b.x=F.HL+1.8;b.vx=0;b.vz=0}if(P.t>1.7){const s=P.k.map(a=>a.reduce((x,y)=>x+y,0)),n=P.k.map(a=>a.length);
     let done=n[0]<=3&&n[1]<=3?(s[0]>s[1]+3-n[1]||s[1]>s[0]+3-n[0]):n[0]===n[1]&&s[0]!==s[1];if(n[0]===3&&n[1]===3&&s[0]!==s[1])done=true;
     P.s=s;if(done){this.pwin=s[0]>s[1]?0:1;this.state='end';this.emit('end')}else{P.turn=1-P.turn;this.penSet()}}}}}
 winner(){return this.score[0]>this.score[1]?0:this.score[1]>this.score[0]?1:this.pwin==null?-1:this.pwin}
}
if(typeof module!=='undefined')module.exports={Match,F,DIFF,NOIN};
