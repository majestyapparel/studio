import * as T from '../pustaka/three.module.min.js';
import { ATUR, GAME, URUTAN_GAME, Permainan, gerak, lajuBan } from './aturan.js';
import { Orang, KULIT, BAJU, TOPI, MUKA } from './orang.js';
import { buatPabrik, arenaPress, arenaJarum, arenaBan, Serpih } from './arena.js';
import { bukaRoom, masukRoom, rapikanKode, PANJANG_KODE } from './jaringan.js';
import { bunyi, bangunkan, gantiSenyap, apaSenyap, musik } from './suara.js';

const VERSI = 4;   // naikkan bila data antar pemain berubah
const $ = (i) => document.getElementById(i);
const tampil = (el, ya) => { if (el.hidden === ya) el.hidden = !ya; };
const tulis = (el, s) => { s = String(s); if (el.textContent !== s) el.textContent = s; };
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sentuh = matchMedia('(pointer: coarse)').matches;
document.body.classList.toggle('sentuh', sentuh);

/* ---------- profil ---------- */
const acakN = (n) => Math.floor(Math.random() * n);
let profil = { nama: '', kulit: acakN(8), muka: acakN(6), topi: 1 + acakN(7), baju: acakN(6), nomor: 1 + acakN(98) };
try { Object.assign(profil, JSON.parse(localStorage.getItem('apes-profil') || '{}')); } catch { /* pakai bawaan */ }
const simpanProfil = () => localStorage.setItem('apes-profil', JSON.stringify(profil));

/* ---------- keadaan ---------- */
let peran = null;                 // null | 'tuan' | 'tamu'
let G = null, room = null, tautan = null, akuId = null, kode = '';
let daftar = [], potretBaru = null, terimaPada = 0, penyangga = [], selisih = null;
let sambungan = new Map();        // tuan rumah: sambungan -> { p, dengar }
let tebak = null, jejak = [], urut = 0, tekan = 0, tekanS = 0;
let lokalJam = 0, adaPutus = false;

/* ---------- panggung 3D ---------- */
const lukis = new T.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' });
let rapat = Math.min(devicePixelRatio, sentuh ? 1.3 : 2); lukis.setPixelRatio(rapat);
lukis.shadowMap.enabled = !sentuh;   // HP memakai bayangan bulat sederhana
const adegan = new T.Scene(), kamera = new T.PerspectiveCamera(38, 1, 0.5, 120);
const pabrik = buatPabrik(adegan), arena = { press: arenaPress(adegan), jarum: arenaJarum(adegan), ban: arenaBan(adegan) }, serpih = new Serpih(adegan);
const gameKini = () => (peran === 'tuan' ? G.game : peran === 'tamu' ? potretBaru?.g : null) || 'press';
const orang = new Map();          // id -> { o, matiPada, label }
const pandang = { arah: new T.Vector3(0, 0.86, 0.72).normalize(), pusat: new T.Vector3(), jarak: 24, goyang: 0, siap: false };
function ukur() { lukis.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; pandang.siap = false; }
addEventListener('resize', ukur); ukur();

function aturKamera(suasana, dt, aku) {
  const pendek = innerHeight < 560 && innerWidth > 640, lebar = innerWidth > 760 || pendek, tegak = kamera.aspect < 1, pusat = VA, arah = VB; let jarak, geser = [0, 0];
  const th = Math.tan(kamera.fov * Math.PI / 360);
  if (suasana === 'menu') { pusat.set(0, 1.72, 0); arah.set(0.12, 0.16, 1).normalize(); jarak = lebar ? 7 : 13; geser = pendek ? [-0.11, 0] : lebar ? [-0.17, 0] : [-0.15, 0.245]; }
  else if (suasana === 'lobi') { pusat.set(0, 1.5, 0); arah.set(0, 0.24, 1).normalize(); jarak = Math.max(10.5, 3.9 / (th * kamera.aspect)); geser = pendek ? [-0.1, 0.05] : [0, -0.05]; }
  else if (suasana === 'juara') { pusat.set(0, 1.4, 0); arah.set(0, 0.26, 1).normalize(); jarak = Math.max(12, 3.7 / (th * kamera.aspect)); geser = pendek ? [0.17, 0] : [0, tegak ? 0.14 : 0.15]; }
  else {
    const b = arena[gameKini()].batas; pusat.set(0, 0.3, b.tengah ?? 0.2); if (tegak) geser = [0, 0.09]; arah.set(0, tegak ? 0.9 : 0.76, tegak ? 0.52 : 0.72).normalize();
    // Mundur secukupnya sampai keempat sudut arena masuk layar.
    VC.set(1, 0, 0); VD.crossVectors(arah, VC).normalize(); jarak = 0;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0, b.y]) {
      VE.set(sx * b.x, y, sz < 0 ? b.z0 ?? -b.z : b.z1 ?? b.z).sub(pusat); const dekat = VE.dot(arah);
      jarak = Math.max(jarak, dekat + Math.abs(VE.x) / (th * kamera.aspect), dekat + Math.abs(VE.dot(VD)) / (th * 0.93));
    }
    if (aku && aku.hidup) { pusat.x += aku.x * 0.05; pusat.z += aku.z * 0.05; }
  }
  const l = pandang.siap ? 1 - Math.exp(-4 * dt) : 1; pandang.siap = true;
  pandang.pusat.lerp(pusat, l); pandang.arah.lerp(arah, l).normalize(); pandang.jarak += (jarak - pandang.jarak) * l;
  pandang.goyang = tenang ? 0 : pandang.goyang * Math.exp(-9 * dt);
  kamera.position.copy(pandang.pusat).addScaledVector(pandang.arah, pandang.jarak); kamera.lookAt(pandang.pusat);
  adegan.fog.near = pandang.jarak + 14; adegan.fog.far = pandang.jarak + 50;
  kamera.position.x += (Math.random() - 0.5) * pandang.goyang; kamera.position.y += (Math.random() - 0.5) * pandang.goyang;
  if (geser[0] || geser[1]) kamera.setViewOffset(innerWidth, innerHeight, geser[0] * innerWidth, geser[1] * innerHeight, innerWidth, innerHeight); else kamera.clearViewOffset();
  kamera.updateProjectionMatrix(); kamera.updateMatrixWorld();
}
const VA = new T.Vector3(), VB = new T.Vector3(), VC = new T.Vector3(), VD = new T.Vector3(), VE = new T.Vector3();

/* ---------- kendali ---------- */
const tombol = new Set(), stik = { id: null, x: 0, z: 0, ox: 0, oy: 0 };
const ARAH = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const mengetik = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
const sedangMain = () => { const f = fase(); return f === 'siap' || f === 'main' || f === 'usai'; };
addEventListener('keydown', (e) => {
  if (mengetik() || e.ctrlKey || e.metaKey || e.altKey) return;
  if (ARAH[e.code]) { tombol.add(e.code); if (sedangMain()) e.preventDefault(); }
  if (e.code === 'Space' && sedangMain()) { e.preventDefault(); if (!e.repeat) tekanDorong(); }
  if (e.code === 'KeyE' && sedangMain() && !e.repeat) tekanSlengkat();
});
addEventListener('keyup', (e) => tombol.delete(e.code));
addEventListener('blur', () => { tombol.clear(); stik.id = null; stik.x = stik.z = 0; });
// iPhone tetap bisa zoom lewat ketuk dua kali atau cubit walau sudah dilarang di halaman. Dicegah di sini.
const tolak = (e) => { if (e.cancelable) e.preventDefault(); }, aktif = { passive: false };
for (const n of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(n, tolak, aktif);
document.addEventListener('touchstart', (e) => { if (e.touches.length > 1 || (sedangMain() && !e.target.closest?.('button,a,input'))) tolak(e); }, aktif);
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || sedangMain()) tolak(e); }, aktif);
for (const n of ['dorong', 'slengkat']) $(n).addEventListener('touchstart', tolak, aktif);
// Kalau tetap terlanjur membesar, kembalikan ke ukuran semula.
const jendela = document.querySelector('meta[name=viewport]'), isiJendela = jendela.content; let pulihPada = 0;
window.visualViewport?.addEventListener('resize', () => {
  if (visualViewport.scale < 1.02 || performance.now() - pulihPada < 600) return;
  pulihPada = performance.now(); jendela.content = isiJendela + ',minimum-scale=1.0001'; setTimeout(() => { jendela.content = isiJendela; }, 80);
});
// Mouse di PC: klik kiri dorong, klik kanan slengkat. mousedown dipakai karena tetap terbaca walau tombol lain masih ditekan.
$('layar').addEventListener('mousedown', (e) => { if (!sedangMain() || sentuhPada > performance.now() - 800) return; if (e.button === 0) tekanDorong(); else if (e.button === 2) tekanSlengkat(); });
document.addEventListener('contextmenu', (e) => { if (sedangMain()) e.preventDefault(); });
let sentuhPada = -1e4; addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') sentuhPada = performance.now(); }, true);
$('layar').addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' || !sedangMain() || stik.id !== null) return;
  stik.id = e.pointerId; stik.ox = e.clientX; stik.oy = e.clientY; stik.x = stik.z = 0;
  const s = $('stik'); s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.classList.add('ada'); s.firstElementChild.style.transform = '';
  document.body.classList.add('sentuh'); $('layar').setPointerCapture(e.pointerId);
});
$('layar').addEventListener('pointermove', (e) => {
  if (e.pointerId !== stik.id) return;
  let x = (e.clientX - stik.ox) / 36, y = (e.clientY - stik.oy) / 36; const p = Math.hypot(x, y); if (p > 1) { x /= p; y /= p; }
  stik.x = p > 0.14 ? x : 0; stik.z = p > 0.14 ? y : 0; $('stik').firstElementChild.style.transform = `translate(${x * 46}px,${y * 46}px)`;
});
for (const n of ['pointerup', 'pointercancel']) $('layar').addEventListener(n, (e) => { if (e.pointerId === stik.id) { stik.id = null; stik.x = stik.z = 0; $('stik').classList.remove('ada'); } });
$('dorong').addEventListener('pointerdown', (e) => { e.preventDefault(); tekanDorong(); });
$('slengkat').addEventListener('pointerdown', (e) => { e.preventDefault(); tekanSlengkat(); });
function tekanDorong() { tekan++; if (peran === 'tuan') { const p = G.pemain.find(p => p.id === akuId); if (p) p.tekan++; } }
function tekanSlengkat() { tekanS++; if (peran === 'tuan') { const p = G.pemain.find(p => p.id === akuId); if (p) p.tekanS++; } }
function kendali() {
  let x = stik.x, z = stik.z; for (const k of tombol) { x += ARAH[k][0]; z += ARAH[k][1]; }
  const p = Math.hypot(x, z); return p > 1 ? { x: x / p, z: z / p } : { x, z };
}

/* ---------- tuan rumah ---------- */
const kirimKe = (c, d) => { if (c.open) try { c.send(d); } catch { /* sambungan sedang ditutup */ } };
const sebar = (d) => { for (const c of sambungan.keys()) kirimKe(c, d); };
let revisiKirim = 0, sisaTik = 0, sisaKirim = 0, terakhirTik = 0, kejadianKirim = [];

async function buatRoom() {
  sibuk(true, 'Membuka garment...');
  try {
    G = new Permainan(); sambungan = new Map();
    room = await bukaRoom({ masuk: () => {}, pesan: tuanTerima, keluar: tuanPutus });
    kode = room.kode; akuId = G.tambah(profil).id; peran = 'tuan'; revisiKirim = 0; terakhirTik = performance.now();
    history.replaceState(null, '', '#' + kode); masukLobi();
  } catch { G = null; pesan('Room gagal dibuka. Cek internet, lalu coba lagi.'); }
  sibuk(false);
}
function tuanTerima(c, d) {
  let s = sambungan.get(c);
  if (d.j === 'halo') {
    if (s) return;
    const p = d.v === VERSI ? G.tambah(d.profil) : null;
    if (!p) { kirimKe(c, { j: 'tolak', sebab: d.v === VERSI ? 'Room sudah penuh.' : 'Versi game berbeda. Muat ulang halaman.' }); setTimeout(() => c.close(), 500); return; }
    sambungan.set(c, { p, dengar: performance.now(), a: 0, b: 0 }); kirimKe(c, { j: 'hai', id: p.id }); kirimKe(c, { j: 'd', d: G.daftar() }); bunyi.klik();
    return;
  }
  if (!s) return; s.dengar = performance.now();
  if (d.j === 'k') {
    const n = (v) => Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0;
    s.p.k = { x: n(d.x), z: n(d.z) }; if (Number.isFinite(d.s)) s.p.ack = d.s;
    if (Number.isFinite(d.a) && d.a !== s.a) { s.a = d.a; s.p.tekan++; }
    if (Number.isFinite(d.b) && d.b !== s.b) { s.b = d.b; s.p.tekanS++; }
  }
}
function tuanPutus(c) { const s = sambungan.get(c); if (!s) return; sambungan.delete(c); if (G) G.hapus(s.p.id); }

function tikTuan() {
  const kini = performance.now(); let lewat = (kini - terakhirTik) / 1000; terakhirTik = kini;
  // Baru bangun dari latar belakang: beri semua orang kesempatan menyapa lagi.
  if (lewat > 2) for (const s of sambungan.values()) s.dengar = kini;
  lewat = Math.min(lewat, 0.25);
  const saya = G.pemain.find(p => p.id === akuId); if (saya) saya.k = kendali();
  sisaTik += lewat; while (sisaTik >= ATUR.TICK) { sisaTik -= ATUR.TICK; G.langkah(ATUR.TICK); }
  const k = G.ambilKejadian(); if (k.length) { k.forEach(kejadian); kejadianKirim.push(...k); }
  for (const [c, s] of sambungan) if (kini - s.dengar > (G.fase === 'lobi' ? 90000 : 12000)) { c.close(); tuanPutus(c); }
  if (G.revisi !== revisiKirim) { revisiKirim = G.revisi; daftar = G.daftar(); sebar({ j: 'd', d: daftar }); }
  sisaKirim += lewat;
  if (sisaKirim >= (G.fase === 'lobi' || G.fase === 'juara' ? 0.25 : 0.045)) { sisaKirim = 0; const s = G.potret(); s.j = 's'; if (kejadianKirim.length) { s.e = kejadianKirim; kejadianKirim = []; } sebar(s); }
}
// Jam dari Worker tetap berdetak walau tab pembuat room sedang tertutup jendela lain.
const jam = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),1000/60)'], { type: 'text/javascript' })));
// Selama layar tampil, hitungan dijalankan tepat sebelum gambar supaya sentuhan langsung terlihat.
let tikLayar = 0;
const tik = () => { if (peran === 'tuan') tikTuan(); else if (peran === 'tamu') tikTamu(); };
jam.onmessage = () => { if (performance.now() - tikLayar > 60) tik(); };

/* ---------- tamu ---------- */
async function gabungRoom(k) {
  sibuk(true, 'Mencari room ' + k + '...');
  try {
    tautan = await masukRoom(k, { pesan: tamuTerima, putus: () => putus('Pembuat room keluar atau internetnya putus.') });
    kode = k; potretBaru = null; penyangga = []; selisih = null; tebak = null; jejak = []; terimaPada = performance.now(); adaPutus = false;
    tautan.kirim({ j: 'halo', v: VERSI, profil });
  } catch (e) {
    pesan({ 'tidak-ada': `Room ${k} tidak ditemukan. Cek kodenya, atau minta temanmu membuka lagi gamenya.`, internet: 'Tidak bisa tersambung. Cek internetmu.' }[e.message] || 'Room ada, tapi HP kalian tidak bisa tersambung langsung. Coba salah satu pindah ke WiFi.');
    sibuk(false);
  }
}
function tamuTerima(d) {
  terimaPada = performance.now();
  if (d.j === 'hai') { akuId = d.id; peran = 'tamu'; history.replaceState(null, '', '#' + kode); sibuk(false); masukLobi(); }
  else if (d.j === 'tolak') { const t = tautan; tautan = null; t.tutup(); sibuk(false); pesan(d.sebab); }
  else if (d.j === 'd') daftar = d.d;
  else if (d.j === 's') {
    const s = { ...d, p: new Map(d.p.map(a => [a[0], { x: a[1], z: a[2], vx: a[3], vz: a[4], sudut: a[5], pusing: a[6], jeda: a[7], hidup: !!a[8], ikut: !!a[9], mati: a[10], ack: a[11], jatuh: a[12], jedaS: a[13] }])) };
    const lama = potretBaru; potretBaru = s; penyangga.push(s); while (penyangga.length > 30) penyangga.shift();
    const beda = d.t - terimaPada / 1000; selisih = selisih === null || Math.abs(beda - selisih) > 0.6 ? beda : Math.max(beda, selisih - 0.002);
    const a = s.p.get(akuId);
    if (a) {
      if (!tebak || !lama || s.r !== lama.r || (s.f === 'siap')) { tebak = { ...a }; jejak = []; }
      else {
        const j = jejak.find(j => j.s === a.ack) || jejak[jejak.length - 1] || tebak;
        const ex = a.x - j.x, ez = a.z - j.z, jauh = Math.hypot(ex, ez), l = jauh > 2.5 ? 1 : 0.22;
        tebak.x += ex * l; tebak.z += ez * l; for (const q of jejak) { q.x += ex * l; q.z += ez * l; }
        if (a.pusing > 0 && tebak.pusing <= 0) { tebak.vx = a.vx; tebak.vz = a.vz; }
        if (a.jatuh > 0.4 && tebak.jatuh <= 0) { tebak.vx = a.vx; tebak.vz = a.vz; }
        tebak.jatuh = a.jatuh; tebak.jedaS = a.jedaS;
        tebak.pusing = a.pusing; tebak.jeda = a.jeda; tebak.hidup = a.hidup; tebak.ikut = a.ikut; tebak.mati = a.mati;
        jejak = jejak.filter(q => q.s > a.ack);
      }
    }
    if (d.e) d.e.forEach(kejadian);
  }
}
let tikTerakhirTamu = 0, sisaTamu = 0;
function tikTamu() {
  const kini = performance.now(), lewat = Math.min((kini - tikTerakhirTamu) / 1000, 0.1); 
  if (kini - tikTerakhirTamu > 2000) terimaPada = Math.max(terimaPada, kini - 1000);
  tikTerakhirTamu = kini; sisaTamu += lewat;
  while (sisaTamu >= ATUR.TICK) {
    sisaTamu -= ATUR.TICK; urut++;
    const k = kendali(), f = potretBaru?.f;
    if (tebak && tebak.hidup && (f === 'main' || f === 'usai')) { gerak(tebak, k, ATUR.TICK, mesinKini()); jejak.push({ s: urut, x: tebak.x, z: tebak.z }); if (jejak.length > 120) jejak.shift(); }
    if (urut % 2 === 0) tautan?.kirim({ j: 'k', s: urut, x: Math.round(k.x * 100) / 100, z: Math.round(k.z * 100) / 100, a: tekan, b: tekanS });
  }
  const diam = kini - terimaPada;
  if (diam > (fase() === 'lobi' ? 90000 : 12000)) putus('Tidak ada kabar dari pembuat room.');
}
function mesinKini() {            // mesin dihitung maju dari kabar terakhir supaya tandanya tidak telat
  const m = potretBaru?.m; if (!m) return null;
  return potretBaru.f === 'main' || potretBaru.f === 'usai' ? { ...m, t: Math.min(m.lama, m.t + (performance.now() - terimaPada) / 1000) } : m;
}
function putus(sebab) {
  if (adaPutus || peran !== 'tamu') return; adaPutus = true;
  tulis($('tutup').querySelector('p'), sebab); keMenu(); tampil($('tutup'), true);
}

/* ---------- pandangan bersama ---------- */
const fase = () => peran === 'tuan' ? G.fase : peran === 'tamu' ? (potretBaru?.f || 'lobi') : 'menu';
function pemainKini() {
  if (peran === 'tuan') return new Map(G.pemain.map(p => [p.id, p]));
  if (!potretBaru) return new Map();
  const t = performance.now() / 1000 + selisih - 0.11; let a = penyangga[0], b = potretBaru;
  for (let i = penyangga.length - 1; i >= 0; i--) if (penyangga[i].t <= t) { a = penyangga[i]; b = penyangga[i + 1] || a; break; }
  const u = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 1, h = new Map();
  for (const [id, q] of potretBaru.p) {
    const p = a.p.get(id), r = b.p.get(id) || q;
    if (id === akuId && tebak && sedangMain()) { h.set(id, { ...q, x: tebak.x, z: tebak.z, vx: tebak.vx, vz: tebak.vz, sudut: tebak.sudut }); continue; }
    if (!p || a.r !== b.r) { h.set(id, q); continue; }
    const ds = Math.atan2(Math.sin(r.sudut - p.sudut), Math.cos(r.sudut - p.sudut));
    h.set(id, { ...q, x: p.x + (r.x - p.x) * u, z: p.z + (r.z - p.z) * u, vx: r.vx, vz: r.vz, sudut: p.sudut + ds * u });
  }
  return h;
}

function kejadian(e) {
  const o = orang.get(e.id);
  if (e.j === 'mulai') bunyi.mulai();
  else if (e.j === 'tanda') bunyi.tanda();
  else if (e.j === 'hantam') { bunyi.hantam(); pandang.goyang = 0.55; for (let i = 0; i < 5; i++) serpih.sebar((Math.random() - 0.5) * 11, 0.2, (Math.random() - 0.5) * 11, 5, ['#f3e2bd', '#d8b98a'], 3, 0.2, 0.5); }
  else if (e.j === 'dorong' && o) { o.o.dorong(); if (e.kena) { bunyi.kena(); const p = o.o.akar.position; serpih.sebar(p.x + Math.sin(o.o.akar.rotation.y), 1.4, p.z + Math.cos(o.o.akar.rotation.y), 8, ['#ffc233', '#fff'], 4, 0.15, 0.4); } else bunyi.dorong(); }
  else if (e.j === 'slengkat' && o) {
    o.o.slengkat(); bunyi.slengkat(); if (e.kena.length) bunyi.jatuh(); else { const p = o.o.akar.position; serpih.sebar(p.x, 0.2, p.z, 4, ['#f3e2bd'], 3, 0.13, 0.3); }
    for (const id of e.kena) { const k = orang.get(id); if (k) { const p = k.o.akar.position; serpih.sebar(p.x, 0.4, p.z, 9, ['#ffc233', '#f3e2bd', '#fff'], 4, 0.16, 0.5); if (id === akuId) pandang.goyang = 0.3; } }
  }
  else if (e.j === 'rol') bunyi.rol();
  else if (e.j === 'tusuk') { bunyi.tusuk(); pandang.goyang = Math.max(pandang.goyang, 0.13); serpih.sebar(e.x, 0.15, e.z, 5, ['#8fb0e8', '#f7b531', '#fff'], 3.5, 0.13, 0.4); }
  else if (e.j === 'mati' && o) { e.cara === 'gunting' ? bunyi.gunting() : e.cara === 'jahit' ? bunyi.jahit() : bunyi.gepeng(); const p = o.o.akar.position; serpih.sebar(p.x, 0.3, p.z, 12, [KULIT[daftar.find(d => d.id === e.id)?.kulit || 0], '#fff'], 5, 0.18, 0.7); }
  else if (e.j === 'juara') bunyi.menang();
}

/* ---------- layar ---------- */
function pesan(s) { tulis($('pesan'), s || ''); }
function sibuk(ya, s) { for (const b of $('menu').querySelectorAll('.aksi button')) b.disabled = ya; pesan(ya ? s : $('pesan').textContent.endsWith('...') ? '' : $('pesan').textContent); }
function masukLobi() { pesan(''); tekan = tekanS = 0; document.activeElement?.blur(); }
function keMenu() {
  const r = room, t = tautan; room = tautan = null; peran = null; akuId = null; G = null; potretBaru = null; daftar = []; sambungan = new Map();
  setTimeout(() => { r?.tutup(); t?.tutup(); }, 60); musik(false); history.replaceState(null, '', location.pathname + location.search); sibuk(false); pesan('');
}
const linkRoom = () => location.origin + location.pathname + '#' + kode;

function isiWarna(kotak, warna, kunci) {
  warna.forEach((w, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', w); b.setAttribute('aria-label', `${kunci} ${i + 1}`); b.onclick = () => { profil[kunci] = i; segarkanDandan(); }; kotak.append(b); });
}
function segarkanDandan() {
  for (const k of ['kulit', 'baju']) [...$(k).children].forEach((b, i) => b.setAttribute('aria-pressed', i === profil[k]));
  tulis($('topiNama'), TOPI[profil.topi]); tulis($('mukaNama'), MUKA[profil.muka].nama); simpanProfil();
}
isiWarna($('kulit'), KULIT, 'kulit'); isiWarna($('baju'), BAJU, 'baju');
$('nama').value = profil.nama; $('nomor').value = profil.nomor;
$('nama').oninput = (e) => { profil.nama = e.target.value.trim(); simpanProfil(); };
$('nomor').oninput = (e) => { e.target.value = e.target.value.replace(/\D/g, ''); profil.nomor = Number(e.target.value) || 0; simpanProfil(); };
for (const [k, n] of [['topi', TOPI.length], ['muka', MUKA.length]]) for (const [arah, l] of [['Kiri', n - 1], ['Kanan', 1]]) $(k + arah).onclick = () => { profil[k] = (profil[k] + l) % n; segarkanDandan(); };
$('acak').onclick = () => { Object.assign(profil, { muka: acakN(6), topi: acakN(8), kulit: acakN(8), baju: acakN(6), nomor: 1 + acakN(98) }); $('nomor').value = profil.nomor; segarkanDandan(); };
$('dandan').onsubmit = (e) => e.preventDefault(); segarkanDandan();
document.addEventListener('pointerdown', bangunkan); document.addEventListener('keydown', bangunkan);
document.addEventListener('click', (e) => { if (e.target.closest('button,.tombol')) bunyi.klik(); });
$('buat').onclick = buatRoom;
$('kode').oninput = (e) => { e.target.value = rapikanKode(e.target.value); };
$('gabung').onsubmit = (e) => { e.preventDefault(); const k = rapikanKode($('kode').value); if (k.length !== PANJANG_KODE) return pesan(`Kode room ada ${PANJANG_KODE} huruf.`); gabungRoom(k); };
const bacaLink = () => { const k = rapikanKode(location.hash); if (!peran && k.length === PANJANG_KODE) { $('kode').value = k; pesan(`Kamu diundang ke room ${k}. Dandan dulu, lalu tekan Gabung.`); } };
bacaLink(); addEventListener('hashchange', bacaLink);
$('salin').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(linkRoom()); } catch { ok = false; } $('salin').textContent = ok ? 'Tersalin' : 'Salin dari alamat browser'; setTimeout(() => { $('salin').textContent = 'Salin link'; }, 2000); };
$('bot').onclick = () => G?.tambahBot();
$('pilihGame').onclick = () => { if (!G) return; const a = [null, ...URUTAN_GAME]; G.pilihan = a[(a.indexOf(G.pilihan) + 1) % a.length]; };
$('mulai').onclick = $('lagi').onclick = () => G?.mulai();
$('keLobi').onclick = () => { if (peran === 'tuan') G.keLobi(); else keMenu(); };
$('keluar').onclick = keMenu;
$('tutup').querySelector('button').onclick = () => { tampil($('tutup'), false); };
const ikon = () => { $('senyap').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${apaSenyap() ? '<path d="m17 9 5 6m0-6-5 6"/>' : '<path d="M17 9q2 3 0 6m3-9q4 6 0 12"/>'}</svg>`; $('senyap').setAttribute('aria-label', apaSenyap() ? 'Nyalakan suara' : 'Matikan suara'); };
$('senyap').onclick = (e) => { gantiSenyap(); ikon(); e.currentTarget.blur(); }; ikon();

let sidikSkor = '', sidikKecil = '', hitungLama = 0;
function gambarLayar(f, pemain, sisa, ronde) {
  const tuan = peran === 'tuan', main = sedangMain();
  tampil($('menu'), f === 'menu' && $('tutup').hidden); tampil($('lobi'), f === 'lobi'); tampil($('hud'), main);
  if (f === 'lobi') {
    tulis($('kodeRoom'), kode); $('wa').href = 'https://wa.me/?text=' + encodeURIComponent('Sini main Garment Apes bareng! ' + linkRoom());
    tampil($('bot'), tuan); tampil($('pilihGame'), tuan); if (tuan) tulis($('pilihGame'), 'Minigame: ' + (G.pilihan ? GAME[G.pilihan].nama : 'CAMPUR')); tampil($('mulai'), tuan); $('mulai').disabled = daftar.length < 2; $('bot').disabled = daftar.length >= ATUR.MAKS;
    tulis($('ketLobi'), daftar.length < 2 ? 'Butuh minimal 2 pemain. Undang teman atau tambah bot.' : tuan ? `${daftar.length} dari 4 pemain siap.` : 'Menunggu pembuat room memulai.');
  }
  // papan skor kecil
  const sk = daftar.map(d => [d.id, d.nama, d.kulit, d.skor, pemain.get(d.id)?.hidup].join()).join('|');
  if (sk !== sidikKecil) {
    sidikKecil = sk; $('papanKecil').replaceChildren(...daftar.map(d => { const el = document.createElement('div'), i = document.createElement('i'), n = document.createElement('span'), b = document.createElement('b'); i.style.setProperty('--c', KULIT[d.kulit]); n.textContent = d.nama; b.textContent = d.skor; if (!pemain.get(d.id)?.hidup) n.className = 'tumbang'; el.append(i, n, b); return el; }));
  }
  const aku = pemain.get(akuId); $('dorong').classList.toggle('isi', !aku || !aku.hidup || aku.jeda > 0 || aku.jatuh > 0); $('slengkat').classList.toggle('isi', !aku || !aku.hidup || aku.jedaS > 0 || aku.jatuh > 0);
  tampil($('bantuan'), f === 'siap' || (f === 'main' && ronde === 1));
  // tulisan tengah
  const [kecil, besar, ket, angka] = $('tengah').children; let a = '', b = '', c = '', d = '';
  if (f === 'siap') { a = `Ronde ${ronde} dari ${ATUR.RONDE}`; b = GAME[gameKini()].nama; c = GAME[gameKini()].ket; if (sisa <= 3) { d = Math.max(1, Math.ceil(sisa)); if (d !== hitungLama) { hitungLama = d; bunyi.hitung(); } } else hitungLama = 0; }
  if (f === 'main' && aku && !aku.hidup) a = aku.ikut ? GAME[gameKini()].kalah + ' Tunggu ronde berikutnya.' : 'Kamu ikut main di ronde berikutnya.';
  if (f === 'usai') { const h = daftar.filter(x => pemain.get(x.id)?.hidup); b = h.length === 0 ? GAME[gameKini()].semua : h.length === 1 ? `${h[0].nama} SELAMAT` : 'MASIH UTUH'; }
  tampil($('tengah'), !!(a || b)); $('tengah').style.justifyContent = f === 'main' ? 'flex-end' : f === 'usai' ? 'flex-start' : ''; $('tengah').style.padding = f === 'main' ? '0 20px 74px' : f === 'usai' ? '90px 20px' : '';
  tulis(kecil, a); tulis(besar, b); tulis(ket, c); tulis(angka, d);
  // skor besar
  const juara = f === 'juara', buka = f === 'papan' || juara; tampil($('skor'), buka); $('skor').classList.toggle('juara', juara);
  if (buka) {
    const urutan = [...daftar].sort((x, y) => y.skor - x.skor), s = f + JSON.stringify(urutan) + tuan;
    if (s !== sidikSkor) {
      sidikSkor = s; const top = urutan.filter(x => x.skor === urutan[0].skor);
      tulis($('skor').querySelector('h2'), juara ? (top.length > 1 ? 'Juara bersama: ' : 'Juara: ') + top.map(x => x.nama).join(', ') : `Skor ronde ${ronde}`);
      $('skor').querySelector('ol').replaceChildren(...urutan.map(x => { const li = document.createElement('li'); for (const [t, v] of [['i', ''], ['span', x.nama], ['em', !juara && x.dapat ? '+' + x.dapat : ''], ['b', x.skor]]) { const el = document.createElement(t); el.textContent = v; if (t === 'i') el.style.setProperty('--c', KULIT[x.kulit]); li.append(el); } return li; }));
      tampil($('skor').querySelector('.baris'), juara); tampil($('lagi'), tuan); tulis($('keLobi'), tuan ? 'Ke lobi' : 'Keluar');
      tulis($('skor').querySelector('p'), juara && !tuan ? 'Menunggu pembuat room memulai lagi.' : '');
    }
  } else sidikSkor = '';
}

/* ---------- putaran gambar ---------- */
let waktuGambar = 0;
let lalu = performance.now(), lambat = 0.016, tunggu = 2, layarPada = 0, faseLama = '', rondeLama = 0, konfeti = 0;
function gambar(kini) {
  requestAnimationFrame(gambar);
  const kini0 = tikLayar = performance.now(); tik();
  const mentah = (kini - lalu) / 1000, dt = Math.min(mentah, 0.05); lalu = kini; lokalJam += dt;
  // Perangkat lemah: turunkan ketajaman, lalu matikan bayangan.
  if (!document.hidden && mentah < 0.3 && sedangMain()) {
    lambat += (mentah - lambat) * 0.05; tunggu -= mentah;
    if (tunggu < 0 && (lambat > 0.036 || (lambat > 0.021 && rapat > 1))) {
      tunggu = 1.2;
      if (lukis.shadowMap.enabled) { lukis.shadowMap.enabled = false; adegan.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); }); }
      else if (rapat > 0.75) { rapat = Math.max(0.75, rapat - 0.2); lukis.setPixelRatio(rapat); lukis.setSize(innerWidth, innerHeight, false); }
    }
  }
  const f = fase(), pemain = f === 'menu' ? new Map() : pemainKini();
  const sisa = peran === 'tuan' ? G.sisa : potretBaru ? potretBaru.w - (kini - terimaPada) / 1000 : 0, ronde = peran === 'tuan' ? G.ronde : potretBaru?.r || 0;
  const orangKini = f === 'menu' ? [{ id: 0, ...profil }] : daftar;
  for (const [id, o] of orang) if (!orangKini.some(d => d.id === id)) { o.o.buang(); o.label.remove(); orang.delete(id); }
  if (ronde !== rondeLama) { rondeLama = ronde; for (const o of orang.values()) o.matiPada = 0; }
  const puncak = Math.max(...daftar.map(d => d.skor), 0), panggung = f === 'papan' ? 'main' : f, aku = pemain.get(akuId);
  const urutJuara = f === 'juara' ? [...daftar].sort((a, b) => b.skor - a.skor) : null;

  const mesin = peran === 'tuan' ? G.m : mesinKini();
  orangKini.forEach((d, i) => {
    let o = orang.get(d.id);
    if (!o) { const label = document.createElement('div'); $('label').append(label); o = { o: new Orang(d), label, matiPada: 0 }; adegan.add(o.o.akar); orang.set(d.id, o); }
    o.o.dandani(d); let p = pemain.get(d.id), tampak = true;
    if (f === 'menu') p = { x: 0, z: 0, vx: 0, vz: 0, sudut: Math.sin(lokalJam * 0.6) * 0.5, pusing: 0, hidup: true };
    else if (f === 'lobi') p = { x: (i - (daftar.length - 1) / 2) * 1.75, z: 0, vx: 0, vz: 0, sudut: 0, pusing: 0, hidup: true };
    else if (f === 'juara') { const n = urutJuara.indexOf(d); p = { x: (n - (daftar.length - 1) / 2) * 1.6, z: d.skor === puncak ? 0.4 : -0.4, vx: 0, vz: 0, sudut: 0, pusing: 0, hidup: true, joget: d.skor === puncak }; }
    else if (!p || !p.ikut) tampak = false;
    else {
      if (!p.hidup && !o.matiPada) o.matiPada = kini; if (p.hidup) o.matiPada = 0;
      const joget = p.hidup && (f === 'papan' || (f === 'usai' && !(p.jatuh > 0) && Math.hypot(p.vx, p.vz) < 0.4));
      const maju = d.id === akuId || peran === 'tuan' ? (f === 'main' && p.hidup ? (peran === 'tuan' ? sisaTik : sisaTamu) : 0) : 0;
      p = { x: p.x + p.vx * maju, z: p.z + (p.vz + (p.hidup ? lajuBan(mesin) : 0)) * maju, vx: f === 'papan' ? 0 : p.vx, vz: f === 'papan' ? 0 : p.vz, sudut: joget ? 0 : p.sudut, pusing: p.pusing, jatuh: f === 'papan' ? 0 : p.jatuh, hidup: p.hidup, mati: p.mati, joget };
    }
    o.o.akar.visible = tampak; o.o.bayang.visible = !lukis.shadowMap.enabled; o.label.hidden = !tampak || f === 'menu' || f === 'papan';
    if (tampak) { p.waktuMati = o.matiPada ? (kini - o.matiPada) / 1000 : 0; o.o.gerakkan(p, dt); o.y = p.hidup ? o.o.tinggi + 0.12 - (o.o.tinggi - 1.4) * (o.o.rebah || 0) : p.mati === 'gunting' ? 0.75 : 1.4; }
  });

  const g = gameKini();
  for (const n in arena) { arena[n].grup.visible = n === g; arena[n].hidup(n === g ? mesin : null, lokalJam); } pabrik.hidup(lokalJam, dt);
  if (f === 'juara' && (konfeti -= dt) < 0) { konfeti = 0.35; serpih.sebar((Math.random() - 0.5) * 5, 3.6, -0.6, 12, KULIT, 2.6, 0.13, 1.6, 5); }
  serpih.hidup(dt); aturKamera(panggung, dt, aku);
  for (const d of orangKini) {
    const o = orang.get(d.id); if (o.label.hidden) continue;
    VA.copy(o.o.akar.position); VA.y = o.y; VA.project(kamera); tulis(o.label, d.nama); o.label.className = d.id === akuId ? 'aku' : '';
    o.label.style.transform = `translate(${((VA.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - VA.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-100%)`;
  }
  if (f !== faseLama || kini - layarPada > 90) { layarPada = kini; faseLama = f; gambarLayar(f, pemain, sisa, ronde); }
  musik(peran !== null && !document.hidden && (sedangMain() || f === 'papan'));
  lukis.render(adegan, kamera);
  waktuGambar = waktuGambar * 0.95 + (performance.now() - kini0) * 0.05;
}
addEventListener('pagehide', (e) => { if (!e.persisted) { room?.tutup(); tautan?.tutup(); } });
// Angka di jersey memakai huruf khusus; tunggu sebentar supaya tidak tergambar dengan huruf cadangan.
Promise.race([document.fonts.load('400 20px "Bowlby One"').catch(() => {}), new Promise(r => setTimeout(r, 2500))]).then(() => requestAnimationFrame((t) => { lalu = t; gambar(t); }));
// Alat uji, hanya ada di komputer sendiri.
if (location.hostname === 'localhost') window.apes = () => ({ f: fase(), peran, ronde: peran === 'tuan' ? G.ronde : potretBaru?.r, m: peran === 'tuan' ? G.m : potretBaru?.m, akuId, daftar, tebak, p: Object.fromEntries([...pemainKini()].map(([i, p]) => [i, { x: p.x, z: p.z, hidup: p.hidup, mati: p.mati, ack: p.ack, jatuh: p.jatuh, jedaS: p.jedaS }])), urut, rapat, bayang: lukis.shadowMap.enabled, lambat, G, info: { ...lukis.info.render }, waktuGambar });
