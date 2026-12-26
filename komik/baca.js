const no = Number(new URLSearchParams(location.search).get("ep")) || 1;
const ep = EPISODE.find((e) => e.no === no);
const wadah = document.getElementById("halaman"), akhir = document.getElementById("akhir");
const bar = document.getElementById("bar"), maju = document.getElementById("maju");
const KUNCI = "ketukan-terakhir";
const baca = () => JSON.parse(localStorage.getItem(KUNCI) || "{}");

const buat = (tag, teks, kelas, href) => {
  const x = document.createElement(tag);
  x.textContent = teks; if (kelas) x.className = kelas; if (href) x.href = href;
  return x;
};

if (!ep) {
  akhir.style.paddingTop = "30vh";
  akhir.append(buat("p", `Episode ${no} belum ada.`), buat("a", "Lihat daftar episode", "tombol", "./"));
} else {
  document.title = `Episode ${no}: ${ep.judul} | Trouble Maker: Exlegend`;
  document.getElementById("judul").textContent = `${no}. ${ep.judul}`;

  const lembar = ep.halaman.map((h, i) => {
    const d = document.createElement("div");
    d.className = "lembar";
    // sisi kiri-kanan di layar lebar ikut warna sela panel (gelap = Bumi, terang = Nusa Abadi)
    d.style.background = h.ganti ? `linear-gradient(${h.atas} ${h.ganti}%,${h.bawah} ${h.ganti}%)` : h.atas;
    const g = new Image(h.w, h.h);
    if (i > 1) g.loading = "lazy";
    g.alt = `Halaman ${i + 1} dari ${ep.halaman.length}`;
    g.src = `${ep.folder}/${String(i + 1).padStart(2, "0")}.webp?${ep.versi}`;
    d.append(g); wadah.append(d);
    return d;
  });

  const lanjut = EPISODE.find((e) => e.no === no + 1), sebelum = EPISODE.find((e) => e.no === no - 1);
  if (lanjut) akhir.append(buat("p", lanjut.judul), buat("a", `Baca episode ${lanjut.no}`, "tombol", `baca.html?ep=${lanjut.no}`));
  else akhir.append(buat("p", `Episode ${no + 1} menyusul.`), buat("a", "Daftar episode", "tombol", "./"));
  if (sebelum) akhir.append(buat("a", `Episode sebelumnya: ${sebelum.judul}`, "lain", `baca.html?ep=${sebelum.no}`));

  const simpanan = baca()[no];
  if (location.hash === "#lanjut" && simpanan) {
    history.scrollRestoration = "manual";
    const d = lembar[Math.min(simpanan.hal, lembar.length - 1)];
    scrollTo(0, d.offsetTop + d.offsetHeight * simpanan.sisa);
  }

  let lama = scrollY, tunggu;
  const simpan = () => {
    const garis = scrollY + 1;
    let hal = lembar.findIndex((d) => d.offsetTop + d.offsetHeight > garis);
    const selesai = hal < 0 || scrollY + innerHeight >= akhir.offsetTop;
    if (hal < 0) hal = lembar.length - 1;
    const d = lembar[hal], semua = baca(), tamat = selesai || !!semua[no]?.selesai;
    semua.terakhir = no;
    semua[no] = { hal, sisa: Math.min(1, Math.max(0, (scrollY - d.offsetTop) / d.offsetHeight)), selesai: tamat };
    try { localStorage.setItem(KUNCI, JSON.stringify(semua)); } catch {}
  };
  addEventListener("scroll", () => {
    maju.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, akhir.offsetTop - innerHeight))})`;
    if (Math.abs(scrollY - lama) > 8) { bar.classList.toggle("sembunyi", scrollY > lama && scrollY > 80); lama = scrollY; }
    clearTimeout(tunggu); tunggu = setTimeout(simpan, 200);
  }, { passive: true });
  addEventListener("pagehide", () => { if (scrollY > 0) simpan(); });
}
