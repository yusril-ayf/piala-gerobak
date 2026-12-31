// Server Piala Gerobak: menyajikan halaman dan meneruskan data antar pemain di ruang yang sama (2 orang di ruang umum, 4 orang di ruang berkode).
const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const DIR=path.join(__dirname,'public'),MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.woff2':'font/woff2'};
const files=new Map(fs.readdirSync(DIR).map(f=>['/'+f,f]));files.set('/','index.html');
const srv=http.createServer((q,r)=>{const f=files.get((q.url||'/').split('?')[0]);if(!f){r.writeHead(404);return r.end('Tidak ditemukan')}const b=fs.readFileSync(path.join(DIR,f));r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream','cache-control':'no-cache'});r.end(b)});
const wss=new WebSocketServer({server:srv,path:'/main',maxPayload:8192}),rooms=new Map();let nid=1,urut=1;
const send=(w,o)=>{if(w.readyState===1&&w.bufferedAmount<1e5)w.send(JSON.stringify(o))};
wss.on('connection',w=>{w.alive=true;w.n=0;w.on('pong',()=>w.alive=true);w.on('error',()=>{});
 w.on('message',raw=>{if(++w.n>60)return;let d;try{d=JSON.parse(raw)}catch(e){return}if(!d||typeof d!=='object')return;
  if(d.t==='masuk'&&!w.room){const k=String(d.kode||'').replace(/[^a-z0-9]/g,'').slice(0,12);if(k.length<3)return w.close();let key=k,i=1;if(k==='umum')while(rooms.has(key='umum-'+i)&&rooms.get(key).size>1)i++;const R=rooms.get(key)||new Set();if(R.size>=(k==='umum'?2:4)){send(w,{t:'penuh'});return w.close()}
   rooms.set(key,R);w.room=key;w.id='p'+nid++;R.add(w);send(w,{t:'ok',id:w.id,urut:urut++});for(const o of R)if(o!==w&&o.s)send(w,{t:'s',id:o.id,s:o.s})}
  else if(d.t==='s'&&w.room&&d.s&&typeof d.s==='object'){w.s=d.s;for(const o of rooms.get(w.room))if(o!==w)send(o,{t:'s',id:w.id,s:d.s})}});
 w.on('close',()=>{const R=rooms.get(w.room);if(!R)return;R.delete(w);for(const o of R)send(o,{t:'pergi',id:w.id});if(!R.size)rooms.delete(w.room)})});
setInterval(()=>{for(const w of wss.clients)w.n=0},1000);setInterval(()=>{for(const w of wss.clients){if(!w.alive){w.terminate();continue}w.alive=false;w.ping()}},15000);
srv.listen(process.env.PORT||3000,()=>console.log('Piala Gerobak jalan di port '+(process.env.PORT||3000)));
