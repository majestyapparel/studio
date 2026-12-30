// Peta harta karun: tiap tempat satu pulau, urut mengikuti jalur putus-putus.
const TEMPAT = [
  { id: "office", nama: "Office", ket: "Alat yang membantu pekerjaan.", gambar: `
    <path fill="#2370c2" d="M70 172l3-122 78-7 3 129z"/><path fill="#1c2052" d="M66 52l4-14 84-8 2 15z"/>
    <path fill="#8fd0ff" d="M154 172l-1-88 82 5 3 83z"/><path fill="#2370c2" d="M149 86l1-13 90 5-1 14z"/>
    <path fill="#ffd23f" d="M84 64l20-1v18l-20 1zM118 62l21-1v18l-20 1zM84 94l20-1v18l-20 1zM118 93l21-1v18l-20 1zM84 124l20-1v18l-20 1z"/>
    <path fill="#f3f6f1" d="M168 102l24 1v18l-24-1zM202 103l22 1v18l-22-1zM168 133l24 1v18l-24-1z"/><path fill="#7a3b2e" d="M203 134l20 1 1 37h-21zM118 126l20-1 1 47h-20z"/>
    <path fill="#7a3b2e" d="M108 32l-1-30h4l1 30z"/><path fill="#ff8427" d="M111 2l34 5-10 8 9 9-33-1z"/>` },
  { id: "hiburan", nama: "Distrik Hiburan", ket: "Komik, gambar, dan tontonan buatan sendiri.", gambar: `
    <path fill="#7a3b2e" d="M214 88l6 1-24 84-8-1zM214 88l-5 2 30 83 8-2z"/>
    <g class="kincir"><path style="fill:none;stroke:#f7a3c4;stroke-width:8" d="M214 28l41 17 17 41-17 41-41 17-41-17-17-41 17-41z"/><path fill="#f3f6f1" d="M211 30h6l1 112h-6zM158 84l112 1v6l-112 0zM174 48l5-4 78 80-5 4zM252 46l4 4-76 78-5-4z"/>
    <path fill="#ffd23f" d="M205 18h18l3 14-12 8-12-8zM205 134h18l3 14-12 8-12-8z"/><path fill="#8fd0ff" d="M144 80h18l3 14-12 8-12-8zM266 80h18l3 14-12 8-12-8z"/><path fill="#ff5a4a" d="M164 38h18l3 14-12 8-12-8zM246 118h18l3 14-12 8-12-8z"/></g>
    <path fill="#f3f6f1" d="M36 118l118-2 6 56H32z"/><path fill="#ff5a4a" d="M36 118l22-1 1 55H32zM82 117l24-1 2 56H81zM132 116l22 0 6 56h-26z"/><path fill="#1c2052" d="M84 172l10-36 12 36z"/>
    <path fill="#ff8427" d="M24 122l70-64 70 60-16 10-18-9-18 11-18-10-18 11-18-10-18 10z"/><path fill="#ffd23f" d="M78 74l16-16 17 15 6 47-23 9-22-8z"/>
    <path fill="#7a3b2e" d="M92 60V34h4v26z"/><path fill="#ff5a4a" d="M96 34l26 6-26 10z"/>` },
  { id: "warnet", nama: "Warnet", ket: "Semua game buatan sendiri, tinggal main.", kosong: "Belum ada game di sini. Nanti semua game dikumpulkan di pulau ini.", nanti: ["Nanti: game", "Siapkan jempol!"], gambar: `
    <path fill="#343a86" d="M62 172l2-104 194-6 4 110z"/><path fill="#1c2052" d="M54 70l8-14 198-6 8 13-6 10-202 6z"/>
    <path fill="#ff5a4a" d="M92 14l134-5 3 42-135 4z"/><text x="160" y="42" font-size="28" font-weight="800" text-anchor="middle" fill="#fff" transform="rotate(-2 160 32)" font-family="Bricolage Grotesque,system-ui,sans-serif">WARNET</text>
    <path fill="#8fd0ff" d="M78 90l108-3 2 56-109 1z"/>
    <path fill="#1a1633" d="M86 100l28-1 1 22-28 1zM119 99l28-1 1 22-28 1zM152 98l28-1 1 22-28 1z"/><path fill="#8be06a" d="M90 104l20-1 1 14-20 1z"/><path fill="#ffd23f" d="M123 103l20-1 1 14-20 1z"/><path fill="#f7a3c4" d="M156 102l20-1 1 14-20 1z"/>
    <path fill="#7a3b2e" d="M80 127l107-2 1 18-108 1z"/>
    <path fill="#ffc94d" d="M202 92l42-1 2 81-43 0z"/><path fill="#ff8427" d="M200 86l46-2 3 16-9 6-9-6-9 7-9-6-12 5z"/>
    <path fill="#f3f6f1" d="M96 152l14-6 12 4 14-4 14 6 8 24-8 8-14-12-26 1-12 13-10-8z"/><path fill="#1a1633" d="M107 156h5v5h5v5h-5v5h-5v-5h-5v-5h5z"/><path fill="#ff5a4a" d="M136 157l6-1 2 6-6 2z"/><path fill="#2370c2" d="M144 165l6-1 1 6-6 1z"/>` },
  { id: "perpustakaan", nama: "Perpustakaan", ket: "Catatan, panduan, dan cerita.", kosong: "Masih lahan kosong. Nanti tempat catatan, panduan, dan cerita.", nanti: ["Nanti: catatan", "Nanti: panduan", "Nanti: cerita"], gambar: `
    <path fill="#ff5a4a" d="M62 144l196-4 2 30-198 3z"/><path fill="#f3f6f1" d="M74 150l184-4 1 17-184 4z"/>
    <path fill="#2370c2" d="M76 114l170 2-1 26-170 1z"/><path fill="#f3f6f1" d="M78 120l156 1v15l-156 1z"/>
    <path fill="#ffd23f" d="M86 84l160-4 2 32-161 2z"/><path fill="#f3f6f1" d="M98 90l149-4 1 19-149 3z"/>
    <path fill="#1c2052" d="M146 173l1-44 13-12 14 12 1 43z"/><path fill="#ff8427" d="M152 173l1-41 8-7 7 7 1 40z"/>
    <path fill="#5fcf8a" d="M72 82l88-46 92 42-8 8-84-36-82 40z"/><path fill="#f3f6f1" d="M88 84l72-36 76 32z"/>` },
  { id: "bengkel", nama: "Bengkel", ket: "Percobaan yang belum tentu jadi.", kosong: "Masih lahan kosong. Nanti tempat percobaan yang belum tentu jadi.", nanti: ["Nanti: percobaan", "Nanti: ide iseng"], gambar: `
    <path fill="#7a3b2e" d="M88 88l-2-56 26-2 2 58z"/><path fill="#1c2052" d="M82 36l1-12 34-2 1 13z"/>
    <path fill="#8a90ab" d="M66 172l2-88 46-26 2 24 46-26 2 24 48-26 40 28 2 90z"/>
    <path fill="#1c2052" d="M94 172l1-56 82-3 2 59z"/><path fill="#ff8427" d="M94 116l83-3 1 12-84 3zM94 134l84-3v11l-84 3z"/>
    <path fill="#ffd23f" fill-rule="evenodd" d="M212 92l10-1 3 9 9-3 7 8-4 8 8 5-1 10-9 3 2 9-8 6-8-5-6 8-10-2-1-9-10 1-4-9 6-7-7-7 4-9 10 0 1-9zM216 108l-10 5-1 10 9 6 9-4 2-10z"/>` },
  { id: "harta", nama: "Harta karun", ket: "Gali, lalu lihat dapat project apa.", nanti: ["Ada apa di bawah sini?", "Gali aku!"], gambar: `
    <path fill="#7a3b2e" d="M84 170l10-54 18-50 12 5-16 50-6 50z"/>
    <path fill="#27804f" d="M116 72L62 58 40 84l4-38 40-16-32-20 48-2 20 26 22-28 42 8-32 16 40 12 10 34-34-22z"/>
    <path fill="#7a3b2e" d="M108 74l10-3 5 9-9 5zM122 66l10 0 2 9-10 3z"/>
    <path fill="#d62f20" d="M168 128l14-9 22 18 24-20 13 10-22 20 24 18-14 10-24-18-24 20-14-10 24-20z"/>` },
];
const isiTempat = (id) => PROJECT.filter((p) => (TEMPAT.some((t) => t.id === p.tempat) ? p.tempat : "hiburan") === id);
// Tulisan pertama tiap project dulu, baru yang kedua, supaya satu project tidak memborong.
const selang = (l) => l.flatMap((x, i) => x.map((v, j) => [j, i, v])).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
const TANAH = ["M18 176l26-34 52-14 70 8 66-12 52 20 24 34-26 30-62 16-78-6-70 8-42-20z", "M12 180l34-40 62-8 58 6 72-12 50 26 20 30-34 28-60 12-72-4-62 10-46-20z", "M22 172l30-32 60-10 64 4 60-6 46 24 20 26-30 32-58 10-70-2-60 8-48-24z"];

// Pemberitahuan yang melayang di atas pulau, bentuknya ikut tempatnya: memo, balon, kotak game, kertas, asap, gelembung laut.
const MELAYANG = {
  office: `<path fill="#f3f6f1" d="M3 6L172 2l25 22-3 54-84 3-14 17-8-16-83 1z"/><path fill="#c9d6ee" d="M172 2l1 23 24-1z"/>`,
  hiburan: `<path fill="#ffd23f" d="M42 3l58-3 56 4 38 20 4 24-14 22-44 14-32 3-8 0-34-3-44-15-18-22 6-24z"/><path fill="#ff8427" d="M92 85l16 0 5 9H87z"/>`,
  warnet: `<path fill="#8be06a" d="M8 12h8V4h168v8h8v64h-8v8H58v8H46v-8H16v-8H8z"/>`,
  perpustakaan: `<path d="M4 14l48-10 48 12 50-12 46 10-2 72-46-10-48 12-50-12-46 10z"/>`,
  bengkel: `<path d="M22 60L4 44l12-20 28-4 18-16 36 2 20-6 34 14 28 2 16 22-12 20-30 8-24 14-32-6-26 6-26-14z"/>`,
  harta: `<path fill="#8fd0ff" d="M50 4l52-4 50 6 36 18 10 24-12 24-38 18-48 6-52-6-36-18-10-24 14-26z"/><path fill="#f3f6f1" d="M28 30l18-14 26-4-2 6-22 5-14 12z"/>`,
};
const peta = document.getElementById("peta"), pulau = document.getElementById("pulau"), jalur = document.getElementById("jalur"), dino = document.getElementById("dino"), lembar = document.getElementById("lembar");
const tombolPulau = TEMPAT.map((t, i) => {
  const n = isiTempat(t.id).length, b = document.createElement("button"), tanah = TANAH[i % 3];
  b.type = "button";
  b.className = "pulau p-" + t.id + (n || t.id === "harta" ? "" : " sketsa");
  b.innerHTML = `<svg viewBox="0 0 320 236" aria-hidden="true"><path class="ombak" d="${tanah}"/><path class="pasir" d="${tanah}"/><path class="rumput" d="${tanah}"/><g class="bangunan">${t.gambar}</g></svg><span class="nama"><b></b><small></small></span>`;
  // Satu project satu pemberitahuan, paling banyak tiga sekaligus. Urutan tulisannya dipakai bersama,
  // jadi semua isi tempat itu kebagian tampil walau yang melayang hanya satu.
  const kabar = n ? selang(isiTempat(t.id).map((p) => p.isi || [p.nama])) : t.nanti, banyak = Math.min(3, Math.max(1, n), kabar.length);
  let ke = 0;
  b.classList.add("isi" + banyak);
  if (banyak > 2) pulau.classList.add("ramai");
  for (let m = 0; m < banyak; m++) {
    const g = document.createElement("span"), teks = document.createElement("span");
    g.className = "melayang m" + m;
    g.setAttribute("aria-hidden", "true");
    g.style.animationDelay = -((i * 1.9 + m * 1.7) % 5) + "s";
    g.innerHTML = `<svg viewBox="0 0 200 100" preserveAspectRatio="none">${MELAYANG[t.id]}</svg><i></i><i></i>`;
    teks.textContent = kabar[ke++ % kabar.length];
    g.append(teks);
    g.addEventListener("animationiteration", (e) => { if (e.target === g) teks.textContent = kabar[ke++ % kabar.length]; });
    b.append(g);
  }
  b.querySelector("b").textContent = t.nama;
  b.querySelector("small").textContent = t.id === "harta" ? "Gali di sini" : n ? n + " project" : "Belum dibangun";
  if (n) { const s = document.createElement("span"); s.className = "sr"; s.textContent = "Isi: " + isiTempat(t.id).map((p) => p.nama).join(", "); b.append(s); }
  b.onclick = () => bukaTempat(t);
  b.onpointerenter = b.onfocus = () => { tujuan = i; };
  pulau.append(b);
  return b;
});

// Jalur digambar dari letak pulau sebenarnya, jadi tetap pas di layar lebar maupun HP.
let titik = [], halangan = [], jejak = 0, arah = 1, tujuan = -1, jariPulau = 0, jalan = 0, terakhir = 0;
// Rintangan di laut antara dua pulau: [lebar, tinggi, gambar], ukurannya dalam satuan lebar dino 62.
const RINTANGAN = [
  [30, 46, '<path fill="#287c4c" d="M11 46V5l4-4 4 4v20h4V14h5v16H19v16zM11 34H2V18h5v11h4z"/>'],
  [52, 38, '<path fill="#ff8427" d="M0 21l12-11 8 1 4 5h16l12-3-7 9-9 6H22l-8-7z"/><path fill="#1c2052" d="M12 13h3v3h-3z"/><path class="sayap" fill="#d62f20" d="M20 19L30 0l9 19z"/>', 12],
  [48, 42, '<path fill="#1f6658" d="M8 42V10l3-3 4 3v32zM8 30H1V18h4v7h3zM15 26h3v-7h4v12h-7zM30 42V4l4-4 4 4v38zM30 26h-5V14h4v7h1zM38 22h4V12h5v15h-9z"/>'],
  [40, 24, '<path fill="#8a90a5" d="M0 24l6-14 11-9 13 5 10 18z"/><path fill="#b9bdcb" d="M10 10l7-7 9 4-8 5z"/>'],
].map(([l, t, isi, naik = 0]) => {
  const w = document.getElementById("rintangan");
  w.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 ${l} ${t}">${isi}</svg>`);
  return { l, naik, svg: w.lastElementChild };
});
function gambarJalur() {
  const k = peta.getBoundingClientRect();
  jalur.setAttribute("viewBox", `0 0 ${k.width} ${k.height}`);
  const p = tombolPulau.map((b) => { const r = b.firstChild.getBoundingClientRect(); return [r.left - k.left + r.width / 2, r.top - k.top + r.height * .72]; });
  const garis = jalur.firstElementChild;
  let d = `M${p[0]}`;
  titik = [0];
  garis.setAttribute("d", d);
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]], dx = b[0] - a[0], dy = b[1] - a[1], l = (i % 2 ? .22 : -.18);
    d += `Q${a[0] + dx / 2 - dy * l},${a[1] + dy / 2 + dx * l} ${b}`;
    garis.setAttribute("d", d);
    titik.push(garis.getTotalLength());
  }
  // Rintangan hanya di jalur yang mendatar; jalur yang turun dibiarkan kosong.
  const skala = dino.getBoundingClientRect().width / 62;
  jariPulau = tombolPulau[0].firstChild.getBoundingClientRect().width / 2;
  halangan = [];
  let ke = 0;
  for (let i = 1; i < p.length && ke < RINTANGAN.length; i++) {
    if (Math.abs(p[i][0] - p[i - 1][0]) < Math.abs(p[i][1] - p[i - 1][1])) continue;
    const r = RINTANGAN[ke++], s = (titik[i - 1] + titik[i]) / 2, q = garis.getPointAtLength(s);
    halangan.push(s);
    r.svg.style.cssText = `width:${r.l * skala}px;transform:translate(${q.x}px,${q.y - r.naik * skala}px) translate(-50%,-94%)`;
  }
  RINTANGAN.forEach((r, i) => { r.svg.style.display = i < ke ? "" : "none"; });
  // Tanpa animasi, dino berdiri di depan rintangan pertama.
  if (tenang.matches || !jejak) jejak = Math.max(0, (titik[0] + titik[1]) / 2 - 62 * skala);
  taruhDino();
}
const tenang = matchMedia("(prefers-reduced-motion:reduce)");
function taruhDino() {
  const garis = jalur.firstElementChild, w = dino.getBoundingClientRect().width, q = garis.getPointAtLength(jejak), a = garis.getPointAtLength(jejak - 2), b = garis.getPointAtLength(jejak + 2);
  // Tinggi lompatan dihitung dari jarak ke rintangan, jadi selalu pas walau larinya cepat atau berbalik.
  const lompat = tenang.matches ? 0 : Math.max(0, ...halangan.map((s) => 1 - ((jejak - s) / (w * 1.45)) ** 2)) * w * 1.25;
  dino.style.transform = `translate(${q.x}px,${q.y - lompat}px) translate(-50%,-94%)`;
  dino.classList.toggle("lompat", lompat > 0);
  if (Math.abs(b.x - a.x) > 1) dino.classList.toggle("balik", (b.x - a.x) * arah < 0);
}
// Lari bolak-balik dari pulau pertama sampai harta karun. Di balik pulau larinya dipercepat supaya cepat kelihatan lagi,
// dan pulau yang ditunjuk membuat dino berlari ke arahnya.
function lari(kini) {
  const dt = Math.min(.05, (kini - terakhir) / 1000), ujung = titik[titik.length - 1], w = dino.getBoundingClientRect().width;
  terakhir = kini;
  if (tujuan >= 0) {
    if (Math.abs(titik[tujuan] - jejak) < w) tujuan = -1;
    else arah = Math.sign(titik[tujuan] - jejak);
  }
  const sembunyi = titik.some((s) => Math.abs(s - jejak) < jariPulau * .8);
  jejak += arah * dt * w * (tujuan >= 0 ? 7 : sembunyi ? 9 : 3);
  if (jejak <= 0 || jejak >= ujung) { jejak = Math.max(0, Math.min(ujung, jejak)); arah = jejak ? -1 : 1; }
  taruhDino();
  jalan = requestAnimationFrame(lari);
}
new ResizeObserver(gambarJalur).observe(peta);
// Diam selama petanya tidak kelihatan.
new IntersectionObserver(([e]) => {
  peta.classList.toggle("diam", !e.isIntersecting);
  cancelAnimationFrame(jalan);
  if (e.isIntersecting && !tenang.matches) { terakhir = performance.now(); jalan = requestAnimationFrame(lari); }
}).observe(peta);

function kartu(p) {
  const a = document.createElement("a"), d = document.createElement("div"), b = document.createElement("b");
  a.className = "kartu";
  a.href = p.alamat;
  if (p.gambar) { const g = new Image(); g.src = p.gambar; g.alt = ""; a.append(g); }
  b.textContent = p.nama;
  d.append(b, p.ket || "");
  a.append(d);
  return a;
}
let galian = Math.floor(Math.random() * PROJECT.length);
function bukaTempat(t) {
  const harta = t.id === "harta", isi = harta ? PROJECT.slice(galian % PROJECT.length, galian % PROJECT.length + 1) : isiTempat(t.id), wadahIsi = document.getElementById("isiLembar");
  document.getElementById("judulLembar").textContent = t.nama;
  document.getElementById("ketLembar").textContent = harta ? "Kamu menemukan ini:" : isi.length ? t.ket : t.kosong;
  wadahIsi.replaceChildren(...isi.map(kartu));
  wadahIsi.hidden = !isi.length;
  wadahIsi.classList.toggle("satu", isi.length === 1);
  const lagi = document.getElementById("galiLagi");
  lagi.hidden = !harta || PROJECT.length < 2;
  lagi.onclick = () => { galian++; bukaTempat(t); };
  if (!lembar.open) lembar.showModal();
  history.replaceState(null, "", "#" + t.id);
}
lembar.onclose = () => history.replaceState(null, "", location.pathname + location.search);
lembar.onclick = (e) => { if (e.target === lembar) lembar.close(); };
document.getElementById("tutupLembar").onclick = () => lembar.close();
// Kembali dari sebuah project membuka lagi tempat asalnya.
const asalTempat = TEMPAT.find((t) => "#" + t.id === location.hash);
if (asalTempat) { peta.scrollIntoView({ block: "center" }); bukaTempat(asalTempat); }
