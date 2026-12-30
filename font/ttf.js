// Pembuat font: bentuk huruf (topeng) -> garis luar -> berkas TTF. Satuan huruf: 1000 per em, y ke atas.

// Garis luar topeng di ambang 0,5. Bagian isi selalu di kanan arah jalan, jadi lubang otomatis berlawanan arah.
function garisLuar(m, halus) {
  const P = Math.ceil(halus * 3) + 2, w = m.w + P * 2, h = m.h + P * 2, u = new Float32Array(w * h);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.d[y * m.w + x]) u[(y + P) * w + x + P] = 1;
  return garisTengah(kabur(u, w, h, halus), w, h, P);
}
// Garis di nilai 0,5 pada bidang f (w x h), digeser P titik.
function garisTengah(f, w, h, P) {
  const lanjut = new Map(), t = .5;
  const titik = (e) => {
    const tegak = e & 1, i = e >> 1, x = i % w, y = i / w | 0, j = tegak ? i + w : i + 1, k = (t - f[i]) / (f[j] - f[i]);
    return [x + (tegak ? 0 : k) - P + .5, y + (tegak ? k : 0) - P + .5];
  };
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const i = y * w + x, a = f[i] > t, b = f[i + 1] > t, c = f[i + w + 1] > t, d = f[i + w] > t;
    const A = i * 2, K = (i + 1) * 2 + 1, B = (i + w) * 2, L = i * 2 + 1; // atas, kanan, bawah, kiri
    const s = [];
    const kode = a * 8 + b * 4 + c * 2 + d;
    if (kode === 8) s.push([A, L]); else if (kode === 4) s.push([K, A]); else if (kode === 2) s.push([B, K]); else if (kode === 1) s.push([L, B]);
    else if (kode === 12) s.push([K, L]); else if (kode === 6) s.push([B, A]); else if (kode === 3) s.push([L, K]); else if (kode === 9) s.push([A, B]);
    else if (kode === 7) s.push([L, A]); else if (kode === 11) s.push([A, K]); else if (kode === 13) s.push([K, B]); else if (kode === 14) s.push([B, L]);
    else if (kode === 10) s.push([A, L], [B, K]); else if (kode === 5) s.push([K, A], [L, B]);
    for (const [p, q] of s) lanjut.set(p, q);
  }
  const hasil = [];
  for (const mulai of [...lanjut.keys()]) {
    if (!lanjut.has(mulai)) continue;
    const g = [];
    for (let e = mulai; lanjut.has(e);) { g.push(titik(e)); const n = lanjut.get(e); lanjut.delete(e); e = n; }
    if (g.length > 6) hasil.push(g);
  }
  return hasil;
}
const luasGaris = (g) => g.reduce((s, p, i) => { const q = g[(i + 1) % g.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

function sederhana(g, batas) {
  const satu = (l) => {
    if (l.length < 3) return l;
    const [a, b] = [l[0], l[l.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], p = Math.hypot(dx, dy) || 1e-9;
    let jauh = 0, di = 0;
    for (let i = 1; i < l.length - 1; i++) {
      const v = Math.abs((l[i][0] - a[0]) * dy - (l[i][1] - a[1]) * dx) / p;
      if (v > jauh) { jauh = v; di = i; }
    }
    return jauh <= batas ? [a, b] : [...satu(l.slice(0, di + 1)).slice(0, -1), ...satu(l.slice(di))];
  };
  const jarak = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), ujung = (d) => g.reduce((t, p, i) => jarak(p, g[d]) > jarak(g[t], g[d]) ? i : t, 0);
  const a = ujung(0), b = ujung(a), [i, j] = a < b ? [a, b] : [b, a];
  if (i === j) return g;
  return [...satu(g.slice(i, j + 1)).slice(0, -1), ...satu([...g.slice(j), ...g.slice(0, i + 1)]).slice(0, -1)];
}
// Tepi yang hampir tegak atau datar diluruskan, sudut yang tumpul karena buram diruncingkan lagi.
function rapikanGaris(g, tumpul = 48) {
  const lurus = () => {
    for (let i = 0; i < g.length; i++) {
      const p = g[i], q = g[(i + 1) % g.length], dx = Math.abs(p[0] - q[0]), dy = Math.abs(p[1] - q[1]);
      if (Math.max(dx, dy) < 80) continue;
      if (dx < dy * .1) p[0] = q[0] = (p[0] + q[0]) / 2;
      else if (dy < dx * .1) p[1] = q[1] = (p[1] + q[1]) / 2;
    }
  };
  g = g.map((p) => [...p]);
  lurus();
  for (let i = 0; i < g.length && g.length > 4; i++) {
    const n = g.length, [a, b, c, d] = [0, 1, 2, 3].map((k) => g[(i + k) % n]), pjg = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (pjg(b, c) > tumpul || pjg(a, b) < 65 || pjg(c, d) < 65) continue;
    const u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - c[0], d[1] - c[1]], s = u[0] * v[1] - u[1] * v[0], belok = Math.abs(Math.atan2(s, u[0] * v[0] + u[1] * v[1])) * 180 / Math.PI;
    if (belok < 45 || belok > 135) continue;
    const k = ((c[0] - a[0]) * v[1] - (c[1] - a[1]) * v[0]) / s, t = [a[0] + u[0] * k, a[1] + u[1] * k];
    if (pjg(t, b) > tumpul * 1.25 || pjg(t, c) > tumpul * 1.25) continue;
    g[(i + 1) % n] = t;
    g.splice((i + 2) % n, 1);
    i = Math.max(-1, i - 2);
  }
  lurus();
  return g;
}
// Titik tajam jadi sudut, titik landai jadi titik kendali kurva.
function jadiKurva(g) {
  const n = g.length, hasil = [], pjg = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const tajam = g.map((p, i) => {
    const a = g[(i + n - 1) % n], b = g[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]];
    return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) > .56;
  });
  g.forEach((p, i) => {
    const j = (i + 1) % n, q = g[j], l = pjg(p, q);
    hasil.push([p[0], p[1], tajam[i] ? 1 : 0]);
    if (l < 110) return;
    const k = Math.min(45, l / 3) / l;
    if (!tajam[i]) hasil.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, 1]);
    if (!tajam[j]) hasil.push([q[0] - (q[0] - p[0]) * k, q[1] - (q[1] - p[1]) * k, 1]);
  });
  return hasil;
}
// ubah(x, y) memindah titik topeng ke satuan huruf.
function bentukHuruf(m, halus, batas, ubah, rapikan) {
  return garisLuar(m, halus).map((g) => sederhana(g.map(([x, y]) => ubah(x, y)), batas)).filter((g) => g.length > 2 && Math.abs(luasGaris(g)) > 350)
    .map((g) => { const r = rapikan ? rapikanGaris(g) : g; return luasGaris(r) * luasGaris(g) > 0 ? jadiKurva(r) : jadiKurva(g); });
}

// huruf: [{ kode: [65, 97], garis: [[ [x, y, sudut] ]], maju }], huruf pertama = .notdef
function buatTTF(nama, huruf, keterangan) {
  const tulis = () => {
    const b = [], o = { b, u8: (v) => (b.push(v & 255), o), u16: (v) => (b.push(v >> 8 & 255, v & 255), o), u32: (v) => (b.push(v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255), o), banyak: (...v) => (v.forEach(o.u16), o) };
    return o;
  };
  const glyf = tulis(), loca = tulis(), hmtx = tulis(), batas = [1e4, 1e4, -1e4, -1e4];
  let maksTitik = 0, maksGaris = 0, maksMaju = 0, minKiri = 1e4, minKanan = 1e4, maksKanan = 0, jumlahMaju = 0;
  for (const h of huruf) {
    loca.u32(glyf.b.length);
    const garis = h.garis.map((g) => g.map(([x, y, s]) => [Math.round(x), Math.round(y), s])), semua = garis.flat(), maju = Math.round(h.maju);
    let kiri = 0;
    if (semua.length) {
      const xs = semua.map((p) => p[0]), ys = semua.map((p) => p[1]), k = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      kiri = k[0];
      batas[0] = Math.min(batas[0], k[0]); batas[1] = Math.min(batas[1], k[1]); batas[2] = Math.max(batas[2], k[2]); batas[3] = Math.max(batas[3], k[3]);
      minKiri = Math.min(minKiri, kiri); minKanan = Math.min(minKanan, maju - k[2]); maksKanan = Math.max(maksKanan, k[2]);
      glyf.banyak(garis.length, ...k);
      let akhir = -1;
      garis.forEach((g) => glyf.u16(akhir += g.length));
      glyf.u16(0);
      semua.forEach((p) => glyf.u8(p[2]));
      for (const s of [0, 1]) semua.forEach((p, i) => glyf.u16(p[s] - (i ? semua[i - 1][s] : 0)));
      while (glyf.b.length % 4) glyf.u8(0);
      maksTitik = Math.max(maksTitik, semua.length); maksGaris = Math.max(maksGaris, garis.length);
    }
    hmtx.banyak(maju, kiri);
    maksMaju = Math.max(maksMaju, maju); jumlahMaju += maju;
  }
  loca.u32(glyf.b.length);
  const naik = Math.max(800, batas[3] + 20), turun = Math.max(200, 20 - batas[1]), waktu = Math.floor(Date.now() / 1000) + 2082844800;
  const kode = huruf.flatMap((h, i) => h.kode.map((k) => [k, i])).sort((a, b) => a[0] - b[0]);
  const ruas = [];
  for (const [k, i] of kode) { const r = ruas[ruas.length - 1]; if (r && r[1] === k - 1 && r[2] + k - r[0] === i) r[1] = k; else ruas.push([k, k, i]); }
  ruas.push([0xffff, 0xffff, 0]);
  const n = ruas.length, p2 = 2 ** Math.floor(Math.log2(n)), cmap = tulis().banyak(0, 1, 3, 1).u32(12);
  cmap.banyak(4, 16 + n * 8, 0, n * 2, p2 * 2, Math.log2(p2), (n - p2) * 2, ...ruas.map((r) => r[1]), 0, ...ruas.map((r) => r[0]), ...ruas.map((r) => r[2] - r[0]), ...ruas.map(() => 0));
  const ps = nama.replace(/[^A-Za-z0-9]/g, "") || "FontBuatan";
  const isi = [[1, nama], [2, "Regular"], [3, `${ps};${waktu}`], [4, nama], [5, "Version 1.000"], [6, ps], [10, keterangan]], name = tulis().banyak(0, isi.length, 6 + isi.length * 12), teks = tulis();
  for (const [id, t] of isi) { name.banyak(3, 1, 0x409, id, t.length * 2, teks.b.length); for (let i = 0; i < t.length; i++) teks.u16(t.charCodeAt(i)); }
  teks.b.forEach(name.u8);
  const tinggi = (k) => { const h = huruf.find((x) => x.kode.includes(k)); return h?.garis.length ? Math.round(Math.max(...h.garis.flat().map((p) => p[1]))) : 0; };
  const os2 = tulis().banyak(4, jumlahMaju / huruf.length, 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 260, 0);
  for (let i = 0; i < 10; i++) os2.u8(0);
  os2.u32(1).u32(0).u32(0).u32(0).u32(0x4d4a5354).banyak(0x40, kode[0][0], kode[kode.length - 1][0], naik, -turun, 0, naik, turun).u32(1).u32(0).banyak(tinggi(120) || 500, tinggi(72) || 700, 0, 32, 0);
  const tabel = {
    "OS/2": os2, cmap, glyf,
    head: tulis().u32(0x10000).u32(0x10000).u32(0).u32(0x5f0f3cf5).banyak(3, 1000).u32(0).u32(waktu >>> 0).u32(0).u32(waktu >>> 0).banyak(...batas, 0, 8, 2, 1, 0),
    hhea: tulis().u32(0x10000).banyak(naik, -turun, 0, maksMaju, minKiri, minKanan, maksKanan, 1, 0, 0, 0, 0, 0, 0, 0, huruf.length),
    hmtx, loca, maxp: tulis().u32(0x10000).banyak(huruf.length, maksTitik, maksGaris, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0),
    name, post: tulis().u32(0x30000).u32(0).banyak(-100, 50).u32(0).u32(0).u32(0).u32(0).u32(0),
  };
  const label = Object.keys(tabel).sort((a, b) => a < b ? -1 : 1), q = 2 ** Math.floor(Math.log2(label.length)), kepala = tulis().u32(0x10000).banyak(label.length, q * 16, Math.log2(q), (label.length - q) * 16), badan = [];
  const jumlah = (b) => { let s = 0; for (let i = 0; i < b.length; i += 4) s = s + ((b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]) >>> 0) >>> 0; return s; };
  let letak = 12 + label.length * 16, letakHead = 0;
  for (const l of label) {
    const b = tabel[l].b, panjang = b.length;
    while (b.length % 4) b.push(0);
    if (l === "head") letakHead = letak;
    [...l].forEach((c) => kepala.u8(c.charCodeAt(0)));
    kepala.u32(jumlah(b)).u32(letak).u32(panjang);
    badan.push(b);
    letak += b.length;
  }
  const semua = new Uint8Array(letak);
  semua.set(kepala.b);
  let di = kepala.b.length;
  for (const b of badan) { semua.set(b, di); di += b.length; }
  new DataView(semua.buffer).setUint32(letakHead + 8, 0xb1b0afba - jumlah(semua) >>> 0);
  return semua;
}
