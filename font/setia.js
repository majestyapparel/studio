// Jiplakan setia untuk gambar buram: garis huruf digeser sampai, kalau diburamkan seperti gambarnya, hasilnya sama dengan gambar itu.
// Yang dicocokkan adalah gambar asli sebelum ditajamkan, jadi tebal dan sudut huruf tidak ikut berubah karena penajaman.
const TEPI = 12, kanvasIsi = document.createElement("canvas").getContext("2d", { willReadFrequently: true });

// Garis + titik kendali -> ruas pendek. Tiap titik ruas = campuran paling banyak 3 titik kendali.
function rincian(garis) {
  return garis.map((g) => {
    const n = g.length, hasil = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, h = (i + n - 1) % n;
      if (g[i][2]) {
        hasil.push([[i, 1]]);
        if (g[j][2]) { const b = Math.max(1, Math.min(12, Math.round(Math.hypot(g[i][0] - g[j][0], g[i][1] - g[j][1]) / 5))); for (let k = 1; k < b; k++) hasil.push([[i, 1 - k / b], [j, k / b]]); }
        continue;
      }
      const a = g[h][2] ? [[h, 1]] : [[h, .5], [i, .5]], c = g[j][2] ? [[j, 1]] : [[i, .5], [j, .5]];
      for (let k = g[h][2] ? 1 : 0; k < 5; k++) {
        const t = k / 5, w = new Map();
        for (const [d, f] of [[a, (1 - t) ** 2], [[[i, 1]], 2 * t * (1 - t)], [c, t * t]]) for (const [p, v] of d) w.set(p, (w.get(p) || 0) + v * f);
        hasil.push([...w]);
      }
    }
    return hasil;
  });
}
function cocokGaris(awal, s, ulang, sigma, pekat = [.94, 1.06]) {
  const { w, h, g, dasar, bobot } = s, c = kanvasIsi, garis = awal.map((l) => l.map((p) => [...p])), rinci = rincian(garis);
  if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h; }
  const laju = garis.map((l) => l.map(() => [0, 0])), ikat = [];
  garis.forEach((l, a) => l.forEach((p, i) => {
    const j = (i + 1) % l.length, q = l[j];
    if (!p[2] || !q[2]) return;
    for (const s of [0, 1]) if (Math.abs(p[s] - q[s]) < .02 && Math.abs(p[1 - s] - q[1 - s]) > 4) ikat.push([a, i, j, s]);
  }));
  let terbaik = null, galat = Infinity, isi = 1;
  for (let n = 0; n <= ulang; n++) {
    const titik = rinci.map((r, a) => r.map((b) => { let x = 0, y = 0; for (const [i, f] of b) { x += garis[a][i][0] * f; y += garis[a][i][1] * f; } return [x, y]; }));
    c.clearRect(0, 0, w, h);
    c.beginPath();
    for (const t of titik) { t.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
    c.fill();
    const d = c.getImageData(0, 0, w, h).data, u = new Float32Array(w * h);
    for (let i = 0; i < u.length; i++) u[i] = d[i * 4 + 3] / 255;
    const p = kabur(u, w, h, sigma);
    // Terang gambar disetel sedikit per huruf supaya bayangan tidak dianggap bentuk.
    let sw = 0, sp = 0, sg = 0, spp = 0, spg = 0;
    for (let i = 0; i < p.length; i++) { const v = p[i] + dasar[i], b = bobot[i]; sw += b; sp += b * v; sg += b * g[i]; spp += b * v * v; spg += b * v * g[i]; }
    const k = Math.max(pekat[0], Math.min(pekat[1], (sw * spg - sp * sg) / (sw * spp - sp * sp || 1))), geser = (sg - k * sp) / sw;
    let e = 0;
    for (let i = 0; i < p.length; i++) { const v = (k * (p[i] + dasar[i]) + geser - g[i]) * bobot[i]; p[i] = v; e += v * v; }
    e /= w * h;
    if (e < galat) { galat = e; isi = k; terbaik = garis.map((l) => l.map((p) => [...p])); }
    if (n === ulang) break;
    const q = kabur(p, w, h, sigma), kaku = .282 / sigma, geserTitik = garis.map((l) => l.map(() => [0, 0, 0]));
    titik.forEach((t, a) => t.forEach((p, i) => {
      const j = (i + 1) % t.length, r = t[j], dx = r[0] - p[0], dy = r[1] - p[1], l = Math.hypot(dx, dy);
      if (l < 1e-6) return;
      const X = (p[0] + r[0]) / 2 - .5, Y = (p[1] + r[1]) / 2 - .5, x0 = Math.max(0, Math.min(w - 2, Math.floor(X))), y0 = Math.max(0, Math.min(h - 2, Math.floor(Y))), fx = Math.max(0, Math.min(1, X - x0)), fy = Math.max(0, Math.min(1, Y - y0)), o = y0 * w + x0;
      const v = (q[o] * (1 - fx) + q[o + 1] * fx) * (1 - fy) + (q[o + w] * (1 - fx) + q[o + w + 1] * fx) * fy;
      for (const b of [rinci[a][i], rinci[a][j]]) for (const [c, f] of b) { const z = geserTitik[a][c]; z[0] += v * dy * f / 2; z[1] -= v * dx * f / 2; z[2] += l * f / 2; }
    }));
    garis.forEach((l, a) => l.forEach((p, i) => {
      const z = geserTitik[a][i], b = (z[2] + .5) * kaku, v = laju[a][i];
      for (const s of [0, 1]) v[s] = Math.max(-1.2, Math.min(1.2, v[s] * .55 - .8 * z[s] / b));
    }));
    for (const [a, i, j, s] of ikat) laju[a][i][s] = laju[a][j][s] = (laju[a][i][s] + laju[a][j][s]) / 2;
    garis.forEach((l, a) => l.forEach((p, i) => { p[0] += laju[a][i][0]; p[1] += laju[a][i][1]; }));
  }
  return { garis: terbaik, galat, isi };
}

// Potongan gambar asli di sekitar satu huruf, sudah diratakan dan ditegakkan, nilai 0 = latar, 1 = isi huruf.
function petakHuruf(m, miring, foto, q) {
  const t = tegakkan(m, miring), k = kotak(t), w = Math.ceil(k.w * q) + TEPI * 2, h = Math.ceil(k.h * q) + TEPI * 2;
  const g = new Float32Array(w * h), lain = new Float32Array(w * h), bobot = new Float32Array(w * h).fill(1), T = Math.tan(miring * Math.PI / 180), tambah = Math.ceil(m.h * Math.abs(T)), I = m.induk;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const y = (j + .5 - TEPI) / q + k.y, x = (i + .5 - TEPI) / q + k.x - (miring ? (T > 0 ? y * T : tambah + y * T) : 0), X = x + m.x, Y = y + m.y, o = j * w + i;
    const a = Math.floor(X), b = Math.floor(Y), punya = x >= 0 && y >= 0 && x < m.w && y < m.h && m.d[Math.floor(y) * m.w + Math.floor(x)];
    if (a >= 0 && b >= 0 && a < I.w && b < I.h && I.d[b * I.w + a] && !punya) { lain[o] = 1; bobot[o] = 0; }
    const [fx, fy] = I.peta ? I.peta(X, Y) : [X, Y], px = Math.max(0, Math.min(foto.w - 1.001, fx - .5)), py = Math.max(0, Math.min(foto.h - 1.001, fy - .5)), x0 = px | 0, y0 = py | 0, u = px - x0, v = py - y0, z = y0 * foto.w + x0;
    if (fx < 0 || fy < 0 || fx > foto.w || fy > foto.h) bobot[o] = 0;
    g[o] = (foto.g[z] * (1 - u) + foto.g[z + 1] * u) * (1 - v) + (foto.g[z + foto.w] * (1 - u) + foto.g[z + foto.w + 1] * u) * v;
  }
  return { t, k, w, h, g, lain, bobot, dasar: lain, q };
}
// Warna isi dan latar diambil dari bagian yang pasti, lalu gambar dijadikan nilai 0-1.
function siapkanFoto(kanvas, huruf) {
  const { width: w, height: h } = kanvas, d = kanvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data, isi = [[], [], []], luar = [[], [], []];
  for (const m of huruf) {
    const I = m.induk, L = Math.max(1, Math.round(m.h / 60));
    for (let y = -3 * L; y < m.h + 3 * L; y += L) for (let x = -3 * L; x < m.w + 3 * L; x += L) {
      const X = x + m.x, Y = y + m.y;
      if (X < 0 || Y < 0 || X >= I.w || Y >= I.h) continue;
      const n = I.d[Y * I.w + X], r = Math.max(2, Math.round(m.h * .045));
      let sama = true;
      for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const p = X + a, q = Y + b; if ((p < 0 || q < 0 || p >= I.w || q >= I.h ? 0 : I.d[q * I.w + p]) !== n) sama = false; }
      if (!sama) continue;
      const [fx, fy] = I.peta ? I.peta(X + .5, Y + .5) : [X, Y], o = (Math.floor(fy) * w + Math.floor(fx)) * 4;
      if (o >= 0 && fx >= 0 && fx < w && fy < h) for (let c = 0; c < 3; c++) (n ? isi : luar)[c].push(d[o + c]);
    }
  }
  if (isi[0].length < 20 || luar[0].length < 20) return null;
  const tengah = (l) => l.sort((a, b) => a - b)[l.length >> 1], A = isi.map(tengah), B = luar.map(tengah), beda = A.map((v, i) => v - B[i]), L = [.3, .59, .11], terang = beda.reduce((s, v, i) => s + v * L[i], 0);
  // JPEG menyimpan warna lebih buram daripada terang gelapnya, jadi terang gelap diutamakan.
  const D = Math.abs(terang) > 45 ? L.map((v) => v * terang) : beda, p = beda.reduce((s, v, i) => s + v * D[i], 0), g = new Float32Array(w * h);
  if (p < 300) return null;
  for (let i = 0; i < g.length; i++) g[i] = ((d[i * 4] - B[0]) * D[0] + (d[i * 4 + 1] - B[1]) * D[1] + (d[i * 4 + 2] - B[2]) * D[2]) / p;
  return { g, w, h };
}
// Ujung batang tipis terlihat lancip kalau buram. Di sini dua sisi batang yang sejajar ditutup rata lagi.
function tutupUjung(g, lebar) {
  g = g.map((p) => [...p]);
  let putaran = 0;
  for (let mulai = 0; mulai < g.length; mulai++) for (let isi = 1; isi <= 4 && isi + 3 <= g.length; isi++) {
    const r = [...g.slice(mulai), ...g.slice(0, mulai)], [a, b] = r, c = r[isi + 1], d = r[(isi + 2) % r.length];
    const u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - c[0], d[1] - c[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
    if (lu < 40 || lv < 40 || (u[0] * v[0] + u[1] * v[1]) / (lu * lv) > -.93) continue;
    const e = [u[0] / lu, u[1] / lu], jauh = (p) => (p[0] - a[0]) * e[0] + (p[1] - a[1]) * e[1], tebal = Math.abs((c[0] - a[0]) * e[1] - (c[1] - a[1]) * e[0]);
    if (tebal > lebar || tebal < 8 || Math.min(lu, lv) < tebal * .5) continue;
    const tengah = r.slice(1, isi + 2), ujung = tengah.reduce((t, p) => jauh(p) > jauh(t) ? p : t), n = Math.abs(e[1]) > .45 ? [0, 1] : Math.abs(e[0]) > .95 ? [1, 0] : e;
    if (jauh(ujung) - Math.min(jauh(b), jauh(c)) > tebal * 1.3 || (isi === 1 && Math.abs((b[0] - c[0]) * n[0] + (b[1] - c[1]) * n[1]) < 4)) continue;
    const potong = (p, z) => { const k = ((ujung[0] - p[0]) * n[0] + (ujung[1] - p[1]) * n[1]) / ((z[0] * n[0] + z[1] * n[1]) || 1e-9); return [p[0] + z[0] * k, p[1] + z[1] * k]; };
    const B = potong(a, u), C = potong(d, v);
    if (Math.hypot(B[0] - b[0], B[1] - b[1]) > tebal * 1.5 || Math.hypot(C[0] - c[0], C[1] - c[1]) > tebal * 1.5) continue;
    g = [a, B, C, ...r.slice(isi + 2)];
    mulai = -1;
    if (++putaran > 24) return g;
    break;
  }
  return g;
}
// Bentuk awal: bersudut, campuran, dan rinci. Yang paling cocok dengan gambar yang dipakai.
// Diambil langsung dari gambar asli (garis di tengah peralihan isi dan latar), buram = dalam satuan huruf.
function bentukAwal(s, S, q, buram) {
  const f = S * q, H = s.h - TEPI, dekat = kabur(s.lain, s.w, s.h, Math.max(.8, buram * f)), u = s.g.map((v, i) => s.lain[i] ? 0 : v - dekat[i]), b = Math.max(9, buram * .4), tumpul = Math.max(48, buram * 1.9);
  for (let i = 0; i < u.length; i++) { const x = i % s.w, y = i / s.w | 0; if (x < 2 || y < 2 || x > s.w - 3 || y > s.h - 3) u[i] = 0; }
  const jadi = (l) => l.map((g) => g.map(([x, y, t]) => [x * f, H - y * f, t])), sudut = (l) => l.map((g) => g.map(([x, y]) => [x, y, 1]));
  const kasar = garisTengah(kabur(u, s.w, s.h, 1), s.w, s.h, 0).map((g) => g.map(([x, y]) => [x / f, (H - y) / f])).filter((g) => Math.abs(luasGaris(g)) > 350);
  const rapi = (b) => kasar.map((g) => { const s = sederhana(g, b), r = rapikanGaris(s, tumpul); return luasGaris(r) * luasGaris(g) > 0 ? r : s; }).filter((g) => g.length > 2);
  const rata = (b) => rapi(b).map((g) => { const r = tutupUjung(g, Math.max(60, buram * 5)); return luasGaris(r) * luasGaris(g) > 0 ? r : g; });
  return [sudut(rata(b * 1.7)), sudut(rapi(b)), sudut(rata(b)), rata(b).map(jadiKurva), rapi(b).map(jadiKurva), rapi(b * .6).map(jadiKurva), kasar.map((g) => jadiKurva(sederhana(g, b * .5)))].map(jadi);
}
// Titik yang berdempetan, berbalik arah, atau tidak mengubah bentuk dibuang.
function buangTitik(garis, batas) {
  return garis.map((l) => {
    const g = l.map((p) => [...p]);
    for (let i = 0; i < g.length && g.length > 3; i++) {
      const n = g.length, a = g[(i + n - 1) % n], p = g[i], b = g[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
      const silang = u[0] * v[1] - u[1] * v[0], belok = Math.abs(Math.atan2(silang, u[0] * v[0] + u[1] * v[1]));
      if (Math.min(lu, lv) < batas || (belok > 2.5 && Math.min(lu, lv) < batas * 8) || (p[2] && Math.abs(silang) / Math.max(1e-6, Math.hypot(b[0] - a[0], b[1] - a[1])) < batas * .25)) {
        if (lv < batas && b[2] && p[2]) { b[0] = (b[0] + p[0]) / 2; b[1] = (b[1] + p[1]) / 2; }
        g.splice(i, 1);
        i = Math.max(-1, i - 2);
      }
    }
    return g;
  }).filter((g) => g.length > 2 && Math.abs(luasGaris(g)) > batas * batas * 2);
}
// Memberi browser kesempatan menggambar layar. Tidak melambat saat tabnya di belakang.
const napas = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
const nilaiGalat = (r) => (r.galat + 2e-5) * (1 + .006 * r.garis.flat().length);

// Tonjolan liar membuat garis keluar dari kotak hurufnya. Hasilnya: seberapa jauh keluar atau kurang, dalam titik petak.
function lewatKotak(garis, s) {
  const t = rincian(garis).flatMap((r, a) => r.map((b) => b.reduce((p, [i, f]) => [p[0] + garis[a][i][0] * f, p[1] + garis[a][i][1] * f], [0, 0]))), xs = t.map((p) => p[0]), ys = t.map((p) => p[1]);
  return Math.max(Math.abs(Math.min(...xs) - TEPI), Math.abs(Math.max(...xs) - TEPI - s.k.w * s.q), Math.abs(Math.min(...ys) - TEPI), Math.abs(Math.max(...ys) - TEPI - s.k.h * s.q));
}

// huruf: topeng per huruf. S = titik topeng per satuan huruf. Hasil: garis per huruf dalam satuan huruf, y ke atas dari dasar huruf.
async function jiplakSetia(huruf, miring, kanvas, S, kemajuan = () => {}) {
  const foto = siapkanFoto(kanvas, huruf);
  if (!foto) return null;
  const H = tengahan(huruf.map((m) => m.h)), contoh = huruf.filter((_, i) => i % Math.ceil(huruf.length / 5) === 0);
  // Seberapa buram gambarnya: dicoba beberapa tingkat, dipilih yang paling bisa menjelaskan gambar.
  let buram = H * .03, q = 90 / H;
  const petak = contoh.map((m) => petakHuruf(m, miring, foto, q)), bebas = [.92, 1.45];
  let nilai = Infinity, pekat = 1;
  const uji = async (b) => {
    let e = 0;
    const isi = [];
    for (const s of petak) {
      const l = { ...s, dasar: kabur(s.lain, s.w, s.h, b * q) };
      let r = null;
      for (const a of bentukAwal(s, S, q, b / S).slice(2, 4)) if (a.length) { const c = cocokGaris(a, l, 16, b * q, bebas); if (!r || nilaiGalat(c) < nilaiGalat(r)) r = c; }
      if (r) { e += nilaiGalat(r); isi.push(r.isi); }
    }
    if (isi.length && e < nilai) { nilai = e; buram = b; pekat = tengahan(isi); }
    await napas();
  };
  for (const b of [.009, .014, .02, .028, .038, .05, .065]) await uji(b * H);
  for (const f of [.86, 1.16]) await uji(buram * f);
  q = Math.max(80 / H, Math.min(170 / H, 2 / buram));
  const hasil = [], isi = [pekat * .96, pekat * 1.04];
  for (const m of huruf) {
    const s = petakHuruf(m, miring, foto, q), sig = Math.max(.5, buram * q);
    s.dasar = kabur(s.lain, s.w, s.h, sig);
    let r = null;
    const nilaiIni = (c) => nilaiGalat(c) * (1 + Math.max(0, lewatKotak(c.garis, s) - sig * 1.2 - 1) * 2), coba = (c) => { if (!r || nilaiIni(c) < nilaiIni(r)) r = c; };
    for (const a of bentukAwal(s, S, q, buram / S)) if (a.length) coba(cocokGaris(a, s, 14, sig, isi));
    if (r) for (const n of [24, 14]) { const g = buangTitik(r.garis, 1.5); if (g.length) coba(cocokGaris(g, s, n, sig, isi)); }
    const f = S * q;
    hasil.push(r && { galat: r.galat, garis: r.garis.map((g) => g.map(([x, y, t]) => [(x - TEPI) / f, (s.k.h * q + TEPI - y) / f, t])) });
    kemajuan(hasil.length / huruf.length);
    if (hasil.length % 4 === 0) await napas();
  }
  hasil.buram = buram / H;
  hasil.pekat = pekat;
  return hasil;
}
