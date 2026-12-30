// Dua pekerjaan di halaman ini: cari font dan buat font. Pilihannya tersimpan di alamat (#cari atau #buat).
const badan = document.body;
let gambarCari = false; // bagian gambar sedang dibuka saat mencari
const modeSekarang = () => ["#cari", "#buat"].includes(location.hash) ? location.hash.slice(1) : location.search ? "cari" : "";
function modeBuat() { return badan.dataset.mode === "buat"; }
function pasangMode(mode = modeSekarang()) {
  badan.dataset.mode = mode;
  $("alat").hidden = document.querySelector("main").hidden = mode !== "cari";
  $("gambar").hidden = mode !== "buat" && !(mode === "cari" && gambarCari);
  $("buka").setAttribute("aria-expanded", gambarCari);
  $("buka").textContent = gambarCari ? "Tutup pencarian gambar" : "Cari dari gambar";
  for (const a of document.querySelectorAll(".kertas h2 a")) a.hash === "#" + mode ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
}
function pilihMode(mode) {
  if (location.hash !== "#" + mode) history.pushState(null, "", location.pathname + location.search + "#" + mode);
  pasangMode(mode);
  scrollTo(0, 0);
}
// Gambar yang ditempel di halaman awal dianggap untuk membuat font.
function bukaGambar() {
  if (!badan.dataset.mode) pilihMode("buat");
  if (!modeBuat()) { gambarCari = true; pasangMode("cari"); }
}
for (const a of document.querySelectorAll('a[href="#cari"],a[href="#buat"]')) a.onclick = (e) => {
  e.preventDefault();
  pilihMode(a.hash.slice(1));
  // Gambar dari pencarian dipakai langsung: kalau belum diketik, coba baca A-Z.
  if (modeBuat() && gb.dasar && !$("isi").value) isiOtomatis(true);
};
addEventListener("popstate", () => pasangMode());
$("buka").onclick = () => { gambarCari = !gambarCari; pasangMode("cari"); if (gambarCari) scrollTo(0, 0); };
$("mulaiGambar").onclick = () => { gambarCari = true; pilihMode("cari"); };
$("mulaiBuat").onclick = () => $("berkas").click();
$("mulaiCari").onsubmit = (e) => {
  e.preventDefault();
  if ($("teksAwal").value.trim()) { $("teks").value = $("teksAwal").value; $("teks").oninput(); }
  pilihMode("cari");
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
