// Karakter: buruh pabrik kurus dan lentur. Semua bentuk dan gerakan dibuat dari kode.
import * as T from '../pustaka/three.module.min.js';

export const KULIT = ['#7fd858', '#ff9a3d', '#9a6cf5', '#ff7fb0', '#45a6ff', '#c9dbe6', '#f4574a', '#36cdb6'];
export const BAJU = ['#f5f0e4', '#e2452f', '#1f56c4', '#17786f', '#f3b01c', '#2a2438'];
export const TOPI = ['Jambul', 'Caping', 'Helm proyek', 'Ember', 'Gulungan benang', 'Peci'];
const TINTA = '#1d1630';

const tangga = new T.DataTexture(new Uint8Array([120, 195, 255]), 3, 1, T.RedFormat);
tangga.minFilter = tangga.magFilter = T.NearestFilter; tangga.needsUpdate = true;
export const kartun = (o) => new T.MeshToonMaterial({ gradientMap: tangga, ...o });

const bahanGaris = (tebal) => {
  const m = new T.MeshBasicMaterial({ color: TINTA, side: T.BackSide });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += normalize(normal) * ${tebal.toFixed(3)};`); };
  m.customProgramCacheKey = () => 'garis' + tebal;
  return m;
};
const garisOrang = bahanGaris(0.028), garisBenda = bahanGaris(0.05);
export function beriGaris(mesh, benda = false) {
  const g = new T.Mesh(mesh.geometry, benda ? garisBenda : garisOrang);
  g.frustumCulled = mesh.frustumCulled; mesh.add(g); return mesh;
}

// Tangan dan kaki: selang yang melengkung mengikuti tiga titik.
class Selang {
  constructor(tebal, warna, r = 9, k = 8) {
    this.r = r; this.k = k; this.tebal = tebal;
    const n = (r + 1) * (k + 1), g = this.g = new T.BufferGeometry(), idx = [], w = new Float32Array(n * 3);
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3);
    for (let i = 0; i <= r; i++) for (let j = 0; j <= k; j++) {
      const c = warna(i / r); w.set([c.r, c.g, c.b], (i * (k + 1) + j) * 3);
      if (i < r && j < k) { const a = i * (k + 1) + j, b = a + k + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    g.setIndex(idx);
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(this.nor, 3));
    g.setAttribute('color', new T.BufferAttribute(w, 3));
    this.mesh = new T.Mesh(g, kartun({ vertexColors: true })); this.mesh.frustumCulled = false; this.mesh.castShadow = true;
    beriGaris(this.mesh);
  }
  atur(a, b, c) {
    const { r, k, pos, nor } = this; let q = 0;
    for (let i = 0; i <= r; i++) {
      const t = i / r, u = 1 - t, R = this.tebal(t);
      const x = u * u * a.x + 2 * u * t * b.x + t * t * c.x, y = u * u * a.y + 2 * u * t * b.y + t * t * c.y, z = u * u * a.z + 2 * u * t * b.z + t * t * c.z;
      V1.set(u * (b.x - a.x) + t * (c.x - b.x), u * (b.y - a.y) + t * (c.y - b.y), u * (b.z - a.z) + t * (c.z - b.z)).normalize();
      V2.set(0.31, 0.22, 0.92).cross(V1).normalize(); V3.crossVectors(V1, V2);
      for (let j = 0; j <= k; j++) {
        const s = j / k * Math.PI * 2, co = Math.cos(s), si = Math.sin(s);
        const nx = V2.x * co + V3.x * si, ny = V2.y * co + V3.y * si, nz = V2.z * co + V3.z * si;
        nor[q] = nx; nor[q + 1] = ny; nor[q + 2] = nz; pos[q] = x + nx * R; pos[q + 1] = y + ny * R; pos[q + 2] = z + nz * R; q += 3;
      }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3();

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
  return g;
}

const bola = new T.SphereGeometry(1, 14, 10);
const pegas = (o, n, tujuan, k, r, dt) => { const v = n + 'v'; o[v] += ((tujuan - o[n]) * k - o[v] * r) * dt; o[n] += o[v] * dt; };

export class Orang {
  constructor(f) {
    this.akar = new T.Group(); this.tubuh = new T.Group(); this.akar.add(this.tubuh);
    this.fase = Math.random() * 6; this.jam = Math.random() * 9; this.kunci = '';
    this.s = { mx: 0, mxv: 0, mz: 0, mzv: 0, kx: 0, kxv: 0, kz: 0, kzv: 0, gp: 1, gpv: 0, tg: 0, tgv: 0 };
    this.tangan = [new T.Vector3(), new T.Vector3()]; this.siapTangan = false; this.dorongSisa = 0; this.lx = this.lz = 0;
    this.dandani(f);
  }

  dandani(f) {
    const kunci = [f.kulit, f.topi, f.baju, f.nomor].join();
    if (kunci === this.kunci) return; this.kunci = kunci;
    this.tubuh.traverse(o => { if (o.isMesh && o.geometry !== bola) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); });
    this.tubuh.clear();
    const kulit = new T.Color(KULIT[f.kulit]), baju = new T.Color(BAJU[f.baju]), celana = new T.Color(f.baju === 5 ? '#e2452f' : '#2f3f63');
    const bahan = kartun({ color: kulit });
    const bulat = (induk, sx, sy, sz, x, y, z, b = bahan, garis = true) => { const m = new T.Mesh(bola, b); m.scale.set(sx, sy, sz); m.position.set(x, y, z); induk.add(m); if (garis) { const g = new T.Mesh(bola, HITAM); g.scale.set(1 + 0.028 / sx, 1 + 0.028 / sy, 1 + 0.028 / sz); m.add(g); } m.castShadow = garis; return m; };

    // badan
    this.badan = new T.Group(); this.tubuh.add(this.badan);
    const profil = [[0.001, -0.1], [0.2, -0.09], [0.25, 0], [0.235, 0.2], [0.25, 0.42], [0.27, 0.56], [0.2, 0.68], [0.1, 0.73], [0.001, 0.74]].map(p => new T.Vector2(p[0], p[1]));
    const torso = new T.Mesh(new T.LatheGeometry(profil, 22, Math.PI / 2), kartun({ map: kainBaju(BAJU[f.baju], f.nomor) }));
    torso.scale.z = 0.82; torso.castShadow = true; beriGaris(torso); this.badan.add(torso);
    this.pinggul = bulat(this.tubuh, 0.255, 0.17, 0.22, 0, 1.14, 0, kartun({ color: celana }));

    // kepala
    this.kepala = new T.Group(); this.kepala.position.set(0, 0.72, 0); this.badan.add(this.kepala);
    const leher = beriGaris(new T.Mesh(new T.CylinderGeometry(0.085, 0.1, 0.24, 10), bahan)); leher.position.y = 0.06; this.kepala.add(leher);
    const muka = [[0.001, 0], [0.17, 0.02], [0.27, 0.12], [0.285, 0.24], [0.25, 0.4], [0.235, 0.52], [0.2, 0.64], [0.11, 0.72], [0.001, 0.74]].map(p => new T.Vector2(p[0], p[1]));
    const wajah = beriGaris(new T.Mesh(new T.LatheGeometry(muka, 20), bahan)); wajah.position.y = 0.13; wajah.castShadow = true; this.kepala.add(wajah);
    bulat(this.kepala, 0.075, 0.1, 0.05, 0.28, 0.5, -0.02); bulat(this.kepala, 0.075, 0.1, 0.05, -0.28, 0.5, -0.02);
    bulat(this.kepala, 0.085, 0.075, 0.12, 0, 0.45, 0.31);                                       // hidung
    this.mulut = bulat(this.kepala, 0.12, 0.028, 0.05, 0.02, 0.28, 0.262, kartun({ color: '#5a1730' }), false);
    this.mata = [-1, 1].map(s => {
      const g = new T.Group(); g.position.set(s * 0.115, 0.6, 0.2); this.kepala.add(g);
      bulat(g, 0.115, 0.13, 0.1, 0, 0, 0, PUTIH); const p = bulat(g, 0.036, 0.042, 0.02, -s * 0.02, -0.015, 0.098, HITAM_DEPAN, false);
      const kelopak = new T.Mesh(new T.SphereGeometry(1, 14, 8, 0, 6.29, 0, 1.35), bahan); kelopak.scale.set(0.125, 0.14, 0.112); g.add(kelopak);
      return { g, p, kelopak, s };
    });
    const topi = buatTopi(f.topi); topi.position.set(0, 0.83, -0.02); topi.rotation.z = f.topi ? 0.1 : 0; this.kepala.add(topi);

    // tangan dan kaki
    this.lengan = [0, 1].map(() => new Selang(t => t < 0.38 ? 0.1 - t * 0.02 : 0.062, t => t < 0.38 ? baju : kulit));
    this.kaki = [0, 1].map(() => new Selang(t => t < 0.42 ? 0.135 : 0.075, t => t < 0.42 ? celana : kulit));
    this.telapak = [0, 1].map(() => bulat(this.tubuh, 0.085, 0.085, 0.085, 0, 0, 0));
    this.tapak = [0, 1].map(() => bulat(this.tubuh, 0.095, 0.065, 0.175, 0, 0, 0));
    for (const s of [...this.lengan, ...this.kaki]) this.tubuh.add(s.mesh);
  }

  // d: { x, z, vx, vz, sudut, pusing, hidup, mati, waktuMati (detik sejak kalah), joget }
  gerakkan(d, dt) {
    dt = Math.min(dt, 0.05); this.jam += dt;
    const s = this.s, j = this.jam, laju = Math.hypot(d.vx, d.vz), lari = Math.min(1, laju / 5);
    this.akar.position.set(d.x, 0, d.z); this.akar.rotation.y = d.sudut;
    this.fase += dt * (laju > 0.3 ? 5 + laju * 1.35 : 0);
    const f = this.fase, si = Math.sin(d.sudut), co = Math.cos(d.sudut);
    const maju = d.vx * si + d.vz * co, samping = d.vx * co - d.vz * si;
    const pusing = d.pusing > 0 && d.hidup;
    if (this.dorongSisa > 0) this.dorongSisa -= dt;
    const dor = Math.max(0, this.dorongSisa) / 0.28;

    // Badan sempoyongan: miring mengejar arah gerak seperti pegas yang kurang kencang.
    const oleng = d.joget ? 0 : 1 - lari * 0.45;
    pegas(s, 'mx', maju * 0.055 + Math.sin(j * 1.7) * 0.07 * oleng + (pusing ? -0.5 : 0) + dor * 0.4, 46, 5, dt);
    pegas(s, 'mz', -samping * 0.05 + Math.sin(j * 1.15 + 1) * 0.12 * oleng + Math.sin(f) * 0.13 * lari, 46, 5, dt);
    pegas(s, 'kx', -s.mx * 0.7 - s.mxv * 0.09, 70, 5, dt); pegas(s, 'kz', -s.mz * 0.8 - s.mzv * 0.1, 70, 5, dt);
    const joget = d.joget ? Math.abs(Math.sin(j * 6)) : 0;
    const pantul = Math.abs(Math.cos(f)) * 0.07 * lari + joget * 0.16;
    const yP = 1.14 + pantul - (pusing ? 0.12 : 0), gx = d.joget ? Math.sin(j * 6) * 0.14 : Math.sin(f) * 0.05 * lari;
    this.pinggul.position.set(gx, yP, 0);
    this.badan.position.set(gx, yP + 0.08, 0); this.badan.rotation.set(s.mx, d.joget ? Math.sin(j * 3) * 0.5 : Math.sin(f) * 0.2 * lari, s.mz); this.badan.updateMatrix();
    this.kepala.rotation.set(s.kx + (d.joget ? Math.sin(j * 12) * 0.12 : 0), Math.sin(j * 0.9) * 0.15, s.kz);

    for (let i = 0; i < 2; i++) {
      const sisi = i ? 1 : -1, g = f + (i ? Math.PI : 0);
      // kaki
      A.set(gx + sisi * 0.12, yP - 0.03, 0);
      const ang = d.joget ? Math.max(0, Math.sin(j * 6) * sisi) * 0.35 : Math.max(0, Math.cos(g)) * 0.3 * lari;
      C.set(sisi * (0.17 + (1 - lari) * 0.05) + (d.joget ? gx * 0.4 : 0), 0.08 + ang + (pusing && i ? 0.35 : 0), Math.sin(g) * 0.5 * lari * Math.sign(maju || 1) + (pusing && i ? 0.35 : 0));
      B.addVectors(A, C).multiplyScalar(0.5); B.z += 0.16 + ang * 0.9; B.x += sisi * 0.1;
      this.kaki[i].atur(A, B, C); this.tapak[i].position.set(C.x, C.y - 0.01, C.z + 0.07); this.tapak[i].rotation.x = ang * 1.2;
      // tangan: melebar mencari keseimbangan
      A.set(sisi * 0.23, 0.6, 0).applyMatrix4(this.badan.matrix);
      const kepak = Math.sin(j * (pusing ? 22 : 2.1) + i * 2) * (pusing ? 0.35 : 0.1);
      C.set(sisi * (0.72 + 0.08 * lari), yP + 0.3 + kepak - s.mz * sisi * 0.9 + lari * 0.12, -Math.sin(g) * 0.42 * lari + 0.08);
      if (d.joget) C.set(sisi * 0.5 + gx, yP + 1.25 + Math.sin(j * 12 + i * 3) * 0.18, 0.1);
      if (dor > 0) C.lerp(D.set(sisi * 0.16, yP + 0.55, 0.95), Math.min(1, dor * 1.8));
      if (!this.siapTangan) this.tangan[i].copy(C); this.tangan[i].lerp(C, 1 - Math.exp(-(dor > 0 ? 34 : 15) * dt));
      const T1 = this.tangan[i]; B.addVectors(A, T1).multiplyScalar(0.5); B.y -= d.joget ? 0 : 0.12; B.x += sisi * (d.joget ? 0.2 : 0.04); B.z -= 0.06;
      this.lengan[i].atur(A, B, T1); this.telapak[i].position.copy(T1);
    }
    this.siapTangan = true;

    // mata: kelopak malas, kedip, melotot saat kaget
    const kedip = (j % 3.4) < 0.12, lebar = pusing || !d.hidup;
    for (const m of this.mata) {
      m.kelopak.rotation.x = lebar ? -1.25 : kedip ? 0.75 : -0.42 + m.s * 0.16;
      m.p.position.x = -m.s * 0.02 + (lebar ? Math.cos(j * 14 + m.s) * 0.035 : Math.sin(j * 0.8) * 0.03);
      m.p.position.y = -0.015 + (lebar ? Math.sin(j * 14 + m.s) * 0.035 : 0);
    }
    this.mulut.scale.y = lebar || d.joget ? 0.09 : 0.028 + dor * 0.05;

    // kalah: gepeng lalu bergetar seperti stiker
    let ty = 1, tx = 1;
    if (!d.hidup && d.mati === 'gepeng') {
      const w = d.waktuMati, e = Math.exp(-w * 5) * Math.sin(w * 26) * 0.12;
      ty = 0.045 + Math.max(0, e * 0.5); tx = 1.75 + e;
    }
    this.tubuh.scale.set(tx, ty, tx); this.tubuh.position.y = ty < 0.5 ? 0.03 : 0;
  }
  dorong() { this.dorongSisa = 0.28; }
  buang() { this.akar.removeFromParent(); this.tubuh.traverse(o => { if (o.isMesh && o.geometry !== bola) o.geometry.dispose(); }); }
}
const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), D = new T.Vector3();
const HITAM = new T.MeshBasicMaterial({ color: TINTA, side: T.BackSide }), HITAM_DEPAN = new T.MeshBasicMaterial({ color: TINTA }), PUTIH = kartun({ color: '#fffaf0' });
