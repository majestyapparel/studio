const $ = (id) => document.getElementById(id);
const LANGKAH = 25;
const isian = ["teks", "cari", "jenis", "urut", "ukuran"];
const awal = { teks: "Majesty 1234567890", cari: "", jenis: "", urut: "populer", ukuran: "64" };
const NAMA_JENIS = { sans: "Tanpa kait", serif: "Berkait", display: "Judul dan hiasan", tangan: "Tulisan tangan", mono: "Mesin tik" };
let hasil = [], tampil = 0;

// ---- daftar ----
function buat(tag, kelas, isi) {
  const e = document.createElement(tag);
  if (kelas) e.className = kelas;
  if (isi) e.textContent = isi;
  return e;
}
const ukuranBerkas = (b) => b < 1e6 ? Math.max(1, Math.round(b / 1e3)) + " KB" : (b / 1e6).toFixed(1).replace(".", ",") + " MB";
const contohTeks = () => $("teks").value.trim() || awal.teks;

function gayaUtama([, , jersey, , , , , gaya]) {
  if (jersey && gaya.includes("700")) return "700";
  return gaya.includes("400") ? "400" : gaya[0];
}

function baris(f) {
  const [nama, jenis, , variabel, , , besar, gaya, , , pembuat] = f;
  const li = buat("li"), atas = buat("div", "atas"), ket = buat("div"), tombol = buat("button", "", "Unduh");
  li.font = f;
  tombol.type = "button";
  tombol.setAttribute("aria-label", "Unduh " + nama);
  tombol.onclick = () => unduh(f, tombol);
  const rinci = [NAMA_JENIS[jenis], gaya.length > 1 ? gaya.length + " gaya" : "", variabel ? "variabel" : "", "ZIP " + ukuranBerkas(besar)];
  ket.append(buat("h2", "", nama), buat("p", "", "oleh " + pembuat), buat("p", "", rinci.filter(Boolean).join(", ")));
  atas.append(ket, tombol);
  li.append(atas);
  isiContoh(li);
  return li;
}

function isiContoh(li) {
  li.querySelectorAll(".contoh,.catatan").forEach((e) => e.remove());
  const f = li.font;
  for (const g of $("varian").checked ? f[7] : [gayaUtama(f)]) {
    const d = buat("div", "contoh tunggu", contohTeks());
    d.style.fontFamily = `"${f[0]}",serif`;
    d.style.fontWeight = parseInt(g);
    if (g.endsWith("i")) d.style.fontStyle = "italic";
    li.append(d);
  }
  pengamat.unobserve(li);
  pengamat.observe(li);
}

// ---- pratinjau: huruf baru diambil saat barisnya hampir terlihat ----
const lembar = new Map();
function ambilGaya(nama, gaya) {
  const daftar = gaya.map((g) => [g.endsWith("i") ? 1 : 0, parseInt(g)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const alamat = "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(nama).replace(/%20/g, "+")
    + ":ital,wght@".replace("ital,", daftar.some((d) => d[0]) ? "ital," : "")
    + daftar.map((d) => daftar.some((x) => x[0]) ? d.join(",") : d[1]).join(";") + "&display=block";
  if (!lembar.has(alamat)) lembar.set(alamat, new Promise((ok, gagal) => {
    const l = buat("link");
    l.rel = "stylesheet";
    l.href = alamat;
    l.onload = ok;
    l.onerror = () => { l.remove(); lembar.delete(alamat); gagal(new Error("gaya")); };
    document.head.append(l);
  }));
  return lembar.get(alamat);
}

const kanvas = document.createElement("canvas").getContext("2d");
// Huruf yang tidak ada di font digambar dengan font cadangan, jadi lebarnya ikut berubah saat cadangannya diganti.
function hurufKurang(nama, gaya, teks) {
  const lebar = (h, cadangan) => {
    kanvas.font = `${gaya.endsWith("i") ? "italic " : ""}${parseInt(gaya)} 100px "${nama}",${cadangan}`;
    return kanvas.measureText(h).width;
  };
  return [...new Set(teks.replace(/\s/g, ""))].filter((h) => lebar(h, "monospace") !== lebar(h, "serif"));
}

async function muat(li) {
  const [nama] = li.font, semua = $("varian").checked, teks = contohTeks();
  const gaya = semua ? li.font[7] : [gayaUtama(li.font)];
  let pesan = "";
  try {
    await ambilGaya(nama, gaya);
    await Promise.all(gaya.map((g) => document.fonts.load(`${g.endsWith("i") ? "italic " : ""}${parseInt(g)} 40px "${nama}"`, teks)));
    const kurang = hurufKurang(nama, gaya[0], teks);
    if (kurang.length) pesan = "Font ini tidak punya: " + kurang.join(" ");
  } catch {
    pesan = "Contoh gagal dimuat. Periksa internet, lalu muat ulang halaman.";
  }
  if (semua !== $("varian").checked || teks !== contohTeks()) return;
  li.querySelectorAll(".catatan").forEach((e) => e.remove());
  li.querySelectorAll(".contoh").forEach((d) => d.classList.remove("tunggu"));
  if (pesan) li.append(buat("p", "catatan", pesan));
}
const pengamat = new IntersectionObserver((isi) => {
  for (const i of isi) if (i.isIntersecting) { pengamat.unobserve(i.target); muat(i.target); }
}, { rootMargin: "500px" });

// ---- saring ----
function tambah() {
  $("daftar").append(...hasil.slice(tampil, tampil += LANGKAH).map(baris));
  $("lagi").hidden = tampil >= hasil.length;
}
function saring() {
  const cari = $("cari").value.trim().toLowerCase(), jenis = $("jenis").value, urut = $("urut").value;
  hasil = FONT.filter((f) => f[0].toLowerCase().includes(cari) && (!jenis || (jenis === "jersey" ? f[2] : f[1] === jenis)));
  if (urut === "baru") hasil.sort((a, b) => b[8].localeCompare(a[8]));
  if (urut === "nama") hasil.sort((a, b) => a[0].localeCompare(b[0]));
  pengamat.disconnect();
  $("daftar").replaceChildren();
  tampil = 0;
  tambah();
  $("jumlah").textContent = hasil.length ? hasil.length.toLocaleString("id") + " font" : "";
  if (!hasil.length) {
    const li = buat("li", "kosong", "Tidak ada font dengan nama itu di sini. "), a = buat("a", "", "Cari di dafont");
    a.href = "https://www.dafont.com/search.php?q=" + encodeURIComponent(cari);
    a.target = "_blank";
    a.rel = "noopener";
    li.append(a, ", tapi periksa lisensinya dulu. Banyak yang hanya untuk pemakaian pribadi.");
    $("daftar").append(li);
  }
  simpan();
}
function simpan() {
  const q = new URLSearchParams();
  for (const i of isian) if ($(i).value !== awal[i]) q.set(i, $(i).value);
  history.replaceState(null, "", q.size ? "?" + q : location.pathname);
}

// ---- unduh: semua berkas satu font + lisensinya jadi satu ZIP ----
const TABEL = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
function crc32(b) {
  let c = -1;
  for (let i = 0; i < b.length; i++) c = TABEL[(c ^ b[i]) & 255] ^ (c >>> 8);
  return ~c >>> 0;
}
function zip(berkas) {
  const isi = [], pusat = [], sekarang = new Date();
  const jam = sekarang.getHours() << 11 | sekarang.getMinutes() << 5 | sekarang.getSeconds() >> 1;
  const tanggal = sekarang.getFullYear() - 1980 << 9 | sekarang.getMonth() + 1 << 5 | sekarang.getDate();
  let letak = 0, besarPusat = 0;
  for (const [nama, data] of berkas) {
    const n = new TextEncoder().encode(nama), kepala = new DataView(new ArrayBuffer(26));
    [20, 0x800, 0, jam, tanggal].forEach((v, i) => kepala.setUint16(i * 2, v, true));
    kepala.setUint32(10, crc32(data), true);
    kepala.setUint32(14, data.length, true);
    kepala.setUint32(18, data.length, true);
    kepala.setUint16(22, n.length, true);
    const p = new DataView(new ArrayBuffer(14));
    p.setUint32(10, letak, true);
    isi.push(new Uint8Array([80, 75, 3, 4]), kepala, n, data);
    pusat.push(new Uint8Array([80, 75, 1, 2, 20, 0]), kepala, p, n);
    letak += 30 + n.length + data.length;
    besarPusat += 46 + n.length;
  }
  const akhir = new DataView(new ArrayBuffer(22));
  akhir.setUint32(0, 0x06054b50, true);
  akhir.setUint16(8, berkas.length, true);
  akhir.setUint16(10, berkas.length, true);
  akhir.setUint32(12, besarPusat, true);
  akhir.setUint32(16, letak, true);
  return new Blob([...isi, ...pusat, akhir], { type: "application/zip" });
}
async function unduh([nama, , , , folder, berkas], tombol) {
  tombol.disabled = true;
  tombol.textContent = "Mengambil...";
  try {
    const semua = await Promise.all(berkas.map(async (b) => {
      const r = await fetch(SUMBER + folder + "/" + b.split("/").map(encodeURIComponent).join("/"));
      if (!r.ok) throw new Error(r.status);
      return [b.split("/").pop(), new Uint8Array(await r.arrayBuffer())];
    }));
    const a = buat("a");
    a.href = URL.createObjectURL(zip(semua));
    a.download = nama.replace(/ /g, "-") + ".zip";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    tombol.textContent = "Unduh lagi";
  } catch {
    tombol.textContent = "Gagal, coba lagi";
  }
  tombol.disabled = false;
}

// ---- mulai ----
const q = new URLSearchParams(location.search);
for (const i of isian) {
  $(i).value = q.get(i) ?? awal[i];
  if ($(i).selectedIndex === -1) $(i).value = awal[i];
}
const pakaiUkuran = () => $("daftar").style.setProperty("--u", $("ukuran").value + "px");
let jeda;
const nanti = (f) => { clearTimeout(jeda); jeda = setTimeout(f, 200); };
$("alat").onsubmit = (e) => { e.preventDefault(); document.activeElement.blur(); };
$("teks").oninput = () => {
  document.querySelectorAll(".contoh").forEach((d) => d.textContent = contohTeks());
  nanti(() => { document.querySelectorAll("#daftar li:not(.kosong)").forEach((li) => { pengamat.unobserve(li); pengamat.observe(li); }); simpan(); });
};
$("cari").oninput = () => nanti(saring);
$("jenis").onchange = $("urut").onchange = saring;
$("ukuran").onchange = () => { pakaiUkuran(); simpan(); };
$("varian").onchange = () => document.querySelectorAll("#daftar li:not(.kosong)").forEach(isiContoh);
$("lagi").onclick = tambah;
pakaiUkuran();
saring();
