// Mesin pencocok huruf. Semua dihitung di perangkat pengunjung, gambar tidak dikirim ke mana pun.
// Dipakai juga oleh alat/sidik.html untuk merekam bentuk huruf tiap font.
const HURUF = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const KISI = 16, REKAM = 34; // 32 bita bentuk 16x16 + perbandingan lebar/tinggi + tinggi huruf

function kotak({ d, w, h }) {
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (d[i]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    y1 = y;
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
// Isi kotak huruf ditarik jadi kisi n x n, nilai 0-1.
function kisi(m, k, n) {
  const hasil = new Float32Array(n * n), S = 4;
  for (let y = 0; y < n * S; y++) {
    const b = (k.y + Math.floor((y + .5) * k.h / (n * S))) * m.w;
    for (let x = 0; x < n * S; x++) if (m.d[b + k.x + Math.floor((x + .5) * k.w / (n * S))]) hasil[(y / S | 0) * n + (x / S | 0)] += 1 / (S * S);
  }
  return hasil;
}
const rasio = (r) => 1 + Math.round(Math.min(1, Math.max(0, (Math.log2(r) + 4) / 7)) * 254);
function rekam(m, tinggiFont) {
  const k = kotak(m), b = new Uint8Array(REKAM);
  if (!k) return b;
  kisi(m, k, KISI).forEach((v, i) => { if (v >= .5) b[i >> 3] |= 1 << (i & 7); });
  b[32] = rasio(k.w / k.h);
  b[33] = Math.max(1, Math.min(255, Math.round(k.h / tinggiFont * 170)));
  return b;
}

const kanvasHuruf = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
function gambarHuruf(huruf, nama, berat, px) {
  const c = kanvasHuruf, w = px * 3, h = px * 3;
  if (c.canvas.width !== w) { c.canvas.width = w; c.canvas.height = h; }
  c.clearRect(0, 0, w, h);
  c.font = `${berat} ${px}px "${nama}"`;
  c.fillText(huruf, px, px * 2);
  const p = c.getImageData(0, 0, w, h).data, d = new Uint8Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = p[i * 4 + 3] > 127 ? 1 : 0;
  return { d, w, h };
}

// ---- memisahkan huruf dari latar ----
function ambang(g) {
  const n = new Float64Array(256);
  for (const v of g) n[v]++;
  let total = 0;
  n.forEach((c, v) => total += c * v);
  let bawah = 0, jumlah = 0, terbaik = -1, dari = 0, sampai = 0;
  for (let v = 0; v < 256; v++) {
    bawah += n[v];
    jumlah += n[v] * v;
    if (!bawah || bawah === g.length) continue;
    const beda = (total * bawah / g.length - jumlah) ** 2 / (bawah * (g.length - bawah));
    if (beda > terbaik * 1.000001) { terbaik = beda; dari = v; }
    if (beda >= terbaik * .999999) sampai = v;
  }
  return (dari + sampai) / 2;
}
function topeng(gambar, warna) {
  const { data, width: w, height: h } = gambar, g = new Uint8Array(w * h), d = new Uint8Array(w * h);
  for (let i = 0; i < g.length; i++) {
    const r = data[i * 4], j = data[i * 4 + 1], b = data[i * 4 + 2];
    g[i] = warna ? Math.min(255, Math.hypot(r - warna[0], j - warna[1], b - warna[2]) / 1.74) : r * .3 + j * .59 + b * .11;
  }
  const t = ambang(g);
  let gelap = true;
  if (!warna) {
    let tepi = 0, n = 0;
    for (let x = 0; x < w; x++) { tepi += (g[x] <= t) + (g[(h - 1) * w + x] <= t); n += 2; }
    for (let y = 0; y < h; y++) { tepi += (g[y * w] <= t) + (g[y * w + w - 1] <= t); n += 2; }
    gelap = tepi < n / 2;
  }
  for (let i = 0; i < d.length; i++) d[i] = (g[i] <= t) === gelap ? 1 : 0;
  return { d, w, h };
}

function gumpalan({ d, w, h }) {
  const tanda = new Int32Array(w * h), hasil = [], tumpuk = [];
  for (let s = 0; s < d.length; s++) {
    if (!d[s] || tanda[s]) continue;
    const g = { titik: [], x0: w, x1: 0, y0: h, y1: 0 };
    tumpuk.push(s);
    tanda[s] = 1;
    while (tumpuk.length) {
      const i = tumpuk.pop(), x = i % w, y = i / w | 0;
      g.titik.push(i);
      g.x0 = Math.min(g.x0, x); g.x1 = Math.max(g.x1, x);
      g.y0 = Math.min(g.y0, y); g.y1 = Math.max(g.y1, y);
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
        const j = i + a * w + b;
        if (x + b >= 0 && x + b < w && y + a >= 0 && y + a < h && d[j] && !tanda[j]) { tanda[j] = 1; tumpuk.push(j); }
      }
    }
    hasil.push(g);
  }
  return hasil;
}
function gabung(a, b) {
  return { titik: a.titik.concat(b.titik), x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), y0: Math.min(a.y0, b.y0), y1: Math.max(a.y1, b.y1) };
}
// Potong topeng jadi tepat `n` huruf: gumpalan rapat digabung, huruf yang menempel dibelah di bagian tertipis.
function pisah(m, n) {
  let g = gumpalan(m);
  const besar = Math.max(0, ...g.map((x) => x.titik.length));
  g = g.filter((x) => x.titik.length > besar * .012).sort((a, b) => a.x0 - b.x0);
  for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
    const a = g[i], b = g[j], tumpang = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) + 1;
    if (tumpang > .5 * Math.min(a.x1 - a.x0 + 1, b.x1 - b.x0 + 1)) { g[i] = gabung(a, b); g.splice(j, 1); j = i; }
  }
  g.sort((a, b) => a.x0 - b.x0);
  const asli = g.length;
  while (g.length > n) {
    let p = 0, nilai = Infinity;
    for (let i = 0; i + 1 < g.length; i++) {
      const v = (g[i + 1].x0 - g[i].x1) + .3 * (g[i + 1].x1 - g[i].x0);
      if (v < nilai) { nilai = v; p = i; }
    }
    g.splice(p, 2, gabung(g[p], g[p + 1]));
  }
  while (g.length && g.length < n) {
    const p = g.reduce((t, x, i) => x.x1 - x.x0 > g[t].x1 - g[t].x0 ? i : t, 0), a = g[p], lebar = a.x1 - a.x0 + 1;
    if (lebar < 8) break;
    const isi = new Float64Array(lebar);
    for (const i of a.titik) isi[i % m.w - a.x0]++;
    const bagi = Math.max(2, Math.min(n - g.length + 1, Math.round(lebar / ((a.y1 - a.y0 + 1) * .7)))), tengah = lebar / bagi;
    let potong = 0, nilai = Infinity;
    for (let x = Math.floor(tengah * .6); x <= Math.min(lebar - 3, tengah * 1.4); x++) {
      const v = isi[x] + (a.y1 - a.y0) * .15 * Math.abs(x - tengah) / tengah;
      if (v < nilai) { nilai = v; potong = x; }
    }
    const bagian = [[], []];
    for (const i of a.titik) bagian[i % m.w - a.x0 < potong ? 0 : 1].push(i);
    if (!bagian[0].length || !bagian[1].length) break;
    g.splice(p, 1, ...bagian.map((titik) => {
      const b = { titik, x0: m.w, x1: 0, y0: m.h, y1: 0 };
      for (const i of titik) {
        const x = i % m.w, y = i / m.w | 0;
        b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y);
      }
      return b;
    }));
  }
  const potongan = g.map((a) => {
    const w = a.x1 - a.x0 + 1, h = a.y1 - a.y0 + 1, d = new Uint8Array(w * h);
    for (const i of a.titik) d[((i / m.w | 0) - a.y0) * w + i % m.w - a.x0] = 1;
    return { d, w, h };
  });
  return { potongan, asli };
}
// Tegakkan huruf yang miring ke kanan sebesar `derajat`.
function tegakkan(m, derajat) {
  if (!derajat) return m;
  const t = Math.tan(derajat * Math.PI / 180), tambah = Math.ceil(m.h * Math.abs(t)), w = m.w + tambah, d = new Uint8Array(w * m.h);
  for (let y = 0; y < m.h; y++) {
    const geser = Math.round(t > 0 ? y * t : tambah + (y - 0) * t);
    for (let x = 0; x < m.w; x++) if (m.d[y * m.w + x]) d[y * w + x + geser] = 1;
  }
  return { d, w, h: m.h };
}

// ---- membandingkan ----
const bitNyala = Uint8Array.from({ length: 256 }, (_, n) => { let c = 0; for (; n; n &= n - 1) c++; return c; });
const MIRING = [0, 6, 10, 14, 18, 23, -8];
const HUKUM_MIRING = .012;
let daftarSidik, simpanSidik = new Map();
async function ambilSidik(huruf) {
  const satu = async (n, cara) => {
    const r = await fetch("sidik/" + n);
    if (!r.ok) throw new Error(n);
    return r[cara]();
  };
  daftarSidik ||= await satu("daftar.json", "json");
  await Promise.all([...new Set(huruf)].map(async (h) => {
    if (!simpanSidik.has(h)) simpanSidik.set(h, Uint8Array.from(atob(await satu(h.charCodeAt(0) + ".txt", "text")), (c) => c.charCodeAt(0)));
  }));
}
function bedaTinggi(q, f) {
  let s = 0, b = 0;
  const l = q.map((v, i) => Math.log(v / f[i]));
  l.forEach((v) => s += v / l.length);
  l.forEach((v) => b += Math.abs(v - s) / l.length);
  return b;
}
// potongan: satu topeng per huruf. Hasil: [{nama, berat, miring, skor}], skor kecil = mirip.
async function cocokkan(teks, potongan, { muatFont, tambahan, banyak = 48, kemajuan = () => {} }) {
  const huruf = [...teks];
  await ambilSidik(huruf);
  const tinggi = potongan.map((p) => p.h), sumber = [{ daftar: daftarSidik, sidik: simpanSidik }];
  if (tambahan) sumber.push(tambahan);
  const kasar = sumber.map((s) => s.daftar.map(() => ({ skor: Infinity })));
  const lurus = MIRING.map((m) => potongan.map((p) => tegakkan(p, m)));
  MIRING.forEach((miring, mi) => {
    const q = lurus[mi].map((p) => rekam(p, p.h)), t = new Array(huruf.length);
    sumber.forEach(({ daftar, sidik }, sk) => { for (let f = 0; f < daftar.length; f++) {
      let s = 0, ada = true;
      for (let i = 0; i < huruf.length && ada; i++) {
        const b = sidik.get(huruf[i]), o = f * REKAM;
        if (!b[o + 32]) { ada = false; break; }
        let x = 0;
        for (let k = 0; k < 32; k++) x += bitNyala[b[o + k] ^ q[i][k]];
        s += x / 256 + Math.abs(b[o + 32] - q[i][32]) / 254 * 7 * .35;
        t[i] = b[o + 33];
      }
      if (!ada) continue;
      s = s / huruf.length + bedaTinggi(tinggi, t) * .5 + (miring ? HUKUM_MIRING : 0);
      if (s < kasar[sk][f].skor) kasar[sk][f] = { skor: s, mi, isi: daftar[f] };
    } });
  });
  // Yang paling mirip dibandingkan lagi dengan font aslinya, lebih teliti.
  const calon = kasar.flat().filter((k) => k.skor < Infinity).sort((a, b) => a.skor - b.skor).slice(0, banyak);
  const N = 40;
  let selesai = 0;
  const hasil = await Promise.all(calon.map(async (c) => {
    const [nama, berat] = c.isi;
    try { await muatFont(nama, berat, teks); } catch { kemajuan(++selesai / calon.length); return null; }
    const bentuk = huruf.map((h) => gambarHuruf(h, nama, berat, 120)), kf = bentuk.map(kotak);
    if (kf.some((k) => !k)) return null;
    const gf = bentuk.map((b, i) => kisi(b, kf[i], N));
    let terbaik = { skor: Infinity };
    for (const mi of new Set([Math.max(0, c.mi - 1), c.mi, Math.min(MIRING.length - 1, c.mi + 1), 0])) {
      let s = 0;
      lurus[mi].forEach((p, i) => {
        const k = kotak(p), a = kisi(p, k, N);
        let x = 0;
        for (let j = 0; j < a.length; j++) x += Math.abs(a[j] - gf[i][j]);
        s += x / a.length + Math.abs(Math.log2(k.w / k.h) - Math.log2(kf[i].w / kf[i].h)) * .35;
      });
      s = s / huruf.length + bedaTinggi(tinggi, kf.map((k) => k.h)) * .5 + (MIRING[mi] ? HUKUM_MIRING : 0);
      if (s < terbaik.skor) terbaik = { nama, berat, miring: MIRING[mi], skor: s };
    }
    kemajuan(++selesai / calon.length);
    return terbaik;
  }));
  return hasil.filter(Boolean).sort((a, b) => a.skor - b.skor);
}
