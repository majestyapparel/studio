// Dua pekerjaan di halaman ini: cari font dan buat font. Pilihannya tersimpan di alamat (#cari atau #buat).
const badan = document.body;
let gambarCari = false, temuanGambar = null; // cara mencari: dari nama atau dari gambar
const modeSekarang = () => ["#cari", "#buat"].includes(location.hash) ? location.hash.slice(1) : location.search ? "cari" : "";
function modeBuat() { return badan.dataset.mode === "buat"; }
// Cari dan Buat punya gambar dan ketikan sendiri-sendiri, jadi yang satu tidak terbawa ke yang lain.
const KOSONG = { asli: null, foto: null, dasar: null, siap: null, pilih: null, warna: null, jernih: false, potongan: [], jumlah: 0, salah: 0 };
const kerja = { cari: null, buat: null };
function kabarUntuk(mode) {
  return (...isi) => { if (badan.dataset.mode === mode) kabar(...isi); else if (kerja[mode]) kerja[mode].kabar = isi; };
}
function tukarKerja(dari, ke) {
  if (dari === ke) return;
  if (dari) kerja[dari] = { gb: { ...gb }, isi: $("isi").value, putar: $("putar").value, kabar: [...$("kabar").childNodes] };
  if (!ke) return;
  const k = kerja[ke] || { gb: KOSONG, isi: "", putar: 0, kabar: [] };
  clearTimeout(jedaBaca);
  Object.assign(gb, k.gb);
  $("isi").value = k.isi;
  $("putar").value = k.putar;
  $("taruh").hidden = Boolean(gb.dasar);
  $("olah").hidden = !gb.dasar;
  $("diperjelas").hidden = !gb.jernih;
  $("lain").open = false;
  if (gb.dasar) {
    kanvas2.width = gb.dasar.width;
    kanvas2.height = gb.dasar.height;
    lukis();
    baca();
  }
  $("kabar").replaceChildren(...k.kabar);
}
function pasangMode(mode = modeSekarang()) {
  const dari = badan.dataset.mode;
  badan.dataset.mode = mode;
  tukarKerja(dari, mode);
  // Hasil dan saringan baru tampil kalau ada isinya, supaya bagian gambar tidak bertumpuk dengan daftar font.
  $("alat").hidden = document.querySelector("main").hidden = mode !== "cari" || (gambarCari && !cocok);
  $("cara").hidden = mode !== "cari";
  $("gambar").hidden = mode !== "buat" && !(mode === "cari" && gambarCari);
  $("caraNama").setAttribute("aria-pressed", !gambarCari);
  $("caraGambar").setAttribute("aria-pressed", gambarCari);
  $("alat").classList.toggle("ringkas", gambarCari);
  for (const a of document.querySelectorAll(".kertas h2 a")) a.hash === "#" + mode ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
}
function pilihMode(mode) {
  if (location.hash !== "#" + mode) history.pushState(null, "", location.pathname + location.search + "#" + mode);
  pasangMode(mode);
  scrollTo(0, 0);
}
function pilihCara(gambar) {
  if (gambar !== gambarCari) {
    if (!gambar) temuanGambar = cocok;
    cocok = gambar ? temuanGambar : null;
    gambarCari = gambar;
    saring();
  }
  pilihMode("cari");
}
// Gambar yang ditempel di halaman awal dianggap untuk membuat font.
function bukaGambar() {
  if (!badan.dataset.mode) pilihMode("buat");
  if (modeBuat()) return;
  temuanGambar = null;
  pilihCara(true);
}
for (const a of document.querySelectorAll(".kertas h2 a")) a.onclick = (e) => {
  e.preventDefault();
  pilihMode(a.hash.slice(1));
};
addEventListener("popstate", () => pasangMode());
$("caraNama").onclick = $("semua").onclick = () => pilihCara(false);
$("caraGambar").onclick = $("mulaiGambar").onclick = () => pilihCara(true);
$("mulaiBuat").onclick = () => $("berkas").click();
$("mulaiCari").onsubmit = (e) => {
  e.preventDefault();
  if ($("teksAwal").value.trim()) { $("teks").value = $("teksAwal").value; $("teks").oninput(); }
  pilihCara(false);
};
$("teksAwal").oninput = () => { for (const s of $("peragaCari").children) s.textContent = $("teksAwal").value.trim() || "Garuda 10"; };
// Peraga: gambar kecil yang pecah di kiri, font jadinya di kanan.
document.fonts.load('34px "Black Ops One"', "ABC").then(() => {
  const x = $("peragaBuat").firstChild.getContext("2d");
  x.fillStyle = "#e9e3d2";
  x.fillRect(0, 0, 78, 34);
  x.fillStyle = "#38424e";
  x.font = '30px "Black Ops One"';
  x.textAlign = "center";
  x.fillText("ABC", 39, 28);
});
pasangMode();
