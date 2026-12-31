// Semua gambar 3D dibuat dari bentuk sederhana lalu digabung per objek, supaya kartu grafis hanya menggambar sedikit benda.
const Art=(()=>{
const T=THREE,C=c=>new T.Color(c);
const tone=(()=>{const d=new Uint8Array([120,120,120,255,190,190,190,255,235,235,235,255,255,255,255,255]);const t=new T.DataTexture(d,4,1);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
class Geo{constructor(){this.p=[];this.n=[];this.c=[];this.u=[]}
 add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){g=g.index?g.toNonIndexed():g.clone();const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));g.applyMatrix4(m);
  const P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv?g.attributes.uv.array:null,k=C(col);for(let i=0;i<P.length;i++){this.p.push(P[i]);this.n.push(N[i])}for(let i=0;i<P.length/3;i++){this.c.push(k.r,k.g,k.b);this.u.push(U?U[i*2]:0,U?U[i*2+1]:0)}return this}
 build(uv){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));return g}}
const sph=(r,a=12,b=9,...q)=>new T.SphereGeometry(r,a,b,...q),cyl=(a,b,h,s=12,o=false,...q)=>new T.CylinderGeometry(a,b,h,s,1,o,...q),box=(x,y,z)=>new T.BoxGeometry(x,y,z),tor=(r,t,a=6,b=16,c)=>new T.TorusGeometry(r,t,a,b,c),cone=(r,h,s=14)=>new T.ConeGeometry(r,h,s);
const PI=Math.PI;
const HATS={
 caping(g,t){g.add(cone(.95,.5,18),'#e0bd74',0,2.78,0).add(cone(.62,.33,18),'#eccf8e',0,2.88,0).add(cone(.2,.16,10),'#b98d45',0,3.03,0).add(tor(.93,.035,5,20),'#b98d45',0,2.54,0,PI/2)},
 odheng(g){g.add(cyl(.56,.55,.3,16),'#7a1c1c',0,2.52,0).add(tor(.55,.09,6,18),'#a93226',0,2.42,0,PI/2).add(cone(.22,.5,4),'#c0392b',.12,2.85,-.05,0,.6,-.3).add(cone(.16,.36,4),'#7a1c1c',-.16,2.78,-.05,0,.6,.4).add(box(.7,.05,.02),'#f1c40f',0,2.55,.56)},
 bucket(g,t){g.add(cyl(.46,.56,.42,16),t.apron,0,2.62,0).add(cyl(.56,.82,.16,18),t.apron,0,2.4,0).add(tor(.555,.035,5,18),t.shirt,0,2.5,0,PI/2)},
 paper(g,t){g.add(cyl(.5,.54,.34,16),'#ffffff',0,2.6,0).add(tor(.54,.06,6,18),t.apron,0,2.47,0,PI/2).add(cone(.17,.34,10),'#e0a868',0,2.95,0,PI).add(sph(.2,10,8),'#ff9ebd',0,3.16,0).add(sph(.07,8,6),'#e23b2e',0,3.37,0)},
 cap(g,t){g.add(sph(.565,14,8,0,PI*2,0,PI/2),t.c,0,2.36,0).add(cyl(.42,.42,.05,14,false,-PI/2,PI),t.c,0,2.4,.38,0,0,0,1.05,1,1.1).add(sph(.07,6,5),'#fff',0,2.93,0)},
 capyellow(g,t){g.add(sph(.565,14,8,0,PI*2,0,PI/2),'#ffd92e',0,2.36,0).add(cyl(.42,.42,.05,14,false,-PI/2,PI),'#e6b800',0,2.4,.38,0,0,0,1.05,1,1.1).add(sph(.07,6,5),'#12a5b5',0,2.93,0)},
 capback(g,t){g.add(sph(.565,14,8,0,PI*2,0,PI/2),'#2f5d8a',0,2.36,0).add(cyl(.42,.42,.05,14,false,PI/2,PI),'#24486b',0,2.4,-.38,0,0,0,1.05,1,1.1)},
 sanggul(g){g.add(sph(.57,16,9,0,PI*2,0,PI*.5),'#1d1514',0,2.3,-.02,-.22).add(sph(.545,14,8,PI,PI,.1,PI*.6),'#1d1514',0,2.25,-.03).add(sph(.3,12,8),'#1d1514',0,2.36,-.55).add(sph(.11,8,6),'#ff5d8f',.5,2.56,.1).add(sph(.09,8,6),'#fff',.56,2.42,.12).add(cyl(.02,.02,.7,5),'#f4d35e',0,2.42,-.56,0,0,1.3)},
 peci(g){g.add(cyl(.5,.54,.42,18),'#b3202a',0,2.62,0).add(tor(.54,.03,5,18),'#f7b32b',0,2.46,0,PI/2)},
 blangkon(g){g.add(sph(.575,14,8,0,PI*2,0,PI/2),'#5b3a22',0,2.33,0,0,0,0,1,.85,1).add(tor(.56,.06,6,18),'#8a5a33',0,2.4,0,PI/2).add(sph(.17,10,8),'#5b3a22',0,2.42,-.58).add(box(.5,.04,.02),'#d8a95b',0,2.55,.53)},
 chef(g){g.add(cyl(.5,.5,.32,16),'#ffffff',0,2.6,0).add(sph(.36,10,8),'#ffffff',.24,2.92,.1).add(sph(.36,10,8),'#fff',-.24,2.92,.1).add(sph(.38,10,8),'#fff',0,2.95,-.2).add(tor(.505,.04,5,18),'#6b4bb8',0,2.5,0,PI/2)}};
Object.assign(HATS,{
 bandana(g){g.add(sph(.57,14,8,0,PI*2,0,PI*.46),'#c81d25',0,2.31,0).add(tor(.555,.06,5,18),'#8f1118',0,2.4,0,PI/2).add(cone(.13,.4,5),'#c81d25',.12,2.3,-.66,-2.2,0,.4).add(cone(.13,.4,5),'#c81d25',-.12,2.3,-.66,-2.2,0,-.4);for(const x of[-.3,0,.3])g.add(sph(.05,6,5),'#fff',x,2.6,.42)},
 tanjak(g){g.add(cyl(.55,.56,.26,16),'#8f1d3a',0,2.5,0).add(cone(.42,.8,4),'#a8264a',.1,2.85,-.05,-.1,.8,-.28).add(tor(.56,.045,5,18),'#f7c948',0,2.4,0,PI/2).add(box(.5,.05,.02),'#f7c948',0,2.56,.565)},
 boater(g){g.add(cyl(.88,.88,.06,20),'#fbe7b2',0,2.5,0).add(cyl(.5,.52,.36,18),'#fff1c9',0,2.7,0).add(cyl(.53,.54,.13,18),'#ff86c8',0,2.6,0)},
 kerudung(g){g.add(sph(.6,16,10,PI*.14,PI*1.72,0,PI*.8),'#f4e285',0,2.24,-.03,0,-PI/2-PI*.0,0).add(tor(.47,.1,6,18),'#e6cf62',0,2.24,.27,.05).add(cone(.62,.7,14),'#f4e285',0,1.72,-.02).add(sph(.05,6,5),'#e4572e',.0,1.82,.42)},
 beanie(g){g.add(sph(.58,14,8,0,PI*2,0,PI/2),'#7a3b1f',0,2.36,0).add(cyl(.59,.59,.2,16),'#a85b32',0,2.42,0).add(sph(.13,8,6),'#ffe9c7',0,2.98,0)}});
const PROPS={ // barang bawaan di punggung
 mangkok(g){g.add(cyl(.56,.3,.4,16),'#fdfdf8',0,1.35,-.78).add(cyl(.565,.52,.09,16),'#2c6fbb',0,1.5,-.78).add(cyl(.5,.5,.04,14),'#d99a52',0,1.56,-.78);for(const[a,b]of[[.2,.1],[-.2,.12],[0,-.2],[.02,.2]])g.add(sph(.19,9,7),'#8f6247',a,1.64,-.78+b);g.add(box(.3,.05,.3),'#57b04a',.3,1.63,-.95)},
 sate(g){for(let i=-2;i<=2;i++){const r=i*.3,s=Math.sin(-r),c=Math.cos(r);g.add(cyl(.025,.025,1.9,5),'#e6c98d',s*.75,1.35+c*.55,-.55,0,0,r);for(let k=0;k<4;k++)g.add(box(.2,.2,.18),k%2?'#7a3e1b':'#a55a28',s*(.95+k*.23),1.35+c*(.75+k*.23),-.55,0,0,r)}g.add(cyl(.26,.2,.6,10),'#b98d45',0,1.15,-.6)},
 wajan(g){g.add(sph(.62,16,7,0,PI*2,PI/2,PI/2.3),'#2d2d33',0,1.45,-.62,-1.35).add(tor(.6,.05,6,18),'#55555e',0,1.45,-.64,.2).add(tor(.13,.04,5,10),'#55555e',.7,1.45,-.62).add(tor(.13,.04,5,10),'#55555e',-.7,1.45,-.62);for(const[a,b]of[[.2,.15],[-.2,.1],[0,-.22]])g.add(sph(.18,8,6),'#e09a35',a,1.45+b,-.82,0,0,0,1.2,.9,.7);g.add(cyl(.03,.03,1.3,6),'#c9ccd4',.42,1.7,-.6,0,0,-.5).add(box(.26,.28,.04),'#c9ccd4',.75,2.28,-.6,0,0,-.5)},
 eskrim(g){g.add(box(.9,.75,.5),'#5fd0e6',0,1.35,-.68).add(box(.96,.12,.56),'#ffffff',0,1.75,-.68).add(box(.92,.16,.51),'#ff8fb3',0,1.3,-.68).add(cone(.17,.45,10),'#e0a868',0,1.98,-.68,PI).add(sph(.24,10,8),'#fff2b8',0,2.28,-.68).add(sph(.2,10,8),'#ff9ebd',0,2.55,-.68)},
 dandang(g){g.add(cyl(.48,.48,.7,16),'#c3cad4',0,1.3,-.74).add(cyl(.5,.5,.06,16),'#8d97a5',0,1.1,-.74).add(sph(.5,14,6,0,PI*2,0,PI/2),'#dfe5ec',0,1.65,-.74,0,0,0,1,.45,1).add(sph(.08,8,6),'#222',0,1.92,-.74);for(let i=0;i<3;i++)g.add(sph(.13,8,6),'#efe0c4',.42-i*.04,2.0+i*.22,-.95);g.add(cyl(.018,.018,.95,5),'#e6c98d',.36,2.2,-.95,0,0,.17)},
 kukusan(g){for(let i=0;i<3;i++)g.add(cyl(.52,.52,.27,16),i%2?'#d6a85e':'#e6bf78',0,1.05+i*.3,-.76).add(tor(.52,.035,5,16),'#9a6b2f',0,1.18+i*.3,-.76,PI/2);g.add(cone(.54,.26,16),'#e6bf78',0,1.92,-.76).add(sph(.07,6,5),'#9a6b2f',0,2.07,-.76)},
 bakul(g){g.add(cyl(.56,.4,.5,14),'#b9854a',0,1.25,-.72).add(tor(.56,.05,5,16),'#8d5f2d',0,1.5,-.72,PI/2);[['#e8a317',-.28],['#7a3d12',0],['#6bbf59',.28]].forEach(([c,x])=>g.add(cyl(.12,.12,.5,8),c,x,1.68,-.72).add(cyl(.05,.08,.18,8),c,x,2.0,-.72).add(cyl(.055,.055,.08,6),'#fff',x,2.12,-.72))},
 gentong(g){g.add(sph(.55,14,10),'#a2512b',0,1.35,-.76,0,0,0,1,.95,.95).add(cyl(.33,.38,.2,14),'#8b4323',0,1.86,-.76).add(cyl(.3,.3,.05,12),'#6cc24a',0,1.95,-.76).add(cyl(.03,.03,.8,5),'#e6c98d',.18,2.15,-.76,0,0,-.35);for(let i=0;i<4;i++)g.add(cyl(.045,.045,.2,5),'#7ddb5a',-.15+i*.1,2,-.7,.4*i,0,1+i)},
 anglo(g){g.add(cyl(.52,.36,.6,14),'#b0512c',0,1.2,-.74).add(cyl(.46,.46,.06,14),'#1a1210',0,1.5,-.74);for(let i=0;i<7;i++)g.add(new T.DodecahedronGeometry(.11),i%2?'#ff7b1c':'#ffcf3d',Math.cos(i)*.27,1.56,-.74+Math.sin(i)*.27);g.add(sph(.46,14,5,0,PI*2,0,PI/2.4),'#2b2b30',0,1.62,-.74,PI*.98,0,0,1,.5,1).add(cyl(.38,.38,.07,14),'#ffc04a',0,1.76,-.74).add(cyl(.2,.2,.05,10),'#fff3cf',0,1.8,-.74)},
 bambu(g){for(let i=0;i<5;i++){const x=-.36+i*.18,h=1+((i*7)%3)*.17;g.add(cyl(.1,.1,h,8),i%2?'#6fae4a':'#88c45c',x,1.0+h/2,-.62).add(cyl(.106,.106,.05,8),'#4b7a30',x,1.35,-.62).add(cyl(.085,.085,.06,8),'#f4fbe8',x,1.03+h,-.62)}g.add(box(1,.1,.26),'#5d432d',0,1.15,-.62)},
 loyang(g){g.add(cyl(.72,.72,.13,20),'#34343c',0,1.5,-.62,PI/2).add(cyl(.64,.64,.17,20),'#eab044',0,1.5,-.65,PI/2).add(box(1.24,.05,.05),'#9c6420',0,1.5,-.75).add(box(.05,1.24,.05),'#9c6420',0,1.5,-.75);for(let i=0;i<8;i++)g.add(sph(.07,6,5),i%2?'#5a2e10':'#fff0c0',Math.cos(i*.8)*.38,1.5+Math.sin(i*.8)*.38,-.75)},
 toa(g){g.add(cone(.48,.7,16),'#f1f3f5',0,2.0,-.62,-1.9).add(cyl(.5,.5,.06,16),'#d92b2b',0,1.9,-.28,-1.9).add(cyl(.17,.17,.3,10),'#8b929c',0,2.1,-.95,-1.9).add(box(.7,.6,.35),'#3b3f4a',0,1.3,-.62);for(const[a,b]of[[.2,.1],[-.2,.1],[0,-.12]])g.add(sph(.15,8,6),'#e9b44c',a,1.3+b,-.84)}};
Object.assign(PROPS,{
 panci(g){g.add(cyl(.56,.5,.62,16),'#c3cad4',0,1.35,-.78).add(cyl(.5,.5,.04,14),'#ff3b1c',0,1.67,-.78).add(tor(.56,.04,5,16),'#8d97a5',0,1.66,-.78,PI/2);for(const x of[-.62,.62])g.add(box(.16,.08,.22),'#2b2023',x,1.5,-.78);for(const[a,b]of[[.2,.1],[-.22,.08],[.02,-.2]])g.add(tor(.11,.05,5,10),'#ffe3a8',a,1.71,-.78+b,PI/2);g.add(cone(.07,.32,6),'#d8140f',-.05,1.8,-.62,.5,0,.8).add(cyl(.03,.03,.9,5),'#b98d45',.32,2.0,-.8,0,0,-.4)},
 batagor(g){g.add(box(1.05,.55,.55),'#8a5632',0,1.25,-.7).add(box(1.1,.08,.6),'#ffe7b8',0,1.54,-.7);for(let i=0;i<5;i++)g.add(sph(.17,7,5),i%2?'#d9923b':'#c67c2a',-.4+i*.2,1.66+(i%2)*.06,-.7,0,i,0,1.15,.8,1);g.add(cyl(.1,.1,.4,8),'#a85f2a',.36,1.95,-.75).add(cone(.06,.2,8),'#ffd23f',.36,2.24,-.75).add(box(.7,.16,.02),'#ffe7b8',0,1.22,-.99)},
 kapal(g){g.add(sph(.55,14,9),'#f2dcb3',0,1.45,-.78,0,0,0,1.25,.62,.72).add(cyl(.17,.2,.24,10),'#e6c98d',0,1.83,-.78).add(cyl(.035,.035,.34,6),'#c9a35c',.05,2.05,-.78).add(box(.16,.07,.07),'#c9a35c',.1,2.22,-.78);for(const x of[-.35,0,.35])g.add(sph(.09,8,6),'#f7a21b',x,1.45,-1.13,0,0,0,1,1,.5);g.add(cyl(.11,.11,.5,8),'#4a2418',-.55,1.05,-.72).add(cyl(.05,.06,.14,6),'#f7c948',-.55,1.37,-.72)},
 gulali(g){g.add(cyl(.035,.045,1.3,6),'#fff6e0',.15,1.5,-.72,0,0,-.12).add(sph(.42,10,8),'#ff9ad5',.24,2.3,-.74).add(sph(.32,9,7),'#ffb3e0',-.06,2.12,-.74).add(sph(.32,9,7),'#ff86c8',.5,2.16,-.74).add(sph(.28,9,7),'#ffc9ea',.24,2.66,-.74).add(cyl(.42,.42,.6,14),'#8fd8ff',-.28,1.15,-.72).add(cyl(.43,.43,.12,14),'#ffffff',-.28,1.3,-.72)},
 cobek(g){g.add(cyl(.66,.4,.3,16),'#4b4a50',0,1.35,-.78).add(cyl(.56,.5,.06,14),'#b5402a',0,1.5,-.78).add(cyl(.09,.13,.6,8),'#5e5d64',.2,1.75,-.7,.3,0,-.6).add(sph(.2,8,6),'#f4c430',-.28,1.62,-.8,0,0,0,1,.8,.8).add(sph(.16,8,6),'#e4572e',.02,1.62,-.98).add(sph(.15,8,6),'#7dc242',.3,1.6,-.95).add(cone(.06,.26,6),'#d8140f',-.1,1.68,-.62,1.2)},
 mie(g){g.add(cyl(.58,.32,.42,16),'#f7f7f2',0,1.35,-.78).add(cyl(.585,.54,.1,16),'#d8342a',0,1.5,-.78).add(cyl(.5,.5,.05,14),'#e8b84a',0,1.57,-.78);for(let i=0;i<4;i++)g.add(tor(.14+i*.07,.045,5,14),i%2?'#ffe27a':'#f3d36b',0,1.62+i*.015,-.78,PI/2+.1*i);g.add(sph(.13,8,6),'#8f6247',.2,1.72,-.7).add(box(.26,.04,.16),'#4e9a3a',-.22,1.7,-.72);for(const x of[0,.12])g.add(cyl(.022,.028,1.1,5),'#c0392b',.3+x,2.05,-.85,0,0,-.35)},
 roti(g){for(const[z,c]of[[-.62,'#c98a3f'],[-.86,'#d99a4a']])g.add(box(1.02,.95,.16),c,0,1.5,z).add(cyl(.27,.27,.16,12),c,-.25,1.98,z,PI/2).add(cyl(.27,.27,.16,12),c,.25,1.98,z,PI/2);g.add(box(.98,.9,.1),'#5a2e10',0,1.5,-.74).add(box(.8,.74,.02),'#f3cf8a',0,1.5,-.95);for(let i=0;i<3;i++)g.add(box(.72,.05,.02),'#8f5a24',0,1.28+i*.22,-.965)},
 klepon(g){g.add(cyl(.72,.62,.1,6),'#2f7d32',0,1.3,-.8).add(cyl(.6,.56,.06,6),'#4c9a3f',0,1.37,-.8);for(const[x,y,z]of[[-.26,1.55,-.7],[.26,1.55,-.7],[0,1.55,-1.05],[0,1.86,-.82]]){g.add(sph(.22,10,8),'#6fbf3a',x,y,z);for(let i=0;i<5;i++)g.add(box(.1,.025,.025),'#fffdf2',x+Math.cos(i*1.3)*.13,y+.17,z+Math.sin(i*1.3)*.13,0,i,.4)}}});
const SKIN=['#c98a5b','#a96f45','#dba273','#b97c4f','#8f5b38'];
const cache={};
function team(t){if(cache[t.id])return cache[t.id];const o={body:[],arm:[],leg:null};
 for(let v=0;v<3;v++){const g=new Geo(),sk=SKIN[(v*2+t.id.length)%5];
  // badan
  if(t.stripe)for(let i=0;i<6;i++)g.add(cyl(.42-.008*i,.43-.008*i,.15,16),i%2?t.stripe:t.shirt,0,.86+i*.148,0,0,0,0,1,1,.82);
  else g.add(cyl(.4,.45,.9,16),t.shirt,0,1.2,0,0,0,0,1,1,.82);
  g.add(sph(.4,14,6,0,PI*2,0,PI/2),t.shirt,0,1.62,0,0,0,0,1,.45,.82).add(cyl(.44,.42,.16,16),t.pants,0,.76,0,0,0,0,1,1,.82);
  if(t.inner)g.add(cyl(.425,.46,.88,10,true,-.45,.9),t.inner,0,1.21,0,0,0,0,1,1,.86);
  if(t.apron)g.add(cyl(.45,.55,.95,12,true,-1.1,2.2),t.apron,0,1.0,0,0,0,0,1,1,.86).add(box(.36,.2,.03),t.c2,0,.95,.44,-.08).add(cyl(.455,.475,.09,16),t.apron,0,1.12,0,0,0,0,1,1,.84);
  if(t.skirt)g.add(cyl(.45,.5,.75,16),t.skirt,0,.5,0,0,0,0,1,1,.86).add(tor(.485,.03,4,16),'#d8a95b',0,.42,0,PI/2,0,0,1,.86,1).add(tor(.47,.03,4,16),'#d8a95b',0,.62,0,PI/2,0,0,1,.86,1);
  if(t.sash)g.add(tor(.5,.075,6,18),t.sash,0,1.3,0,.25,.0,.85,1,1.15,.8);
  if(t.towel)g.add(tor(.3,.085,6,14),t.towel,0,1.74,.02,PI/2).add(box(.17,.5,.07),t.towel,.23,1.5,.36,-.1);
  if(t.id==='martabak')for(let i=0;i<3;i++)g.add(sph(.04,6,5),t.c,.1,1.45+i*.1,.36);
  // kepala
  g.add(cyl(.17,.18,.2,10),sk,0,1.8,0).add(sph(.52,16,12),sk,0,2.24,0,0,0,0,1,1,.96);
  g.add(sph(.11,8,6),sk,.52,2.2,0).add(sph(.11,8,6),sk,-.52,2.2,0).add(sph(.085,8,6),C(sk).offsetHSL(0,.05,-.04),0,2.17,.52);
  if(t.hat!=='sanggul'&&t.hat!=='kerudung')g.add(sph(.54,14,8,PI,PI,.1,PI*.5),'#1d1514',0,2.27,-.02);
  for(const x of[-.19,.19]){g.add(sph(.105,10,8),'#ffffff',x,2.29,.44,0,0,0,1,1.15,.55).add(sph(.06,8,6),'#17110f',x*.96,2.29,.495,0,0,0,1,1.2,.6).add(sph(.02,5,4),'#fff',x*.96+.02,2.32,.535).add(box(.2,.045,.05),'#1d1514',x*1.05,2.46,.47,-.15,0,x>0?-.15:.15)}
  g.add(tor(.13,.028,5,10,PI),v===1?'#6b1d1d':'#7a2a22',0,2.07,.475,-.2,0,PI);
  if(t.id==='jamu')g.add(sph(.07,8,6),'#d92b4b',0,2.045,.505,0,0,0,1,.5,.4).add(sph(.05,6,5),'#f4d35e',.55,2.08,.03).add(sph(.05,6,5),'#f4d35e',-.55,2.08,.03);
  else if(t.fem)g.add(sph(.07,8,6),'#c22a48',0,2.045,.505,0,0,0,1,.5,.4);
  else if(v===0||t.must)g.add(sph(.1,8,6),'#1d1514',.09,2.1,.5,0,0,-.35,1.35,.5,.5).add(sph(.1,8,6),'#1d1514',-.09,2.1,.5,0,0,.35,1.35,.5,.5);
  if(v===2&&t.id!=='jamu'&&!t.fem)g.add(tor(.14,.02,5,14),'#222',.19,2.29,.52).add(tor(.14,.02,5,14),'#222',-.19,2.29,.52);
  HATS[t.hat](g,t);PROPS[t.prop](g,t);o.body.push(g.build());
  const a=new Geo();a.add(sph(.17,9,7),t.shirt,0,-.03,0).add(cyl(.155,.17,.3,9),t.shirt,0,-.18,0).add(cyl(.095,.11,.36,8),sk,0,-.46,0).add(sph(.13,8,7),sk,0,-.68,.02);o.arm.push(a.build())}
 const gl=new Geo();gl.add(sph(.17,9,7),t.shirt,0,-.03,0).add(cyl(.13,.17,.55,9),t.shirt,0,-.28,0).add(sph(.2,9,7),'#ffe14d',0,-.68,.02).add(cyl(.15,.13,.12,8),'#222',0,-.53,0);o.glove=gl.build();
 const l=new Geo(),s=SKIN[1];l.add(cyl(.18,.17,.34,9),t.pants,0,-.12,0).add(cyl(.12,.1,.3,8),s,0,-.4,0).add(cyl(.125,.115,.18,8),t.c,0,-.52,0).add(box(.24,.15,.44),'#fdfdfd',0,-.66,.07).add(box(.25,.05,.46),'#2a2326',0,-.73,.07);o.leg=l.build();
 return cache[t.id]=o}
// bahan toon + cahaya tepi
function toon(){const m=new T.MeshToonMaterial({vertexColors:true,gradientMap:tone});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float rimF=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.);outgoingLight+=diffuseColor.rgb*rimF*.55+vec3(1.,.8,.5)*rimF*.12;\n#include <opaque_fragment>')};return m}
const mat=toon();
class Actor{constructor(){this.g=new T.Group();this.in=new T.Group();this.g.add(this.in);this.b=new T.Mesh(undefined,mat);this.a=[0,1].map(()=>new T.Mesh(undefined,mat));this.l=[0,1].map(()=>new T.Mesh(undefined,mat));this.in.add(this.b,...this.a,...this.l);this.a[0].position.set(.52,1.55,0);this.a[1].position.set(-.52,1.55,0);this.l[0].position.set(.2,.75,0);this.l[1].position.set(-.2,.75,0);[this.b,...this.a,...this.l].forEach(m=>m.castShadow=true);this.ph=Math.random()*6;this.yaw=0;this.cheer=0}
 set(t,i,gk){const k=team(t),v=i%3;this.b.geometry=k.body[v];this.a.forEach(a=>a.geometry=gk?k.glove:k.arm[v]);this.l.forEach(l=>l.geometry=k.leg);this.t=t;this.skirt=!!t.skirt}
 pose(p,dt,time){const s=Math.hypot(p.vx,p.vz),q=this.in,[a,b]=this.a,[l,r]=this.l;this.ph+=dt*(3+s*1.55);const ph=this.ph,run=Math.min(1,s/6),amp=this.skirt?.6:1;
  let ty=Math.atan2(p.fx,p.fz),d=ty-this.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));this.yaw+=d*(1-Math.exp(-16*dt));this.g.position.set(p.x,0,p.z);this.g.rotation.y=this.yaw;
  let rx=run*.2,rz=0,y=Math.abs(Math.sin(ph))*.13*run,ry=0;const sw=Math.sin(ph)*1.05*run;l.rotation.x=sw*amp;r.rotation.x=-sw*amp;a.rotation.set(-sw*.95-run*.3,0,.28);b.rotation.set(sw*.95-run*.3,0,-.28);
  if(run<.15){const k=Math.sin(time*2.4+this.ph)*.04;y+=k*.5;a.rotation.x=k;b.rotation.x=-k}
  if(p.kick>0){const k=p.kick/.3;r.rotation.x=-1.7*Math.sin(k*PI);rx-=.15;a.rotation.x=.8}
  if(p.tack>0||p.rec>.12){rx=-1.05;y=.12;l.rotation.x=-.5;r.rotation.x=.4;a.rotation.x=.6}
  if(p.poke>0){rx=.35;a.rotation.x=-1.3;b.rotation.x=-1.3;r.rotation.x=-1.1}
  if(p.dash>0&&p.dk==='spin')ry=time*22;
  if(p.root>0){l.rotation.x=r.rotation.x=0;rx=Math.sin(time*9)*.22;a.rotation.x=Math.sin(time*9)*.9;b.rotation.x=-Math.sin(time*9)*.9}
  if(p.panic>0){a.rotation.set(0,0,2.6+Math.sin(time*22)*.4);b.rotation.set(0,0,-2.6-Math.sin(time*22)*.4);rx=-.15}
  if(p.dive>0){const k=Math.min(1,(1-p.dive/.6)*4+.4);const side=p.dz*(p.fx>0?1:-1);rz=side*1.25*k;y=.5*Math.sin(Math.min(1,k)*PI*.6);a.rotation.set(0,0,2.7);b.rotation.set(0,0,-2.7)}
  if(p.stun>0&&p.stunK){if(p.froz>0){rx=.05;y=0;a.rotation.set(-.5,0,1);b.rotation.set(-.5,0,-1)}else if(p.stunK==='slip'){rx=-1.35;y=.25;l.rotation.x=-.9;r.rotation.x=-.6;a.rotation.set(0,0,2.2);b.rotation.set(0,0,-2.2)}else if(p.stunK==='sleep'){rx=-1.45;y=.3+Math.sin(time*2.5)*.05;a.rotation.set(0,0,.5);b.rotation.set(0,0,-.5);l.rotation.x=r.rotation.x=0}else if(p.stunK==='air'){y=3.4*Math.sin(Math.min(1,p.stun/1.25)*PI);rx=time*7%(PI*2);a.rotation.set(0,0,2.2);b.rotation.set(0,0,-2.2)}else if(p.stunK==='flat'){rx=0;y=0}else{rz=Math.sin(time*13)*.17;rx=.12;a.rotation.set(-2.5,0,.5);b.rotation.set(-2.5,0,-.5)}}
  if(this.cheer>0){y=Math.abs(Math.sin(time*7+this.ph))*.65;a.rotation.set(0,0,2.7+Math.sin(time*14)*.2);b.rotation.set(0,0,-2.7-Math.sin(time*14)*.2);rx=0}
  q.position.y+=(y-q.position.y)*Math.min(1,dt*18);if(p.stun>0&&p.stunK==='air')q.rotation.x=rx;else{if(q.rotation.x>PI)q.rotation.x-=PI*2;q.rotation.x+=(rx-q.rotation.x)*Math.min(1,dt*15)}const sw2=p.big>0?1.75:p.small>0?.58:1,fl=p.stun>0&&p.stunK==='flat'?.16:1;this.sz=(this.sz||1)+(sw2-(this.sz||1))*Math.min(1,dt*9);this.fl=(this.fl||1)+(fl-(this.fl||1))*Math.min(1,dt*16);q.scale.set(this.sz*(2-this.fl)*(fl<1?.8:1),this.sz*this.fl,this.sz*(2-this.fl)*(fl<1?.8:1));q.rotation.z+=(rz-q.rotation.z)*Math.min(1,dt*15);q.rotation.y=ry}}
// ---- lapangan dan kampung
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},tex=(c,srgb=1)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
function seeded(s){return()=>(s=(s*16807)%2147483647)/2147483647}
const PW=82,PH=48,EX=F.HL/28,EZ=F.HW/15.5;
// kampung digambar untuk lapangan lama (28 x 15,5), lalu direntang keluar mengikuti ukuran lapangan baru
const mx=x=>Math.abs(x)<=28?x*EX:x+Math.sign(x)*(F.HL-28),mz=z=>Math.abs(z)<=15.5?z*EZ:z+Math.sign(z)*(F.HW-15.5);
const spread=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){p.setX(i,mx(p.getX(i)));p.setZ(i,mz(p.getZ(i)))}return g};
function pitchTex(kind){const W=1536,H=900,[c,x]=cv(W,H),r=seeded(7),sx=W/PW,sy=H/PH,X=v=>(v+PW/2)*sx,Y=v=>(v+PH/2)*sy,rum=kind!=='tanah';
 x.fillStyle=rum?'#4f9a3a':'#b5633a';x.fillRect(0,0,W,H);
 if(rum)for(let i=0;i<18;i++){x.fillStyle=i%2?'#58a740':'#478f35';x.fillRect(X(-36+i*4),0,4*sx+1,H)}
 for(let i=0;i<9000;i++){const a=r()*W,b=r()*H;x.fillStyle=rum?(r()<.5?'rgba(150,210,80,.22)':'rgba(20,70,20,.2)'):(r()<.5?'rgba(235,165,110,.25)':'rgba(90,35,15,.22)');x.fillRect(a,b,1.5+r()*2,2+r()*5)}
 const patch=(px,py,R,co)=>{const g=x.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,co+'cc');g.addColorStop(.6,co+'66');g.addColorStop(1,co+'00');x.save();x.translate(X(px),Y(py));x.scale(1,.8);x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R);x.restore()};
 const e=rum?'#a9824a':'#8a4526';patch(33.5,0,105,e);patch(-33.5,0,105,e);patch(0,0,85,e);for(let i=0;i<16;i++)patch(r()*66-33,r()*36-18,22+r()*42,e);
 if(!rum)for(let i=0;i<26;i++)patch(r()*76-38,(r()<.5?-1:1)*(19.5+r()*4),20+r()*26,'#5f8f35');
 x.strokeStyle='rgba(255,255,250,.88)';x.lineWidth=5;const L=(...p)=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b)));x.stroke()};
 L([-36,-20],[36,-20],[36,20],[-36,20],[-36,-20.2]);L([0,-20],[0,20]);x.beginPath();x.arc(X(0),Y(0),6*sx,0,7);x.stroke();for(const s of[-1,1]){L([36*s,-10],[26.5*s,-10],[26.5*s,10],[36*s,10]);L([36*s,-5.6],[32.5*s,-5.6],[32.5*s,5.6],[36*s,5.6]);x.beginPath();x.arc(X(24*s),Y(0),5,0,7);x.fillStyle='#fff';x.fill()}
 x.beginPath();x.arc(X(0),Y(0),7,0,7);x.fill();
 return tex(c)}
const SKY={sore:['#3f5fa8','#f08a5b','#ffd08a','#6d4a6e','#4b3a57','#ffe9b0'],malam:['#070b24','#141c4a','#33407c','#10183a','#0a1029','#f5f3dc'],hujan:['#4b5a6b','#75879a','#a9b6bf','#4d6068','#3a4b50',null]};
function skyTex(k){const W=2048,H=512,[c,x]=cv(W,H),r=seeded(11),S=SKY[k],g=x.createLinearGradient(0,0,0,H*.8);g.addColorStop(0,S[0]);g.addColorStop(.62,S[1]);g.addColorStop(1,S[2]);x.fillStyle=g;x.fillRect(0,0,W,H);
 const cx=W*.5;if(k==='malam'){for(let i=0;i<320;i++){x.fillStyle=`rgba(255,255,230,${r()})`;x.fillRect(r()*W,r()*H*.62,1.6,1.6)}}
 if(S[5]){const sx=cx+(k==='malam'?-150:120),sy=k==='malam'?170:318,R=k==='malam'?26:44,q=x.createRadialGradient(sx,sy,R*.5,sx,sy,R*7);q.addColorStop(0,S[5]);q.addColorStop(.14,S[5]+(k==='malam'?'55':'aa'));q.addColorStop(1,S[5]+'00');x.fillStyle=q;x.fillRect(sx-400,sy-400,800,800);x.fillStyle=S[5];x.beginPath();x.arc(sx,sy,R,0,7);x.fill()}
 for(let i=0;i<34;i++){const a=r()*W,b=90+r()*190,w=60+r()*170;x.fillStyle=k==='sore'?'rgba(255,215,180,.25)':k==='malam'?'rgba(120,135,200,.09)':'rgba(230,238,245,.2)';for(let j=0;j<5;j++){x.beginPath();x.ellipse(a+(j-2)*w*.22,b+Math.sin(j*2)*6,w*.24,9+r()*13,0,0,7);x.fill()}}
 const mt=(y,a,co,pk)=>{x.fillStyle=co;x.beginPath();x.moveTo(0,H);for(let i=0;i<=W;i+=8){let v=y-Math.sin(i*2*PI/W*3)*a*.4-Math.sin(i*2*PI/W*7+1)*a*.25-Math.sin(i*2*PI/W*19)*a*.07;if(pk)v=Math.min(v,y+20-Math.max(0,150-Math.abs(i-cx+260)*.62),y+20-Math.max(0,105-Math.abs(i-cx-420)*.55));x.lineTo(i,v)}x.lineTo(W,H);x.fill()};
 mt(372,46,S[3],1);mt(402,34,S[4]);const t=k==='malam'?'#0a1a1c':k==='hujan'?'#2f4a3c':'#3d4a32';x.fillStyle=t;for(let i=0;i<230;i++){const a=i/230*W+r()*9;x.beginPath();x.arc(a,440+r()*8,13+r()*17,0,7);x.fill()}x.fillRect(0,440,W,H);const Q=tex(c);Q.wrapS=T.RepeatWrapping;Q.repeat.x=3;return Q}
function signTex(TM){const W=1024,H=1536,[c,x]=cv(W,H);TM.forEach((t,i)=>{const X=(i%2)*512,Y=(i/2|0)*128;x.fillStyle=t.c;x.fillRect(X,Y,512,128);x.fillStyle=t.c2;x.fillRect(X,Y+8,512,5);x.fillRect(X,Y+115,512,5);let f=62;do{x.font=`${f}px "Lilita One",Impact,sans-serif`;f-=2}while(x.measureText(t.sign).width>470);x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(30,10,10,.75)';x.strokeText(t.sign,X+256,Y+67);x.fillStyle='#fff';x.fillText(t.sign,X+256,Y+67)});
 // spanduk besar
 x.fillStyle='#d7263d';x.fillRect(0,1280,1024,128);x.fillStyle='#ffd23f';x.fillRect(0,1288,1024,6);x.fillRect(0,1394,1024,6);x.font='78px "Lilita One",Impact,sans-serif';x.fillText('PIALA GEROBAK ANTAR JAJANAN',512,1346,980);return tex(c)}
function world(TM){const o={},g=new Geo(),gw=new Geo(),r=seeded(23),S=new Geo(),grp=new T.Group();
 const quad=(i,w,h,x,y,z,ry=0,rx=0)=>{const q=new T.PlaneGeometry(w,h),u=q.attributes.uv;const big=i<0,u0=big?0:(i%2)*.5,v1=big?1-10/12:1-(i/2|0)/12,uw=big?1:.5;for(let k=0;k<4;k++)u.setXY(k,u0+u.getX(k)*uw,v1-1/12+u.getY(k)/12);S.add(q,'#fff',x,y,z,rx,ry)};
 // papan iklan keliling lapangan
 for(let i=0;i<8;i++){const x=-24.9+i*7.1;quad([0,12,2,14,4,16,6,18][i],6.9,1.25,x,.72,-16.3);g.add(box(7,1.35,.14),'#5a4030',x,.7,-16.4)}
 for(const s of[-1,1])for(let i=0;i<2;i++)for(const k of[-1,1]){const z=k*(7.7+i*5.3)-(k*1.1)+k*.3;quad([1,3,5,7,13,15,17,19][i*2+(s>0?4:0)+(k>0?1:0)],5.1,1.25,s*28.75,.72,z,-s*PI/2);g.add(box(.14,1.35,5.2),'#5a4030',s*28.86,.7,z)}
 g.add(box(57,.5,.3),'#e9e4d6',0,.25,16.3);for(let i=0;i<29;i++)g.add(box(.99,.52,.32),i%2?'#d7263d':'#f6f1e3',-28+i*2,.26,16.3);
 // gawang bambu
 for(const s of[-1,1]){const X=s*F.HL;for(const z of[-4,4])gw.add(cyl(.15,.16,3.3,9),'#f4f0e2',X,1.65,z).add(cyl(.07,.07,3.5,6),'#f4f0e2',X+s*1.15,1.5,z,0,0,s*.72);gw.add(cyl(.14,.14,8.3,9),'#f4f0e2',X,3.27,0,PI/2).add(cyl(.07,.07,8,6),'#f4f0e2',X+s*2.2,.1,0,PI/2)}
 // tribun bambu
 for(let k=0;k<3;k++)g.add(box(46,.22,1.25),k%2?'#c49a5a':'#d6ae6c',0,.7+k*.85,-18.6-k*1.3).add(box(46,.75,.12),'#8a6536',0,.35+k*.8,-18-k*1.3);
 for(let i=0;i<9;i++)g.add(cyl(.1,.1,5.4,6),'#a87c40',-22.6+i*5.65,2.7,-22.4);
 quad(-1,26,3,0,6.4,-22.2);g.add(box(26.4,.16,.16),'#a87c40',0,8,-22.3).add(cyl(.13,.13,8.2,6),'#a87c40',-13.1,4.1,-22.35).add(cyl(.13,.13,8.2,6),'#a87c40',13.1,4.1,-22.35);
 // gerobak jajanan
 const cart=(i,x,z,ry)=>{const t=TM[i],c=Math.cos(ry),s=Math.sin(ry),A=(G,co,a,b,d,...q)=>g.add(G,co,x+a*c+d*s,b,z-a*s+d*c,q[0]||0,ry+(q[1]||0),q[2]||0);
  A(box(3.4,1.2,1.7),t.c,0,1.25,0);A(box(3.5,.14,1.8),'#f2e3c4',0,1.9,0);A(box(3.42,.24,1.72),t.c2,0,.98,0);for(const a of[-1.6,1.6])for(const d of[-.75,.75])A(cyl(.05,.05,1.9,6),'#f2e3c4',a,2.8,d);
  for(let k=0;k<6;k++)A(box(.68,.12,2.7),k%2?'#fff8ea':t.c,-1.7+k*.68,3.8,.05,.16);for(let k=0;k<6;k++)A(cyl(.34,.34,.1,12,false,0,PI),k%2?'#fff8ea':t.c,-1.7+k*.68,3.57,1.38,PI/2,0,0);
  A(box(1.5,.8,.8),'#bfe6ee',.7,2.35,0);A(cyl(.38,.38,.6,12),'#c3cad4',-.85,2.25,0);for(let k=0;k<5;k++)A(sph(.15,7,6),t.food,.2+k*.25,2.1,.1);
  for(const a of[-1.1,1.1])A(tor(.45,.09,6,14),'#26211f',a,.5,.92),A(cyl(.09,.09,.12,8),'#d8d8d8',a,.5,.92,PI/2);quad(i,3.2,.72,x+.93*s,1.42,z+.93*c,ry)};
 [[0,-33.5,-12,.95],[12,-34.5,-5.8,1.2],[4,-34.5,7,1.6],[1,-30.5,-19.5,.35],[17,30.5,-19.5,-.35],[8,33.5,-12,-.95],[14,34.5,-5.8,-1.2],[11,34.5,7,-1.6]].forEach(a=>cart(...a));o.carts=[[-30.5,-19.5],[30.5,-19.5],[-33.5,-12],[33.5,-12],[-34.5,-5.8],[34.5,-5.8]].map(([x,z])=>[mx(x),mz(z)]);
 // rumah kampung
 const house=(x,z,w,h,co,rc)=>{g.add(box(w,h,5),co,x,h/2,z).add(box(w+.1,.6,5.1),'#8b6a4c',x,.3,z).add(cyl(.05,3.9,2.5,4),rc,x,h+1.2,z,0,PI/4,0,w/5.2,1,1.18);g.add(box(1.3,2.3,.1),'#5d3a22',x-w*.2,1.3,z+2.53).add(box(1.5,1.2,.1),'#ffdf8e',x+w*.22,1.9,z+2.53).add(box(1.7,.12,.16),'#fff6e0',x+w*.22,1.25,z+2.55).add(box(.1,1.2,.14),'#fff6e0',x+w*.22,1.9,z+2.55)};
 [[-39,-27,8,3.8,'#7fc6bd','#b4482b'],[-27,-30,8.5,3.6,'#f1d28a','#9c3b25'],[-15.5,-31,7.5,4.3,'#e88f78','#b4482b'],[-4.5,-32,8,3.7,'#a9cfe8','#a0422a'],[7,-31.5,8,4.2,'#f4e3b8','#b4482b'],[18.5,-31,8,3.7,'#b7d48c','#9c3b25'],[30,-29.5,8.5,4,'#eeb06f','#b4482b'],[41,-26,8,3.6,'#d9a5c4','#a0422a'],[-46,-14,7,3.8,'#f1d28a','#b4482b'],[47,-13,7,3.8,'#7fc6bd','#9c3b25']].forEach(a=>house(...a));
 // kelapa & pisang
 const palm=(x,z,h,s=1)=>{const b=r()*.16-.08;for(let k=0;k<5;k++)g.add(cyl(.17,.22,h/5+.06,7),k%2?'#8a6a48':'#7a5b3c',x+b*k*k*.55,h/10+k*h/5,z,0,0,-b*k*.5);const X=x+b*13;for(let k=0;k<9;k++){const a=k/9*PI*2+r();const cg=k%2?'#3f8a3c':'#58a544';g.add(cone(.42,2.4,4),cg,X+Math.cos(a)*1.1*s,h+.28,z+Math.sin(a)*1.1*s,0,-a,-PI/2+.0,1,s,.22).add(cone(.36,1.9,4),cg,X+Math.cos(a)*2.5*s,h-.3,z+Math.sin(a)*2.5*s,0,-a,-PI/2-.62,1,s,.22)}for(let k=0;k<3;k++)g.add(sph(.24,7,6),'#7d9b3a',X+Math.cos(k*2)*.3,h-.12,z+Math.sin(k*2)*.3)};
 [[-33,-24,9],[-21.5,-26.5,10.5],[-10,-27,9],[1.5,-28,11],[13,-27,9.5],[24,-26,10.5],[36,-23,9],[-41,-20,11],[42,-19,10],[-48,-4,10],[48,-3,11],[-42,6,9],[43,8,9.5],[-31,-36,12],[10,-38,13],[33,-36,12]].forEach(a=>palm(...a));
 for(let i=0;i<40;i++){const a=r()*2*PI,R=39+r()*13,x=Math.cos(a)*R*1.1,z=Math.sin(a)*R*.8-6;if(z>4)continue;g.add(new T.IcosahedronGeometry(1+r()*.9,1),r()<.5?'#3d7d38':'#5a9a41',x,.6,z,0,r()*3,0,1,.8,1)}
 // umbul-umbul & lampu
 const pole=[];for(const s of[-1,1])for(let i=0;i<3;i++){const x=s*30.6,z=-15+i*11;g.add(cyl(.09,.12,6.6,7),'#e8e1cd',x,3.3,z);pole.push([x,6.5,z]);['#d7263d','#fff8ea','#12a5b5'].forEach((c,k)=>g.add(box(.05,1.1,.9-k*.22),c,x,5.8-k*1.1,z+.55-k*.1))}
 const FL=['#d7263d','#ffd23f','#fff8ea','#12a5b5','#58b947'];const line=(a,b,n,sag)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t-Math.sin(t*PI)*sag,z=a[2]+(b[2]-a[2])*t;g.add(cone(.3,.62,3),FL[i%5],x,y-.3,z,PI,0,0,1,1,.15)}};
 line([-30.6,6.5,-15],[-13,8,-22.2],16,1);line([13,8,-22.2],[30.6,6.5,-15],16,1);line([-22.6,5.4,-22.3],[22.6,5.4,-22.3],38,.35);
 const all=spread(g.build());{const a=gw.build();for(const k of['position','normal','color']){const A=all.attributes[k].array,B=a.attributes[k].array,C2=new Float32Array(A.length+B.length);C2.set(A);C2.set(B,A.length);all.setAttribute(k,new T.BufferAttribute(C2,3))}}
 const st=new T.Mesh(all,new T.MeshLambertMaterial({vertexColors:true}));st.receiveShadow=true;st.castShadow=true;grp.add(st);
 const sg=new T.Mesh(spread(S.build(true)),o.signMat=new T.MeshLambertMaterial({map:signTex(TM),side:T.DoubleSide}));grp.add(sg);
 // jaring
 {const[c,x]=cv(64,64);x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(0,0,64,64);const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;const N=new Geo();for(const s of[-1,1]){const a=(w,h,...q)=>{const G=new T.PlaneGeometry(w,h),u=G.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w*2.4,u.getY(i)*h*2.4);N.add(G,'#fff',...q)};a(8,3.6,s*29.2,1.62,0,0,PI/2,0);a(2.2,3.2,s*29.1,1.6,-4);a(2.2,3.2,s*29.1,1.6,4)}
  const n=new T.Mesh(N.build(true),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}));
  const p=n.geometry.attributes.position;for(let i=0;i<p.count;i++){const s=Math.sign(p.getX(i)),y=p.getY(i),z=Math.abs(p.getZ(i));if(z<4.01){const back=Math.abs(p.getX(i))>29.15||Math.abs(p.getX(i)-s*29.2)<.02;if(back)p.setX(i,s*(y>1.6?28.3:30.2))}p.setX(i,p.getX(i)+s*(F.HL-28))}grp.add(n)}
 // tanah
 const gr=new T.Mesh(new T.PlaneGeometry(290,220),o.gMat=new T.MeshLambertMaterial({color:'#6f8f45'}));gr.rotation.x=-PI/2;gr.position.y=-.06;grp.add(gr);
 o.pitch=new T.Mesh(new T.PlaneGeometry(PW,PH),new T.MeshLambertMaterial());o.pitch.rotation.x=-PI/2;o.pitch.receiveShadow=true;grp.add(o.pitch);
 o.sky=new T.Mesh(new T.CylinderGeometry(120,120,105,40,1,true),new T.MeshBasicMaterial({side:T.BackSide,fog:false}));o.sky.position.y=26;grp.add(o.sky);
 // penonton: satu gambar untuk semua
 {const G=new Geo();G.add(cyl(.27,.36,.8,8),'#ffffff',0,.4,0).add(sph(.3,9,7),'#b97c4f',0,1.06,0).add(sph(.315,9,6,0,PI*2,0,PI*.5),'#231815',0,1.09,-.03).add(cyl(.08,.08,.7,5),'#b97c4f',.38,.95,0,0,0,-.35).add(cyl(.08,.08,.7,5),'#b97c4f',-.38,.95,0,0,0,.35);
  const m=new T.MeshLambertMaterial({vertexColors:true});o.uT={value:0};o.uJ={value:.12};m.onBeforeCompile=s=>{s.uniforms.uT=o.uT;s.uniforms.uJ=o.uJ;s.vertexShader='uniform float uT,uJ;\n'+s.vertexShader.replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(color.g>.99)vColor*=instanceColor;\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3][0]*2.7+instanceMatrix[3][2]*5.;transformed.y+=abs(sin(uT*(4.+fract(ph)*2.)+ph))*uJ;')};
  const L=[];for(let k=0;k<3;k++)for(let i=0;i<48;i++)L.push([-28.6+i*1.22+r()*.3,.82+k*.85,-18.6-k*1.3-(F.HW-15.5),0]);for(const s of[-1,1])for(let i=0;i<16;i++)L.push([s*(F.HL+2.2+r()*1.4),0,-17+i*2.1+r()*.6,-s*PI/2]);
  const im=o.crowd=new T.InstancedMesh(G.build(),m,L.length),M=new T.Matrix4(),q=new T.Quaternion(),P=['#d7263d','#ffd23f','#fff8ea','#12a5b5','#58b947','#ff7a29','#6b4bb8','#2a7fd4','#ff8fb3'];L.forEach((l,i)=>{const s=.88+r()*.3;q.setFromEuler(new T.Euler(0,l[3]+r()*.5-.25,0));M.compose(new T.Vector3(l[0],l[1],l[2]),q,new T.Vector3(s,s,s));im.setMatrixAt(i,M);im.setColorAt(i,C(P[r()*9|0]))});im.frustumCulled=false;grp.add(im)}
 // kucing oren
 {const G=new Geo(),a='#f08a24',b='#fff1dc';G.add(sph(.3,10,8),a,0,.42,0,0,0,0,.85,.85,1.5).add(sph(.27,10,8),a,0,.72,.5).add(sph(.14,8,6),b,0,.65,.68).add(cone(.1,.2,4),a,.15,.98,.48).add(cone(.1,.2,4),a,-.15,.98,.48).add(sph(.035,5,4),'#1a1210',.1,.78,.74).add(sph(.035,5,4),'#1a1210',-.1,.78,.74).add(cyl(.05,.07,.75,6),a,0,.85,-.55,-.4);for(const x of[-.14,.14])for(const z of[-.3,.3])G.add(cyl(.06,.06,.35,6),b,x,.17,z);for(let i=0;i<3;i++)G.add(tor(.265,.025,4,12),'#c9640f',0,.43,-.2+i*.2);o.cat=new T.Mesh(G.build(),mat);o.cat.castShadow=true;grp.add(o.cat)}
 // lampu malam
 {const G=new Geo();for(let i=0;i<30;i++){const t=i/29;G.add(sph(.15,6,5),'#ffe08a',-30.6+61.2*t,7-Math.sin(t*PI*3%PI)*.7,-17)}for(const s of[-1,1])for(let i=0;i<10;i++)G.add(sph(.14,6,5),'#ffe08a',s*30.6,6.4-Math.sin(i/9*PI*2%PI)*.5,-15+i*2.4);o.bulbs=new T.Mesh(spread(G.build()),new T.MeshBasicMaterial({vertexColors:true,fog:false}));grp.add(o.bulbs)}
 // hujan
 {const n=900,p=new Float32Array(n*6),R2=seeded(5);for(let i=0;i<n;i++){const x=R2()*92-46,y=R2()*24,z=R2()*62-27;p.set([x,y,z,x+.06,y+.75,z],i*6)}const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.LineBasicMaterial({color:'#cfe3f2',transparent:true,opacity:.42});m.onBeforeCompile=s=>{s.uniforms.uT=o.uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float oy=floor(position.y/24.)*0.;transformed.y=position.y-mod(uT*26.,24.);if(transformed.y<-.7)transformed.y+=24.;')};o.rain=new T.LineSegments(G,m);o.rain.frustumCulled=false;grp.add(o.rain)}
 o.grp=grp;return o}
// partikel: satu kali gambar untuk semua asap, api, percikan
class Fx{constructor(n=520){this.n=n;this.i=0;this.a=[];const g=this.geo=new T.BufferGeometry();this.P=new Float32Array(n*3);this.K=new Float32Array(n*4);this.S=new Float32Array(n);g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('col',new T.BufferAttribute(this.K,4));g.setAttribute('sz',new T.BufferAttribute(this.S,1));for(let i=0;i<n;i++)this.a.push({l:0});
  this.m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 col;attribute float sz;varying vec4 c;uniform float h;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(sz*h/-p.z,220.);}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.45,d);if(a*c.a<.01)discard;gl_FragColor=vec4(c.rgb*(1.+.25*(1.-d)),a*c.a);\n#include <colorspace_fragment>\n}'});
  this.o=new T.Points(g,this.m);this.o.frustumCulled=false;this.c=new T.Color()}
 add(x,y,z,vx,vy,vz,life,s0,s1,col,al=.8,gr=0){const p=this.a[this.i=(this.i+1)%this.n];this.c.set(col);Object.assign(p,{x,y,z,vx,vy,vz,l:life,L:life,s0,s1,r:this.c.r,g:this.c.g,b:this.c.b,al,gr})}
 burst(x,y,z,n,sp,col,o={}){for(let i=0;i<n;i++){const a=Math.random()*6.28,e=Math.random(),v=sp*(.4+Math.random()*.6);this.add(x,y,z,Math.cos(a)*v,(o.up||.6)*v*e+(o.vy||0),Math.sin(a)*v,(o.l||.7)*(.6+Math.random()*.6),o.s0||.5,o.s1==null?.1:o.s1,Array.isArray(col)?col[i%col.length]:col,o.al||.9,o.gr==null?9:o.gr)}}
 step(dt){for(let i=0;i<this.n;i++){const p=this.a[i];if(p.l<=0){this.S[i]=0;this.K[i*4+3]=0;continue}p.l-=dt;p.vy-=p.gr*dt;const f=Math.exp(-1.6*dt);p.vx*=f;p.vz*=f;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.1&&p.gr>0){p.y=.1;p.vy*=-.35}const k=Math.max(0,p.l/p.L);this.P[i*3]=p.x;this.P[i*3+1]=p.y;this.P[i*3+2]=p.z;this.K[i*4]=p.r;this.K[i*4+1]=p.g;this.K[i*4+2]=p.b;this.K[i*4+3]=p.al*Math.min(1,k*2.2);this.S[i]=p.s1+(p.s0-p.s1)*k}for(const k of['position','col','sz'])this.geo.attributes[k].needsUpdate=true}}
function ballTex(){const[c,x]=cv(256,128);x.fillStyle='#fff';x.fillRect(0,0,256,128);x.fillStyle='#22222a';for(let j=0;j<4;j++)for(let i=0;i<6;i++){x.beginPath();x.ellipse((i+(j%2)*.5)*42.6+10,16+j*32,11,9,0,0,7);x.fill()}return tex(c)}
return{Geo,Actor,mx,mz,world,pitchTex,skyTex,Fx,ballTex,team,mat,cyl,box,sph,cone,tor}})();
