# Piala Gerobak

Game sepak bola 3D antar tukang jajanan: 20 tim, tiap tim punya kostum, jurus menyerang, jurus bertahan, dan jebakan sendiri. Bisa main sendiri, berdua setim di satu komputer, merebut piala, atau online sampai 4 orang (setim atau berlawanan).

## Pasang di Cloudflare Workers

1. Masuk ke https://dash.cloudflare.com, lalu buka **Workers & Pages**.
2. Pilih **Create application**, lalu **GitHub**, dan pilih repository ini.
3. Biarkan namanya `piala-gerobak`, lalu tekan **Save and Deploy**.

Pengaturannya ada di `wrangler.jsonc`. Setiap perubahan di cabang `main` dipasang otomatis.

## Jalankan di komputer sendiri

Butuh Node.js 18 atau lebih baru.

    npm install
    npm start

Buka http://localhost:3000 di dua jendela untuk mencoba main online.

## Isi folder

- `src/worker.js`: server main online untuk Cloudflare. Ruang berkode muat empat pemain, ruang umum dua.
- `server.js`: server yang setara untuk Node.js. Keduanya tidak menyimpan data pemain.
- `public/teams.js`: data tim, warna, kostum, jurus, dan jebakan.
- `public/engine.js`: aturan main, fisika bola, dan kecerdasan lawan.
- `public/art.js`: karakter dan lapangan 3D.
- `public/net.js`: sambungan antar pemain.
- `public/main.js`: menu, kamera, kontrol, dan alur utama.

Memakai three.js (lisensi MIT) serta font Lilita One dan Nunito (SIL Open Font License).
