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
};
rapikan.addEventListener("click", pulangSemua);
let lebarLayar = innerWidth;
addEventListener("resize", () => { if (innerWidth !== lebarLayar) { lebarLayar = innerWidth; pulangSemua(); } });

const waktu = document.getElementById("waktu"), warung = document.getElementById("warung");
const labelWaktu = () => {
  const siang = document.body.classList.contains("siang");
  waktu.setAttribute("aria-label", siang ? "Ubah jadi malam" : "Ubah jadi siang");
  document.querySelector("meta[name=theme-color]").content = siang ? "#2370c2" : "#1c2052";
  document.getElementById("iklan").textContent = `Klik ${siang ? "matahari" : "bulan"} dan warungnya.`;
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
let jamBalon, rapat = [1, 1]; // rapat = skala barisan gunung, dipakai di layar sempit
const bicara = (teks, i, lama) => {
  clearTimeout(jamBalon);
  balon.textContent = teks;
  balon.hidden = false;
  // acuan = titik kaki tokoh, supaya tidak ikut bergerak saat tokohnya melompat
  const m = (i.nodeType ? i : tokoh[i].parentNode).getScreenCTM(), a = meja.getBoundingClientRect();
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
    g.style.transform = `translate(${x / rapat[0]}px,${y / rapat[1]}px) rotate(${x / 26}deg)`;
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

// touch-action tidak selalu berlaku di dalam SVG: tanpa ini, HP menggulir halaman dan tarikannya batal
for (const g of document.querySelectorAll(".gunung, .papan")) g.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });

// papan reklame di kiri warung; di layar sempit semuanya dirapatkan supaya kelima gunung terlihat
const reklame = document.getElementById("reklame");
const RUMAH = [[140, 738, 1], [440, 726, 1], [664, 700, .84], [1066, 720, 1], [1425, 752, 1]]; // tempat tokoh: x, y, skala
const PUNCAK = [[390, 756], [630, 696], [840, 754], [1080, 704], [1300, 756]]; // garis bukit tengah
const papan = document.getElementById("papan"), stiker = document.getElementById("stiker"), ucapPapan = document.getElementById("ucapPapan");
const atur = (id, t) => document.getElementById(id).setAttribute("transform", t);
const pasangReklame = () => {
  const lebar = document.documentElement.clientWidth / (tanah.getBoundingClientRect().height / 330), kiri = 800 - lebar / 2;
  const x = Math.max(465, kiri + 146), sempit = x > 540, rubuh = reklame.classList.contains("rubuh");
  const tepi = 800 - Math.min(lebar, 450) / 2, kanan = 1600 - tepi;
  tanah.classList.toggle("sempit", sempit);
  rapat = sempit ? [lebar / 1600, .62] : [1, 1];
  atur("barisan", sempit ? `translate(${kiri} 725) scale(${rapat}) translate(0 -790)` : "");
  atur("bukit", sempit ? "translate(0 -50)" : "");
  atur("warung", sempit ? `translate(${kanan - 94} 814) scale(.75) translate(-965 -814)` : "translate(849 814) scale(1.25) translate(-965 -814)");
  atur("sinar", sempit ? `translate(${kanan - 94} 814) scale(.6) translate(-849 -814)` : "");
  atur("reklame", sempit ? `translate(${tepi + 122} 900) scale(.66) translate(-172 -872)` : `translate(${x} 872) scale(.72) translate(-172 -872)`);
  RUMAH.forEach(([tx, ty, skala], i) => {
    if (sempit) {
      tx = kiri + tx * rapat[0];
      const n = PUNCAK.findIndex((p) => p[0] >= tx), [a, b] = [PUNCAK[n - 1], PUNCAK[n]];
      ty = a[1] + (b[1] - a[1]) * (tx - a[0]) / (b[0] - a[0]) - 42;
      skala *= .55;
    } else if (i === 1 && !rubuh) [tx, ty] = [x, 660]; // papan berdiri menutupi gunung ini: tokohnya mengintip dari atas papan
    tokoh[i].parentNode.setAttribute("transform", `translate(${tx} ${ty}) scale(${skala})`);
  });
  ucapPapan.setAttribute("transform", `translate(172 ${rubuh ? 865 : 730})`);
};
pasangReklame();
addEventListener("resize", pasangReklame);

// papan bisa dirubuhkan (klik atau dorong), klik lagi supaya berdiri
const RUBUH = ["WOI! PAPANNYA BELUM LUNAS!", "Rubuh lagi?! Tukangnya baru pulang!", "Ya sudah, iklannya di tanah saja."];
let kaliRubuh = 0, papanSibuk = false, dorong = null;
const senggol = (arah) => {
  if (papanSibuk) return;
  papanSibuk = true;
  const rubuh = reklame.classList.toggle("rubuh");
  papan.setAttribute("aria-pressed", rubuh);
  if (rubuh) reklame.style.setProperty("--arah", arah);
  balon.hidden = true;
  setTimeout(() => {
    pasangReklame();
    stiker.textContent = rubuh ? "DISKON" : "GRATIS";
    if (rubuh) {
      tanah.classList.add("gempa");
      setTimeout(() => tanah.classList.remove("gempa"), 420);
    }
    bicara(rubuh ? RUBUH[kaliRubuh++ % RUBUH.length] : "Nah, tegak lagi. Awas kalau diulang.", ucapPapan, 2600);
  }, rubuh ? 650 : 500);
  setTimeout(() => (papanSibuk = false), 950);
};
// didorong: langsung rubuh ke arah dorongan; diklik/diketuk: jatuh menjauhi sisi yang disentuh
papan.addEventListener("pointerdown", (e) => { dorong = [e.clientX, e.clientY]; });
papan.addEventListener("pointermove", (e) => {
  if (!dorong) return;
  const dx = e.clientX - dorong[0], dy = e.clientY - dorong[1];
  if (Math.hypot(dx, dy) < 14) return;
  dorong = null;
  senggol(dx < 0 ? -1 : 1);
});
papan.addEventListener("pointercancel", () => (dorong = null));
papan.addEventListener("pointerup", (e) => {
  if (!dorong) return;
  dorong = null;
  const r = papan.getBoundingClientRect();
  senggol(e.clientX < r.left + r.width / 2 ? 1 : -1);
});
papan.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); senggol(1); } });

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
