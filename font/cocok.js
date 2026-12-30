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
// Bayangan dan cahaya yang tidak rata dihapus: latar dicocokkan ke bidang lengkung, lalu dikurangi.
function ratakanCahaya(g, w, h) {
  const awal = Float32Array.from(g), L = Math.max(1, Math.round(Math.sqrt(w * h / 6000)));
  for (let ulang = 0; ulang < 3; ulang++) {
    const t = ambang(g), N = 7, a = Array.from({ length: N }, () => new Float64Array(N + 1)), v = new Float64Array(N);
    const isi = (x, y) => { v[0] = 1; v[1] = x; v[2] = y; v[3] = x * x; v[4] = x * y; v[5] = y * y; };
    for (let y = 0; y < h; y += L) for (let x = 0; x < w; x += L) {
      const i = y * w + x;
      isi(x / w * 2 - 1, y / h * 2 - 1);
      v[6] = g[i] <= t ? 1 : 0;
      for (let p = 0; p < N; p++) { for (let q = 0; q < N; q++) a[p][q] += v[p] * v[q]; a[p][N] += v[p] * awal[i]; }
    }
    for (let p = 0; p < N; p++) {
      a[p][p] += 1e-3;
      for (let j = 0; j < N; j++) if (j !== p) { const f = a[j][p] / a[p][p]; for (let c = p; c <= N; c++) a[j][c] -= f * a[p][c]; }
    }
    const k = a.map((b, p) => b[N] / b[p]);
    let rata = 0;
    const nilai = new Float32Array(g.length);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      isi(x / w * 2 - 1, y / h * 2 - 1);
      let s = 0;
      for (let p = 1; p < 6; p++) s += k[p] * v[p];
      nilai[i] = awal[i] - s;
      rata += nilai[i];
    }
    rata /= g.length;
    for (let i = 0; i < g.length; i++) g[i] = Math.max(0, Math.min(255, nilai[i] - rata + 128));
  }
}
function topeng(gambar, warna) {
  const { data, width: w, height: h } = gambar, g = new Uint8Array(w * h), d = new Uint8Array(w * h);
  for (let i = 0; i < g.length; i++) {
    const r = data[i * 4], j = data[i * 4 + 1], b = data[i * 4 + 2];
    g[i] = warna ? Math.min(255, Math.hypot(r - warna[0], j - warna[1], b - warna[2]) / 1.74) : r * .3 + j * .59 + b * .11;
  }
  ratakanCahaya(g, w, h);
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
// Buang yang bukan bagian baris tulisan: potongan benda di tepi gambar, tulisan di atas atau di bawahnya.
function barisUtama(g, m) {
  const besar = Math.max(0, ...g.map((x) => x.titik.length));
  g = g.filter((x) => x.titik.length > besar * .012);
  const tepi = (x) => x.x0 < 2 || x.y0 < 2 || x.x1 > m.w - 3 || x.y1 > m.h - 3, luas = (l) => l.reduce((t, x) => t + x.titik.length, 0);
  const utuh = g.filter((x) => !tepi(x)), acuan = luas(utuh) > .25 * luas(g) ? utuh : g;
  const tinggi = Math.max(0, ...acuan.map((x) => x.y1 - x.y0 + 1)), tegak = acuan.filter((x) => x.y1 - x.y0 + 1 > tinggi * .55);
  const median = (l) => l.sort((a, b) => a - b)[l.length >> 1];
  const atas = median(tegak.map((x) => x.y0)), bawah = median(tegak.map((x) => x.y1)), t = bawah - atas + 1;
  return g.filter((x) => {
    const irisan = Math.min(x.y1, bawah) - Math.max(x.y0, atas) + 1, gabungan = Math.max(x.y1, bawah) - Math.min(x.y0, atas) + 1;
    if (acuan === utuh && tepi(x)) return irisan / gabungan > .6;
    const tengah = (x.y0 + x.y1) / 2;
    return tengah > atas - t * .35 && tengah < bawah + t * .35;
  });
}
// Garis lengkung (parabola) yang dilewati sebanyak mungkin tepi atas atau bawah huruf. Ekor Q dan ujung A diabaikan.
function lengkung(titik, tinggi) {
  const cuplik = titik.filter((_, i) => i % Math.max(1, Math.floor(titik.length / 300)) === 0), n = cuplik.length, dekat = tinggi * .03;
  if (n < 12) return null;
  const nilai = ([a, b, c], x) => a + b * x + c * x * x, masuk = (k) => cuplik.filter(([x, y]) => Math.abs(y - nilai(k, x)) < dekat);
  let acak = 7, terbaik = null, banyak = 0, datar = 0;
  for (const [, y] of cuplik) datar = Math.max(datar, masuk([y, 0, 0]).length);
  for (let u = 0; u < 500; u++) {
    const [p, q, r] = [0, 1, 2].map(() => { acak = (acak * 1103515245 + 12345) & 0x7fffffff; return cuplik[Math.floor(acak / 0x80000000 * n)]; });
    if (Math.min(Math.abs(p[0] - q[0]), Math.abs(q[0] - r[0]), Math.abs(p[0] - r[0])) < .15) continue;
    const d1 = (q[1] - p[1]) / (q[0] - p[0]), c = ((r[1] - p[1]) / (r[0] - p[0]) - d1) / (r[0] - q[0]), b = d1 - c * (p[0] + q[0]), k = [p[1] - b * p[0] - c * p[0] * p[0], b, c];
    const j = masuk(k).length;
    if (j > banyak) { banyak = j; terbaik = k; }
  }
  if (!terbaik || banyak < n * .35 || datar > banyak * .85) return null;
  const isi = masuk(terbaik), sudut = [isi.filter((t) => t[0] < -.33), isi.filter((t) => Math.abs(t[0]) <= .33), isi.filter((t) => t[0] > .33)];
  if (sudut.some((x) => x.length < n * .06)) return null;
  return (x) => nilai(terbaik, x);
}
// Tulisan melengkung diratakan. Hanya untuk huruf besar dan angka, karena tingginya memang sama.
function ratakan(g, m) {
  const atas = new Int32Array(m.w).fill(m.h), bawah = new Int32Array(m.w).fill(-1);
  for (const a of g) for (const i of a.titik) {
    const x = i % m.w, y = i / m.w | 0;
    if (y < atas[x]) atas[x] = y;
    if (y > bawah[x]) bawah[x] = y;
  }
  const kolom = [...atas.keys()].filter((x) => bawah[x] >= 0), u = (x) => (x - kolom[0]) / (kolom[kolom.length - 1] - kolom[0]) * 2 - 1;
  if (kolom.length < 12) return null;
  const t = Math.max(0, ...kolom.map((x) => bawah[x] - atas[x] + 1));
  let fa = lengkung(kolom.map((x) => [u(x), atas[x]]), t), fb = lengkung(kolom.map((x) => [u(x), bawah[x]]), t);
  if (!fa && !fb) return null;
  const tengah = (l) => l.sort((a, b) => a - b)[l.length >> 1], rataA = tengah(kolom.map((x) => atas[x])), rataB = tengah(kolom.map((x) => bawah[x]));
  fa ||= () => rataA;
  fb ||= () => rataB;
  const rentang = (f) => { const v = kolom.map((x) => f(u(x))); return Math.max(...v) - Math.min(...v); };
  const tebal = kolom.map((x) => fb(u(x)) - fa(u(x)));
  if (Math.max(rentang(fa), rentang(fb)) < t * .06 || Math.min(...tebal) < t * .45) return null;
  const isi = new Uint8Array(m.w * m.h), H = Math.min(m.h, Math.round(Math.max(...tebal))), ruang = Math.round(H * .08), h = H + ruang * 2, d = new Uint8Array(m.w * h);
  for (const a of g) for (const i of a.titik) isi[i] = 1;
  for (const x of kolom) {
    const a = fa(u(x)), l = (fb(u(x)) - a) / H;
    for (let y = 0; y < h; y++) {
      const y0 = Math.round(a + (y - ruang) * l);
      if (y0 >= 0 && y0 < m.h && isi[y0 * m.w + x]) d[y * m.w + x] = 1;
    }
  }
  const peta = (x, y) => { const v = u(Math.max(kolom[0], Math.min(kolom[kolom.length - 1], x - .5))), a = fa(v); return [x, a + (y - ruang) * (fb(v) - a) / H]; };
  return { d, w: m.w, h, peta };
}
// Kelompokkan gumpalan jadi baris, lalu pasangkan dengan baris yang diketik. Judul kecil dan hiasan dilewati.
function kelompokBaris(m) {
  let g = gumpalan(m);
  const besar = Math.max(0, ...g.map((x) => x.titik.length));
  g = g.filter((x) => x.titik.length > besar * .006 && !(x.x1 - x.x0 > m.w * .97 && x.y1 - x.y0 > m.h * .97)).sort((a, b) => (b.y1 - b.y0) - (a.y1 - a.y0));
  const baris = [];
  for (const x of g) {
    const c = (x.y0 + x.y1) / 2, t = x.y1 - x.y0 + 1;
    const b = baris.find((r) => c > r.y0 && c < r.y1 && Math.min(x.y1, r.y1) - Math.max(x.y0, r.y0) + 1 > t * .5);
    if (b) b.isi.push(x); else baris.push({ y0: x.y0, y1: x.y1, isi: [x] });
  }
  return baris.sort((a, b) => a.y0 - b.y0);
}
function bagiBaris(m, teks) {
  const baris = kelompokBaris(m), tinggi = Math.max(...baris.map((b) => b.y1 - b.y0)), R = teks.length, N = baris.length;
  if (N < R) return null;
  // Huruf terpotong-potong (stensil) menghasilkan gumpalan lebih banyak, jadi kelebihan dihukum lebih ringan daripada kekurangan.
  const biaya = (r, b) => { const n = [...teks[r]].length, l = baris[b].isi.length - n; return (l > 0 ? l * .4 : -l) + n * (1 - (baris[b].y1 - baris[b].y0) / tinggi); };
  const D = Array.from({ length: R + 1 }, (_, r) => new Array(N + 1).fill(r ? Infinity : 0)), ambil = D.map((d) => d.map(() => false));
  for (let r = 1; r <= R; r++) for (let b = r; b <= N; b++) {
    const pakai = D[r - 1][b - 1] + biaya(r - 1, b - 1);
    ambil[r][b] = pakai <= D[r][b - 1];
    D[r][b] = Math.min(pakai, D[r][b - 1]);
  }
  const hasil = [];
  for (let r = R, b = N; r > 0; b--) if (ambil[r][b]) { hasil.unshift(baris[b - 1].isi); r--; }
  return hasil;
}
// Susunan huruf yang lazim di gambar contoh font. Dipilih yang jumlah hurufnya paling pas dengan baris di gambar.
const ABJAD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KECIL = ABJAD.toLowerCase(), SELANG = [...ABJAD].map((h) => h + h.toLowerCase()).join("");
const SUSUNAN = [ABJAD, KECIL, ABJAD + KECIL, SELANG, ""].flatMap((h) => [h, h + "1234567890", h + "0123456789"]).filter(Boolean);
async function tebakSusunan(m) {
  const baris = kelompokBaris(m).filter((b) => b.y1 - b.y0 > 5);
  if (!baris.length) return null;
  await ambilSidik(SELANG + "0123456789");
  const tinggi = Math.max(...baris.map((b) => b.y1 - b.y0 + 1));
  // Ongkos membaca satu baris sebagai n huruf: pecahan rapat murah digabung, huruf yang berjauhan mahal.
  const ongkos = baris.map((b) => {
    const h = b.y1 - b.y0 + 1, g = satukan(b.isi.slice()), daftar = [];
    let jumlah = 0;
    for (daftar[g.length] = 0; g.length > 1; daftar[g.length] = jumlah) jumlah += rapatkanSepasang(g) / h;
    const e = daftar.length - 1;
    return { lewat: Math.min(e, 12) * .1 * (h / tinggi), nilai: (n) => n > e ? n - e > 3 + e * .3 ? Infinity : (n - e) * .8 : daftar[n] };
  });
  // Seberapa mirip satu potongan dengan huruf tertentu, dibandingkan dengan semua font.
  const simpan = new Map(), ingat = (k, f) => { if (!simpan.has(k)) simpan.set(k, f()); return simpan.get(k); };
  const potong = (b, n) => ingat(b + "/" + n, () => {
    const p = pisahBaris(baris[b].isi.slice(), m, "a".repeat(n)).potongan;
    return p.length === n ? p.map((x) => [0, 10, 18].map((d) => rekam(tegakkan(x, d), x.h))) : null;
  });
  const bentuk = (b, n, i, h) => ingat([b, n, i, h].join("/"), () => {
    const p = potong(b, n), s = simpanSidik.get(h);
    let kecil = 1;
    if (p) for (const q of p[i]) for (let o = 0; o < s.length; o += REKAM) {
      if (!s[o + 32]) continue;
      let x = Math.abs(s[o + 32] - q[32]) / 254 * 7 * .35 * 256;
      for (let k = 0; k < 32 && x < kecil * 256; k++) x += bitNyala[s[o + k] ^ q[k]];
      if (x < kecil * 256) kecil = x / 256;
    }
    return kecil;
  });
  const BANYAK = 80;
  let terbaik = null;
  for (const teks of SUSUNAN) {
    // Beberapa pembagian baris yang paling murah dikumpulkan dulu, lalu dipilih yang bentuk hurufnya paling cocok.
    const L = teks.length;
    let D = Array.from({ length: L + 1 }, (_, l) => l ? [] : [{ v: 0, isi: [] }]);
    ongkos.forEach((o, b) => {
      D = D.map((asal, l) => {
        const calon = asal.map((c) => ({ v: c.v + o.lewat, dari: c }));
        for (let n = 1; n <= l; n++) {
          const v = o.nilai(n);
          if (v < Infinity) for (const c of D[l - n]) calon.push({ v: c.v + v, dari: c, n });
        }
        return calon.sort((x, y) => x.v - y.v).slice(0, BANYAK).map(({ v, dari, n }) => ({ v, isi: n ? [...dari.isi, [b, n]] : dari.isi }));
      });
    });
    for (const c of D[L]) {
      let l = 0, s = 0;
      const hasil = [], t = c.isi.map(([b]) => baris[b].y1 - baris[b].y0 + 1);
      for (const [b, n] of c.isi) {
        for (let i = 0; i < n; i++) s += bentuk(b, n, i, teks[l + i]);
        hasil.push(teks.slice(l, l += n));
      }
      const nilai = s / L + c.v / L * .15 + (1 - Math.min(...t) / Math.max(...t)) * .05;
      // Makin banyak huruf yang cocok makin baik, supaya baris angka atau huruf kecil tidak terlewat.
      // Banyak font huruf kecilnya berbentuk huruf besar, jadi kalau hampir seri huruf besar yang dipilih.
      const untung = (.25 - nilai - (teks.startsWith(KECIL) ? .03 : 0)) * L;
      if (!terbaik || untung > terbaik.untung) {
        const pakai = c.isi.map(([b]) => baris[b]), g = pakai.flatMap((b) => b.isi), x0 = Math.min(...g.map((x) => x.x0)), y0 = Math.min(...g.map((x) => x.y0));
        terbaik = { nilai, untung, teks: hasil.join("\n"), lewat: pakai.length < baris.length, x: x0, y: y0, w: Math.max(...g.map((x) => x.x1)) - x0 + 1, h: Math.max(...g.map((x) => x.y1)) - y0 + 1 };
      }
    }
  }
  return terbaik;
}
// Potong topeng jadi satu bentuk per huruf. `teks` boleh beberapa baris.
function pisah(m, teks) {
  const baris = teks.split("\n");
  if (baris.length === 1) return pisahBaris(barisUtama(gumpalan(m), m), m, teks);
  const bagian = bagiBaris(m, baris);
  if (!bagian) return { potongan: [], asli: 0 };
  const semua = bagian.map((g, i) => {
    const h = pisahBaris(g, m, baris[i]);
    h.potongan.forEach((p) => p.baris = i);
    return h;
  });
  // Satu baris yang gagal membuat pasangan huruf bergeser, jadi seluruhnya dianggap belum terbaca.
  const salah = semua.findIndex((h, i) => h.potongan.length !== [...baris[i]].length || h.paksa);
  return { terlihat: semua[salah]?.asli, potongan: semua.flatMap((h) => h.potongan), asli: semua.reduce((s, h) => s + h.asli, 0), salah: salah + 1 };
}
// Bagian yang bertumpuk tegak (titik i, huruf stensil) jadi satu, urut dari kiri.
function satukan(g) {
  g.sort((a, b) => a.x0 - b.x0);
  for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
    const a = g[i], b = g[j], tumpang = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) + 1;
    if (tumpang > .5 * Math.min(a.x1 - a.x0 + 1, b.x1 - b.x0 + 1)) { g[i] = gabung(a, b); g.splice(j, 1); j = i; }
  }
  return g.sort((a, b) => a.x0 - b.x0);
}
function rapatkanSepasang(g) {
  let p = 0, nilai = Infinity;
  for (let i = 0; i + 1 < g.length; i++) {
    const v = (g[i + 1].x0 - g[i].x1) + .3 * (g[i + 1].x1 - g[i].x0);
    if (v < nilai) { nilai = v; p = i; }
  }
  g.splice(p, 2, gabung(g[p], g[p + 1]));
  return nilai;
}
// Gumpalan rapat digabung, huruf yang menempel dibelah di bagian tertipis.
function pisahBaris(g, m, teks) {
  const n = [...teks].length;
  // Sisa baris lain yang terpotong di tepi atas atau bawah gambar dibuang.
  const T = Math.max(0, ...g.map((x) => x.y1 - x.y0));
  g = g.filter((x) => !((x.y0 <= m.h * .03 || x.y1 >= m.h * .97 - 1) && x.y1 - x.y0 < T * .25));
  if (n > 2 && /^[A-Z0-9]+$/.test(teks)) {
    const rata = ratakan(g, m);
    if (rata) { m = rata; g = gumpalan(m).filter((x, _, s) => x.titik.length > .012 * Math.max(...s.map((y) => y.titik.length))); }
  }
  satukan(g);
  const asli = g.length, umum = g.map((x) => x.x1 - x.x0 + 1).sort((a, b) => a - b)[asli >> 1];
  let utuh = 0;
  while (g.length > n) rapatkanSepasang(g);
  while (g.length && g.length < n) {
    const p = g.reduce((t, x, i) => x.x1 - x.x0 > g[t].x1 - g[t].x0 ? i : t, 0), a = g[p], lebar = a.x1 - a.x0 + 1;
    if (lebar < 8) break;
    if (lebar < umum * 1.4) utuh++;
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
    return { d, w, h, x: a.x0, y: a.y0, induk: m };
  });
  // Beberapa huruf utuh terpaksa dibelah: ketikannya lebih panjang daripada yang ada di gambar.
  return { potongan, asli, paksa: asli > 4 && utuh > 1 && n > asli * 1.4 };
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
    // Sambungan yang putus sesekali dicoba lagi, supaya satu berkas gagal tidak membatalkan semuanya.
    for (let ulang = 0; ; ulang++) try {
      const r = await fetch("sidik/" + n);
      if (!r.ok) throw new Error(n);
      return await r[cara]();
    } catch (e) {
      if (ulang === 2) throw e;
      await new Promise((r) => setTimeout(r, 250 * (ulang + 1)));
    }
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
