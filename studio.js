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
