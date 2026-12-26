// Karakter: buruh pabrik kurus dan lentur. Semua bentuk dan gerakan dibuat dari kode.
import * as T from '../pustaka/three.module.min.js';
import { kartun, beriGaris, lebur, Selang } from './rakit.js';
import { ATUR } from './aturan.js';

export const KULIT = ['#7fd858', '#ff9a3d', '#9a6cf5', '#ff7fb0', '#45a6ff', '#c9dbe6', '#f4574a', '#36cdb6'];
export const BAJU = ['#f5f0e4', '#e2452f', '#1f56c4', '#17786f', '#f3b01c', '#2a2438'];
export const TOPI = ['Jambul', 'Caping', 'Helm proyek', 'Ember', 'Benang', 'Peci', 'Ayam', 'Corong'];
const TINTA = '#1d1630';

const V1 = new T.Vector3();

function kainBaju(warna, nomor) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const x = c.getContext('2d'), terang = ['#f5f0e4', '#f3b01c'].includes(warna), aksen = terang ? '#e2452f' : '#f5f0e4';
  x.fillStyle = warna; x.fillRect(0, 0, 512, 256);
  x.fillStyle = aksen; x.fillRect(0, 226, 512, 12);
  for (const u of [0, 256, 512]) x.fillRect(u - 9, 0, 18, 256);
  x.fillStyle = terang ? TINTA : '#f5f0e4'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '400 132px "Bowlby One", Impact, sans-serif'; x.fillText(nomor, 128, 132, 200);   // punggung
  x.font = '400 78px "Bowlby One", Impact, sans-serif'; x.fillText(nomor, 384, 122, 150);    // dada
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

function buatTopi(j) {
  const g = new T.Group();
  const tambah = (geo, warna, y = 0, z = 0, o = {}) => { const m = beriGaris(new T.Mesh(geo, kartun({ color: warna, ...o }))); m.position.set(0, y, z); m.castShadow = true; g.add(m); return m; };
  if (j === 0) for (let i = 0; i < 3; i++) { const m = tambah(new T.ConeGeometry(0.075, 0.34, 7), '#2a2438', 0.12, -0.03 + i * 0.05); m.rotation.set(-0.5 + i * 0.45, 0, (i - 1) * 0.35); m.position.x = (i - 1) * 0.07; }
  if (j === 1) { tambah(new T.ConeGeometry(0.62, 0.36, 18), '#e6bd6a', 0.13); const p = tambah(new T.TorusGeometry(0.4, 0.018, 6, 20), '#b07a35', 0.09); p.rotation.x = Math.PI / 2; }
  if (j === 2) { tambah(new T.SphereGeometry(0.36, 16, 8, 0, 6.29, 0, 1.6), '#ffc233', -0.06); tambah(new T.CylinderGeometry(0.4, 0.42, 0.05, 18), '#ffc233', -0.06, 0.05); tambah(new T.BoxGeometry(0.1, 0.1, 0.56), '#e2452f', 0.26); }
  if (j === 3) { tambah(new T.CylinderGeometry(0.28, 0.37, 0.42, 16), '#45a6ff', 0.1); const p = tambah(new T.TorusGeometry(0.37, 0.028, 6, 20), '#f5f0e4', -0.1); p.rotation.x = Math.PI / 2; const q = tambah(new T.TorusGeometry(0.33, 0.018, 6, 16, Math.PI), '#f5f0e4', -0.08); q.rotation.x = 2.2; }
  if (j === 4) { tambah(new T.CylinderGeometry(0.22, 0.22, 0.34, 14), '#f4574a', 0.16); for (const y of [-0.02, 0.34]) tambah(new T.CylinderGeometry(0.31, 0.31, 0.06, 16), '#e6bd6a', y); for (const y of [0.08, 0.16, 0.24]) { const p = tambah(new T.TorusGeometry(0.22, 0.02, 5, 16), '#c93324', y); p.rotation.x = Math.PI / 2; } }
  if (j === 5) { const m = tambah(new T.CylinderGeometry(0.29, 0.32, 0.27, 18), '#231c33', 0.04); m.scale.z = 1.12; }
  if (j === 6) {   // ayam bertengger
    const b = (sx, sy, sz, y, z, w, x = 0) => { const m = tambah(new T.SphereGeometry(1, 12, 9).scale(sx, sy, sz), w, y, z); m.position.x = x; return m; };
    b(0.23, 0.2, 0.29, 0.18, -0.02, '#fff6e6'); b(0.12, 0.17, 0.12, 0.42, 0.18, '#fff6e6'); for (const s of [-1, 1]) { b(0.05, 0.12, 0.17, 0.2, -0.04, '#f3dcc0', s * 0.23); b(0.022, 0.026, 0.02, 0.47, 0.285, '#1d1630', s * 0.055); }
    for (const z of [0.12, 0.19, 0.25]) b(0.03, 0.06, 0.04, 0.6, z, '#e2452f'); const p = tambah(new T.ConeGeometry(0.045, 0.13, 6), '#ffc233', 0.41, 0.34); p.rotation.x = Math.PI / 2; b(0.03, 0.05, 0.03, 0.32, 0.31, '#e2452f'); const e = tambah(new T.ConeGeometry(0.13, 0.3, 7), '#f3dcc0', 0.33, -0.3); e.rotation.x = -0.7;
  }
  if (j === 7) { tambah(new T.BoxGeometry(0.62, 0.05, 0.62), '#ff7a2f', 0); tambah(new T.CylinderGeometry(0.05, 0.25, 0.72, 16), '#ff7a2f', 0.38); tambah(new T.CylinderGeometry(0.125, 0.185, 0.17, 16), '#fff6e6', 0.4); }
  return g;
}

const bola = new T.SphereGeometry(1, 11, 8);
const bayangan = new T.CircleGeometry(0.62, 18).rotateX(-Math.PI / 2), bahanBayangan = new T.MeshBasicMaterial({ color: TINTA, transparent: true, opacity: 0.26, depthWrite: false });
const pegas = (o, n, tujuan, k, r, dt) => { const v = n + 'v'; o[v] += ((tujuan - o[n]) * k - o[v] * r) * dt; o[n] += o[v] * dt; };

// Enam muka. Angka dalam satuan arena (tinggi badan sekitar 2,5).
// profil: [jari-jari, tinggi]; mata: x, y, z, r, pupil; tangkai = mata menonjol di ujung selang.
export const MUKA = [
  { nama: 'Terong', leher: 0.16, profil: [[0.001, 0], [0.24, 0.03], [0.33, 0.17], [0.31, 0.36], [0.22, 0.6], [0.19, 0.85], [0.15, 1], [0.001, 1.06]], mata: [{ x: -0.13, y: 0.6, z: 0.19, r: 0.19, p: 0.05 }, { x: 0.14, y: 0.68, z: 0.15, r: 0.1, p: 0.045 }], hidung: 'belalai', hy: 0.42, hz: 0.27, mulut: 'tonggos', my: 0.16, mz: 0.3, perut: [0.85, 0.85], kuping: [0.24, 0.55, 0.09], lari: 0 },
  { nama: 'Kentang', leher: 0.02, profil: [[0.001, 0], [0.34, 0.03], [0.5, 0.2], [0.48, 0.38], [0.39, 0.55], [0.2, 0.64], [0.001, 0.66]], mata: [{ x: -0.33, y: 0.62, z: 0.12, r: 0.17, p: 0.04 }, { x: 0.33, y: 0.62, z: 0.12, r: 0.17, p: 0.075 }], hidung: 'titik', hy: 0.4, hz: 0.47, mulut: 'melet', my: 0.22, mz: 0.48, perut: [1.35, 1.4], kuping: null, lari: 1 },
  { nama: 'Jerapah', leher: 0.95, profil: [[0.001, 0], [0.15, 0.02], [0.23, 0.13], [0.24, 0.3], [0.2, 0.44], [0.1, 0.51], [0.001, 0.52]], mata: [{ x: -0.13, y: 0.4, z: 0.13, r: 0.145, p: 0.035 }, { x: 0.13, y: 0.4, z: 0.13, r: 0.145, p: 0.035 }], hidung: 'titik', hy: 0.25, hz: 0.24, mulut: 'monyong', my: 0.12, mz: 0.22, perut: [1, 1.35], kuping: [0.27, 0.36, 0.14], lari: 2 },
  { nama: 'Siput', leher: 0.12, profil: [[0.001, 0], [0.28, 0.02], [0.37, 0.14], [0.35, 0.3], [0.25, 0.42], [0.001, 0.46]], mata: [{ x: -0.26, y: 0.98, z: 0.1, r: 0.18, p: 0.05, tangkai: 1 }, { x: 0.3, y: 0.76, z: 0.14, r: 0.14, p: 0.055, tangkai: 1 }], hidung: 'titik', hy: 0.3, hz: 0.34, mulut: 'nyengir', my: 0.17, mz: 0.345, perut: [0.95, 0.95], naik: 0.11, kuping: null, lari: 3 },
  { nama: 'Kacang', leher: 0.1, profil: [[0.001, 0], [0.24, 0.03], [0.33, 0.17], [0.27, 0.34], [0.215, 0.44], [0.29, 0.58], [0.35, 0.74], [0.27, 0.92], [0.001, 1]], mata: [{ x: 0, y: 0.72, z: 0.2, r: 0.25, p: 0.075 }], hidung: 'tomat', hy: 0.42, hz: 0.27, mulut: 'melet', my: 0.17, mz: 0.31, perut: [1.15, 1.05], naik: 0.1, kuping: [0.33, 0.7, 0.1], lari: 0 },
  { nama: 'Rahang', leher: 0.04, profil: [[0.001, 0], [0.36, 0.02], [0.52, 0.14], [0.5, 0.3], [0.3, 0.44], [0.19, 0.58], [0.15, 0.72], [0.001, 0.78]], mata: [{ x: -0.1, y: 0.57, z: 0.2, r: 0.1, p: 0.036 }, { x: 0.12, y: 0.6, z: 0.19, r: 0.145, p: 0.04 }], hidung: 'belalai', hy: 0.47, hz: 0.24, mulut: 'cakil', my: 0.25, mz: 0.49, perut: [1.1, 0.8], naik: 0.12, kuping: [0.18, 0.58, 0.12], lari: 2 },
];

export class Orang {
  constructor(f) {
    this.akar = new T.Group(); this.tubuh = new T.Group(); this.akar.add(this.tubuh);
    this.bayang = new T.Mesh(bayangan, bahanBayangan); this.bayang.position.y = 0.07; this.bayang.visible = false; this.akar.add(this.bayang);
    this.fase = Math.random() * 6; this.jam = Math.random() * 9; this.kunci = '';
    this.s = {}; for (const n of ['mx', 'mz', 'kx', 'kz', 'px', 'py', 'nx', 'nz']) this.s[n] = this.s[n + 'v'] = 0;
    this.tangan = [new T.Vector3(), new T.Vector3()]; this.siapTangan = false; this.dorongSisa = 0;
    this.dandani(f);
  }

  dandani(f) {
    const kunci = [f.kulit, f.topi, f.baju, f.nomor, f.muka].join();
    if (kunci === this.kunci) return; this.kunci = kunci;
    this.tubuh.traverse(o => { if (o.isMesh && o.geometry !== bola) o.geometry.dispose(); if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); } });
    this.tubuh.clear();
    const M = this.M = MUKA[f.muka] || MUKA[0];
    const kulit = new T.Color(KULIT[f.kulit]), baju = new T.Color(BAJU[f.baju]), celana = new T.Color(f.baju === 5 ? '#e2452f' : '#2f3f63');
    const merona = kulit.clone().lerp(new T.Color('#e2452f'), 0.5), bahan = kartun({ color: kulit });
    const bulat = (induk, sx, sy, sz, x, y, z, b = bahan, garis = true) => { const m = new T.Mesh(bola, b); m.scale.set(sx, sy, sz); m.position.set(x, y, z); induk.add(m); if (garis) beriGaris(m); m.castShadow = garis; return m; };
    const kotak = (induk, l, t, d, x, y, z, b) => { const m = beriGaris(new T.Mesh(new T.BoxGeometry(l, t, d), b)); m.position.set(x, y, z); induk.add(m); return m; };

    // badan
    const [pl, pt] = M.perut; this.TB = 0.72 * pt;
    this.badan = new T.Group(); this.tubuh.add(this.badan);
    const profil = [[0.001, -0.1], [0.22, -0.09], [0.285, 0.02], [0.29, 0.18], [0.25, 0.38], [0.225, 0.54], [0.17, 0.67], [0.09, 0.73], [0.001, 0.74]].map(p => new T.Vector2(p[0] * pl, p[1] * pt));
    const torso = new T.Mesh(new T.LatheGeometry(profil, 22, Math.PI / 2), kartun({ map: kainBaju(BAJU[f.baju], f.nomor) }));
    torso.scale.z = 0.88; torso.castShadow = true; beriGaris(torso); this.badan.add(torso);
    this.pinggul = bulat(this.tubuh, 0.27 * pl, 0.18, 0.24 * pl, 0, 1.14, 0, kartun({ color: celana }));

    // kepala di ujung leher lentur
    this.leher = new Selang(() => 0.075, () => kulit, 8, 8); this.badan.add(this.leher.mesh);
    const K = this.kepala = new T.Group(); this.badan.add(K);
    const wajah = beriGaris(new T.Mesh(new T.LatheGeometry(M.profil.map(p => new T.Vector2(p[0], p[1])), 22), bahan)); wajah.castShadow = true; K.add(wajah);
    if (M.kuping) for (const s of [-1, 1]) bulat(K, 0.05, M.kuping[2] * (s < 0 ? 1.35 : 1), M.kuping[2] * 0.8, s * M.kuping[0], M.kuping[1] - (s < 0 ? 0.05 : 0), -0.02);
    this.belalai = this.ujung = this.ujungLidah = null;
    if (M.hidung === 'belalai') { this.belalai = new Selang(t => 0.06 + t * t * 0.055, t => t > 0.7 ? merona : kulit, 8, 8); K.add(this.belalai.mesh); this.ujung = bulat(K, 0.115, 0.1, 0.115, 0, 0, 0, kartun({ color: merona })); }
    else if (M.hidung === 'tomat') bulat(K, 0.15, 0.13, 0.15, 0, M.hy, M.hz + 0.06, kartun({ color: merona }));
    else bulat(K, 0.055, 0.045, 0.06, 0, M.hy, M.hz);

    // mulut
    const gelap = kartun({ color: '#5a1730' }), gigi = kartun({ color: '#fff6d8' }), lidah = new T.Color('#ff6f8e');
    this.mulut = new T.Group(); this.mulut.position.set(0, M.my, M.mz); K.add(this.mulut); this.lidah = null;
    if (M.mulut === 'tonggos') { bulat(this.mulut, 0.14, 0.035, 0.05, 0, 0, 0, gelap, false); kotak(this.mulut, 0.095, 0.15, 0.04, -0.052, -0.055, 0.045, gigi); kotak(this.mulut, 0.095, 0.12, 0.04, 0.055, -0.04, 0.045, gigi).rotation.z = 0.14; }
    if (M.mulut === 'cakil') { bulat(this.mulut, 0.28, 0.045, 0.06, 0, 0, -0.03, gelap, false); for (const [x, t] of [[-0.2, 0.16], [-0.07, 0.09], [0.06, 0.1], [0.19, 0.2]]) kotak(this.mulut, 0.085, t, 0.05, x, t * 0.4, 0.02 - x * x * 1.6, gigi); }
    if (M.mulut === 'nyengir') { bulat(this.mulut, 0.24, 0.085, 0.05, 0, 0, -0.04, gelap, false); for (let i = -2; i <= 2; i++) if (i !== 1) kotak(this.mulut, 0.07, 0.075, 0.03, i * 0.082, 0.025, 0.01 - i * i * 0.017, gigi); }
    if (M.mulut === 'monyong') for (const y of [0.045, -0.04]) bulat(this.mulut, 0.13, 0.05, 0.13, 0, y, 0.06, kartun({ color: merona }));
    if (M.mulut === 'melet') { bulat(this.mulut, 0.17, 0.07, 0.05, 0, 0, -0.015, gelap, false); this.lidah = new Selang(t => 0.055 + Math.sin(t * 3) * 0.02, () => lidah, 8, 7); K.add(this.lidah.mesh); this.ujungLidah = bulat(K, 0.065, 0.06, 0.05, 0, 0, 0, kartun({ color: lidah })); }

    // mata melotot dengan bola hitam yang bergulir
    this.mata = M.mata.map((d) => {
      const g = new T.Group(); g.position.set(d.x, d.y, d.z); K.add(g);
      bulat(g, d.r, d.r * 1.06, d.r * 0.92, 0, 0, 0, PUTIH); const p = bulat(g, d.p, d.p, d.p * 0.5, 0, 0, d.r * 0.92, HITAM_DEPAN, false);
      let tangkai = null; if (d.tangkai) { tangkai = new Selang(() => 0.05, () => kulit, 7, 7); K.add(tangkai.mesh); }
      const kelopak = new T.Mesh(new T.SphereGeometry(1, 14, 8, 0, 6.29, 0, 1.3), bahan); kelopak.scale.setScalar(d.r * 1.08); g.add(kelopak);
      return { g, p, d, tangkai, kelopak };
    });
    const puncak = M.profil[M.profil.length - 1][1], topi = buatTopi(f.topi), lt = M.profil[M.profil.length - 2][0];
    topi.position.set(0, puncak - 0.03 + ([1, 2, 3].includes(f.topi) ? M.naik || 0 : 0), -0.03); topi.rotation.z = f.topi ? 0.16 : 0; topi.scale.setScalar(0.8 + lt * 0.7); K.add(topi);
    this.tinggi = 1.22 + this.TB + M.leher + Math.max(puncak + 0.4, ...M.mata.map(d => d.y + d.r + 0.1));

    // Bagian yang kaku dilebur: mulut, tiap mata, lalu sisa kepala dengan topinya.
    lebur(this.mulut);
    for (const m of this.mata) lebur(m.g, [m.kelopak]);
    lebur(K, [this.mulut, ...this.mata.map(m => m.g), this.ujung, this.ujungLidah].filter(Boolean));
    if (this.ujung) this.ujung = this.kecilkan(this.ujung); if (this.ujungLidah) this.ujungLidah = this.kecilkan(this.ujungLidah);
    this.pinggul = this.kecilkan(this.pinggul);

    // tangan mulur dengan telapak besar, kaki kurus dengan telapak bebek
    this.lengan = [0, 1].map(() => new Selang(t => t < 0.3 ? 0.125 - t * 0.05 : 0.05, t => t < 0.3 ? baju : kulit, 10));
    this.kaki = [0, 1].map(() => new Selang(t => t < 0.45 ? 0.16 : 0.055, t => t < 0.45 ? celana : kulit, 10));
    this.telapak = [0, 1].map((i) => { const g = new T.Group(); this.tubuh.add(g); bulat(g, 0.12, 0.12, 0.1, 0, 0, 0); for (let n = -1; n <= 1; n++) bulat(g, 0.045, 0.09, 0.045, n * 0.085, -0.125 + Math.abs(n) * 0.03, 0.01); bulat(g, 0.045, 0.075, 0.045, (i ? -1 : 1) * 0.13, -0.01, 0.03); return g; });
    this.tapak = [0, 1].map((i) => { const g = new T.Group(); this.tubuh.add(g); bulat(g, 0.125, 0.07, 0.25, 0, 0, 0.09); for (let n = -1; n <= 1; n++) bulat(g, 0.055, 0.055, 0.06, n * 0.085, 0, 0.33 - Math.abs(n) * 0.035); return g; });
    for (const g of [...this.telapak, ...this.tapak]) lebur(g);
    for (const s of [...this.lengan, ...this.kaki]) this.tubuh.add(s.mesh);
  }

  // Satu bola bergaris dijadikan satu mesh di dalam wadah yang bisa digeser.
  kecilkan(m) { const w = new T.Group(); w.position.copy(m.position); m.parent.add(w); w.attach(m); lebur(w); return w; }

  // d: { x, z, vx, vz, sudut, pusing, hidup, mati, waktuMati (detik sejak kalah), joget }
  gerakkan(d, dt) {
    dt = Math.min(dt, 0.05); this.jam += dt;
    const s = this.s, j = this.jam, M = this.M, belah = !d.hidup && d.mati === 'gunting' ? Math.min(1, d.waktuMati / 0.45) : 0, laju = belah ? 4.5 : Math.hypot(d.vx, d.vz);
    const lari = Math.min(1, laju / 5), jahit = !d.hidup && d.mati === 'jahit', rata = !d.hidup && !jahit && d.mati !== 'gunting';
    this.akar.position.set(d.x, 0, d.z); this.akar.rotation.y = d.sudut;
    // kena gunting: jatuh ke lantai, badan duduk melongo, kakinya lari sendiri
    if (belah) { this.akar.position.set(d.x, Math.sin(belah * Math.PI) * 0.9 - 1.2 * belah, d.z + (8.9 - d.z) * belah); this.akar.rotation.y = d.sudut * (1 - belah); }
    this.fase += dt * (laju > 0.3 ? 5 + laju * 1.5 : 0);
    const f = this.fase, si = Math.sin(d.sudut), co = Math.cos(d.sudut);
    const maju = d.vx * si + d.vz * co, samping = d.vx * co - d.vz * si;
    const pusing = d.pusing > 0 && d.hidup;
    if (this.dorongSisa > 0) this.dorongSisa -= dt;
    const dor = Math.max(0, this.dorongSisa) / 0.28;
    // Slengkat: jongkok, satu kaki lurus, badan berputar sekali. Korban rebah telentang lalu bangun.
    if (this.sapuSisa > 0) this.sapuSisa -= dt;
    const sapuU = 1 - Math.max(0, this.sapuSisa || 0) / 0.45, sapu = rata || sapuU >= 1 ? 0 : Math.min(1, Math.sin(sapuU * Math.PI) * 1.7);
    const jatuh = jahit || (!rata && !d.joget && d.jatuh > ATUR.BANGUN);
    this.rebah = rata ? 0 : Math.max(0, Math.min(1, (this.rebah || 0) + dt * (jatuh ? 4.5 : -2.6)));
    const rb = this.rebah * this.rebah * (3 - 2 * this.rebah);

    // Badan sempoyongan, kepala tertinggal di belakang seperti pegas kendur.
    const oleng = d.joget ? 0 : 1 - lari * 0.4;
    pegas(s, 'mx', maju * 0.06 + Math.sin(j * 1.7) * 0.1 * oleng + (pusing ? -0.65 : 0) + dor * 0.5, 46, 4.4, dt);
    pegas(s, 'mz', -samping * 0.06 + Math.sin(j * 1.15 + 1) * 0.19 * oleng + Math.sin(f) * 0.2 * lari, 46, 4.4, dt);
    pegas(s, 'kx', -s.mx * 0.8 - s.mxv * 0.16 + (d.joget ? Math.sin(j * 12) * 0.35 : 0), 60, 3.6, dt); pegas(s, 'kz', -s.mz * 0.9 - s.mzv * 0.16 + Math.sin(f + 1) * 0.22 * lari, 60, 3.6, dt);
    pegas(s, 'nx', s.kzv * 0.05 + s.mzv * 0.05, 90, 4, dt); pegas(s, 'nz', s.kxv * 0.05 + s.mxv * 0.05 + lari * 0.1, 90, 4, dt);
    pegas(s, 'px', -(s.kzv + s.mzv) * 0.35 + Math.sin(j * 0.8) * 0.4, 70, 3, dt); pegas(s, 'py', -0.45 + (s.kxv + s.mxv) * 0.35 + Math.cos(f * 2) * 0.5 * lari, 70, 3, dt);
    const joget = d.joget ? Math.abs(Math.sin(j * 6)) : 0;
    const pantul = Math.abs(Math.cos(f)) * 0.13 * lari + joget * 0.2;
    const yP = 1.1 + pantul - (pusing ? 0.2 : 0) + Math.sin(j * 2.2) * 0.025 * oleng - sapu * 0.5, gx = d.joget ? Math.sin(j * 6) * 0.26 : Math.sin(f) * 0.09 * lari;
    const bx = -0.75 * belah, kx = 0.75 * belah + (belah ? Math.sin(j * 2.3) * 0.25 : 0);
    this.pinggul.position.set(gx + kx, yP, 0);
    this.badan.position.set(gx + bx, yP + 0.08 - (yP - 0.05) * belah, 0); if (rata) this.badan.rotation.set(0, 0, 0); else this.badan.rotation.set(s.mx, d.joget ? Math.sin(j * 3) * 0.7 : Math.sin(f) * 0.32 * lari, s.mz); this.badan.updateMatrix();

    // leher melengkung ke arah kepala terlempar
    const L = M.leher, y0 = this.TB - 0.04, ulur = 1 + (d.joget ? Math.sin(j * 12) * 0.25 : pantul * 1.2) + (pusing ? 0.35 : 0);
    const hx = -s.kz * (0.1 + L * 0.75) + (L > 0.5 ? Math.sin(j * 2.6) * 0.1 : 0), hz = s.kx * (0.1 + L * 0.75) + lari * L * 0.3;
    this.kepala.position.set(hx, y0 + 0.05 + L * ulur, hz);
    A.set(0, y0 - 0.06, 0); B.set(-hx * 0.5, y0 + L * 0.55, -hz * 0.4); C.set(hx, y0 + 0.12 + L * ulur, hz); this.leher.atur(A, B, C);
    if (rata) this.kepala.rotation.set(0, 0, 0); else this.kepala.rotation.set(s.kx * 0.9 + (lari * L * 0.25), Math.sin(j * 0.9) * 0.25, s.kz * 0.9 + Math.sin(j * 1.3) * 0.08);

    const gaya = M.lari;
    for (let i = 0; i < 2; i++) {
      const sisi = i ? 1 : -1, g = f + (i ? Math.PI : 0);
      // kaki: lutut bebek mekar ke samping
      A.set(gx + kx + sisi * 0.13, yP - 0.03, 0);
      const ang = d.joget ? Math.max(0, Math.sin(j * 6) * sisi) * 0.5 : Math.max(0, Math.cos(g)) * 0.46 * lari;
      C.set(sisi * (0.2 + (1 - lari) * 0.07) + (d.joget ? gx * 0.4 : 0), 0.08 + ang + (pusing && i ? 0.5 : 0), Math.sin(g) * 0.66 * lari * Math.sign(maju || 1) + (pusing && i ? 0.4 : 0));
      if (sapu && i) C.lerp(D.set(1.4, 0.14, 0.1), sapu);
      C.x += kx;
      if (rb) C.lerp(D.set(sisi * 0.38, 0.3 + Math.cos(j * 13 + i * 3) * 0.14, 0.55 + Math.sin(j * 13 + i * 3) * 0.4), rb);   // menendang udara
      B.addVectors(A, C).multiplyScalar(0.5); B.z += 0.12 + ang * 1.1; B.x += sisi * (0.22 + ang * 0.4);
      this.kaki[i].atur(A, B, C); this.tapak[i].position.set(C.x, C.y - 0.01, C.z); this.tapak[i].rotation.set(-ang * 0.7 + Math.max(0, -Math.cos(g)) * 0.2 * lari, sisi * 0.35, 0);

      // tangan: tiap muka punya cara lari sendiri
      A.set(sisi * 0.2 * M.perut[0], this.TB * 0.82, 0).applyMatrix4(this.badan.matrix);
      const yB = A.y;
      C.set(sisi * (0.62 + Math.sin(j * 1.9 + i) * 0.08) - s.mz * 0.5, yB - 0.95 + Math.sin(j * 2.1 + i * 2) * 0.07, 0.12 - s.mx * 0.5);   // menjuntai
      if (gaya === 0) D.set(sisi * (0.45 + Math.sin(j * 15 + i * 2) * 0.35), yB + 0.75 + Math.sin(j * 19 + i * 3) * 0.3, Math.cos(j * 13 + i) * 0.3);  // balon tiup
      else if (gaya === 1) D.set(sisi * 0.5, yB + 0.05 + Math.sin(j * 24) * 0.12, -0.85);            // ninja
      else if (gaya === 2) D.set(sisi * 0.24, yB + 0.08 + Math.sin(g * 2) * 0.22, 1.0);              // mayat hidup
      else D.set(sisi * (0.95 - Math.abs(Math.sin(f * 2)) * 0.12), yB + Math.sin(f * 2) * 0.62, 0);   // mengepak
      C.lerp(D, lari);
      if (pusing) C.set(sisi * 0.8, yB + 0.4 + Math.sin(j * 26 + i * 2) * 0.5, 0.35);
      if (d.joget) C.set(sisi * (0.45 + Math.sin(j * 12 + i * 2) * 0.35) + gx, yB + 0.75 + Math.sin(j * 12 + i * 3) * 0.35, 0.15);
      if (rb) C.lerp(D.set(sisi * (0.85 + Math.sin(j * 17 + i * 2) * 0.12), yB + 0.25 + Math.sin(j * 15 + i * 2) * 0.35, 0.35), rb);
      if (dor > 0) C.lerp(D.set(sisi * 0.17, yB - 0.05, 1.5), Math.min(1, dor * 1.8));
      if (belah) C.set(sisi * (0.7 + Math.sin(j * 9 + i * 2) * 0.12) + bx, yB + 0.35 + Math.sin(j * 11 + i * 2.5) * 0.4, 0.3);
      if (!this.siapTangan) this.tangan[i].copy(C); this.tangan[i].lerp(C, 1 - Math.exp(-(dor > 0 ? 34 : 16) * dt));
      const H = this.tangan[i]; B.addVectors(A, H).multiplyScalar(0.5); B.x += sisi * (0.28 - dor * 0.2); B.y += (H.y - A.y) * -0.25 - 0.08; B.z -= 0.12;
      this.lengan[i].atur(A, B, H); this.telapak[i].position.copy(H);
      V1.subVectors(H, B); this.telapak[i].rotation.set(Math.atan2(-V1.z, Math.hypot(V1.x, V1.y)) * (V1.y > 0 ? -1 : 1), 0, Math.atan2(V1.x, -V1.y));
    }
    this.siapTangan = true;

    // hidung dan lidah terayun
    const e = this.lidah ? 0.2 + lari * 0.22 + (pusing || rata ? 0.2 : 0) : 0;
    if (this.belalai) { A.set(0, M.hy, M.hz - 0.08); B.set(s.nx * 0.4, M.hy + 0.06, M.hz + 0.26); C.set(clampN(s.nx * 2.2, 0.35), M.hy - 0.24 + lari * 0.16, M.hz + 0.27 + clampN(s.nz, 0.3)); this.belalai.atur(A, B, C); this.ujung.position.copy(C); }
    if (this.lidah) { A.set(0.03, M.my, M.mz - 0.05); B.set(0.04, M.my + 0.02, M.mz + 0.18); C.set(0.05 + clampN(s.nx * 2.4, 0.35), M.my - e + Math.abs(Math.sin(f)) * 0.22 * lari, M.mz + 0.12 - lari * 0.02); this.lidah.atur(A, B, C); this.ujungLidah.position.copy(C); }

    // kalah: gepeng, matanya tetap bulat dan menonjol
    let ty = 1, tx = 1;
    if (!d.hidup && d.mati === 'gepeng') { const w = d.waktuMati, u = Math.exp(-w * 5) * Math.sin(w * 26) * 0.12; ty = 0.045 + Math.max(0, u * 0.5); tx = 1.6 + u; }
    this.bayang.scale.setScalar(rata ? 0.01 : 1 - pantul * 0.8);
    this.tubuh.scale.set(tx, ty, tx); this.tubuh.position.set(0, ty < 0.5 ? 0.03 : rb * (jahit ? 0.34 : 0.42) + Math.sin(rb * Math.PI) * (jatuh ? 0.45 : 0.1), rb * 1.1);
    this.tubuh.rotation.set(-rb * 1.5, sapu ? sapuU * Math.PI * 2 : 0, 0);

    // kejahit: telentang meronta di bawah tiga jahitan benang merah
    if (jahit && !this.benang) {
      this.benang = new T.Group(); this.akar.add(this.benang); const merah = new T.Color('#e2452f');
      for (const [a, b] of [[-0.5, 0], [0, -0.5], [-0.95, -0.95]]) { const s = new Selang(() => 0.065, () => merah, 10); s.atur(A.set(-0.7, 0, a), B.set(0, 2.45, (a + b) / 2), C.set(0.7, 0, b)); this.benang.add(s.mesh); }
    }
    if (this.benang) this.benang.visible = jahit && d.waktuMati > 0.18;
    const kaget = pusing || rata || belah > 0 || rb > 0.3, jauh = Math.hypot(s.px, s.py), batas = jauh > 1 ? 1 / jauh : 1;
    this.mata.forEach((m, n) => {
      const r = m.d.r, tahan = Math.max(0, r * 0.92 - m.d.p) * 0.72, balik = n && !kaget ? 0.55 : 1;
      let x = s.px * batas * tahan * balik, y = s.py * batas * tahan * balik;
      if (kaget) { const q = j * (n ? -13 : 15); x = Math.cos(q) * tahan; y = Math.sin(q) * tahan; }
      m.p.position.set(x, y, Math.sqrt(Math.max(0.01, 1 - (x * x + y * y) / (r * r))) * r * 0.92);
      if (rata) m.p.position.set(x, Math.sqrt(Math.max(0.01, 1 - (x * x + y * y) / (r * r))) * r * 1.03, -y);
      m.g.position.set(m.d.x, m.d.y, m.d.z);
      if (m.tangkai) { m.g.position.x += clampN(-s.kz * 0.5 + s.nx * 1.5, 0.3); m.g.position.z += clampN(s.kx * 0.5, 0.3); m.g.position.y += Math.sin(j * 3 + n * 2) * 0.05 + pantul * 0.8; A.set(m.d.x * 0.5, 0.36, 0.02); B.set(m.d.x * 0.4, m.d.y * 0.8, 0.02); this.mata[n].tangkai.atur(A, B, m.g.position); }
      const b = kaget ? 1.25 : 1; if (rata) m.g.scale.set(b, b * tx / ty, b); else m.g.scale.setScalar(b);
      const kedip = ((j + n * 0.13) % 3.1) < 0.12;
      m.kelopak.visible = !kaget; m.kelopak.rotation.x = kedip ? 0.8 : n ? -0.75 : -0.3;
    });
    const buka = kaget || d.joget; this.mulut.scale.set(1, buka ? 1.7 : 1 + dor * 0.6, 1);
  }
  dorong() { this.dorongSisa = 0.28; }
  slengkat() { this.sapuSisa = 0.45; }
  buang() { this.akar.removeFromParent(); this.benang?.traverse(o => o.geometry?.dispose()); this.tubuh.traverse(o => { if (o.isMesh && o.geometry !== bola) o.geometry.dispose(); }); }
}
const clampN = (v, n) => Math.max(-n, Math.min(n, v));
const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), D = new T.Vector3();
const HITAM_DEPAN = new T.MeshBasicMaterial({ color: TINTA }), PUTIH = kartun({ color: '#fffaf0' });
