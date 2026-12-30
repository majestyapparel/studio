// Cari font dari gambar tulisan. Pembandingnya ada di cocok.js.
const kanvas2 = $("kanvas"), gb = { asli: null, dasar: null, pilih: null, warna: null, potongan: [], jumlah: 0 };
const SISI = 2400;
const barisTeks = (t) => t.split("\n").map((b) => b.replace(/\s/g, "")).filter(Boolean);
const bersih = (t) => [...barisTeks(t).join("")];

async function pakaiGambar(berkas) {
  if (!berkas?.type.startsWith("image/")) return;
  let foto;
  try { foto = await createImageBitmap(berkas); } catch {
    $("taruh").querySelector("p").textContent = "Gambar itu tidak bisa dibuka. Coba JPG atau PNG, atau";
    return;
  }
  bukaGambar();
  const sisi = Math.max(foto.width, foto.height), kecil = sisi < 1000;
  gb.asli = kecil ? jernihkan(foto, Math.min(4, 1400 / sisi)) : foto;
  gb.foto = foto;
  if (cocok && !modeBuat()) { cocok = null; saring(); pasangMode(); }
  Object.assign(gb, { pilih: null, warna: null, jernih: kecil });
  $("diperjelas").hidden = !kecil;
  $("putar").value = 0;
  $("kabar").textContent = "";
  $("taruh").hidden = true;
  $("olah").hidden = false;
  // Susunan A-Z langsung dibaca tanpa diminta.
  $("isi").value = "";
  putar();
  isiOtomatis(true);
}
$("pilih").onclick = $("ganti").onclick = () => $("berkas").click();
$("berkas").onchange = (e) => { pakaiGambar(e.target.files[0]); e.target.value = ""; };
addEventListener("paste", (e) => {
  const f = [...e.clipboardData.files].find((x) => x.type.startsWith("image/"));
  if (f) { e.preventDefault(); pakaiGambar(f); }
});
addEventListener("dragover", (e) => { e.preventDefault(); $("taruh").classList.add("siap"); });
addEventListener("dragleave", () => $("taruh").classList.remove("siap"));
addEventListener("drop", (e) => { e.preventDefault(); $("taruh").classList.remove("siap"); pakaiGambar(e.dataTransfer.files[0]); });

function putar() {
  const a = gb.asli, s = Math.min(SISI / a.width, SISI / a.height, 3), c = gb.dasar = document.createElement("canvas");
  c.width = Math.round(a.width * s);
  c.height = Math.round(a.height * s);
  const x = c.getContext("2d", { willReadFrequently: true });
  x.fillStyle = "#fff";
  x.fillRect(0, 0, c.width, c.height);
  x.translate(c.width / 2, c.height / 2);
  x.rotate($("putar").value * Math.PI / 180);
  x.drawImage(a, -c.width / 2, -c.height / 2, c.width, c.height);
  kanvas2.width = c.width;
  kanvas2.height = c.height;
  lukis();
  bacaNanti();
}
function lukis() {
  const x = kanvas2.getContext("2d"), p = gb.pilih, { width: w, height: h } = kanvas2;
  x.drawImage(gb.dasar, 0, 0);
  if (!p) return;
  x.fillStyle = "#1c2052b0";
  x.beginPath();
  x.rect(0, 0, w, h);
  x.rect(p.x, p.y, p.w, p.h);
  x.fill("evenodd");
  x.strokeStyle = "#ffd23f";
  x.lineWidth = 3 * w / kanvas2.clientWidth;
  x.strokeRect(p.x, p.y, p.w, p.h);
}

let tarik = null;
const letak = (e) => {
  const r = kanvas2.getBoundingClientRect(), jepit = (v, m) => Math.max(0, Math.min(m, v));
  return { x: jepit((e.clientX - r.left) * kanvas2.width / r.width, kanvas2.width - 1), y: jepit((e.clientY - r.top) * kanvas2.height / r.height, kanvas2.height - 1) };
};
kanvas2.onpointerdown = (e) => { tarik = { ...letak(e), cx: e.clientX, cy: e.clientY, geser: false }; kanvas2.setPointerCapture(e.pointerId); };
kanvas2.onpointermove = (e) => {
  if (!tarik) return;
  if (Math.hypot(e.clientX - tarik.cx, e.clientY - tarik.cy) > 8) tarik.geser = true;
  if (!tarik.geser) return;
  const l = letak(e);
  gb.pilih = { x: Math.min(l.x, tarik.x), y: Math.min(l.y, tarik.y), w: Math.abs(l.x - tarik.x), h: Math.abs(l.y - tarik.y) };
  lukis();
};
kanvas2.onpointerup = () => {
  if (!tarik) return;
  if (!tarik.geser) {
    const p = gb.dasar.getContext("2d").getImageData(Math.max(0, tarik.x - 1), Math.max(0, tarik.y - 1), 3, 3).data;
    gb.warna = [0, 1, 2].map((k) => { let s = 0; for (let i = k; i < p.length; i += 4) s += p[i]; return s / (p.length / 4); });
  } else if (gb.pilih.w < 10 || gb.pilih.h < 10) { gb.pilih = null; lukis(); }
  tarik = null;
  baca();
};
kanvas2.onpointercancel = () => tarik = null;
$("putar").oninput = putar;
$("otomatis").onclick = () => { gb.warna = null; baca(); };

// Bagian yang dipilih, dibesarkan sampai tiap baris cukup tinggi untuk dibaca. Disimpan supaya mengetik tetap ringan.
function siapkanPotongan(p, baris) {
  const kunci = [p.x, p.y, p.w, p.h, baris, $("putar").value].join();
  if (gb.siap?.kunci === kunci && gb.siap.dasar === gb.dasar) return gb.siap.c;
  const s = Math.min(240 * baris / p.h, (baris > 1 ? 2400 : 1500) / p.w, Math.sqrt(3.5e6 / (p.w * p.h))), c = document.createElement("canvas");
  // Foto besar tapi tulisannya kecil: potongannya saja yang diperjelas.
  const kali = gb.jernih ? 1 : Math.min(4, s * gb.dasar.width / gb.asli.width);
  c.width = Math.max(4, Math.round(p.w * s));
  c.height = Math.max(4, Math.round(p.h * s));
  const x = c.getContext("2d", { willReadFrequently: true });
  x.imageSmoothingQuality = "high";
  if (kali > 1.5) {
    const b = document.createElement("canvas");
    b.width = Math.max(4, Math.round(c.width / kali));
    b.height = Math.max(4, Math.round(c.height / kali));
    b.getContext("2d").drawImage(gb.dasar, p.x, p.y, p.w, p.h, 0, 0, b.width, b.height);
    x.drawImage(jernihkan(b, kali), 0, 0, c.width, c.height);
  } else x.drawImage(gb.dasar, p.x, p.y, p.w, p.h, 0, 0, c.width, c.height);
  gb.siap = { kunci, dasar: gb.dasar, c };
  return c;
}
// Potongan yang sama, tetapi dari gambar asli yang belum ditajamkan. Ukurannya sama dengan siapkanPotongan.
function potonganMentah() {
  const p = gb.pilih || { x: 0, y: 0, w: gb.dasar.width, h: gb.dasar.height }, c = document.createElement("canvas"), { width: w, height: h } = gb.dasar;
  c.width = gb.siap.c.width;
  c.height = gb.siap.c.height;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.imageSmoothingQuality = "high";
  x.scale(c.width / p.w, c.height / p.h);
  x.translate(w / 2 - p.x, h / 2 - p.y);
  x.rotate($("putar").value * Math.PI / 180);
  x.drawImage(gb.foto, -w / 2, -h / 2, w, h);
  return c;
}
let jedaBaca;
const bacaNanti = () => { clearTimeout(jedaBaca); jedaBaca = setTimeout(baca, 300); };
$("isi").oninput = bacaNanti;
function baca() {
  clearTimeout(jedaBaca);
  if (!gb.dasar) return;
  $("otomatis").hidden = !gb.warna;
  if (gb.warna) $("otomatis").querySelector("i").style.background = `rgb(${gb.warna})`;
  const huruf = bersih($("isi").value), kotakTampil = $("potongan");
  kotakTampil.replaceChildren();
  gb.potongan = [];
  if (!huruf.length) return;
  const p = gb.pilih || { x: 0, y: 0, w: gb.dasar.width, h: gb.dasar.height };
  const baris = barisTeks($("isi").value), c = siapkanPotongan(p, baris.length);
  const { potongan, asli, salah, terlihat } = pisah(topeng(c.getContext("2d").getImageData(0, 0, c.width, c.height), gb.warna), baris.join("\n"));
  gb.potongan = potongan;
  gb.jumlah = asli;
  gb.salah = salah;
  potongan.forEach((m, i) => {
    const t = document.createElement("canvas"), d = new ImageData(m.w, m.h), u = buat("span");
    t.width = m.w;
    t.height = m.h;
    m.d.forEach((v, j) => { if (v) d.data.set([16, 35, 30, 255], j * 4); });
    t.getContext("2d").putImageData(d, 0, 0);
    t.setAttribute("aria-hidden", true);
    u.append(t, huruf[i] ?? "?");
    kotakTampil.append(u);
  });
  const diketik = huruf.join(""), hampir = !SUSUNAN.includes(diketik) && SUSUNAN.some((s) => bedaKetik(diketik, s) <= Math.min(4, s.length * .12));
  if (hampir) {
    const b = buat("button", "sepi", "Isi A-Z otomatis");
    b.type = "button";
    b.onclick = isiOtomatis;
    return kabar(salah ? `Baris ${salah} diketik ${[...baris[salah - 1]].length} huruf, di gambar terlihat sekitar ${terlihat}. ` : "Ketikannya hampir A-Z, tapi ada huruf yang beda. ", b);
  }
  kabar(salah ? `Baris ${salah} diketik ${[...baris[salah - 1]].length} huruf, di gambar terlihat sekitar ${terlihat}. Cek ketikannya, atau rapatkan kotaknya ke tulisan.`
    : potongan.length !== huruf.length ? "Hurufnya belum terbaca satu per satu. Rapatkan kotaknya ke tulisan, atau ketuk bagian dalam huruf."
    : asli !== huruf.length ? "Periksa potongan hurufnya: tiap potongan harus pas satu huruf." : "");
}
// Banyak huruf yang harus diganti supaya a sama dengan b.
function bedaKetik(a, b) {
  let d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const e = [i];
    for (let j = 1; j <= b.length; j++) e[j] = Math.min(d[j] + 1, e[j - 1] + 1, d[j - 1] + (a[i - 1] !== b[j - 1]));
    d = e;
  }
  return d[b.length];
}
// Isi A-Z dan angka sesuai baris yang terlihat di gambar.
async function isiOtomatis(sendiri) {
  if (!gb.dasar) return;
  const tombol = $("isiAZ"), kabar = kabarUntuk(badan.dataset.mode), cari = !modeBuat();
  tombol.disabled = true;
  kabar("Membaca susunan huruf...");
  await new Promise((r) => setTimeout(r, 30));
  try {
    const dasar = gb.dasar, p = gb.pilih || { x: 0, y: 0, w: dasar.width, h: dasar.height }, c = siapkanPotongan(p, 5);
    const t = await tebakSusunan(topeng(c.getContext("2d").getImageData(0, 0, c.width, c.height), gb.warna));
    if (dasar !== gb.dasar || (sendiri === true && $("isi").value)) return kabar("");
    if (!t || t.nilai > .22) kabar(sendiri === true && cari ? "" : "Tidak terlihat susunan A-Z di gambar ini. Ketik tulisannya, atau tarik kotak di sekitar hurufnya lalu klik Isi A-Z otomatis.");
    else {
      // Judul dan hiasan yang dilewati dikeluarkan dari kotak pilihan.
      if (t.lewat) {
        const s = p.w / c.width, a = t.h / t.teks.split("\n").length * .12, x = Math.max(0, t.x - a), y = Math.max(0, t.y - a);
        gb.pilih = { x: p.x + x * s, y: p.y + y * s, w: Math.min(c.width - x, t.w + a * 2) * s, h: Math.min(c.height - y, t.h + a * 2) * s };
        lukis();
      }
      $("isi").value = t.teks;
      baca();
      if (!gb.salah) kabar("Sudah diisi. Cek potongan hurufnya, harus sama dengan huruf di bawahnya.");
    }
  } catch { kabar("Gagal membaca susunan huruf. Periksa internet, lalu coba lagi."); }
  finally { tombol.disabled = false; }
}
$("isiAZ").onclick = isiOtomatis;
function kabar(teks, ...tautan) { $("kabar").replaceChildren(teks, ...tautan); }

if (!window.queryLocalFonts) $("barisLokal").remove();
async function sidikLokal(huruf, kabar) {
  const jeda = () => new Promise((r) => setTimeout(r));
  const unik = [...new Set(huruf)], sidik = new Map(unik.map((h) => [h, new Uint8Array(lokal.daftar.length * REKAM)]));
  const daftar = lokal.daftar.map((f) => [f[0], 400]);
  for (let i = 0; i < daftar.length; i++) {
    try {
      await ambilGaya(daftar[i][0]);
      const kurang = new Set(hurufKurang(daftar[i][0], "400", unik.join("")));
      for (const h of unik) if (!kurang.has(h)) sidik.get(h).set(rekam(gambarHuruf(h, daftar[i][0], 400, 64), 64), i * REKAM);
    } catch { /* font rusak dilewati */ }
    if (i % 10 === 0) { kabar(`Membaca font di komputer ini: ${i} dari ${daftar.length}`); await jeda(); }
  }
  return { daftar, sidik };
}

// Pasangan [huruf, bentuk] yang siap dibandingkan, atau null kalau gambarnya belum siap.
function ambilPakai(boleh = (h) => HURUF.includes(h)) {
  baca();
  const semua = bersih($("isi").value);
  if (!semua.length) { kabar("Ketik dulu tulisan yang ada di gambar, atau klik Isi A-Z otomatis."); $("isi").focus(); return null; }
  if (gb.salah || gb.potongan.length !== semua.length) return null;
  const pakai = semua.map((h, i) => [h, gb.potongan[i]]).filter(([h]) => boleh(h));
  if (!pakai.length) { kabar("Yang bisa dibaca hanya huruf A-Z dan angka."); return null; }
  return pakai;
}

$("tebak").onsubmit = async (e) => {
  e.preventDefault();
  if (modeBuat()) return $("buatFont").click();
  const tombol = e.target.querySelector("[type=submit]");
  const pakai = ambilPakai();
  if (!pakai) return;
  const huruf = pakai.map((x) => x[0]), kabar = kabarUntuk("cari"), contoh = barisTeks($("isi").value)[0].slice(0, 24);
  tombol.disabled = true;
  try {
    let tambahan, gagalLokal = "";
    if ($("pakaiLokal")?.checked) try {
      await ambilLokal();
      tambahan = await sidikLokal(huruf, kabar);
    } catch { $("pakaiLokal").checked = false; gagalLokal = "Font di komputer ini tidak ikut dibandingkan karena belum diizinkan. "; }
    kabar("Membandingkan...");
    const muatFont = async (nama, berat, teks) => {
      await ambilGaya(nama, [String(berat)]);
      await document.fonts.load(`${berat} 40px "${nama}"`, teks);
    };
    const temuan = await cocokkan(huruf.join(""), pakai.map((x) => x[1]), { muatFont, tambahan, kemajuan: (v) => kabar(`Membandingkan... ${Math.round(v * 100)}%`) });
    if (!temuan.length) throw new Error("kosong");
    cocok = new Map();
    for (const t of temuan) if (!cocok.has(t.nama) && cocok.size < 20) cocok.set(t.nama, { urut: cocok.size, berat: t.berat, miring: t.miring });
    $("teks").value = contoh;
    $("cari").value = $("jenis").value = "";
    saring();
    pasangMode();
    const wtf = buat("a", "", "WhatTheFont");
    wtf.href = "https://www.myfonts.com/pages/whatthefont";
    wtf.target = "_blank";
    wtf.rel = "noopener";
    const awalan = temuan[0].skor < .1 ? `Paling mirip: ${temuan[0].nama}. Bandingkan dengan contoh di bawah.`
      : temuan[0].skor < .2 ? "Ketemu beberapa yang mirip. Bandingkan dengan contoh di bawah."
      : "Tidak ada yang benar-benar sama, ini yang paling mendekati. Font berbayar atau dari dafont bisa dicari di ";
    kabar(gagalLokal + awalan, ...temuan[0].skor < .2 ? [] : [wtf, "."]);
    $("jumlah").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "center" });
  } catch {
    kabar("Gagal membandingkan. Periksa internet, lalu coba lagi.");
  }
  tombol.disabled = false;
};
