const POTONGAN = [
  ["S", "#ff8427", 100, -3, "M90 8 14 4 6 62 62 70 60 90 8 86 4 116 88 118 96 44 38 40 40 32 88 36Z"],
  ["T", "#f3f6f1", 100, 2, "M4 6 96 2 94 34 66 35 70 118 34 116 36 36 6 38Z"],
  ["U", "#ffd23f", 100, -1, "M6 4 38 6 36 84 62 86 64 2 96 6 92 98 74 118 24 116 5 96Z"],
  ["D", "#f7a3c4", 100, 3, "M6 4 62 2 95 34 92 88 60 118 8 116ZM38 34 36 88 52 88 62 74 64 48 52 34Z"],
  ["I", "#8fd0ff", 44, -4, "M6 4 40 2 38 118 4 116Z"],
  ["O", "#ff5a4a", 100, 2, "M32 2 72 5 97 38 94 84 66 118 26 116 4 82 7 34ZM44 34 36 48 36 76 46 88 58 87 65 74 64 46 56 34Z"],
];
const wadah = document.getElementById("huruf");
const rapikan = document.getElementById("rapikan");
const petunjuk = document.getElementById("petunjuk");
let lapis = 1;

for (const [nama, warna, lebar, miring, jalur] of POTONGAN) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = nama.toLowerCase();
  b.setAttribute("aria-label", `Huruf ${nama}, geser dengan tombol panah`);
  b.innerHTML = `<svg viewBox="0 0 ${lebar} 120" aria-hidden="true"><path fill="${warna}" fill-rule="evenodd" d="${jalur}"/></svg>`;
  b.style.setProperty("--r", miring + "deg");
  let x = 0, y = 0, awal = null;
  const taruh = (nx, ny) => {
    // jaga supaya potongan tidak keluar layar
    const k = b.getBoundingClientRect(), kiri = k.left - x, atas = k.top + scrollY - y;
    x = Math.min(Math.max(nx, -kiri), document.documentElement.clientWidth - kiri - k.width);
    y = Math.min(Math.max(ny, -atas), document.documentElement.scrollHeight - atas - k.height);
    b.style.setProperty("--x", x + "px");
    b.style.setProperty("--y", y + "px");
    rapikan.hidden = false;
    petunjuk.hidden = true;
  };
  b.addEventListener("pointerdown", (e) => {
    wadah.classList.remove("pulang");
    b.setPointerCapture(e.pointerId);
    b.style.zIndex = ++lapis;
    b.classList.add("angkat");
    awal = [e.clientX - x, e.clientY - y];
  });
  b.addEventListener("pointermove", (e) => awal && taruh(e.clientX - awal[0], e.clientY - awal[1]));
  const lepas = () => { awal = null; b.classList.remove("angkat"); };
  b.addEventListener("pointerup", lepas);
  b.addEventListener("pointercancel", lepas);
  b.addEventListener("keydown", (e) => {
    const g = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
    if (!g) return;
    e.preventDefault();
    wadah.classList.remove("pulang");
    taruh(x + g[0], y + g[1]);
  });
  b.pulang = () => { x = y = 0; b.style.setProperty("--x", "0px"); b.style.setProperty("--y", "0px"); };
  wadah.append(b);
}
const pulangSemua = () => {
  wadah.classList.add("pulang");
  for (const b of wadah.children) b.pulang();
  rapikan.hidden = true;
  petunjuk.hidden = false;
};
rapikan.addEventListener("click", pulangSemua);
let lebarLayar = innerWidth;
addEventListener("resize", () => { if (innerWidth !== lebarLayar) { lebarLayar = innerWidth; pulangSemua(); } });

const waktu = document.getElementById("waktu"), warung = document.getElementById("warung");
const labelWaktu = () => {
  const siang = document.body.classList.contains("siang");
  waktu.setAttribute("aria-label", siang ? "Ubah jadi malam" : "Ubah jadi siang");
  document.querySelector("meta[name=theme-color]").content = siang ? "#2370c2" : "#1c2052";
  petunjuk.textContent = `Geser hurufnya, klik ${siang ? "matahari" : "bulan"} dan warungnya, angkat gunungnya.`;
};
labelWaktu();
waktu.addEventListener("click", () => { document.body.classList.toggle("siang"); labelWaktu(); });

const lampu = () => warung.setAttribute("aria-pressed", warung.classList.toggle("nyala"));
warung.addEventListener("click", lampu);
warung.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); lampu(); } });

// gunung bisa diangkat, ada yang sembunyi di baliknya: [waktu ketahuan, waktu tertimpa]
const UCAPAN = [
  ["Kamu belum lihat apa-apa.", "AW JADI AYAM GEPREK DAH"],
  ["MAMAAA! Jangan diangkat!", "Fiuh, hangat lagi."],
  ["WOI! LAGI MANDI INI!", "Aduh! Sabunku!"],
  ["Numpang parkir, Bang. Dua ribu, kan?", "Penyok! Ini mobil rental!"],
  ["Katanya aku sudah punah. Jangan bilang siapa-siapa.", "Oke, sekarang beneran punah."],
];
const tanah = document.querySelector(".tanah"), balon = document.getElementById("balon"), meja = document.querySelector(".meja");
const tokoh = [...document.querySelectorAll(".tokoh")], ketemu = new Set();
let jamBalon;
const bicara = (teks, i, lama) => {
  clearTimeout(jamBalon);
  balon.textContent = teks;
  balon.hidden = false;
  // acuan = titik kaki tokoh, supaya tidak ikut bergerak saat tokohnya melompat
  const m = tokoh[i].parentNode.getScreenCTM(), a = meja.getBoundingClientRect();
  const x = m.e, y = m.f - 185 * m.a, w = balon.offsetWidth;
  const kiri = Math.min(Math.max(16, x - w / 2), document.documentElement.clientWidth - w - 16);
  balon.style.left = kiri - a.left + "px";
  balon.style.top = y - a.top - balon.offsetHeight + "px";
  balon.style.setProperty("--ekor", Math.min(w - 24, Math.max(24, x - kiri)) + "px");
  if (lama) jamBalon = setTimeout(() => (balon.hidden = true), lama);
};
document.querySelectorAll(".gunung").forEach((g, i) => {
  let awal = null, x = 0, y = 0, sibuk = false, geser = false;
  const taruh = (nx, ny) => {
    x = Math.min(260, Math.max(-260, nx));
    y = Math.min(0, Math.max(-460, ny));
    g.style.transform = `translate(${x}px,${y}px) rotate(${x / 26}deg)`;
    const buka = y < -50;
    if (buka !== tokoh[i].classList.contains("muncul")) {
      tokoh[i].classList.toggle("muncul", buka);
      if (buka) { ketemu.add(i); bicara(UCAPAN[i][0], i); } else balon.hidden = true;
    }
  };
  const jatuh = () => {
    sibuk = true;
    const kena = tokoh[i].classList.contains("muncul");
    g.classList.remove("pegang", "naik");
    g.classList.add("jatuh");
    g.style.transform = "";
    x = y = 0;
    setTimeout(() => {
      g.classList.remove("jatuh");
      sibuk = false;
      if (!kena) return;
      tokoh[i].classList.replace("muncul", "gepeng");
      setTimeout(() => tokoh[i].classList.remove("gepeng"), 260);
      tanah.classList.add("gempa");
      setTimeout(() => tanah.classList.remove("gempa"), 420);
      const semua = ketemu.size === UCAPAN.length;
      if (semua) ketemu.clear();
      bicara(semua ? "Semua gunung sudah kamu ganggu. Puas?" : UCAPAN[i][1], i, semua ? 3500 : 1900);
    }, 380);
  };
  const angkatSendiri = () => {
    sibuk = true;
    g.classList.add("naik");
    taruh(70, -250);
    setTimeout(jatuh, 2400);
  };
  g.addEventListener("pointerdown", (e) => {
    if (sibuk) return;
    g.setPointerCapture(e.pointerId);
    g.classList.add("pegang");
    awal = [e.clientX, e.clientY, tanah.getBoundingClientRect().height / 330];
    geser = false;
  });
  g.addEventListener("pointermove", (e) => {
    if (!awal) return;
    const dx = e.clientX - awal[0], dy = e.clientY - awal[1];
    if (Math.hypot(dx, dy) > 6) geser = true;
    if (geser) taruh(dx / awal[2], dy / awal[2]);
  });
  const lepas = (e) => {
    if (!awal) return;
    awal = null;
    g.classList.remove("pegang");
    if (geser || e.type === "pointercancel") jatuh(); else angkatSendiri();
  };
  g.addEventListener("pointerup", lepas);
  g.addEventListener("pointercancel", lepas);
  g.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (!sibuk && !awal) angkatSendiri();
  });
});

const daftar = document.getElementById("daftar");
if (!PROJECT.length) {
  const p = document.createElement("p");
  p.className = "kosong";
  p.textContent = "Belum ada project di sini. Yang pertama sedang disiapkan.";
  daftar.append(p);
} else {
  daftar.className = "grid";
  for (const p of PROJECT) {
    const a = document.createElement("a");
    a.className = "kartu";
    a.href = p.alamat;
    if (p.gambar) { const g = new Image(); g.src = p.gambar; g.alt = ""; g.loading = "lazy"; a.append(g); }
    const d = document.createElement("div"), b = document.createElement("b");
    b.textContent = p.nama;
    d.append(b, p.ket || "");
    a.append(d);
    daftar.append(a);
  }
}
