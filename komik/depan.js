const ingat = JSON.parse(localStorage.getItem("ketukan-terakhir") || "{}");
const daftar = document.getElementById("episode");
const mulai = document.getElementById("mulai");
const urut = [...EPISODE].sort((a, b) => a.no - b.no);

for (const e of urut) {
  const li = document.createElement("li"), a = document.createElement("a");
  a.href = `baca.html?ep=${e.no}`;
  const g = new Image(96, 96);
  g.src = `${e.folder}/kecil.webp`; g.alt = ""; g.loading = "lazy";
  const d = document.createElement("div"), b = document.createElement("b"), s = document.createElement("small");
  b.textContent = e.judul;
  const p = ingat[e.no];
  s.textContent = `Episode ${e.no}` + (p?.selesai ? ", sudah dibaca" : p ? `, sampai halaman ${p.hal + 1} dari ${e.halaman.length}` : "");
  d.append(b, s); a.append(g, d); li.append(a); daftar.append(li);
}

// tombol utama: lanjutkan yang belum selesai, atau episode berikutnya
const terakhir = urut.find((e) => e.no === ingat.terakhir);
const tuju = terakhir && ingat[terakhir.no]?.selesai ? urut.find((e) => e.no > terakhir.no) : terakhir;
if (!urut.length) mulai.remove();
else if (tuju && !ingat[tuju.no]?.selesai) {
  mulai.textContent = ingat[tuju.no] ? `Lanjutkan episode ${tuju.no}` : `Baca episode ${tuju.no}`;
  mulai.href = `baca.html?ep=${tuju.no}` + (ingat[tuju.no] ? "#lanjut" : "");
} else {
  if (terakhir) mulai.textContent = "Baca dari awal";
  mulai.href = `baca.html?ep=${urut[0].no}`;
}
