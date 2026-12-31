// Aturan main, fisika bola, dan kecerdasan lawan. Tidak menyentuh grafis sama sekali.
const F={HL:28,HW:15.5,GW:3.9,GH:3.1};
const HOME=[[-26.8,0],[-14,-6.5],[-14,6.5],[-3,1],[9,-2]];
const DIFF={mudah:{spd:.87,think:.42,tackle:.4,save:.8,shoot:.5},sedang:{spd:.96,think:.26,tackle:.62,save:1,shoot:.75},sulit:{spd:1.03,think:.16,tackle:.85,save:1.1,shoot:1}};
const cl=(v,a,b)=>v<a?a:v>b?b:v, hy=Math.hypot, R=Math.random;
const SHOTS={split:1,pierce:1,freeze:1,lob:1,fire:1,curve:1};
class Match{
 constructor(o){
  this.teams=o.teams;this.hum=o.hum||[o.human!==false,false];this.inps=[{x:0,z:0},{x:0,z:0}];this.ctrlT=[0,0];this.stams=[1,1];this.charges=[-1,-1];this.diff=DIFF[o.diff||'sedang'];this.len=o.len||120;this.needWinner=o.needWinner!==false;
  this.t=0;this.score=[0,0];this.meter=[35,35];this.ev=[];this.zones=[];this.wall=[0,0];this.boost=[0,0];this.stats=[{shot:0,save:0,steal:0,own:0},{shot:0,save:0,steal:0,own:0}];
  this.ps=[];
  for(let s=0;s<2;s++)for(let i=0;i<5;i++)this.ps.push({s,i,dir:s?-1:1,gk:!i,x:0,z:0,vx:0,vz:0,fx:s?-1:1,fz:0,stun:0,froz:0,slow:0,tack:0,rec:0,kick:0,dive:0,imm:0,dash:0,cd:0,think:0,mx:0,mz:0,T:o.teams[s]});
  this.ball={x:0,y:.35,z:0,vx:0,vy:0,vz:0,own:null,lock:null,lockT:0,shot:null,last:null};
  this.ctrls=[this.ps[4],this.ps[9]];this.kickoff(0);
 }
 // sisi 0 = pemain di layar ini
 get ctrl(){return this.ctrls[0]}set ctrl(v){this.ctrls[0]=v}get charge(){return this.charges[0]}get stam(){return this.stams[0]}
 emit(t,d){this.ev.push(Object.assign({t},d))}
 mates(s){return this.ps.filter(p=>p.s===s)}
 place(s0){for(const p of this.ps){const h=HOME[p.i];p.x=cl(h[0],-27,-2.5)*p.dir;p.z=h[1];if(p.i===4){p.x=-3.2*p.dir;p.z=p.s===s0?0:2.5}
   p.vx=p.vz=0;p.fx=p.dir;p.fz=0;p.stun=p.froz=p.slow=p.tack=p.rec=p.dive=p.dash=p.imm=0}}
 kickoff(s){this.place(s);const b=this.ball,p=this.ps[s*5+4];p.x=-.9*p.dir;Object.assign(b,{x:0,y:.35,z:0,vx:0,vy:0,vz:0,own:p,shot:null,lockT:0,last:p});
  this.zones=[];this.wall=[0,0];this.boost=[0,0];this.charges=[-1,-1];this.ctrls=[this.ps[4],this.ps[9]];this.state='kick';this.st=1.3;this.emit('ready')}
 // ---- aksi
 loose(p){const b=this.ball;if(b.own===p){b.own=null;b.vx=(R()-.5)*6;b.vz=(R()-.5)*6;b.vy=3;b.lock=p;b.lockT=.6;b.shot=null}}
 hit(p,t,kind){if(p.imm>0)return;if(p.gk){t*=.45}p.stun=Math.max(p.stun,t);p.stunK=kind;if(kind==='ice')p.froz=t;this.loose(p);this.emit('hit',{p,kind})}
 give(p){const b=this.ball;if(b.own===p)return;const prev=b.last;b.own=p;b.shot=null;b.vy=0;b.last=p;p.hold=0;if(!p.gk)p.imm=.45;
  if(prev&&prev.s!==p.s){this.stats[p.s].steal++;this.meter[p.s]=Math.min(100,this.meter[p.s]+5)}
  if(!p.gk)this.ctrls[p.s]=p;this.charges=[-1,-1];this.emit('trap',{p})}
 kickBall(p,vx,vy,vz,lock=.35){const b=this.ball;b.own=null;b.vx=vx;b.vy=vy;b.vz=vz;b.lock=p;b.lockT=lock;b.last=p;p.kick=.3;const m=hy(vx,vz)||1;p.fx=vx/m;p.fz=vz/m}
 bestMate(p,ix,iz){let best=null,bs=-1e9;for(const q of this.mates(p.s)){if(q===p||q.gk||q.stun>0)continue;
   const dx=q.x-p.x,dz=q.z-p.z,d=hy(dx,dz);if(d<3)continue;let sc=-Math.abs(d-12)*.12;
   if(ix||iz)sc+=(dx*ix+dz*iz)/d*7;else sc+=dx*p.dir*.18;
   for(const e of this.ps)if(e.s!==p.s){const t=cl(((e.x-p.x)*dx+(e.z-p.z)*dz)/(d*d),0,1),ds=hy(p.x+dx*t-e.x,p.z+dz*t-e.z);if(ds<2)sc-=(2-ds)*1.6}
   if(sc>bs){bs=sc;best=q}}return best}
 pass(p,ix=0,iz=0){const q=this.bestMate(p,ix,iz);if(!q)return;const d=hy(q.x-p.x,q.z-p.z),v=cl(d*.95+9,13,25),t=d/v*1.15;
  const tx=cl(q.x+q.vx*t*.8,-F.HL+1,F.HL-1),tz=cl(q.z+q.vz*t*.8,-F.HW+1,F.HW-1),dx=tx-p.x,dz=tz-p.z,m=hy(dx,dz)||1;
  this.kickBall(p,dx/m*v,d>17?5:.5,dz/m*v);this.ball.shot=null;this.ctrls[p.s]=q;this.emit('kick',{p,v:.4})}
 shoot(p,pw,aim,sk){const b=this.ball,g=F.HL*p.dir,keep=this.ps[(1-p.s)*5];
  let tz=aim==null?(keep.z>0?-1:1)*(1.6+R()*1.9):aim*3.3;const d=hy(g-p.x,tz-p.z);
  const err=(this.hum[p.s]?.35:.8)*(d/14);tz+=(R()-.5)*2*err;
  let v=(21+pw*11)*p.T.pow,vy=1.5+pw*4.2+R()*1.1;if(pw>.93)vy+=1.6;
  const k=sk&&sk.k;if(k==='pierce'){v=43;vy=1.4}if(k==='fire'){v=36;vy=2.4}if(k==='freeze'){v=29;vy=2.6}if(k==='split'){v=30;vy=2.4}if(k==='curve'){v=27;vy=2.2}
  if(k==='lob'){v=cl(d*1.05,11,24);const t=d/v;vy=(1.9+9*t*t)/t*1.0}
  const dx=g-p.x,dz=tz-p.z,m=hy(dx,dz)||1;
  this.kickBall(p,dx/m*v,vy,dz/m*v,.5);b.shot={s:p.s,k,t:0,z0:dz/m*v,roll:0,react:.13+R()*.12,fool:k==='split'&&R()<.62?(tz>0?-2.6:2.6):null,err:(R()-.5)*1.6};
  this.stats[p.s].shot++;this.emit('kick',{p,v:.6+pw*.4,shot:1,k})}
 tackle(p){if(p.tack>0||p.rec>0||p.stun>0||p.cd>0)return;const b=this.ball,dx=b.x-p.x,dz=b.z-p.z,d=hy(dx,dz);
  if(d<5){p.fx=dx/(d||1);p.fz=dz/(d||1)}p.tack=.34;p.cd=1;p.tried=0;this.emit('slide',{p})}
 skill(p){const s=p.s;if(this.meter[s]<100||p.stun>0||this.state!=='play')return false;const b=this.ball;
  const at=b.own===p,mine=b.own&&b.own.s===s;if(mine&&!at)return false;if(b.own&&b.own.gk)return false;
  const sk=at?p.T.atk:p.T.dfn;if(at&&SHOTS[sk.k]&&F.HL-p.x*p.dir>34)return false;
  this.meter[s]=0;this.state='skill';this.st=.95;this.sk={p,sk,at};this.charges=[-1,-1];this.emit('skill',{p,sk,at});return true}
 fire(){const {p,sk,at}=this.sk,s=p.s,k=sk.k,b=this.ball,foes=this.ps.filter(q=>q.s!==s);p.imm=0;
  if(at&&b.own!==p)return;
  if(SHOTS[k]){const iz=this.inps[s].z,a=this.hum[s]&&Math.abs(iz)>.3?Math.sign(iz):null;this.shoot(p,.7,a,sk);return}
  if(k==='speed'){this.boost[s]=6;return}
  if(k==='whistle'){for(const q of foes)this.hit(q,1.7,'dizzy');return}
  if(k==='slick'||k==='steam'||k==='spin'){p.dash=k==='spin'?1.1:.95;p.dk=k;p.imm=1.3;p.zt=0;return}
  if(k==='blink'){this.emit('puff',{x:p.x,z:p.z});p.x=cl(p.x+p.dir*11,-F.HL+4,F.HL-5.5);p.z*=.8;p.imm=1;for(const q of foes)if(!q.gk&&hy(q.x-p.x,q.z-p.z)<3)this.hit(q,.8,'dizzy');this.emit('puff',{x:p.x,z:p.z});return}
  if(k==='wall'){this.wall[s]=8;return}
  if(k==='pull'){if(b.own){b.own.stun=.5;b.own=null}this.emit('puff',{x:b.x,z:b.z});b.lockT=0;b.x=p.x+p.fx;b.z=p.z+p.fz;b.y=.35;this.give(p);p.imm=1;return}
  if(k==='charge'){if(b.own){this.hit(b.own,.9,'dizzy')}p.x=b.x-p.dir*.6;p.z=b.z;b.lockT=0;this.give(p);p.dash=.45;p.dk='run';p.imm=1.1;this.emit('puff',{x:p.x,z:p.z});return}
  if(k==='push'){for(const q of foes){const d=hy(q.x-b.x,q.z-b.z);if(d<9&&!q.gk){this.hit(q,.9,'dizzy');q.vx=-q.dir*17;q.vz*=.3}}return}
  if(k==='stun'){for(const q of foes)if(hy(q.x-b.x,q.z-b.z)<5.5)this.hit(q,1.4,'dizzy');this.zones.push({x:b.x,z:b.z,r:5,t:1.2,s,k:'puff'});return}
  const x=b.x,z=b.z;this.zones.push({x,z,r:k==='slip'?4.6:7,t:k==='slip'?3.5:4.5,s,k});
  if(k==='slip')for(const q of foes)if(hy(q.x-x,q.z-z)<4.6)this.hit(q,1.1,'slip')}
 // ---- langkah waktu
 step(dt,inp,inp2){this.inps=[inp,inp2||{x:0,z:0}];const st=this.state;
  if(st==='kick'){this.st-=dt;if(this.st<=0){this.state='play';this.emit('whistle')}return}
  if(st==='skill'){this.st-=dt;if(this.st<=0){this.state='play';this.fire()}return}
  if(st==='goal'){this.st-=dt;this.ballPhys(dt);for(const p of this.ps){p.vx*=.9;p.vz*=.9;p.x+=p.vx*dt;p.z+=p.vz*dt}
   if(this.st<=0){if(this.t>=this.len)this.finish();else this.kickoff(1-this.scorer)}return}
  if(st==='pen')return this.penStep(dt);
  if(st==='end')return;
  this.t+=dt;const b=this.ball;
  if(this.t>=this.len&&!(b.shot&&b.shot.t<1.2)){this.finish();return}
  for(let s=0;s<2;s++){this.meter[s]=Math.min(100,this.meter[s]+dt*4.2);this.wall[s]=Math.max(0,this.wall[s]-dt);this.boost[s]=Math.max(0,this.boost[s]-dt)}
  if(b.own)this.stats[b.own.s].own+=dt;
  for(const z of this.zones)z.t-=dt;this.zones=this.zones.filter(z=>z.t>0);
  for(let s=0;s<2;s++)if(this.hum[s])this.pickCtrl(s,dt);
  for(const p of this.ps)this.think(p,dt,this.inps[p.s]);
  for(const p of this.ps)this.move(p,dt);
  for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const a=this.ps[i],c=this.ps[j],dx=c.x-a.x,dz=c.z-a.z,d=hy(dx,dz);if(d<1.05&&d>.001){const k=(1.05-d)/2/d;a.x-=dx*k;a.z-=dz*k;c.x+=dx*k;c.z+=dz*k}}
  this.ballPhys(dt);this.contacts(dt)}
 finish(){if(this.score[0]===this.score[1]&&this.needWinner){this.startPen();return}this.state='end';this.emit('end')}
 pickCtrl(s,dt){const b=this.ball;if(b.own&&b.own.s===s){if(!b.own.gk)this.ctrls[s]=b.own;return}
  const c=this.ctrls[s],px=b.x+b.vx*.25,pz=b.z+b.vz*.25;let q=null,bd=1e9;for(const p of this.mates(s)){if(p.gk||p.stun>0)continue;const d=hy(p.x-px,p.z-pz);if(d<bd){bd=d;q=p}}
  this.ctrlT[s]-=dt;if(q&&q!==c&&this.ctrlT[s]<=0&&(c.stun>0||bd+3.2<hy(c.x-px,c.z-pz)))this.ctrls[s]=q}
 swap(s){const b=this.ball,l=this.mates(s).filter(p=>!p.gk&&p!==this.ctrls[s]&&p.stun<=0).sort((a,c)=>hy(a.x-b.x,a.z-b.z)-hy(c.x-b.x,c.z-b.z));if(l[0]){this.ctrls[s]=l[0];this.ctrlT[s]=.9}}
 think(p,dt,inp){const b=this.ball;for(const k of['stun','froz','slow','kick','imm','cd','rec','dive'])if(p[k]>0)p[k]-=dt;
  if(p.tack>0){p.tack-=dt;if(p.tack<=0)p.rec=.32}
  p.mx=p.mz=0;p.run=0;if(p.stun>0||p.rec>0||p.tack>0)return;
  if(p.dash>0){p.dash-=dt;p.zt-=dt;p.mx=p.dir;p.mz=this.hum[p.s]&&p===this.ctrls[p.s]?inp.z*.7:-p.z*.05;
   if(p.dk==='slick'&&p.zt<=0){p.zt=.13;this.zones.push({x:p.x,z:p.z,r:1.7,t:3,s:p.s,k:'slip'})}
   if(p.dk==='steam'&&p.zt<=0){p.zt=.2;this.zones.push({x:p.x,z:p.z,r:3.4,t:2.6,s:p.s,k:'slow'})}
   if(p.dk!=='run')for(const q of this.ps)if(q.s!==p.s&&!q.gk&&hy(q.x-p.x,q.z-p.z)<(p.dk==='spin'?2.7:1.6)&&q.stun<=0)this.hit(q,1.2,'dizzy');
   if(F.HL-p.x*p.dir<6)p.dash=0;return}
  if(p.gk)return this.keeper(p,dt,inp);
  if(this.hum[p.s]&&p===this.ctrls[p.s])return this.humanDrive(p,dt,inp);
  this.ai(p,dt)}
 humanDrive(p,dt,inp){const b=this.ball,S=p.s,has=b.own===p,m=hy(inp.x,inp.z);
  if(m>.15){const k=Math.max(1,m);p.mx=inp.x/k;p.mz=inp.z/k}
  const run=inp.sprint&&m>.3&&this.stams[S]>.02;p.run=run?1:0;this.stams[S]=cl(this.stams[S]+(run?-dt*.17:dt*.16),0,1);
  if(inp.skill)if(this.skill(p))return;
  if(has){if(inp.pass){this.pass(p,m>.3?inp.x/m:0,m>.3?inp.z/m:0);return}
   if(inp.shootDown)this.charges[S]=0;if(this.charges[S]>=0){this.charges[S]=Math.min(1,this.charges[S]+dt*1.5);if(!inp.shoot||this.charges[S]>=1){const c=this.charges[S];this.charges[S]=-1;this.shoot(p,c,Math.abs(inp.z)>.3?Math.sign(inp.z)*Math.min(1,Math.abs(inp.z)+.2):null)}}}
  else{this.charges[S]=-1;if(inp.pass)this.swap(S);else if(inp.shootDown)this.tackle(p)}
  // bantu kejar operan bila pemain tidak memberi arah
  if(m<=.15&&!has&&!b.own&&b.last&&b.last.s===S){const dx=b.x+b.vx*.2-p.x,dz=b.z+b.vz*.2-p.z,d=hy(dx,dz);if(d>.4){p.mx=dx/d;p.mz=dz/d}}}
 ai(p,dt){const b=this.ball,D=this.hum[p.s]?DIFF.sedang:this.diff,go=(x,z,s=1)=>{const dx=x-p.x,dz=z-p.z,d=hy(dx,dz);if(d>.3){const k=Math.min(1,d/1.5)*s;p.mx=dx/d*k;p.mz=dz/d*k}};
  p.think-=dt;const tick=p.think<=0;if(tick)p.think=D.think*(.7+R()*.6);
  if(b.own===p){const bx=p.x*p.dir,dg=hy(F.HL-bx,p.z);let near=1e9;for(const q of this.ps)if(q.s!==p.s&&!q.gk){const f=(q.x-p.x)*p.dir;const d=hy(q.x-p.x,q.z-p.z);if(f>-1&&d<near)near=d}
   if(tick){const sk=p.T.atk;if(this.meter[p.s]>=100&&!this.hum[p.s]&&R()<.5){if(SHOTS[sk.k]?dg<19:(near<6&&bx>-10)){if(this.skill(p))return}}
    if(dg<16&&R()<D.shoot*(dg<10?.8:.33)){this.shoot(p,.35+R()*.5,null);return}
    if(near<2.7&&R()<.42){this.pass(p);return}p.wz=(R()-.5)*1.3}
   let mx=1*p.dir,mz=-p.z*.035*(bx>6?2.4:.6)+(p.wz||0)*.5;for(const q of this.ps)if(q.s!==p.s){const dx=p.x-q.x,dz=p.z-q.z,d=hy(dx,dz);if(d<4.5){mx+=dx/d*(4.5-d)*.22;mz+=(dz/d||.3)*(4.5-d)*.4}}
   const m=hy(mx,mz)||1;p.mx=mx/m;p.mz=mz/m;p.run=near>4&&bx<15?1:0;return}
  const att=b.own&&b.own.s===p.s,order=this.mates(p.s).filter(q=>!q.gk&&q.stun<=0).sort((a,c)=>hy(a.x-b.x,a.z-b.z)-hy(c.x-b.x,c.z-b.z)),rk=order.indexOf(p);
  const hum=this.hum[p.s],ct=this.ctrls[p.s];
  if(!b.own){if(rk===0||(rk===1&&hum)){const t=cl(hy(b.x-p.x,b.z-p.z)/14,0,.7);go(b.x+b.vx*t*.7,b.z+b.vz*t*.7);p.run=1;return}}
  else if(!att&&!b.own.gk){
   if(tick&&this.meter[p.s]>=100&&!hum&&rk===0&&b.x*p.dir<-6&&R()<.3){if(this.skill(p))return}
   if(rk===0&&!(hum)||(hum&&rk===0&&ct!==p&&hy(ct.x-b.x,ct.z-b.z)>7)){go(b.x-p.dir*.5+b.own.vx*.18,b.z+b.own.vz*.18);p.run=hy(b.x-p.x,b.z-p.z)>4?1:0;
    if(tick&&hy(b.x-p.x,b.z-p.z)<2.1&&R()<D.tackle*.6)this.tackle(p);return}
   if(rk===1){go(b.x-p.dir*5,b.z*.7,.95);return}}
  const h=HOME[p.i],bx=b.x*p.dir;let x=h[0]+bx*.55+(att?7:-3),z=h[1]*(att?1.25:.75)+b.z*.28+Math.sin(this.t*.7+p.i*2)*1.4;
  if(att&&p.i===4)x=Math.max(x,Math.min(bx+8,F.HL-6));
  go(cl(x,-F.HL+3,F.HL-4)*p.dir,cl(z,-F.HW+1.5,F.HW-1.5),.92);p.run=att&&bx>-8?1:0}
 keeper(p,dt,inp){const b=this.ball,D=this.hum[p.s]?DIFF.sedang:this.diff,gx=-p.dir*(F.HL-.9);
  if(b.own===p){p.hold+=dt;if(p.hold>.9||(this.hum[p.s]&&inp.pass&&p.hold>.25)){p.fx=p.dir;this.pass(p)}return}
  const sh=b.shot,inc=!b.own&&b.vx*p.dir<-9;let tx=gx,tz=cl(b.z*.3,-2.7,2.7),sp=.75;
  if(inc&&sh&&sh.s!==p.s){if(sh.t>sh.react*(sh.k==='pierce'?1.4:1)){const t=(gx-b.x)/b.vx;let z=b.z+b.vz*t;if(sh.k==='curve'&&t>.22)z-=b.vz*.4*t+Math.sign(b.vz||1)*2;if(sh.fool!=null)z=sh.fool;z+=sh.err*(sh.k?.6:.45);tz=cl(z,-F.GW,F.GW);sp=1.12*D.save;if(Math.abs(tz-p.z)>1.3&&t<.42&&p.dive<=0){p.dive=.6;p.dz=Math.sign(tz-p.z);this.emit('dive',{p})}}}
  else if(!b.own&&hy(b.x-gx,b.z)<6.5){tx=b.x;tz=b.z;sp=1}
  else if(b.own&&b.own.s!==p.s&&hy(b.x-gx,b.z)<7){tx=gx+(b.x-gx)*.35;tz=b.z*.5;sp=.95}
  const dx=tx-p.x,dz=tz-p.z,d=hy(dx,dz);if(d>.12){const k=Math.min(1,d/.6)*sp;p.mx=dx/d*k;p.mz=dz/d*k}p.face=1}
 move(p,dt){const b=this.ball,D=this.hum[p.s]?1:this.diff.spd;let v=7.4*p.T.spd*D;if(p.run)v*=1.24;if(b.own===p)v*=.93;if(this.boost[p.s]>0)v*=1.36;if(p.dash>0)v=17;
  let sl=1;for(const z of this.zones)if(z.s!==p.s&&z.k!=='puff'&&hy(z.x-p.x,z.z-p.z)<z.r){if(z.k==='slow')sl=.42;else if(p.stun<=0&&p.imm<=0&&!p.gk&&hy(p.vx,p.vz)>2&&p.slipz!==z){p.slipz=z;this.hit(p,.95,'slip')}}
  v*=sl;p.slowed=sl<1;
  let tx=p.mx*v,tz=p.mz*v,a=11;if(p.tack>0){tx=p.fx*12;tz=p.fz*12;a=30}else if(p.stun>0||p.rec>0){tx=tz=0;a=p.stunK==='slip'?2.2:4.5}
  const k=1-Math.exp(-a*dt);p.vx+=(tx-p.vx)*k;p.vz+=(tz-p.vz)*k;p.x=cl(p.x+p.vx*dt,-F.HL+.5,F.HL-.5);p.z=cl(p.z+p.vz*dt,-F.HW+.5,F.HW-.5);
  if(p.gk){const o=b;const dx=o.x-p.x,dz=o.z-p.z,d=hy(dx,dz)||1;p.fx=dx/d;p.fz=dz/d}
  else{const s=hy(p.mx,p.mz);if(s>.1&&p.tack<=0){const q=1-Math.exp(-14*dt);p.fx+=(p.mx/s-p.fx)*q;p.fz+=(p.mz/s-p.fz)*q;const m=hy(p.fx,p.fz)||1;p.fx/=m;p.fz/=m}}}
 ballPhys(dt){const b=this.ball;if(b.lockT>0)b.lockT-=dt;
  if(b.own){const p=b.own,k=1-Math.exp(-22*dt),o=p.gk?.55:.82;b.x+=(p.x+p.fx*o-b.x)*k;b.z+=(p.z+p.fz*o-b.z)*k;b.y+=((p.gk?1.3:.35)-b.y)*k;b.vx=p.vx;b.vz=p.vz;b.vy=0;b.x=cl(b.x,-F.HL+.3,F.HL-.3);return}
  const sh=b.shot;if(sh){sh.t+=dt;if(sh.k==='curve')b.vz=sh.z0+Math.cos(sh.t*9)*13;
   if(sh.k==='freeze')for(const q of this.ps)if(q.s!==sh.s&&q.stun<=0&&hy(q.x-b.x,q.z-b.z)<(q.gk?2.6:3.6))q.gk?(q.stun=.35,q.froz=.8):this.hit(q,1.8,'ice');
   if(hy(b.vx,b.vz)<8)b.shot=null}
  b.vy-=18*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const inG=Math.abs(b.x)>F.HL;
  if(b.y<.35){b.y=.35;if(b.vy<-2.5){b.vy*=-.52;this.emit('bounce',{v:-b.vy})}else b.vy=0}
  const f=Math.exp(-(b.y<.4?.75:.12)*dt);b.vx*=f;b.vz*=f;
  if(this.state==='goal'||inG&&Math.abs(b.z)<F.GW&&b.y<F.GH){const lx=F.HL+1.9;if(Math.abs(b.x)>lx){b.x=Math.sign(b.x)*lx;b.vx*=-.12;b.vz*=.3}if(inG&&Math.abs(b.z)>F.GW-.3){b.z=Math.sign(b.z)*(F.GW-.3);b.vz*=-.2}if(inG&&b.y>F.GH-.3){b.y=F.GH-.3;b.vy=-1}}
  else{if(inG){b.x=Math.sign(b.x)*F.HL;b.vx*=-.62;b.shot=null;const pst=Math.abs(b.z)<F.GW+.5&&b.y<F.GH+.5;this.emit(pst?'post':'board',{v:Math.abs(b.vx)})}
   if(Math.abs(b.z)>F.HW){b.z=Math.sign(b.z)*F.HW;b.vz*=-.65;this.emit('board',{v:Math.abs(b.vz)})}}
  for(let s=0;s<2;s++)if(this.wall[s]>0){const wx=-(s?-1:1)*(F.HL-2.6);if(Math.abs(b.x-wx)<.8&&Math.abs(b.z)<F.GW+1&&b.y<4&&b.vx*(s?-1:1)<0){b.vx*=-.7;b.shot=null;this.emit('board',{v:20})}}}
 contacts(dt){const b=this.ball;
  if(!b.own){
   if(Math.abs(b.x)>F.HL+.25&&Math.abs(b.z)<F.GW&&b.y<F.GH){const s=b.x>0?0:1;this.score[s]++;this.scorer=s;this.meter[1-s]=Math.min(100,this.meter[1-s]+30);this.state='goal';this.st=3.4;
     const who=b.last&&b.last.s===s?b.last:null;this.goalBy=who;this.emit('goal',{s,p:who});return}
   const v=hy(b.vx,b.vz),sh=b.shot;
   for(const p of this.ps){if(p.stun>0||(p===b.lock&&b.lockT>0))continue;const d=hy(p.x-b.x,p.z-b.z);
    if(p.gk){const s=sh&&sh.s!==p.s;const reach=s?(p.dive>0?1.75:1.25):1.3;
     if(Math.abs(b.x-p.x)<.9&&Math.abs(b.z-p.z)<reach&&b.y<2.75){
      if(!s){if(v<30||p.s!==(b.last&&b.last.s))this.give(p);return}
      if(sh.roll)continue;sh.roll=1;const D=this.hum[p.s]?1:this.diff.save;let pr=(.93-(v-22)*.012)*Math.min(1.05,D)*p.T.def;if(sh.k==='fire')pr=.42;if(sh.k==='pierce')pr=.5;if(sh.k==='freeze')pr*=.6;
      if(R()<pr){this.stats[p.s].save++;this.meter[p.s]=Math.min(100,this.meter[p.s]+8);this.emit('save',{p});
       if(v>25){b.vx*=-.35;b.vz=(R()<.5?-1:1)*(7+R()*5);b.vy=4;b.shot=null;b.lock=p;b.lockT=.25}else this.give(p);return}
      if(sh.k==='fire'){p.stun=1;p.stunK='dizzy'}}}
    else if(d<(v>20?.85:1.1)&&b.y<2){if(sh){if(sh.k==='pierce'||sh.k==='fire'||sh.k==='lob')continue;if(sh.s===p.s)continue;b.vx*=-.25;b.vz=b.vz*.4+(R()-.5)*8;b.vy=3;b.shot=null;b.lock=p;b.lockT=.2;this.emit('block',{p});return}
     this.give(p);return}}}
  else{const o=b.own;for(const p of this.ps){if(p.s===o.s||p.stun>0||p.gk&&o.gk)continue;const d=Math.min(hy(p.x-o.x,p.z-o.z),hy(p.x-b.x,p.z-b.z)+.2);
    if(o.gk||o.imm>0||o.dash>0)continue;
    if(p.tack>0&&d<1.5&&!p.tried){p.tried=1;const hu=this.hum[p.s];if(R()<(hu?.86:.35+.4*this.diff.tackle)*p.T.def){o.stun=.55;o.stunK='dizzy';p.tack=0;b.own=null;b.last=o;this.give(p);p.imm=.6;this.emit('steal',{p});return}}
    else if(p.gk&&d<1.5){b.last=o;this.give(p);return}
    else if(p.tack<=0&&d<1.05&&R()<dt*1.1){b.last=o;b.own=null;this.give(p);return}}}}
 // ---- adu penalti: semua tendangan ke gawang kanan, kamera di belakang penendang
 startPen(){this.state='pen';this.zones=[];this.pen={turn:0,k:[[],[]],ph:'aim',t:0};this.emit('pen');this.penSet()}
 penSet(){const P=this.pen,b=this.ball;P.ph='aim';P.t=0;P.lane=null;P.wait=1.3+R()*.7;P.sh=this.ps[P.turn*5+4-(P.k[P.turn].length%4)];P.gk=this.ps[(1-P.turn)*5];
  this.ps.forEach((p,i)=>{p.x=2+(i%5)*1.6;p.z=p.s?11:-11;p.vx=p.vz=0;p.fx=1;p.fz=0;p.stun=p.dive=p.kick=p.tack=p.rec=p.slow=p.froz=0});
  Object.assign(P.gk,{x:F.HL-.7,z:0,fx:-1,fz:0});Object.assign(P.sh,{x:F.HL-13.4,z:.0});Object.assign(b,{own:null,shot:null,x:F.HL-12,y:.35,z:0,vx:0,vy:0,vz:0});this.ctrls=P.turn===0?[P.sh,P.gk]:[P.gk,P.sh];this.emit('penaim')}
 penStep(dt){const P=this.pen,b=this.ball,ln=v=>v>.3?1:v<-.3?-1:0,hS=this.hum[P.turn],hK=this.hum[1-P.turn],iS=this.inps[P.turn],iK=this.inps[1-P.turn];P.t+=dt;for(const p of this.ps){if(p.kick>0)p.kick-=dt}
  if(P.ph==='aim'){P.aim=ln(iS.x);if(hS?(P.t>.4&&iS.shootDown)||P.t>7:P.t>P.wait){const l=hS?P.aim:[-1,0,1][R()*3|0];P.lane=l;P.gl=hK?null:[-1,0,1][R()*3|0];P.ph='fly';P.t=0;P.sh.x+=.7;P.miss=R()<.05;
    const tz=l*(P.miss?4.5:2.9)+(R()-.5)*.5;b.vx=27;b.vz=tz/(12/27);b.vy=5.6+R()*1.5;P.sh.kick=.3;this.emit('kick',{p:P.sh,v:1,shot:1})}}
  else{ b.vy-=18*dt;b.x+=b.vx*dt;b.y=Math.max(.35,b.y+b.vy*dt);b.z+=b.vz*dt;
   if(P.ph==='fly'){if(P.gl==null&&P.t>.2)P.gl=ln(iK.x);if(P.gl!=null){if(P.gl&&P.gk.dive<=0){P.gk.dive=1;P.gk.dz=P.gl}P.gk.z+=(P.gl*2.7-P.gk.z)*(1-Math.exp(-11*dt))}
    if(b.x>F.HL-1){const sv=!P.miss&&P.gl===P.lane&&R()<.88;P.ok=!sv&&!P.miss;P.ph='res';P.t=0;if(sv){b.vx=-7;b.vz*=.5;b.vy=4;this.emit('save',{p:P.gk})}else if(P.miss){b.vx=-9;this.emit('post',{v:20})}
     P.k[P.turn].push(P.ok?1:0);this.emit('penres',{ok:P.ok,s:P.turn})}}
   else{if(P.ok&&b.x>F.HL+1.8){b.x=F.HL+1.8;b.vx=0;b.vz=0}if(P.t>1.7){const s=P.k.map(a=>a.reduce((x,y)=>x+y,0)),n=P.k.map(a=>a.length);
     let done=n[0]<=3&&n[1]<=3?(s[0]>s[1]+3-n[1]||s[1]>s[0]+3-n[0]):n[0]===n[1]&&s[0]!==s[1];if(n[0]===3&&n[1]===3&&s[0]!==s[1])done=true;
     P.s=s;if(done){this.pwin=s[0]>s[1]?0:1;this.state='end';this.emit('end')}else{P.turn=1-P.turn;this.penSet()}}}}}
 winner(){return this.score[0]>this.score[1]?0:this.score[1]>this.score[0]?1:this.pwin==null?-1:this.pwin}
}
if(typeof module!=='undefined')module.exports={Match,F,DIFF};
