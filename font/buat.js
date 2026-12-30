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
  let terbaik = 0, nilai = -1;
  for (let a = -16; a <= 26; a++) {
    let s = 0;
    for (const { h, m } of ada) {
      if ("AVWXYMSOvwxyzoscMZ278".includes(h) && ada.length > 1) continue;
      const t = tegakkan(m, a), kolom = new Float64Array(t.w);
      t.d.forEach((v, i) => { if (v) kolom[i % t.w]++; });
      s += kolom.reduce((x, v) => x + (v / t.h) ** 2, 0) / t.h;
    }
    s -= Math.abs(a) * 1e-4;
    if (s > nilai) { nilai = s; terbaik = a; }
  }
  return terbaik;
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

async function tambahHuruf(pakai) {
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
  const acuan = ada.filter((x) => dasar.some((d) => d[1] === x.m)), S = tengahan(acuan.map(({ m, d }) => m.h / (d.atas - d.bawah)));
  const B = new Map();
  for (const k of new Set(ada.map((x) => x.m.baris || 0))) {
    const l = ada.filter((x) => (x.m.baris || 0) === k), rata = l.filter((x) => HURUF.includes(x.h));
    B.set(k, tengahan((rata.length ? rata : l).map(({ m, d }) => m.y + m.h + S * d.bawah)));
  }
  if (!(S > 0)) throw new Error("ukuran");
  const lebar = [], celah = [], tebal = [], miring = ukurMiring(acuan);
  ada.forEach(({ h, m, d }, i) => {
    const dasarBaris = B.get(m.baris || 0), utama = acuan.some((x) => x.m === m);
    const t = tegakkan(m, miring), k = kotak(t);
    if (utama) lebar.push(k.w / S / d.lebar);
    if (utama) tebal.push(tebalGoresan(m) / S - tebalGoresan(d.m) * d.s);
    const b = ada[i + 1]?.m;
    if (b && (b.baris || 0) === (m.baris || 0)) celah.push((b.x - m.x - m.w) / S);
    if (buatan.huruf.has(h)) return;
    let a = (dasarBaris - m.y) / S, c = (dasarBaris - m.y - m.h) / S;
    if (HURUF.includes(h) && Math.abs(a - d.atas) < 110 && Math.abs(c - d.bawah) < 110) { a = d.atas; c = d.bawah; }
    buatan.huruf.set(h, { lebar: k.w / S, garis: bentukHuruf(t, Math.max(.8, m.h * .014), 10, (x, y) => [(x - k.x) / S, a - (y - k.y) / k.h * (a - c)], true) });
  });
  if (buatan.isian.size === 0) {
    buatan.lebar = Math.max(.5, Math.min(1.8, tengahan(lebar)));
    buatan.celah = celah.length ? Math.max(24, Math.min(140, tengahan(celah))) : 60;
    const selisih = Math.max(-5, Math.min(5, tengahan(tebal) / 2 / (1000 / 240)));
    for (const h of semua) {
      const d = ukurDonor(h);
      if (!d) continue;
      kanvasHuruf.font = `${buatan.donor.berat} 1000px "${buatan.donor.nama}"`;
      const m = ubahTebal(d.m, selisih), k = kotak(m) || kotak(d.m), dk = kotak(d.m), fx = dk.w / k.w, fy = dk.h / k.h;
      buatan.isian.set(h, { maju: kanvasHuruf.measureText(h).width * buatan.lebar, garis: bentukHuruf(m, .9, 3, (x, y) => [((x - k.x) * fx + dk.x - d.px) * d.s * buatan.lebar, (d.px * 2 - dk.y - (y - k.y) * fy) * d.s], false) });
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
    daftar.push(a ? { h, asli: true, kode, maju: a.lebar + buatan.celah, garis: a.garis.map((g) => g.map(([x, y, s]) => [x + buatan.celah / 2, y, s])) } : { h, kode, ...b });
  }
  return daftar;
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
  e.target.disabled = true;
  kabar("Membuat font...");
  await new Promise((r) => setTimeout(r, 30));
  try {
    const baru = buatan.huruf.size === 0;
    await tambahHuruf(pakai);
    if (baru) {
      const t = barisTeks($("isi").value)[0].slice(0, 12);
      $("namaFont").value = "Studio " + t[0].toUpperCase() + t.slice(1).toLowerCase().replace(/[^a-z0-9 ]/g, "");
      $("ketikBuatan").value = t + " ABCDE 1234567890";
    }
    await tampilBuatan();
    kabar("Font jadi. Lihat hasilnya di bawah.");
    $("buatan").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "nearest" });
  } catch {
    kabar("Font belum bisa dibuat dari gambar ini. Periksa potongan huruf dan internet, lalu coba lagi.");
  }
  e.target.disabled = false;
};
$("isiKurang").onchange = $("namaFont").onchange = () => tampilBuatan();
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
