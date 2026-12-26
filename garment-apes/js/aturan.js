// Aturan main. Tidak menyentuh layar atau jaringan, jadi bisa diuji di Node.
// Yang menjalankan kelas Permainan hanya PC/HP pembuat room.

export const ATUR = {
  TICK: 1 / 60,
  MAKS: 4,
  RONDE: 5,
  WAKTU: { siap: 5, usai: 3, papan: 4.5 },
  CEPAT: 5.6, LINCAH: 15, JARI: 0.42,
  DORONG_JEDA: 0.9, DORONG_JARAK: 1.6, DORONG_KUAT: 12, PUSING: 0.5,
  // Slengkat: sapuan kaki memutar. Jatuh = lama rebah termasuk bangun; kebal supaya tidak dijatuhkan terus.
  SLENGKAT_JEDA: 3, SLENGKAT_JARAK: 1.6, SLENGKAT_KUAT: 4, JATUH: 1.3, BANGUN: 0.45, KEBAL: 1.5,
  PRESS: {
    PETAK: 4, UKURAN: 3,
    AMAN: [5, 4, 3, 3, 2, 2, 1],       // jumlah kotak aman per gelombang
    TANDA_AWAL: 3.1, TANDA_KURANG: 0.2, TANDA_MIN: 1.35,
    JEDA: 0.7, TURUN: 0.16, TAHAN: 0.55, NAIK: 0.4, MAKS_GELOMBANG: 16,
  },
  JARUM: {
    JARI: 0.85, MAKS_WAKTU: 75, MULAI: 0.8, TANCAP: 0.6,
    LAMA: [1.6, 0.018, 0.8], JEDA: [1.15, 0.022, 0.26],   // awal, berkurang per detik, paling cepat
    KUNCI: 0.45,                                         // sisa waktu saat lingkaran berhenti mengikuti
    GARIS_MULAI: 6, GARIS_PELUANG: 0.26, GARIS_JARAK: 1.25, GARIS_SELA: 0.07,
  },
  BAN: {
    LAJU: [1.5, 0.1, 7],                                // awal, tambah per detik, paling cepat (lari pemain 5,6)
    MULAI: 1.2, TANDA: 0.9, JEDA: [2.2, 0.04, 0.95], ROL_LEBIH: 2, ROL_JARI: 0.55, MULUT: -7.2,
    LEBAR: [3.2, 7.2], DUA_MULAI: 10, DUA_PELUANG: 0.4, CELAH: [2.8, 2.1], MAKS_WAKTU: 100,
  },
};

export const GAME = {
  press: { nama: 'MESIN PRESS', ket: 'Lari ke kotak AMAN sebelum mesin turun. Teman boleh didorong dan dislengkat.', kalah: 'Kamu gepeng.', semua: 'GEPENG SEMUA' },
  jarum: { nama: 'JARUM JAHIT', ket: 'Jauhi lingkaran merah sebelum jarumnya menusuk. Yang terakhir berdiri menang.', kalah: 'Kamu kejahit ke lantai.', semua: 'KEJAHIT SEMUA' },
  ban: { nama: 'BAN BERJALAN', ket: 'Lari melawan arah ban dan hindari gulungan kain. Awas gunting di ujungnya!', kalah: 'Kamu kena gunting.', semua: 'KEGUNTING SEMUA' },
};
export const URUTAN_GAME = ['press', 'jarum', 'ban'];

const acak = (a, b) => a + Math.random() * (b - a);
const pilih = (a) => a[Math.floor(Math.random() * a.length)];
const jepit = (v, a, b) => Math.max(a, Math.min(b, v));

const P = ATUR.PRESS, J = ATUR.JARUM, B = ATUR.BAN;
const SISI = P.PETAK * P.UKURAN / 2;
export function petakDi(x, z) {
  const c = jepit(Math.floor((x + SISI) / P.UKURAN), 0, P.PETAK - 1);
  const r = jepit(Math.floor((z + SISI) / P.UKURAN), 0, P.PETAK - 1);
  return r * P.PETAK + c;
}
export function pusatPetak(i) {
  return { x: (i % P.PETAK + 0.5) * P.UKURAN - SISI, z: (Math.floor(i / P.PETAK) + 0.5) * P.UKURAN - SISI };
}

// Ban berjalan dihitung dari waktu saja, jadi semua HP mendapat hasil yang sama.
export const lajuBan = (m) => m && m.tahap === 'ban' ? Math.min(B.LAJU[2], B.LAJU[0] + B.LAJU[1] * m.t) : 0;
export const geserBan = (t) => { const [a, k, maks] = B.LAJU, u = (maks - a) / k; return t < u ? a * t + k * t * t / 2 : a * u + k * u * u / 2 + maks * (t - u); };
export const rolZ = (n, t) => B.MULUT + n.s * (t - n.p);

// Gerak satu pemain. Dipakai pembuat room dan juga pemain lain untuk menebak
// posisinya sendiri supaya kendali terasa langsung.
export function gerak(p, k, dt, m) {
  const pusing = p.pusing > 0 || p.jatuh > 0;
  let ix = pusing ? 0 : k.x, iz = pusing ? 0 : k.z;
  const pj = Math.hypot(ix, iz);
  if (pj > 1) { ix /= pj; iz /= pj; }
  const l = Math.min(1, (pusing ? 2.6 : ATUR.LINCAH) * dt);
  p.vx += (ix * ATUR.CEPAT - p.vx) * l;
  p.vz += (iz * ATUR.CEPAT - p.vz) * l;
  if (pj > 0.15 && !pusing) {
    const t = Math.atan2(ix, iz);
    const d = Math.atan2(Math.sin(t - p.sudut), Math.cos(t - p.sudut));
    p.sudut += d * Math.min(1, 14 * dt);
  }
  const lama = petakDi(p.x, p.z);
  let nx = p.x + p.vx * dt, nz = p.z + p.vz * dt;
  if (m && m.tahap === 'tahan') {        // balok press yang sedang turun jadi dinding
    if (!m.aman.includes(petakDi(nx, p.z)) && petakDi(nx, p.z) !== lama) { nx = p.x; p.vx = 0; }
    if (!m.aman.includes(petakDi(nx, nz)) && petakDi(nx, nz) !== lama) { nz = p.z; p.vz = 0; }
  }
  const b = SISI - ATUR.JARI;
  if (m && m.r) {                        // ban: terbawa ke arah gunting, gulungan kain mendorong
    nz += lajuBan(m) * dt; nx = jepit(nx, -b, b); const J = ATUR.JARI;
    for (const n of m.r) {
      const z = rolZ(n, m.t); if (z < B.MULUT || z > SISI) continue;
      const dx = nx - n.x, dz = nz - z, px = n.w / 2 + J - Math.abs(dx), pz = B.ROL_JARI + J - Math.abs(dz);
      if (px <= 0 || pz <= 0) continue;
      const samping = nx + Math.sign(dx) * px;
      if (px < pz && Math.abs(samping) <= b) nx = samping; else nz += (dz >= 0 ? 1 : -1) * pz;
    }
    p.x = nx; p.z = Math.max(-b, nz);
  } else { p.x = jepit(nx, -b, b); p.z = jepit(nz, -b, b); }
  p.pusing = Math.max(0, p.pusing - dt); p.jatuh = Math.max(0, p.jatuh - dt);
}

const NAMA_BOT = ['Bot Udin', 'Bot Siti', 'Bot Joko', 'Bot Wati'];

export class Permainan {
  constructor() {
    this.pemain = []; this.fase = 'lobi'; this.sisa = 0; this.ronde = 0;
    this.game = null; this.m = null; this.kejadian = []; this.revisi = 1; this.waktu = 0; this.nomorId = 1;
    this.pilihan = null;                  // null = semua minigame bergiliran
  }

  tambah(profil, bot = false) {
    if (this.pemain.length >= ATUR.MAKS) {
      const i = this.fase === 'lobi' ? this.pemain.findIndex(p => p.bot) : -1;
      if (bot || i < 0) return null;
      this.pemain.splice(i, 1);           // orang asli menggantikan bot
    }
    const p = {
      id: this.nomorId++, bot, skor: 0, x: 0, z: 0, vx: 0, vz: 0, sudut: 0, pusing: 0, jeda: 0, jatuh: 0, kebal: 0, jedaS: 0, tekanS: 0, tekanSLama: 0,
      hidup: false, ikut: false, mati: null, waktuMati: 0, k: { x: 0, z: 0 }, tekan: 0, tekanLama: 0, ack: 0, dapat: 0, otak: {},
    };
    this.pasangProfil(p, profil);
    this.pemain.push(p); this.revisi++;
    return p;
  }

  tambahBot() {
    const nama = NAMA_BOT.find(n => !this.pemain.some(p => p.nama === n)) || 'Bot';
    return this.tambah({ nama, kulit: Math.floor(acak(0, 8)), muka: Math.floor(acak(0, 6)), topi: Math.floor(acak(0, 8)), baju: Math.floor(acak(0, 6)), nomor: Math.floor(acak(1, 99)) }, true);
  }

  pasangProfil(p, f) {
    const bulat = (v, n) => { v = Math.floor(Number(v)); return Number.isFinite(v) ? ((v % n) + n) % n : 0; };
    p.nama = String((f && f.nama) || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 10) || 'Buruh ' + p.id;
    p.muka = bulat(f && f.muka, 6); p.topi = bulat(f && f.topi, 8); p.baju = bulat(f && f.baju, 6); p.nomor = bulat(f && f.nomor, 100);
    let k = bulat(f && f.kulit, 8);       // warna kulit tidak boleh kembar dalam satu room
    while (this.pemain.some(q => q !== p && q.kulit === k)) k = (k + 1) % 8;
    p.kulit = k; this.revisi++;
  }

  hapus(id) {
    const i = this.pemain.findIndex(p => p.id === id);
    if (i < 0) return;
    this.pemain.splice(i, 1); this.revisi++;
    if (this.pemain.length < 2 && this.fase !== 'lobi') this.keLobi();
  }

  mulai() {
    if (this.pemain.length < 2 || (this.fase !== 'lobi' && this.fase !== 'juara')) return false;
    for (const p of this.pemain) { p.skor = 0; p.dapat = 0; }
    this.ronde = 0; this.revisi++;
    this.rondeBaru();
    return true;
  }

  keLobi() {
    this.fase = 'lobi'; this.m = null; this.game = null;
    for (const p of this.pemain) { p.hidup = false; p.ikut = false; p.mati = null; }
    this.revisi++;
  }

  rondeBaru() {
    this.ronde++; this.game = this.pilihan || URUTAN_GAME[(this.ronde - 1) % URUTAN_GAME.length];
    this.fase = 'siap'; this.sisa = ATUR.WAKTU.siap;
    const n = this.pemain.length, geser = acak(0, 6.28);
    this.pemain.forEach((p, i) => {
      const s = geser + i / n * Math.PI * 2;
      Object.assign(p, { x: Math.sin(s) * 2.4, z: Math.cos(s) * 2.4, vx: 0, vz: 0, sudut: 0, pusing: 0, jeda: 0, jatuh: 0, kebal: 0, jedaS: 0, tekanSLama: p.tekanS, hidup: true, ikut: true, mati: null, waktuMati: 0, dapat: 0, otak: {}, tekanLama: p.tekan });
    });
    this.m = this.game === 'ban' ? { tahap: 'ban', t: 0, lama: 999, aman: [], gel: 0, r: [] } : this.game === 'jarum' ? { tahap: 'jarum', t: 0, lama: 999, aman: [], gel: 0, j: [] } : { tahap: 'jeda', t: 0, lama: P.JEDA, aman: [], gel: 0 };
    this.tusukNanti = J.MULAI; this.nomorJarum = 0; this.rolNanti = B.MULAI;
  }

  bunuh(p, cara) {
    if (!p.hidup) return;
    p.hidup = false; p.mati = cara; p.waktuMati = this.waktu; p.vx = p.vz = 0;
    this.kejadian.push({ j: 'mati', id: p.id, cara });
  }

  langkah(dt) {
    this.waktu += dt;
    if (this.fase === 'lobi') return;
    this.sisa -= dt;
    if (this.fase === 'siap') { if (this.sisa <= 0) { this.fase = 'main'; this.kejadian.push({ j: 'mulai' }); } return; }
    if (this.fase === 'main' || this.fase === 'usai') {
      for (const p of this.pemain) {
        if (!p.hidup) continue;
        if (p.bot) this.pikirBot(p, dt);
        p.jeda = Math.max(0, p.jeda - dt); p.jedaS = Math.max(0, p.jedaS - dt); p.kebal = Math.max(0, p.kebal - dt);
        const bisa = p.pusing <= 0 && p.jatuh <= 0;
        if (p.tekan !== p.tekanLama) { p.tekanLama = p.tekan; if (p.jeda <= 0 && bisa) this.dorong(p); }
        if (p.tekanS !== p.tekanSLama) { p.tekanSLama = p.tekanS; if (p.jedaS <= 0 && bisa) this.slengkat(p); }
        gerak(p, p.k, dt, this.m);
        p.ack++;
      }
      this.pisahkan();
    }
    if (this.fase === 'main') {
      this.game === 'ban' ? this.langkahBan(dt) : this.game === 'jarum' ? this.langkahJarum(dt) : this.langkahPress(dt);
      const hidup = this.pemain.filter(p => p.hidup).length;
      if (hidup <= 1 || this.m.gel > P.MAKS_GELOMBANG || (this.game === 'jarum' && this.m.t > J.MAKS_WAKTU) || (this.game === 'ban' && this.m.t > B.MAKS_WAKTU)) this.usaikan();
    } else if (this.fase === 'usai') {
      if (this.game === 'ban') Object.assign(this.m, { tahap: 'henti', lama: this.m.t, r: [] });   // ban berhenti, yang selamat berjoget
      else if (this.game === 'jarum') this.langkahJarum(dt, true);
      else if (this.m.tahap !== 'jeda') this.langkahPress(dt);   // mesin naik lagi supaya yang gepeng kelihatan
      if (this.sisa <= 0) { this.fase = 'papan'; this.sisa = ATUR.WAKTU.papan; }
    } else if (this.fase === 'papan' && this.sisa <= 0) {
      if (this.ronde >= ATUR.RONDE) { this.fase = 'juara'; this.sisa = 0; this.kejadian.push({ j: 'juara' }); }
      else this.rondeBaru();
    }
  }

  // Poin = jumlah pemain yang tumbang lebih dulu, ditambah 1 kalau selamat.
  usaikan() {
    const main = this.pemain.filter(p => p.ikut);
    for (const p of main) {
      p.dapat = main.filter(q => q !== p && !q.hidup && (p.hidup || q.waktuMati < p.waktuMati - 0.1)).length + (p.hidup ? 1 : 0);
      p.skor += p.dapat;
    }
    this.fase = 'usai'; this.sisa = ATUR.WAKTU.usai; this.revisi++;
    this.kejadian.push({ j: 'usai' });
  }

  dorong(p) {
    p.jeda = ATUR.DORONG_JEDA;
    const ax = Math.sin(p.sudut), az = Math.cos(p.sudut);
    p.vx += ax * 3; p.vz += az * 3;
    let kena = false;
    for (const q of this.pemain) {
      if (q === p || !q.hidup) continue;
      const dx = q.x - p.x, dz = q.z - p.z, j = Math.hypot(dx, dz);
      if (j > ATUR.DORONG_JARAK || (j > 0.01 && (dx * ax + dz * az) / j < 0.35)) continue;
      q.vx = ax * ATUR.DORONG_KUAT; q.vz = az * ATUR.DORONG_KUAT; q.pusing = ATUR.PUSING; kena = true;
    }
    this.kejadian.push({ j: 'dorong', id: p.id, kena });
  }

  // Menyapu semua yang dekat, ke segala arah. Korban rebah lalu bangun sendiri.
  slengkat(p) {
    p.jedaS = ATUR.SLENGKAT_JEDA;
    const kena = [];
    for (const q of this.pemain) {
      if (q === p || !q.hidup || q.kebal > 0) continue;
      const dx = q.x - p.x, dz = q.z - p.z, j = Math.hypot(dx, dz);
      if (j > ATUR.SLENGKAT_JARAK) continue;
      q.vx = dx / (j || 1) * ATUR.SLENGKAT_KUAT; q.vz = dz / (j || 1) * ATUR.SLENGKAT_KUAT;
      q.jatuh = ATUR.JATUH; q.kebal = ATUR.JATUH + ATUR.KEBAL; kena.push(q.id);
    }
    this.kejadian.push({ j: 'slengkat', id: p.id, kena });
  }

  pisahkan() {
    const h = this.pemain.filter(p => p.hidup), d = ATUR.JARI * 2, b = SISI - ATUR.JARI;
    for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) {
      const a = h[i], c = h[j]; let dx = c.x - a.x, dz = c.z - a.z, r = Math.hypot(dx, dz);
      if (r >= d) continue;
      if (r < 0.001) { dx = 1; dz = 0; r = 1; }
      const s = (d - r) / 2; dx = dx / r * s; dz = dz / r * s;
      const aman = (p, x, z) => { if (this.m.tahap === 'tahan' && petakDi(x, z) !== petakDi(p.x, p.z)) return; p.x = jepit(x, -b, b); p.z = jepit(z, -b, this.game === 'ban' ? 99 : b); };
      aman(a, a.x - dx, a.z - dz); aman(c, c.x + dx, c.z + dz);
    }
  }

  langkahPress(dt) {
    const m = this.m; m.t += dt;
    if (m.t < m.lama) return;
    m.t = 0;
    if (m.tahap === 'jeda') {
      m.gel++; m.tahap = 'tanda';
      m.lama = Math.max(P.TANDA_MIN, P.TANDA_AWAL - P.TANDA_KURANG * (m.gel - 1));
      m.aman = this.pilihAman(P.AMAN[Math.min(m.gel, P.AMAN.length) - 1], m.lama);
      for (const p of this.pemain) p.otak = {};
      this.kejadian.push({ j: 'tanda', lama: m.lama });
    } else if (m.tahap === 'tanda') { m.tahap = 'turun'; m.lama = P.TURUN; }
    else if (m.tahap === 'turun') {
      m.tahap = 'tahan'; m.lama = P.TAHAN;
      this.kejadian.push({ j: 'hantam' });
      for (const p of this.pemain) if (p.hidup && !m.aman.includes(petakDi(p.x, p.z))) this.bunuh(p, 'gepeng');
    } else if (m.tahap === 'tahan') { m.tahap = 'naik'; m.lama = P.NAIK; }
    else { m.tahap = 'jeda'; m.lama = P.JEDA; m.aman = []; }
  }

  // Gulungan kain: { i: nomor, x: tengah, w: lebar, p: kapan keluar, s: laju, c: warna }.
  langkahBan(dt) {
    const m = this.m, b = SISI; m.t += dt;
    if (m.t >= this.rolNanti) {
      this.rolNanti = m.t + Math.max(B.JEDA[2], B.JEDA[0] - B.JEDA[1] * m.t);
      const p = m.t + B.TANDA, s = lajuBan(m) + B.ROL_LEBIH, rol = (kiri, kanan) => m.r.push({ i: ++this.nomorJarum, x: (kiri + kanan) / 2, w: kanan - kiri, p, s, c: this.nomorJarum % 6 });
      if (m.t > B.DUA_MULAI && Math.random() < B.DUA_PELUANG) {       // dua gulungan, lewatnya di celah
        const c = acak(B.CELAH[1], B.CELAH[0]), k = acak(-b + 1.6, b - 1.6 - c); rol(-b, k); rol(k + c, b);
      } else {
        // Diarahkan ke salah satu pemain supaya tidak bisa diam di satu tempat.
        const w = acak(...B.LEBAR), hidup = this.pemain.filter(p => p.hidup), x = jepit((hidup.length ? pilih(hidup).x : 0) + acak(-1.2, 1.2), w / 2 - b, b - w / 2); rol(x - w / 2, x + w / 2);
      }
      this.kejadian.push({ j: 'rol' });
    }
    m.r = m.r.filter(n => rolZ(n, m.t) < 10);
    for (const p of this.pemain) if (p.hidup && p.z > SISI + 0.15) this.bunuh(p, 'gunting');
  }

  // Jarum: { i: nomor, x, z, p: kapan menusuk, l: lama tanda, a: arah jahitan }. Waktu memakai m.t.
  langkahJarum(dt, selesai = false) {
    const m = this.m, b = SISI - 0.4, hidup = this.pemain.filter(p => p.hidup); m.t += dt;
    const ikut = ([awal, turun, min]) => Math.max(min, awal - turun * m.t);
    if (selesai) m.j = m.j.filter(n => n.p <= m.t);     // ronde selesai: tanda yang tersisa dihapus
    else if (m.t >= this.tusukNanti && hidup.length) {
      this.tusukNanti = m.t + ikut(J.JEDA); const l = ikut(J.LAMA), q = pilih(hidup);
      if (m.t > J.GARIS_MULAI && Math.random() < J.GARIS_PELUANG) {   // satu baris jahitan melintasi kain
        const a = Math.floor(acak(0, 4)) * Math.PI / 4 + (Math.random() < 0.5 ? Math.PI : 0), ax = Math.sin(a), az = Math.cos(a); let k = 0;
        for (let s = -9; s <= 9; s++) {
          const x = q.x + ax * s * J.GARIS_JARAK, z = q.z + az * s * J.GARIS_JARAK;
          if (Math.abs(x) <= b && Math.abs(z) <= b) m.j.push({ i: ++this.nomorJarum, x, z, p: m.t + l + k++ * J.GARIS_SELA, l: l + k * J.GARIS_SELA, a });
        }
      } else m.j.push({ i: ++this.nomorJarum, x: q.x, z: q.z, p: m.t + l, l, a: acak(0, 3.14), q: q.id, d: acak(0, 0.5) });
    }
    for (const n of m.j) {
      if (n.q && n.p - m.t > J.KUNCI) {                  // mengincar arah lari, lalu terkunci
        const q = hidup.find(p => p.id === n.q);
        if (q) { n.x = jepit(q.x + q.vx * n.d, -b, b); n.z = jepit(q.z + q.vz * n.d, -b, b); }
      }
      if (n.kena || m.t < n.p) continue;
      n.kena = true; this.kejadian.push({ j: 'tusuk', x: Math.round(n.x * 100) / 100, z: Math.round(n.z * 100) / 100 });
      if (!selesai) for (const p of hidup) if (Math.hypot(p.x - n.x, p.z - n.z) < J.JARI) this.bunuh(p, 'jahit');
    }
    m.j = m.j.filter(n => m.t < n.p + J.TANCAP);
  }

  // Dicoba beberapa susunan, diambil yang paling terjangkau oleh pemain terjauh.
  pilihAman(n, waktu) {
    const hidup = this.pemain.filter(p => p.hidup), jauhMaks = (waktu - 0.35) * ATUR.CEPAT;
    let terbaik = null, nilai = Infinity;
    for (let i = 0; i < 60; i++) {
      const s = new Set(); while (s.size < n) s.add(Math.floor(Math.random() * 16));
      const a = [...s];
      const jauh = Math.max(...hidup.map(p => Math.min(...a.map(t => { const c = pusatPetak(t); return Math.max(0, Math.hypot(c.x - p.x, c.z - p.z) - 1.2) + p.jatuh * ATUR.CEPAT; }))));
      if (jauh <= jauhMaks) return a;
      if (jauh < nilai) { nilai = jauh; terbaik = a; }
    }
    return terbaik;
  }

  pikirBot(p, dt) {
    const o = p.otak, m = this.m;
    if (this.fase !== 'main') { p.k = { x: 0, z: 0 }; return; }
    if (this.game === 'ban') { this.otakBan(p, dt); this.botIseng(p, dt); return; }
    if (this.game === 'jarum') { this.otakJarum(p, dt); this.botIseng(p, dt); return; }
    if (m.tahap === 'tanda' && m.aman.length) {
      if (o.telat === undefined) {
        o.telat = acak(0.25, 0.8) + (Math.random() < 0.1 ? 0.9 : 0);
        const t = m.aman.map(pusatPetak).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
        o.x = t.x + acak(-0.8, 0.8); o.z = t.z + acak(-0.8, 0.8);
      }
      if (m.t < o.telat) return;
    } else if (o.x === undefined || Math.random() < dt * 0.8) { o.x = acak(-4, 4); o.z = acak(-4, 4); }
    const dx = o.x - p.x, dz = o.z - p.z, j = Math.hypot(dx, dz);
    p.k = j > 0.3 ? { x: dx / j, z: dz / j } : { x: 0, z: 0 };
    this.botIseng(p, dt);
  }

  botIseng(p, dt) {
    if (p.jeda <= 0 && Math.random() < dt * 2.2) {
      const q = this.pemain.find(q => q !== p && q.hidup && Math.hypot(q.x - p.x, q.z - p.z) < 1.35);
      if (q) { p.sudut = Math.atan2(q.x - p.x, q.z - p.z); p.tekan++; }
    }
    if (p.jedaS <= 0 && Math.random() < dt * 0.7 && this.pemain.some(q => q !== p && q.hidup && q.kebal <= 0 && Math.hypot(q.x - p.x, q.z - p.z) < 1.45)) p.tekanS++;
  }

  otakBan(p, dt) {
    const o = p.otak, m = this.m, b = SISI - ATUR.JARI; o.lihat ||= {}; o.zx ??= acak(-4, -0.5);
    if ((o.pikir = (o.pikir || 0) - dt) <= 0) {
      o.pikir = acak(0.1, 0.22); if (Math.random() < 0.04) o.zx = acak(-4.5, 0);
      const ancam = m.r.filter(n => { o.lihat[n.i] ??= Math.random() < 0.1 ? 2 : acak(0.25, 0.8); const z = rolZ(n, m.t); return m.t > n.p - B.TANDA + o.lihat[n.i] && z < p.z + 1; });
      const dekat = Math.min(...ancam.map(n => n.p)), baris = ancam.filter(n => n.p > dekat - 0.01 && n.p < dekat + 0.01);
      if (ancam.length) {
        let jauh = Infinity;
        for (let x = -b; x <= b; x += 0.3) if (baris.every(n => Math.abs(x - n.x) > n.w / 2 + 0.6) && Math.abs(x - p.x) < jauh) { jauh = Math.abs(x - p.x); o.x = x; }
      } else if (o.x === undefined || Math.random() < 0.05) o.x = acak(-4, 4);
    }
    const kx = jepit((( o.x ?? p.x) - p.x) * 2.5, -1, 1), kz = jepit((o.zx - p.z) * 0.8 - lajuBan(m) / ATUR.CEPAT, -1, 1), j = Math.max(1, Math.hypot(kx, kz));
    p.k = { x: kx / j, z: kz / j };
  }

  otakJarum(p, dt) {
    const o = p.otak, m = this.m; o.lihat ||= {};
    if ((o.pikir = (o.pikir || 0) - dt) > 0) return; o.pikir = acak(0.08, 0.18);
    const awas = m.j.filter(n => {                       // tiap bot terlambat melihat, kadang tidak melihat
      o.lihat[n.i] ??= Math.random() < 0.07 ? 9 : acak(0.2, 0.65);
      return !n.kena && m.t > n.p - n.l + o.lihat[n.i];
    });
    let terbaik = Infinity, b = SISI - ATUR.JARI;
    for (let i = 0; i < 9; i++) {
      const dx = i ? Math.sin(i * Math.PI / 4) : 0, dz = i ? Math.cos(i * Math.PI / 4) : 0; let nilai = i ? 0.12 + Math.random() * 0.1 : 0;
      for (const jauh of [0.6, 1.5]) {
        const x = jepit(p.x + dx * jauh, -b, b), z = jepit(p.z + dz * jauh, -b, b); nilai += Math.hypot(x, z) * 0.03;
        for (const n of awas) { const d = J.JARI + 0.4 - Math.hypot(x - n.x, z - n.z); if (d > 0) nilai += d * (2.4 - Math.min(1.6, n.p - m.t)); }
      }
      if (nilai < terbaik) { terbaik = nilai; p.k = { x: dx, z: dz }; }
    }
  }

  ambilKejadian() { const k = this.kejadian; this.kejadian = []; return k; }

  // Data yang jarang berubah (nama, warna, skor) dipisah dari data gerak.
  daftar() { return this.pemain.map(p => ({ id: p.id, nama: p.nama, kulit: p.kulit, muka: p.muka, topi: p.topi, baju: p.baju, nomor: p.nomor, bot: p.bot, skor: p.skor, dapat: p.dapat })); }
  potret() {
    const b = (v) => Math.round(v * 1000) / 1000;
    return {
      t: b(this.waktu), f: this.fase, w: b(this.sisa), r: this.ronde, g: this.game, m: this.m && { ...this.m, t: b(this.m.t), ...(this.m.j && { j: this.m.j.map(n => ({ i: n.i, x: b(n.x), z: b(n.z), p: b(n.p), l: b(n.l), a: b(n.a) })) }), ...(this.m.r && { r: this.m.r.map(n => ({ i: n.i, x: b(n.x), w: b(n.w), p: b(n.p), s: b(n.s), c: n.c })) }) },
      p: this.pemain.map(p => [p.id, b(p.x), b(p.z), b(p.vx), b(p.vz), b(p.sudut), b(p.pusing), b(p.jeda), p.hidup ? 1 : 0, p.ikut ? 1 : 0, p.mati, p.ack, b(p.jatuh), b(p.jedaS)]),
    };
  }
}
