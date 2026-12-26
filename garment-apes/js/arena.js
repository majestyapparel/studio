// Gedung pabrik dan arena tiap minigame.
import * as T from '../pustaka/three.module.min.js';
import { kartun, beriGaris, lebur, bahanSatu } from './rakit.js';
import { ATUR, pusatPetak, geserBan, rolZ } from './aturan.js';

const W = { bata: '#b4533b', nat: '#8e3c2d', beton: '#d8b98a', mesin: '#17786f', gelap: '#0e4f4c', kuning: '#ffc233', merah: '#e2452f', krem: '#f3e2bd', tinta: '#1d1630', langit: '#8fd3ea', aman: '#59c94f', bahaya: '#ef4b3a' };

function kanvas(l, t, gambar, ulang) {
  const c = document.createElement('canvas'); c.width = l; c.height = t; gambar(c.getContext('2d'), l, t);
  const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4;
  if (ulang) { x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(...ulang); } return x;
}
const loreng = (ulang) => kanvas(128, 64, (x, l, t) => { x.fillStyle = W.kuning; x.fillRect(0, 0, l, t); x.fillStyle = W.tinta; for (let i = -1; i < 3; i++) { x.beginPath(); x.moveTo(i * 64, t); x.lineTo(i * 64 + 32, t); x.lineTo(i * 64 + 64, 0); x.lineTo(i * 64 + 32, 0); x.fill(); } }, ulang);

export function buatPabrik(scene) {
  scene.background = new T.Color('#f0a35c'); scene.fog = new T.Fog('#f0a35c', 34, 70);
  scene.add(new T.HemisphereLight('#fff4dd', '#a8705a', 1.7));
  const m = new T.DirectionalLight('#fff0d2', 2.3); m.position.set(-7, 17, 9); m.castShadow = true;
  m.shadow.mapSize.set(1024, 1024); Object.assign(m.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 }); m.shadow.bias = -0.0008; m.shadow.normalBias = 0.04;
  scene.add(m);
  const g = new T.Group(); scene.add(g); const putar = [];
  const taruh = (geo, bahan, x, y, z, garis = true) => { const o = new T.Mesh(geo, bahan); o.position.set(x, y, z); o.receiveShadow = true; if (garis) beriGaris(o, true); g.add(o); return o; };

  const lantai = taruh(new T.PlaneGeometry(80, 60), kartun({ map: kanvas(256, 256, (x) => { x.fillStyle = W.beton; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#c39f6c'; x.lineWidth = 5; x.strokeRect(0, 0, 256, 256); x.fillStyle = '#cca974'; for (const [a, b, r] of [[60, 70, 16], [180, 150, 26], [110, 210, 11]]) { x.beginPath(); x.ellipse(a, b, r * 1.6, r, 0.4, 0, 7); x.fill(); } }, [20, 15]) }), 0, -1.2, 0, false);
  lantai.rotation.x = -Math.PI / 2;

  const bata = kanvas(256, 256, (x) => { x.fillStyle = W.nat; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let k = -1; k < 4; k++) { x.fillStyle = ['#b4533b', '#bd5c42', '#a94c36'][(r * 5 + k * 3 + 9) % 3]; x.fillRect(k * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26); } }, [12, 4]);
  taruh(new T.BoxGeometry(64, 18, 1), kartun({ map: bata }), 0, 7.8, -13.5, false);
  for (const x of [-15, -5, 5, 15]) {
    taruh(new T.BoxGeometry(6, 6.4, 0.5), kartun({ color: W.krem }), x, 7, -13);
    taruh(new T.PlaneGeometry(5.2, 5.6), new T.MeshBasicMaterial({ map: kanvas(256, 256, (c) => { const s = c.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, '#57b6e0'); s.addColorStop(1, '#d6f0ea'); c.fillStyle = s; c.fillRect(0, 0, 256, 256); c.fillStyle = '#ffffffcc'; c.beginPath(); c.ellipse(90 + x * 4, 90, 46, 16, 0, 0, 7); c.ellipse(120 + x * 4, 78, 30, 18, 0, 0, 7); c.fill(); c.fillStyle = W.krem; c.fillRect(122, 0, 12, 256); c.fillRect(0, 122, 256, 12); }) }), x, 7, -12.7, false);
  }
  // pipa, gerigi, gulungan kain
  for (const [y, w] of [[2.4, W.mesin], [3, W.merah]]) { const p = taruh(new T.CylinderGeometry(0.22, 0.22, 60, 12), kartun({ color: w }), 0, y, -12.4); p.rotation.z = Math.PI / 2; }
  const gerigi = (r, gigi, w, x, y, z, laju) => {
    const b = new T.Shape(), n = gigi * 4; for (let i = 0; i < n; i++) { const s = i / n * Math.PI * 2, R = i % 4 < 2 ? r : r * 0.8; b[i ? 'lineTo' : 'moveTo'](Math.cos(s) * R, Math.sin(s) * R); }
    const l = new T.Path(); l.absarc(0, 0, r * 0.28, 0, 7); b.holes.push(l);
    const o = taruh(new T.ExtrudeGeometry(b, { depth: 0.5, bevelEnabled: false }), kartun({ color: w }), x, y, z); putar.push([o, laju]);
  };
  gerigi(2.6, 12, W.kuning, -11.5, 2.4, -11.5, 0.35); gerigi(1.7, 9, W.merah, -8.1, 0.6, -11.3, -0.52); gerigi(2.2, 11, W.mesin, 11.4, 2, -11.5, -0.4);
  const kain = ['#ff7fb0', '#45a6ff', '#f7d944', '#9a6cf5', '#36cdb6', '#f4574a'];
  const gulung = (x, y, z, i, tegak) => { const o = taruh(new T.CylinderGeometry(0.62, 0.62, 3.6, 16), kartun({ color: kain[i % 6] }), x, y, z); if (!tegak) o.rotation.x = Math.PI / 2; const t = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 3.9, 10), kartun({ color: W.krem })); o.add(beriGaris(t, true)); };
  [[-10, -0.55, 0], [-11.3, -0.55, 1], [-12.6, -0.55, 2], [-10.65, 0.5, 3], [-11.95, 0.5, 4]].forEach(([x, y, i]) => gulung(x, y, -4, i));
  [[10.2, 0], [11.7, 3], [13.1, 5]].forEach(([x, i]) => gulung(x, 0.6, -6.5, i, true));
  // mesin jahit raksasa di sisi kanan
  const mj = new T.Group(); mj.position.set(11.6, -1.2, 1.6); mj.rotation.y = -0.5; g.add(mj);
  const bg = (geo, w, x, y, z) => { const o = beriGaris(new T.Mesh(geo, kartun({ color: w })), true); o.position.set(x, y, z); mj.add(o); return o; };
  bg(new T.BoxGeometry(5.6, 0.7, 2.2), W.krem, 0, 0.35, 0); bg(new T.BoxGeometry(1.2, 2.8, 1.3), W.gelap, 1.9, 2, 0); bg(new T.BoxGeometry(4.8, 1.1, 1.2), W.gelap, 0.1, 3.2, 0); bg(new T.BoxGeometry(0.9, 1.7, 1), W.gelap, -1.9, 2.6, 0);
  const roda = bg(new T.CylinderGeometry(0.75, 0.75, 0.3, 18), W.kuning, 2.75, 3, 0); roda.rotation.z = Math.PI / 2;
  const jarum = bg(new T.CylinderGeometry(0.06, 0.03, 1.4, 8), '#e9eef2', -1.9, 1.4, 0);
  // Yang berputar dilebur sendiri-sendiri, sisanya jadi satu benda diam.
  const gerakSendiri = [...putar.map(p => p[0]), roda, jarum].map((o) => { const w = new T.Group(); w.position.copy(o.position); w.rotation.copy(o.rotation); o.parent.add(w); w.updateMatrixWorld(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); w.add(o); lebur(w); return w; });
  putar.forEach((p, i) => { p[0] = gerakSendiri[i]; }); const [rodaG, jarumG] = gerakSendiri.slice(-2);
  const diam = lebur(g, gerakSendiri); diam.receiveShadow = true; diam.castShadow = false;
  g.traverse(o => { if (!gerakSendiri.includes(o)) { o.updateMatrix(); o.matrixAutoUpdate = false; } });
  return { cahaya: m, hidup: (j, dt) => { for (const [o, l] of putar) o.rotation.z += l * dt; jarumG.position.y = 1.35 + Math.sin(j * 9) * 0.3; rodaG.rotation.x = j * 9; } };
}

export function arenaPress(scene) {
  const g = new T.Group(); scene.add(g);
  const alas = new T.Mesh(new T.BoxGeometry(13, 1.2, 13), [0, 0, 1, 1, 0, 0].map((s) => kartun(s ? { color: W.gelap } : { map: loreng([10, 1]) })));
  alas.position.y = -0.62; alas.receiveShadow = true; beriGaris(alas, true); g.add(alas);
  // 16 kotak digambar sekaligus: lantai, tulisan AMAN, sisi balok, dan badan balok.
  const tulis = kanvas(256, 256, (x) => { x.strokeStyle = '#fff'; x.lineWidth = 12; x.setLineDash([26, 16]); x.strokeRect(20, 20, 216, 216); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 54px "Bowlby One", Impact, sans-serif'; x.fillText('AMAN', 128, 132); });
  const banyak = (geo, bahan) => { const m = new T.InstancedMesh(geo, bahan, 16); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); g.add(m); return m; };
  const lantai = banyak(new T.BoxGeometry(2.84, 0.1, 2.84), kartun({})); lantai.receiveShadow = true;
  const aman = banyak(new T.PlaneGeometry(2.7, 2.7).rotateX(-Math.PI / 2).translate(0, 0.06, 0), new T.MeshBasicMaterial({ map: tulis, transparent: true, depthWrite: false }));
  const sisi = new T.BoxGeometry(2.87, 1.2, 2.87).translate(0, 0.65, 0); sisi.setIndex([...sisi.index.array].filter((_, i) => i < 12 || i >= 24));   // tanpa tutup atas dan bawah
  const balokSisi = banyak(sisi, kartun({ map: loreng([4, 1]) })); balokSisi.castShadow = true;
  const contoh = new T.Group(), k = beriGaris(new T.Mesh(new T.BoxGeometry(2.86, 1.2, 2.86), kartun({ color: W.mesin })), true), t = beriGaris(new T.Mesh(new T.CylinderGeometry(0.5, 0.62, 0.45, 14), kartun({ color: W.kuning })), true);
  k.position.y = 0.65; t.position.y = 1.45; contoh.add(k, t); const balok = banyak(lebur(contoh).geometry, bahanSatu);
  const warna = Array.from({ length: 16 }, () => new T.Color(W.krem)), O = new T.Object3D(), pusat = Array.from({ length: 16 }, (_, i) => pusatPetak(i));
  warna.forEach((w, i) => lantai.setColorAt(i, w)); lebur(g, [lantai, aman, balokSisi, balok]);
  const krem = new T.Color(W.krem), hijau = new T.Color(W.aman), merah = new T.Color(W.bahaya), pudar = new T.Color('#f7b8a0');
  const taruh = (m, i, y, ada) => { O.position.set(pusat[i].x, y, pusat[i].z); O.scale.setScalar(ada ? 1 : 0); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  const ATAS = 17;
  return {
    grup: g, batas: { x: 6.9, z: 6.9, y: 2.2 },
    hidup(m, jam) {
      const tahap = m ? m.tahap : 'jeda', r = m ? Math.min(1, m.t / m.lama) : 0;
      const tanda = tahap === 'tanda' || tahap === 'turun' || tahap === 'tahan'; let adaBalok = false;
      for (let i = 0; i < 16; i++) {
        const boleh = !!m && m.aman.includes(i); let w = krem, y = ATAS;
        if (tanda) w = boleh ? hijau : (tahap === 'tanda' && Math.sin(m.t * (7 + r * r * 26)) < 0 ? pudar : merah);
        warna[i].lerp(w, 0.5); lantai.setColorAt(i, warna[i]);
        if (m && !boleh) { if (tahap === 'turun') y = ATAS * (1 - r * r); else if (tahap === 'tahan') y = 0; else if (tahap === 'naik') y = ATAS * r * r; }
        const ada = y < ATAS; adaBalok ||= ada;
        taruh(lantai, i, tahap === 'tahan' && !boleh ? -0.05 : 0, true); taruh(aman, i, 0, tanda && boleh); taruh(balok, i, y + 0.05, ada); taruh(balokSisi, i, y + 0.05, ada);
      }
      aman.visible = tanda; balok.visible = balokSisi.visible = adaBalok;
      for (const x of [lantai, aman, balok, balokSisi]) x.instanceMatrix.needsUpdate = true; lantai.instanceColor.needsUpdate = true;
    },
  };
}

// Kain jins raksasa yang ditusuk jarum. Tanda: cincin merah, isinya membesar sampai jarum turun.
export function arenaJarum(scene) {
  const g = new T.Group(); scene.add(g); const R = ATUR.JARUM.JARI, N = 48, BEKAS = 60;
  const alas = new T.Mesh(new T.BoxGeometry(13, 1.2, 13), [0, 0, 1, 1, 0, 0].map((s) => kartun(s ? { color: '#8a4a2f' } : { map: loreng([10, 1]) })));
  alas.position.y = -0.62; alas.receiveShadow = true; beriGaris(alas, true); g.add(alas);
  const jins = kanvas(1024, 1024, (x, l) => {
    x.fillStyle = '#4a70b8'; x.fillRect(0, 0, l, l); x.lineWidth = 3;
    for (let i = -l; i < l; i += 12) { x.strokeStyle = i % 24 ? '#5179c2' : '#4367ab'; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + l, l); x.stroke(); }
    x.strokeStyle = '#f7b531'; x.lineWidth = 9; x.lineCap = 'round'; x.setLineDash([30, 22]); x.strokeRect(34, 34, l - 68, l - 68); x.strokeRect(60, 60, l - 120, l - 120);
    x.strokeStyle = '#3a5a99'; x.lineWidth = 7; x.setLineDash([]); x.beginPath(); x.moveTo(330, 350); x.lineTo(694, 350); x.lineTo(694, 610); x.lineTo(512, 710); x.lineTo(330, 610); x.closePath(); x.stroke();   // saku
    x.strokeStyle = '#f7b531aa'; x.lineWidth = 6; x.setLineDash([18, 14]); x.beginPath(); x.moveTo(352, 372); x.lineTo(672, 372); x.lineTo(672, 598); x.lineTo(512, 686); x.lineTo(352, 598); x.closePath(); x.stroke();
  });
  const kain = new T.Mesh(new T.BoxGeometry(12.2, 0.1, 12.2), kartun({ map: jins })); kain.receiveShadow = true; g.add(kain);
  const banyak = (geo, bahan, n) => { const m = new T.InstancedMesh(geo, bahan, n); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(T.DynamicDrawUsage); g.add(m); return m; };
  const datar = (geo, y) => geo.rotateX(-Math.PI / 2).translate(0, y, 0), polos = (color, o = {}) => new T.MeshBasicMaterial({ color, ...o });
  const dasar = banyak(datar(new T.CircleGeometry(R, 28), 0.062), polos('#ffffff', { transparent: true, opacity: 0.42, depthWrite: false }), N);
  const isi = banyak(datar(new T.CircleGeometry(R, 28), 0.07), polos('#ffffff'), N), cincin = banyak(datar(new T.RingGeometry(R * 0.88, R, 32), 0.078), polos('#ffffff'), N);
  // jarum: ujung runcing, batang, penjepit kuning di atas
  const contoh = new T.Group(), bagian = (geo, w, y) => { const o = beriGaris(new T.Mesh(geo, kartun({ color: w })), true); o.position.y = y; contoh.add(o); };
  bagian(new T.CylinderGeometry(0.17, 0.02, 1.1, 12), '#f4f7f9', 0.3); bagian(new T.CylinderGeometry(0.17, 0.17, 2.4, 12), '#dfe7ec', 2.05); bagian(new T.BoxGeometry(0.1, 0.5, 0.37), W.tinta, 1.2);
  bagian(new T.CylinderGeometry(0.42, 0.34, 0.8, 14), W.kuning, 3.6); bagian(new T.CylinderGeometry(0.26, 0.26, 1.3, 12), W.mesin, 4.6);
  const jarum = banyak(lebur(contoh).geometry, bahanSatu, N); jarum.castShadow = true;
  const benang = banyak(new T.CapsuleGeometry(0.075, 0.72, 3, 8).rotateX(Math.PI / 2).translate(0, 0.07, 0), kartun({ color: W.merah }), BEKAS);
  lebur(g, [dasar, isi, cincin, jarum, benang]);
  const O = new T.Object3D(), merah = new T.Color('#ff3b2b'), putih = new T.Color('#ffffff'), halus = new Map(); let bekas = 0, tLama = 0;
  for (const m of [dasar, isi, cincin]) for (let i = 0; i < N; i++) m.setColorAt(i, merah);
  const taruh = (m, i, x, y, z, s = 1, a = 0) => { O.position.set(x, y, z); O.scale.set(s, 1, s); O.rotation.set(0, a, 0); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  return {
    grup: g, batas: { x: 6.9, z: 6.9, y: 2.2 },
    hidup(m) {
      if (!m || !m.j || m.t < tLama - 1) { bekas = 0; benang.count = 0; halus.clear(); }
      tLama = m && m.j ? m.t : 0; let t = 0, k = 0; const ada = new Set();
      for (const n of m?.j || []) {
        if (t >= N || k >= N) break; ada.add(n.i);
        let h = halus.get(n.i); if (!h) halus.set(n.i, h = { x: n.x, z: n.z }); h.x += (n.x - h.x) * 0.5; h.z += (n.z - h.z) * 0.5;
        const sisa = n.p - m.t;
        if (sisa > 0) {
          taruh(dasar, t, h.x, 0, h.z); taruh(cincin, t, h.x, 0, h.z); taruh(isi, t, h.x, 0, h.z, Math.max(0.01, 1 - sisa / n.l));
          cincin.setColorAt(t, sisa < ATUR.JARUM.KUNCI && Math.sin(sisa * 50) > 0 ? putih : merah); t++;
        } else if (!h.jahit) { h.jahit = true; taruh(benang, bekas % BEKAS, h.x, 0, h.z, 1, n.a); bekas++; benang.count = Math.min(BEKAS, bekas); benang.instanceMatrix.needsUpdate = true; }
        const y = sisa > 0 ? 15 * sisa / 0.16 : sisa > -0.3 ? 0 : 15 * ((-sisa - 0.3) / 0.3) ** 2;
        if (sisa < 0.16 && sisa > -0.6) taruh(jarum, k++, h.x, y - 0.1, h.z, 1, n.a);
      }
      for (const i of halus.keys()) if (!ada.has(i)) halus.delete(i);
      dasar.count = cincin.count = isi.count = t; jarum.count = k;
      for (const x of [dasar, isi, cincin, jarum]) { x.visible = x.count > 0; x.instanceMatrix.needsUpdate = true; } cincin.instanceColor.needsUpdate = true; benang.visible = benang.count > 0;
    },
  };
}

// Ban berjalan: bergerak ke arah kamera, ujungnya empat gunting raksasa.
export function arenaBan(scene) {
  const g = new T.Group(); scene.add(g); const N = 16, A = ATUR.BAN;
  const taruh = (geo, w, x, y, z) => { const o = beriGaris(new T.Mesh(geo, kartun({ color: w })), true); o.position.set(x, y, z); g.add(o); return o; };
  const karet = kanvas(256, 256, (x) => { x.fillStyle = '#5d5673'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#544d69'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#453f58'; x.fillRect(0, 124, 256, 8); x.fillRect(0, 252, 256, 8); x.strokeStyle = '#ffc233'; x.lineWidth = 20; x.lineJoin = 'round'; x.beginPath(); x.moveTo(78, 44); x.lineTo(128, 88); x.lineTo(178, 44); x.stroke(); }, [4, 4]);
  const ban = new T.Mesh(new T.PlaneGeometry(12, 12.1).rotateX(-Math.PI / 2).translate(0, 0.05, 0), kartun({ map: karet })); ban.receiveShadow = true; g.add(ban);
  taruh(new T.BoxGeometry(12, 0.9, 11.9), '#3b3450', 0, -0.42, 0);
  for (const s of [-1, 1]) { taruh(new T.BoxGeometry(0.55, 1.35, 12.4), W.mesin, s * 6.32, -0.42, 0); for (let i = 0; i < 6; i++) { const r = taruh(new T.CylinderGeometry(0.2, 0.2, 0.12, 12), W.kuning, s * 6.32, 0.3, -5 + i * 2); r.scale.set(1, 1, 1); } }
  const gulung = taruh(new T.CylinderGeometry(0.42, 0.42, 12, 16), '#8d86a3', 0, -0.4, 6.05); gulung.rotation.z = Math.PI / 2;
  // mulut mesin tempat gulungan keluar
  taruh(new T.BoxGeometry(13.6, 0.7, 1.8), W.mesin, 0, 1.75, -7.1); for (const s of [-1, 1]) taruh(new T.BoxGeometry(0.7, 2.6, 1.8), W.mesin, s * 6.45, 0.4, -7.1); taruh(new T.BoxGeometry(12.4, 2.4, 0.2), W.tinta, 0, 0.6, -7.8); taruh(new T.BoxGeometry(12.4, 0.2, 2), '#2a2438', 0, -0.07, -7);
  const papan = new T.Mesh(new T.PlaneGeometry(12.6, 0.5), new T.MeshBasicMaterial({ map: loreng([12, 1]) })); papan.position.set(0, 1.75, -6.17); g.add(papan);
  lebur(g, [ban, papan]);
  const banyak = (geo, bahan, n) => { const m = new T.InstancedMesh(geo, bahan, n); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(T.DynamicDrawUsage); g.add(m); return m; };
  // gulungan kain: badan putih supaya bisa diwarnai, garis memanjang supaya terlihat berputar
  const contoh = new T.Group(), isi = (geo, w, garis = true) => { const o = new T.Mesh(geo, kartun({ color: w })); if (garis) beriGaris(o, true); contoh.add(o); return o; }, J = A.ROL_JARI;
  isi(new T.CylinderGeometry(J, J, 1, 18), '#ffffff').rotation.z = Math.PI / 2; for (let i = 0; i < 4; i++) { const s = i * Math.PI / 2, o = isi(new T.BoxGeometry(0.99, 0.05, 0.16), '#b9b2c6', false); o.position.set(0, Math.cos(s) * J, Math.sin(s) * J); o.rotation.x = s; }
  const rol = banyak(lebur(contoh).geometry, bahanSatu, N); rol.castShadow = true; for (let i = 0; i < N; i++) rol.setColorAt(i, new T.Color('#fff'));
  const awas = banyak(new T.PlaneGeometry(1, 1.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff3b2b', transparent: true, opacity: 0.8, depthWrite: false }), N);
  // gunting: satu bilah dengan pegangan, dipasang dua kali berlawanan
  const bilah = new T.Group(), b1 = new T.Shape(); b1.moveTo(-0.16, 0.2); b1.lineTo(0.16, 0.2); b1.lineTo(0.2, -0.3); b1.lineTo(0.02, -1.45); b1.lineTo(-0.1, -0.3); b1.closePath();
  const besi = beriGaris(new T.Mesh(new T.ExtrudeGeometry(b1, { depth: 0.08, bevelEnabled: false }).rotateX(Math.PI / 2), kartun({ color: '#eef3f6' })), true); bilah.add(besi);
  const tangkai = beriGaris(new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.7, 8).rotateX(Math.PI / 2), kartun({ color: W.merah })), true); tangkai.position.set(-0.12, -0.04, 0.45); tangkai.rotation.y = -0.35; bilah.add(tangkai);
  const cincin = beriGaris(new T.Mesh(new T.TorusGeometry(0.3, 0.1, 8, 18).rotateX(Math.PI / 2), kartun({ color: W.merah })), true); cincin.position.set(-0.36, -0.04, 1); bilah.add(cincin);
  const kiri = lebur(bilah).geometry, kanan = kiri.clone().scale(-1, 1, 1), ix = kanan.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  const n = kanan.attributes.normal, p = kiri.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -p.getX(i), p.getY(i), p.getZ(i));
  const gunting = [kiri, kanan].map(geo => { const m = banyak(geo, bahanSatu, 4); m.castShadow = true; m.count = 4; return m; });
  const O = new T.Object3D(), kain = ['#ff7fb0', '#45a6ff', '#f7d944', '#9a6cf5', '#36cdb6', '#ff8a4a'].map(c => new T.Color(c));
  const atur = (m, i, x, y, z, sx, sy, sz, rx, ry) => { O.position.set(x, y, z); O.scale.set(sx, sy, sz); O.rotation.set(rx, ry, 0); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  return {
    grup: g, batas: { x: 6.9, z0: -7.4, z1: 9.3, y: 2, tengah: 0.9 },
    hidup(m, jam) {
      const t = m ? m.t : 0; karet.offset.y = geserBan(t) / 3 % 1;
      let k = 0, a = 0;
      for (const n of m?.r || []) {
        const z = rolZ(n, t);
        if (t < n.p + 0.25) { if (a < N && Math.sin((n.p - t) * 26) > -0.2) atur(awas, a++, n.x, 0.075, -5.2, n.w, 1, 1, 0, 0); }
        if (z > A.MULUT && k < N) { const lewat = Math.max(0, z - 6); atur(rol, k, n.x, 0.05 + J - Math.min(1.3, lewat * lewat * 0.9), z, n.w - 0.1, 1, 1, z / J, 0); rol.setColorAt(k++, kain[n.c]); }
      }
      for (let i = 0; i < 4; i++) { const buka = 0.12 + Math.abs(Math.sin(jam * 5 + i * 0.9)) * 0.5, x = -4.5 + i * 3; for (const s of [0, 1]) atur(gunting[s], i, x, -0.15 - s * 0.1, 7.35, 1.15, 1, 1.15, 0, s ? buka : -buka); }
      rol.count = k; awas.count = a; for (const x of [rol, awas, ...gunting]) { x.visible = x.count > 0; x.instanceMatrix.needsUpdate = true; } rol.instanceColor.needsUpdate = true;
    },
  };
}

// Serpihan kecil: debu, bintang pusing, kertas warna-warni.
export class Serpih {
  constructor(scene, n = 160) {
    this.n = n; this.i = 0; this.d = Array.from({ length: n }, () => ({ u: 0 })); this.o = new T.Object3D(); this.c = new T.Color();
    this.m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), n); this.m.frustumCulled = false; scene.add(this.m);
    this.o.scale.setScalar(0); this.o.updateMatrix(); for (let i = 0; i < n; i++) { this.m.setMatrixAt(i, this.o.matrix); this.m.setColorAt(i, this.c); }
  }
  sebar(x, y, z, jumlah, warna, kuat = 5, besar = 0.16, umur = 0.8, berat = 12) {
    for (let k = 0; k < jumlah; k++) {
      const s = Math.random() * 6.28, r = kuat * (0.4 + Math.random() * 0.6), i = this.i = (this.i + 1) % this.n;
      this.d[i] = { x, y, z, vx: Math.cos(s) * r, vz: Math.sin(s) * r, vy: kuat * (0.4 + Math.random()), u: umur * (0.6 + Math.random() * 0.6), t: umur, b: besar * (0.6 + Math.random() * 0.8), p: Math.random() * 6, g: berat };
      this.m.setColorAt(i, this.c.set(Array.isArray(warna) ? warna[k % warna.length] : warna));
    }
    this.m.instanceColor.needsUpdate = true;
  }
  hidup(dt) {
    const o = this.o;
    this.d.forEach((p, i) => {
      if (p.u <= 0) return; p.u -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.p += dt * 8;
      if (p.y < 0.08) { p.y = 0.08; p.vy *= -0.3; p.vx *= 0.8; p.vz *= 0.8; }
      o.position.set(p.x, p.y, p.z); o.rotation.set(p.p, p.p * 0.7, 0); const s = p.u > 0 ? p.b * Math.min(1, p.u / (p.t * 0.5)) : 0; o.scale.set(s, s, s * 0.4); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix);
    });
    this.m.instanceMatrix.needsUpdate = true;
  }
}
