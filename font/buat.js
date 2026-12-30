// Buat font dari gambar: huruf di gambar dijiplak, huruf yang tidak ada diisi dari font terbuka yang paling mirip.
const TANDA = ".,-!?&'/():+", buatan = { huruf: new Map(), donor: null, lebar: 1, celah: 60, isian: new Map(), berkas: null, wajah: null };

function ukurDonor(h) {
  const px = 240, m = gambarHuruf(h, buatan.donor.nama, buatan.donor.berat, px), k = kotak(m);
  if (!k) return null;
  const s = 1000 / px;
  return { m, s, px, atas: (px * 2 - k.y) * s, bawah: (px * 2 - k.y - k.h) * s, lebar: k.w * s };
}
const tengahan = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];

// Sudut miring tulisan: dicari sudut yang membuat batang huruf paling tegak lurus.
function ukurMiring(ada) {
  let terbaik = 0, nilai = -1, tegak = 0;
  for (let a = -16; a <= 26; a++) {
    let s = 0;
    for (const { h, m } of ada) {
      if ("AVWXYMSOvwxyzoscMZ278".includes(h) && ada.length > 1) continue;
      const t = tegakkan(m, a), kolom = new Float64Array(t.w);
      t.d.forEach((v, i) => { if (v) kolom[i % t.w]++; });
      s += kolom.reduce((x, v) => x + (v / t.h) ** 2, 0) / t.h;
    }
    if (a === 0) tegak = s;
    if (s > nilai) { nilai = s; terbaik = a; }
  }
  // Diluruskan hanya kalau batang hurufnya jelas jadi lebih tegak.
  return nilai > tegak * 1.015 ? terbaik : 0;
}
// Tebal rata-rata goresan, dalam satuan titik topeng.
function tebalGoresan(m) {
  let isi = 0, tepi = 0;
  m.d.forEach((v, i) => {
    if (!v) return;
    isi++;
    const x = i % m.w;
    if (!x || x === m.w - 1 || !m.d[i - 1] || !m.d[i + 1] || !m.d[i - m.w] || !m.d[i + m.w]) tepi++;
  });
  return tepi ? 2 * isi / tepi : 0;
}
// Menebalkan (r > 0) atau menipiskan (r < 0) bentuk sebesar r titik di tiap sisi.
function ubahTebal(m, r) {
  const R = Math.abs(r);
  if (R < .5) return m;
  const d = Uint8Array.from(m.d), n = Math.ceil(R), cari = r > 0 ? 1 : 0;
  for (let y = n; y < m.h - n; y++) for (let x = n; x < m.w - n; x++) {
    const i = y * m.w + x;
    if (m.d[i] === cari) continue;
    lewat: for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) if (a * a + b * b <= R * R && m.d[i + a * m.w + b] === cari) { d[i] = cari; break lewat; }
  }
  return { d, w: m.w, h: m.h };
}

// Seberapa sama garis hasil jiplakan dengan bentuk di gambar: 1 = persis.
function kemiripan(garis, m, k) {
  const H = 160, W = Math.max(16, Math.round(H * k.w / k.h)), titik = garis.flat();
  if (!titik.length) return 0;
  const xs = titik.map((p) => p[0]), ys = titik.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
  c.width = W; c.height = H;
  const P = (p) => [(p[0] - x0) / (x1 - x0) * W, (y1 - p[1]) / (y1 - y0) * H], T = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  x.beginPath();
  for (const g of garis) {
    const n = g.length, awal = g[0][2] ? g[0] : T(g[n - 1], g[0]);
    x.moveTo(...P(awal));
    for (let i = g[0][2] ? 1 : 0; i < n; i++) {
      const p = g[i], q = i + 1 < n ? g[i + 1] : awal;
      if (p[2]) x.lineTo(...P(p)); else x.quadraticCurveTo(...P(p), ...P(i + 1 < n && !q[2] ? T(p, q) : q));
    }
    x.closePath();
  }
  x.fill();
  const d = x.getImageData(0, 0, W, H).data;
  let sama = 0, semua = 0;
  for (let i = 0; i < W * H; i++) {
    const a = d[i * 4 + 3] > 127, b = m.d[(k.y + Math.floor((Math.floor(i / W) + .5) * k.h / H)) * m.w + k.x + Math.floor((i % W + .5) * k.w / W)];
    sama += a && b ? 1 : 0;
    semua += a || b ? 1 : 0;
  }
  return sama / semua;
}
// Titik yang benar-benar dilewati garis (titik kendali kurva ada di luar garis).
const titikGaris = (garis) => rincian(garis).flatMap((r, a) => r.map((b) => b.reduce((t, [i, f]) => [t[0] + garis[a][i][0] * f, t[1] + garis[a][i][1] * f], [0, 0])));
// Batas huruf dihitung dari garisnya sendiri: kiri di 0, atas dan bawah tepat di a dan c.
function rapatkan(garis, a, c, f = 1) {
  const s = titikGaris(garis), x0 = Math.min(...s.map((p) => p[0])), y0 = Math.min(...s.map((p) => p[1])), y1 = Math.max(...s.map((p) => p[1]));
  return garis.map((g) => g.map(([x, y, t]) => [(x - x0) * f, c + (y - y0) / (y1 - y0) * (a - c), t]));
}
// Tinggi disamaratakan: huruf besar dan angka semuanya dari garis dasar sampai T, hanya ekor Q dan J yang boleh turun.
// Huruf kecil disamakan per kelompok. Hasilnya batas atas, batas bawah, dan pembesaran supaya lebarnya ikut sebanding.
const BESAR = /[A-Z0-9]/;
function ukurKelompok(daftar) {
  const ambil = (huruf, sisi) => { const l = daftar.filter((x) => huruf.includes(x.h)).map((x) => x[sisi]); return l.length ? tengahan(l) : null; };
  return { x: ambil("acemnorsuvwxz", "a"), naik: ambil("bdfhkl", "a"), turun: ambil("gpqy", "c") };
}
function rataTinggi(h, a, c, T, kel) {
  if (BESAR.test(h)) {
    const ekor = "QJ".includes(h) && c < -.06 * (a - c), f = T / (ekor ? a : a - c);
    return { a: T, c: ekor ? c * f : 0, f };
  }
  if (!/[a-z]/.test(h)) return { a, c, f: 1 };
  const dekat = (v, ...tujuan) => tujuan.find((t) => t !== null && Math.abs(v - t) < T * .16) ?? v;
  const x = kel.x === null ? null : dekat(kel.x, Math.abs(kel.x - T) < T * .08 ? T : null), naik = kel.naik === null ? null : dekat(kel.naik, T);
  const a2 = "acemnorsuvwxzgpqy".includes(h) ? dekat(a, x) : "bdfhkl".includes(h) ? dekat(a, naik) : a, c2 = "gjpqy".includes(h) ? dekat(c, kel.turun, 0) : dekat(c, 0);
  return { a: a2, c: c2, f: (a2 - c2) / (a - c) };
}
// Jiplakan paling rapi dipakai, kecuali jiplakan yang lebih setia jelas lebih mirip gambarnya.
function jiplak(t, k, tinggi, ubah) {
  let terbaik = null, nilai = 0;
  for (const [halus, batas, rapi] of [[.014, 10, true], [.009, 7, true], [.009, 6, false]]) {
    const garis = bentukHuruf(t, Math.max(.8, tinggi * halus), batas, ubah, rapi), n = kemiripan(garis, t, k);
    if (!terbaik || n > nilai + .012) { terbaik = garis; nilai = n; }
  }
  return terbaik;
}

async function tambahHuruf(pakai) {
  const mentah = potonganMentah(), kabar = kabarUntuk("buat");
  // Font pengisi dicari dari huruf besar dan angka kalau cukup, paling banyak 20 huruf.
  const besar = pakai.filter(([h]) => /[A-Z0-9]/.test(h)), dasar = besar.length > 3 ? besar : pakai.filter(([h]) => HURUF.includes(h));
  const contoh = dasar.filter((_, i) => i % Math.ceil(dasar.length / 20) === 0), teks = contoh.map((x) => x[0]).join("");
  if (!teks) throw new Error("huruf");
  const muatFont = async (nama, berat, t) => {
    await ambilGaya(nama, [String(berat)]);
    await document.fonts.load(`${berat} 40px "${nama}"`, t);
  };
  // Donor hanya font OFL: lisensinya mengizinkan bentuknya dipakai ulang dan dibagikan.
  const temuan = await cocokkan(teks, contoh.map((x) => x[1]), { muatFont });
  const ofl = temuan.filter((t) => FONT.find((f) => f[0] === t.nama)?.[4].startsWith("ofl/"));
  if (!ofl.length) throw new Error("donor");
  buatan.donor ||= ofl[0];
  const semua = [...new Set(HURUF + TANDA + pakai.map((x) => x[0]).join(""))].join("");
  await muatFont(buatan.donor.nama, buatan.donor.berat, semua);
  const ada = pakai.map(([h, m]) => ({ h, m, d: ukurDonor(h) })).filter((x) => x.d);
  if (!ada.length) throw new Error("donor");
  // Ukuran disamakan dengan font pengisi, garis dasar dihitung per baris: y gambar = B - S * y huruf.
  const T = buatan.tinggi = Math.max(300, ukurDonor("H")?.atas || 700), tegak = (l) => l.filter((x) => !"gjpqyQJ".includes(x.h));
  const acuan = ada.filter((x) => dasar.some((d) => d[1] === x.m)), kapital = tegak(ada).filter((x) => /[A-Z]/.test(x.h)), angka = ada.filter((x) => /[0-9]/.test(x.h));
  const S = tengahan(kapital.length ? kapital.map((x) => x.m.h / T) : angka.length ? angka.map((x) => x.m.h / T) : acuan.map(({ m, d }) => m.h / (d.atas - d.bawah)));
  const B = new Map();
  for (const k of new Set(ada.map((x) => x.m.baris || 0))) {
    const l = ada.filter((x) => (x.m.baris || 0) === k), rata = tegak(l).filter((x) => HURUF.includes(x.h));
    B.set(k, tengahan(rata.length ? rata.map(({ m }) => m.y + m.h) : l.map(({ m, d }) => m.y + m.h + S * d.bawah)));
  }
  for (const x of ada) { x.a = (B.get(x.m.baris || 0) - x.m.y) / S; x.c = x.a - x.m.h / S; }
  const kelompok = ukurKelompok(ada);
  if (!(S > 0)) throw new Error("ukuran");
  const lebar = [], celah = [], tebal = [], miring = buatan.miring = ukurMiring(acuan);
  if (!buatan.huruf.size) {
    buatan.condong = miring;
    $("miringkan").checked = miring > 5;
    $("barisMiring").hidden = miring <= 5;
  }
  const setia = await jiplakSetia(ada.map((x) => x.m), miring, mentah, S, (v) => kabar(`Membuat font... ${Math.round(v * 100)}%`));
  buatan.buram = setia?.buram;
  buatan.pekat = setia?.pekat;
  ada.forEach(({ h, m, d, a, c }, i) => {
    const utama = acuan.some((x) => x.m === m);
    const t = tegakkan(m, miring), k = kotak(t);
    if (utama) lebar.push(k.w / S / d.lebar);
    if (utama) tebal.push(tebalGoresan(m) / S - tebalGoresan(d.m) * d.s);
    const b = ada[i + 1]?.m;
    if (b && (b.baris || 0) === (m.baris || 0)) celah.push((b.x - m.x - m.w) / S);
    if (buatan.huruf.has(h)) return;
    const r = rataTinggi(h, a, c, T, kelompok);
    buatan.huruf.set(h, { garis: rapatkan(setia?.[i]?.garis || jiplak(t, k, m.h, (x, y) => [(x - k.x) / S, (k.y + k.h - y) / S]), r.a, r.c, r.f) });
  });
  if (buatan.isian.size === 0) {
    buatan.lebar = Math.max(.5, Math.min(1.8, tengahan(lebar)));
    buatan.celah = celah.length ? Math.max(24, Math.min(140, tengahan(celah))) : 60;
    const selisih = Math.max(-5, Math.min(5, tengahan(tebal) / 2 / (1000 / 240)));
    for (const h of semua) {
      const d = ukurDonor(h);
      if (!d) continue;
      kanvasHuruf.font = `${buatan.donor.berat} 1000px "${buatan.donor.nama}"`;
      const r = BESAR.test(h) ? rataTinggi(h, d.atas, d.bawah, T) : { a: d.atas, c: d.bawah, f: 1 };
      const m = ubahTebal(d.m, selisih), k = kotak(m) || kotak(d.m), dk = kotak(d.m), fx = dk.w / k.w;
      buatan.isian.set(h, { maju: kanvasHuruf.measureText(h).width * buatan.lebar * r.f, garis: bentukHuruf(m, .9, 3, (x, y) => [((x - k.x) * fx + dk.x - d.px) * d.s * buatan.lebar * r.f, r.a - (y - k.y) / k.h * (r.a - r.c)], false) });
    }
  }
}

function susunBuatan() {
  const isi = $("isiKurang").checked, kecilJadiBesar = ![...buatan.huruf.keys()].some((h) => /[a-z]/.test(h)), daftar = [
    { kode: [], maju: 500, garis: [[[50, 0, 1], [50, 700, 1], [450, 700, 1], [450, 0, 1]], [[100, 50, 1], [400, 50, 1], [400, 650, 1], [100, 650, 1]]] },
    { kode: [32, 160], maju: 260 * buatan.lebar, garis: [] }];
  for (const h of new Set([...HURUF + TANDA, ...buatan.huruf.keys()])) {
    if (kecilJadiBesar && /[a-z]/.test(h)) continue;
    const a = buatan.huruf.get(h), b = isi && buatan.isian.get(h);
    if (!a && !b) continue;
    const kode = [h.charCodeAt(0)];
    if (kecilJadiBesar && /[A-Z]/.test(h)) kode.push(h.toLowerCase().charCodeAt(0));
    daftar.push(a ? { h, asli: true, kode, maju: Math.max(...titikGaris(a.garis).map((p) => p[0])) + buatan.celah, garis: a.garis.map((g) => g.map(([x, y, s]) => [x + buatan.celah / 2, y, s])) } : { h, kode, ...b });
  }
  // Font miring dijiplak tegak supaya teliti, lalu dimiringkan lagi seperti di gambar.
  if (!$("miringkan").checked) return daftar;
  const t = Math.tan(buatan.condong * Math.PI / 180);
  return daftar.map((d) => d.h ? { ...d, garis: d.garis.map((g) => g.map(([x, y, s]) => [x + (y - 350) * t, y, s])) } : d);
}
const namaBuatan = () => $("namaFont").value.replace(/[^A-Za-z0-9 ]/g, "").trim().slice(0, 28) || "Font Buatan";
async function tampilBuatan() {
  const daftar = susunBuatan(), dariGambar = daftar.filter((d) => d.asli).length, isian = daftar.length - 2 - dariGambar, donor = buatan.donor.nama;
  buatan.berkas = buatTTF(namaBuatan(), daftar, isian ? `Dibuat di Studio. Sebagian huruf dari ${donor}, lisensi SIL OFL 1.1.` : "Dibuat di Studio.");
  const wajah = new FontFace("Buatan Studio", buatan.berkas);
  await wajah.load();
  if (buatan.wajah) document.fonts.delete(buatan.wajah);
  document.fonts.add(buatan.wajah = wajah);
  $("buatan").hidden = false;
  $("ringkas").textContent = `${dariGambar} huruf dijiplak dari gambar` + (isian ? `, ${isian} lainnya (warna pudar) diisi dari ${donor}, font terbuka yang paling mirip.` : ". Huruf lain kosong.");
  $("aksara").replaceChildren(...daftar.slice(2).map((d) => buat("span", d.asli ? "asli" : "", d.h)));
  $("cobaBuatan").textContent = $("ketikBuatan").value || " ";
}

$("buatFont").onclick = async (e) => {
  const pakai = ambilPakai((h) => h > " " && h <= "~");
  if (!pakai) return;
  const kabar = kabarUntuk("buat"), t = barisTeks($("isi").value)[0].slice(0, 12);
  e.target.disabled = true;
  kabar("Membuat font...");
  await new Promise((r) => setTimeout(r, 30));
  try {
    const baru = buatan.huruf.size === 0;
    await tambahHuruf(pakai);
    if (baru) {
      $("namaFont").value = "Studio " + t[0].toUpperCase() + t.slice(1).toLowerCase().replace(/[^a-z0-9 ]/g, "");
      $("ketikBuatan").value = t + " ABCDE 1234567890";
    }
    await tampilBuatan();
    kabar("Font jadi. Lihat hasilnya di bawah.");
    $("buatan").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" });
  } catch {
    kabar("Font belum bisa dibuat dari gambar ini. Periksa potongan huruf dan internet, lalu coba lagi.");
  }
  e.target.disabled = false;
};
$("isiKurang").onchange = $("miringkan").onchange = $("namaFont").onchange = () => tampilBuatan();
$("ketikBuatan").oninput = () => $("cobaBuatan").textContent = $("ketikBuatan").value || " ";
$("ulangBuatan").onclick = () => {
  buatan.huruf.clear();
  buatan.isian.clear();
  buatan.donor = null;
  $("buatan").hidden = true;
  kabar("");
};
$("unduhBuatan").onclick = async (e) => {
  await tampilBuatan();
  const nama = namaBuatan(), berkas = [[nama.replace(/ /g, "") + ".ttf", buatan.berkas]], tombol = e.target;
  tombol.disabled = true;
  try {
    if ($("isiKurang").checked) {
      const f = FONT.find((x) => x[0] === buatan.donor.nama), surat = f[5][f[5].length - 1], r = await fetch(SUMBER + f[4] + "/" + surat);
      if (!r.ok) throw new Error(r.status);
      berkas.push([surat, new Uint8Array(await r.arrayBuffer())]);
    }
    simpanBerkas(zip(berkas), nama.replace(/ /g, "-") + ".zip");
    tombol.textContent = "Unduh font";
  } catch { tombol.textContent = "Gagal, coba lagi"; }
  tombol.disabled = false;
};
