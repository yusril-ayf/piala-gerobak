// Server Piala Gerobak untuk Cloudflare Workers. Satu Durable Object = satu ruang: 2 pemain di ruang umum, 4 di ruang berkode.
// Data pertandingan hanya diteruskan ke lawan, tidak ada yang disimpan.
import { DurableObject } from 'cloudflare:workers';
const UMUM = 40, MAKS = 6000;

function penuh() {
  const [klien, w] = Object.values(new WebSocketPair());
  w.accept(); w.send('{"t":"penuh"}'); w.close(1000, 'penuh');
  return new Response(null, { status: 101, webSocket: klien });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== '/main') return env.ASSETS.fetch(req);
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Butuh WebSocket', { status: 426 });
    const asal = req.headers.get('Origin');
    if (asal && new URL(asal).host !== url.host) return new Response('Asal ditolak', { status: 403 });
    const kode = (url.searchParams.get('kode') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
    if (kode.length < 3) return new Response('Kode salah', { status: 400 });
    const ruang = n => env.RUANG.get(env.RUANG.idFromName(n));
    if (kode !== 'umum') { const r = await ruang('k-' + kode).fetch(req); return r.status === 409 ? penuh() : r; }
    // cari lawan: satu pengatur menunjuk ruang; ulangi kalau ruang itu keburu penuh
    for (let i = 0; i < 6; i++) {
      const n = await ruang('pengatur').tunjuk(UMUM);
      const r = await ruang('umum-' + n).fetch(req);
      if (r.status !== 409) return r;
    }
    return penuh();
  }
};

export class Ruang extends DurableObject {
  // Dahulukan ruang yang berisi satu orang menunggu, baru ruang kosong.
  async tunjuk(maks) {
    for (let a = 1; a <= maks; a += 8) {
      const no = Array.from({ length: Math.min(8, maks - a + 1) }, (_, i) => a + i);
      const isi = await Promise.all(no.map(n => this.env.RUANG.get(this.env.RUANG.idFromName('umum-' + n)).pesan()));
      for (const cari of [1, 0]) { const i = isi.indexOf(cari); if (i >= 0) return no[i]; }
    }
    return maks;
  }
  // Pemain selalu mengirim kabar tiap setengah detik. Yang diam 45 detik dianggap putus.
  orang() {
    const kini = Date.now();
    return this.ctx.getWebSockets().filter(w => {
      if (w.readyState !== 1) return false;
      const d = w.deserializeAttachment();
      if (kini - (this.laju?.get(d.id)?.k ?? d.urut) < 45000) return true;
      try { w.close(1001, 'diam'); } catch {}
      return false;
    });
  }
  async pesan() { return this.orang().length; }

  async fetch(req) {
    const lain = this.orang(), kode = (new URL(req.url).searchParams.get('kode') || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (lain.length >= (kode === 'umum' ? 2 : 4)) return new Response('penuh', { status: 409 });
    const [klien, w] = Object.values(new WebSocketPair());
    const id = crypto.randomUUID().slice(0, 8);
    const urut = Math.max(Date.now(), ...lain.map(o => o.deserializeAttachment().urut + 1));
    this.ctx.acceptWebSocket(w);
    w.serializeAttachment({ id, urut });
    w.send(JSON.stringify({ t: 'ok', id, urut }));
    return new Response(null, { status: 101, webSocket: klien });
  }
  webSocketMessage(w, pesan) {
    if (typeof pesan !== 'string' || pesan.length > MAKS) return;
    const d = w.deserializeAttachment(), kini = Date.now();
    // paling banyak 60 pesan per detik dari satu pemain
    const L = (this.laju ||= new Map()), l = L.get(d.id) || { t: kini, n: 0 };
    l.k = kini;
    if (kini - l.t > 1000) { l.t = kini; l.n = 0; }
    l.n++; L.set(d.id, l);
    if (l.n > 60) return;
    let m; try { m = JSON.parse(pesan); } catch { return; }
    if (!m || m.t !== 's' || !m.s || typeof m.s !== 'object') return;
    const kirim = JSON.stringify({ t: 's', id: d.id, s: m.s });
    for (const o of this.orang()) if (o !== w) try { o.send(kirim); } catch {}
  }
  pergi(w) {
    const { id } = w.deserializeAttachment(); this.laju?.delete(id);
    for (const o of this.orang()) if (o !== w) try { o.send(JSON.stringify({ t: 'pergi', id })); } catch {}
  }
  webSocketClose(w, kode) { this.pergi(w); try { w.close(kode === 1005 || kode === 1006 ? 1000 : kode); } catch {} }
  webSocketError(w) { this.pergi(w); }
}
