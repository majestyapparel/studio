// Menyatukan banyak bentuk kecil menjadi satu supaya ringan di HP.
// Garis tepi ikut disatukan: salinan bentuk yang digembungkan, dibalik, dan diwarnai tinta.
import * as T from '../pustaka/three.module.min.js';

const TINTA = new T.Color('#120d20');
const tangga = new T.DataTexture(new Uint8Array([120, 195, 255]), 3, 1, T.RedFormat);
tangga.minFilter = tangga.magFilter = T.NearestFilter; tangga.needsUpdate = true;
export const kartun = (o) => new T.MeshToonMaterial({ gradientMap: tangga, ...o });
export const bahanSatu = kartun({ vertexColors: true });

const bahanGaris = new Map();
function garis(tebal) {
  if (!bahanGaris.has(tebal)) {
    const m = new T.MeshBasicMaterial({ color: '#1d1630', side: T.BackSide }); m.userData.tebal = tebal;
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += normalize(normal) * ${tebal.toFixed(3)};`); };
    m.customProgramCacheKey = () => 'garis' + tebal; bahanGaris.set(tebal, m);
  }
  return bahanGaris.get(tebal);
}
export function beriGaris(mesh, benda = false) {
  const g = new T.Mesh(mesh.geometry, garis(benda ? 0.05 : 0.028)); g.userData.garis = true;
  g.frustumCulled = mesh.frustumCulled; mesh.add(g); return mesh;
}

// Semua mesh berwarna polos di dalam `grup` dilebur jadi satu mesh. Yang bertekstur atau
// masuk daftar `kecuali` dibiarkan, karena masih harus bergerak atau berganti sendiri.
export function lebur(grup, kecuali = []) {
  grup.updateMatrixWorld(true);
  const balik = grup.matrixWorld.clone().invert(), M = new T.Matrix4(), N = new T.Matrix3(), v = new T.Vector3(), n = new T.Vector3();
  const pos = [], nor = [], war = [], idx = [], buang = [];
  const kunjungi = (o) => {
    if (kecuali.includes(o)) return;
    if (o.isMesh && !o.userData.garis && o.material.isMeshToonMaterial && !o.material.map && !o.material.vertexColors && !o.userData.lebur) {
      const tepi = o.children.find(c => c.userData.garis), g = o.geometry, P = g.attributes.position, R = g.attributes.normal, c = o.material.color;
      M.multiplyMatrices(balik, o.matrixWorld); N.getNormalMatrix(M);
      for (const lapis of tepi ? [0, 1] : [0]) {
        const awal = pos.length / 3, t = lapis ? tepi.material.userData.tebal : 0, w = lapis ? TINTA : c;
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); n.fromBufferAttribute(R, i).applyMatrix3(N).normalize(); v.addScaledVector(n, t); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); war.push(w.r, w.g, w.b); }
        const J = g.index ? g.index.count : P.count, a = (i) => awal + (g.index ? g.index.getX(i) : i);
        for (let i = 0; i < J; i += 3) lapis ? idx.push(a(i), a(i + 2), a(i + 1)) : idx.push(a(i), a(i + 1), a(i + 2));
      }
      buang.push(o);
    }
    for (const c of o.children) kunjungi(c);
  };
  kunjungi(grup);
  if (!buang.length) return null;
  for (const o of buang) { for (const c of [...o.children]) if (!c.userData.garis && !buang.includes(c)) grup.attach(c); if (o !== grup) o.removeFromParent(); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(war, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, bahanSatu); m.userData.lebur = true; m.castShadow = true; grup.add(m); return m;
}

// Selang lentur untuk tangan, kaki, leher, hidung, dan lidah. Garis tepinya di mesh yang sama.
const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3();
export class Selang {
  constructor(tebal, warna, r = 8, k = 7) {
    this.r = r; this.k = k; this.R = Array.from({ length: r + 1 }, (_, i) => tebal(i / r));
    this.cos = Array.from({ length: k + 1 }, (_, j) => Math.cos(j / k * Math.PI * 2)); this.sin = Array.from({ length: k + 1 }, (_, j) => Math.sin(j / k * Math.PI * 2));
    const satu = (r + 1) * (k + 1), g = this.g = new T.BufferGeometry(), idx = [], w = new Float32Array(satu * 6); this.satu = satu;
    this.pos = new Float32Array(satu * 6); this.nor = new Float32Array(satu * 6);
    for (let i = 0; i <= r; i++) for (let j = 0; j <= k; j++) {
      const c = warna(i / r), q = i * (k + 1) + j; w.set([c.r, c.g, c.b], q * 3); w.set([TINTA.r, TINTA.g, TINTA.b], (satu + q) * 3);
      if (i < r && j < k) { const a = q, b = a + k + 1, s = satu; idx.push(a, a + 1, b, b, a + 1, b + 1, s + a, s + b, s + a + 1, s + b, s + b + 1, s + a + 1); }
    }
    g.setIndex(idx); g.setAttribute('color', new T.BufferAttribute(w, 3));
    for (const [n, a] of [['position', this.pos], ['normal', this.nor]]) g.setAttribute(n, new T.BufferAttribute(a, 3).setUsage(T.DynamicDrawUsage));
    this.mesh = new T.Mesh(g, bahanSatu); this.mesh.frustumCulled = false; this.mesh.castShadow = true;
  }
  atur(a, b, c) {
    const { r, k, pos, nor, cos, sin } = this; let q = 0, h = this.satu * 3;
    for (let i = 0; i <= r; i++) {
      const t = i / r, u = 1 - t, R = this.R[i], G = R + 0.028;
      const x = u * u * a.x + 2 * u * t * b.x + t * t * c.x, y = u * u * a.y + 2 * u * t * b.y + t * t * c.y, z = u * u * a.z + 2 * u * t * b.z + t * t * c.z;
      V1.set(u * (b.x - a.x) + t * (c.x - b.x), u * (b.y - a.y) + t * (c.y - b.y), u * (b.z - a.z) + t * (c.z - b.z)).normalize();
      V2.set(0.31, 0.22, 0.92).cross(V1).normalize(); V3.crossVectors(V1, V2);
      for (let j = 0; j <= k; j++) {
        const nx = V2.x * cos[j] + V3.x * sin[j], ny = V2.y * cos[j] + V3.y * sin[j], nz = V2.z * cos[j] + V3.z * sin[j];
        nor[q] = nor[h] = nx; nor[q + 1] = nor[h + 1] = ny; nor[q + 2] = nor[h + 2] = nz;
        pos[q] = x + nx * R; pos[q + 1] = y + ny * R; pos[q + 2] = z + nz * R; pos[h] = x + nx * G; pos[h + 1] = y + ny * G; pos[h + 2] = z + nz * G; q += 3; h += 3;
      }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
