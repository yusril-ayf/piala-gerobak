// Data 12 tim. Tambah tim baru cukup dengan menambah satu baris di sini.
// spd/pow/def = pengali kemampuan. atk/dfn = jurus saat membawa bola / saat bertahan.
const TEAMS=[
{id:'bakso',name:'Bakso',c:'#e23b2e',c2:'#fff4dc',shirt:'#f7f3ea',apron:'#e23b2e',pants:'#3c4a63',hat:'caping',prop:'mangkok',towel:'#ffffff',food:'#9a6a4a',spd:1,pow:1.03,def:1,
 atk:{k:'split',n:'Bakso Beranak',d:'Bola pecah jadi tiga, kiper bingung'},dfn:{k:'slip',n:'Kuah Tumpah',d:'Kuah panas bikin lawan terpeleset'}},
{id:'sate',name:'Sate',c:'#c81d25',c2:'#ffffff',shirt:'#c81d25',stripe:'#ffffff',pants:'#1c1a1d',hat:'odheng',prop:'sate',food:'#8a4a22',must:1,spd:1.02,pow:1.05,def:.97,
 atk:{k:'pierce',n:'Tusuk Sate',d:'Tembakan lurus menembus semua pemain'},dfn:{k:'slow',n:'Asap Kipas',d:'Asap tebal memperlambat lawan'}},
{id:'gorengan',name:'Gorengan',c:'#f2a51c',c2:'#7a3d12',shirt:'#f2b632',apron:'#7a3d12',pants:'#4a3b33',hat:'bucket',prop:'wajan',food:'#d98a2b',spd:1.03,pow:.99,def:1,
 atk:{k:'slick',n:'Minyak Licin',d:'Menerobos, jejak minyaknya bikin jatuh'},dfn:{k:'stun',n:'Bom Tepung',d:'Tepung meledak, bola terlepas'}},
{id:'eskrim',name:'Es Krim',c:'#ff7fa8',c2:'#fff7fb',shirt:'#fff7fb',apron:'#ff8fb3',pants:'#58c4dd',hat:'paper',prop:'eskrim',food:'#ffc2d6',spd:1.03,pow:1,def:.98,
 atk:{k:'freeze',n:'Tembakan Beku',d:'Lawan di dekat bola membeku'},dfn:{k:'slip',n:'Lantai Es',d:'Lapangan jadi licin di kaki lawan'}},
{id:'cilok',name:'Cilok',c:'#ff6b1a',c2:'#ffe9d0',shirt:'#ff7a29',pants:'#2f5d8a',hat:'capback',prop:'dandang',food:'#efe0c4',towel:'#4bb3c9',spd:1.02,pow:.99,def:1.01,
 atk:{k:'lob',n:'Cilok Kenyal',d:'Bola melambung melewati semua orang'},dfn:{k:'slow',n:'Saus Lengket',d:'Saus kacang menahan langkah lawan'}},
{id:'siomay',name:'Siomay',c:'#2a7fd4',c2:'#eaf5ff',shirt:'#2a7fd4',apron:'#f5efdf',pants:'#5b4a3a',hat:'cap',prop:'kukusan',food:'#f0dfae',must:1,spd:.99,pow:1.01,def:1.03,
 atk:{k:'steam',n:'Ledakan Kukusan',d:'Menerobos di balik uap panas'},dfn:{k:'pull',n:'Capit Siomay',d:'Bola dicapit dan ditarik ke timmu'}},
{id:'jamu',name:'Jamu',c:'#3f9b4f',c2:'#f4d35e',shirt:'#3f9b4f',pants:'#6b3f22',skirt:'#7a4526',hat:'sanggul',prop:'bakul',food:'#e8a317',sash:'#f4d35e',spd:1.05,pow:.96,def:1,
 atk:{k:'speed',n:'Jamu Kuat',d:'Satu tim lari jauh lebih kencang'},dfn:{k:'stun',n:'Semburan Beras Kencur',d:'Lawan pusing, bola terlepas'}},
{id:'cendol',name:'Es Cendol',c:'#58b947',c2:'#6a3a1c',shirt:'#8ed16f',pants:'#55402f',hat:'caping',prop:'gentong',food:'#6cc24a',sash:'#6a3a1c',spd:1,pow:1.02,def:1,
 atk:{k:'curve',n:'Serut Meliuk',d:'Bola meliuk seperti butiran cendol'},dfn:{k:'slow',n:'Banjir Gula Merah',d:'Gula kental memperlambat lawan'}},
{id:'kerak',name:'Kerak Telor',c:'#8f1d1d',c2:'#f7b32b',shirt:'#2a2326',pants:'#2a2326',hat:'peci',prop:'anglo',food:'#ffb238',sash:'#c4302b',inner:'#f5f0e6',must:1,spd:.98,pow:1.07,def:1,
 atk:{k:'fire',n:'Bara Arang',d:'Tembakan api, kiper bisa terpental'},dfn:{k:'push',n:'Kipas Bara',d:'Angin panas mendorong lawan mundur'}},
{id:'putu',name:'Kue Putu',c:'#2f8f6b',c2:'#e9f7e1',shirt:'#8a6a4b',stripe:'#5d432d',pants:'#26382f',hat:'blangkon',prop:'bambu',food:'#8fd14f',spd:1,pow:1,def:1.02,
 atk:{k:'whistle',n:'Peluit Uap',d:'Bunyi nyaring, semua lawan tutup telinga'},dfn:{k:'stun',n:'Uap Bambu',d:'Semburan uap melepas bola'}},
{id:'martabak',name:'Martabak',c:'#6b4bb8',c2:'#ffd45e',shirt:'#fdfcf7',apron:'#6b4bb8',pants:'#2f2b3d',hat:'chef',prop:'loyang',food:'#e8a93c',spd:.97,pow:1.04,def:1.04,
 atk:{k:'spin',n:'Banting Adonan',d:'Berputar kencang, lawan terpental'},dfn:{k:'wall',n:'Tembok Martabak',d:'Martabak raksasa menutup gawangmu'}},
{id:'tahu',name:'Tahu Bulat',c:'#12a5b5',c2:'#ffe14d',shirt:'#12a5b5',pants:'#4d4f59',hat:'capyellow',prop:'toa',food:'#e9b44c',towel:'#ffe14d',spd:1.04,pow:1,def:.98,
 atk:{k:'blink',n:'Digoreng Dadakan',d:'Mendadak muncul di depan lawan'},dfn:{k:'charge',n:'Gas Losbak',d:'Melesat ke bola dan langsung merebut'}}];
if(typeof module!=='undefined')module.exports={TEAMS};
