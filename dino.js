// Perjalanan dino keliling peta. Ceritanya berupa daftar babak: [lama dalam detik, fungsi pose].
// Pose dihitung penuh dari waktu dan letak pulau, jadi tetap pas saat ukuran layar berubah.
// Letak di pulau memakai satuan gambar pulau (lebar 320); tanahnya di y = 172.
const TANAH_Y = 172, ATAP = { warnet: 12, perpustakaan: 38, toserba: 20 };
const antara = (a, b, f) => a + (b - a) * f, lengkung = (f) => 4 * f * (1 - f), halus = (f) => f * f * (3 - 2 * f);
const tenang = matchMedia("(prefers-reduced-motion:reduce)");

const alat = {};
for (const [id, isi] of Object.entries({
  warnet: `<path class="pintu" fill="#1a1633" d="M204 106l38-1 2 67-40 0z"/><g class="layar"><path fill="#fff6a8" d="M88 102l24-1 1 18-24 1z"/><path fill="#ff5a4a" d="M121 101l24-1 1 18-24 1z"/><path fill="#5fcf8a" d="M154 100l24-1 1 18-24 1z"/></g>`,
  toserba: `<g class="garasi"><path fill="#1a1633" d="M95 172l1-55 80-3 1 58z"/><path fill="#ffd23f" fill-opacity=".35" d="M128 116h16l20 56h-56z"/></g>`,
  harta: `<g class="parkir"><g fill="#1a1633" stroke="#b9bdcb" stroke-width="3"><path fill="#8f4a39" stroke="none" d="M-40-44h20v18h-20z"/><circle cx="-24" cy="-10" r="9"/><circle cx="24" cy="-10" r="9"/></g><path fill="#d62f20" d="M-30-26h20l8 6h12l6-14h6l-2 8 8 14h-8l-6-6-8 12h-16l-6-10-14-2z"/></g>
    <g class="api"><path class="lidah" fill="#ff5a4a" d="M-20-6l-2-18 10 6 4-26 12 18 8-12 8 32z"/><path class="lidah" fill="#ffd23f" d="M-10-6l0-12 6 4 4-14 8 22z"/><path fill="#7a3b2e" d="M-26-8l4-5 48 9-3 6zM26-8l-4-5-48 9 3 6z"/></g>
    <g class="pegas"><path fill="none" stroke="#5c6178" stroke-width="5" stroke-linejoin="round" d="M-12 0l24-8-24-8 24-8-24-8 24-8"/><path fill="#d62f20" d="M-24-48h48v8h-48z"/></g>`,
})) {
  const svg = tombolPulau[TEMPAT.findIndex((t) => t.id === id)].firstChild;
  svg.insertAdjacentHTML("beforeend", `<g class="alat">${isi}</g>`);
  for (const g of svg.lastElementChild.children) alat[g.getAttribute("class")] = g;
}
const kincir = tombolPulau[1].querySelector(".kincir"), asap = dino.querySelector(".asap");

let naskah = [], babak = 0, detik = 0, jalan = 0, terakhir = 0, apiX = 0, parkirX = 0;
function susunNaskah() {
  const bagian = naskah.length ? detik / naskah[babak].lama : 0, garis = jalur.firstElementChild, w = parseFloat(getComputedStyle(dino).width), cepat = w * 3.2;
  naskah = [];
  const tambah = (lama, pose) => naskah.push({ lama, pose });
  const di = (i, x, y, lain) => ({ x: kotak[i].x + x * kotak[i].s, y: kotak[i].y + y * kotak[i].s, ...lain });
  // Berjalan di tanah satu pulau.
  const jalanDi = (lama, i, dari, ke, lain = {}) => dari !== ke && tambah(lama, (f) => di(i, antara(dari, ke, f), TANAH_Y, { hadap: Math.sign(ke - dari), lari: 1, ...(typeof lain === "function" ? lain(f) : lain) }));
  const lompat = (lama, i, [x0, y0], [x1, y1], tinggi, lain) => tambah(lama, (f) => di(i, antara(x0, x1, f), antara(y0, y1, f) - tinggi * lengkung(f), { hadap: x1 < x0 ? -1 : 1, ...(typeof lain === "function" ? lain(f) : lain) }));
  // Antar pulau: mendatar keluar-masuk dari samping, menurun mendarat di atap pulau berikutnya.
  const lintas = kotak.slice(1).map((b, i) => {
    const a = kotak[i], dx = b.x - a.x, dy = b.y - a.y, tegak = Math.abs(dx) < Math.abs(dy), sisi = Math.sign(dx) || 1;
    return tegak ? { tegak, sisi: 1, keluar: 160, masuk: 160, atap: ATAP[TEMPAT[i + 1].id] } : { sisi, keluar: 160 + sisi * 130, masuk: 160 - sisi * 130 };
  });
  const masukKe = (lama, i, x, lain) => { const l = lintas[i - 1]; l.tegak ? lompat(lama, i, [160, l.atap], [x, TANAH_Y], 34, lain) : jalanDi(lama, i, l.masuk, x, lain); };
  // Permintaan owner: adegan di satu pulau paling lama 2 detik. Kalau jumlahnya lebih, semuanya dirapatkan.
  let awal = 0;
  const tutupPulau = () => {
    const babakPulau = naskah.slice(awal), total = babakPulau.reduce((a, n) => a + n.lama, 0);
    if (total > 2) for (const n of babakPulau) n.lama *= 2 / total;
  };
  const menyeberang = (i, lain = {}, laju = 1) => {
    tutupPulau();
    const l = lintas[i], A = di(i, l.keluar, TANAH_Y), B = di(i + 1, l.masuk, l.tegak ? l.atap : TANAH_Y);
    const sa = titik[i] + (l.tegak ? 0 : 130 * kotak[i].s), sb = titik[i + 1] - (l.tegak ? 170 - l.atap : 130) * kotak[i + 1].s, qa = garis.getPointAtLength(sa), qb = garis.getPointAtLength(sb);
    tambah((sb - sa) / (cepat * laju), (f) => {
      const s = antara(sa, sb, f), q = garis.getPointAtLength(s), u = Math.max(0, 1 - f / .3), v = Math.max(0, (f - .7) / .3);
      // Tinggi lompatan dihitung dari jarak ke rintangan.
      const naik = Math.max(0, ...halangan.map((h) => 1 - ((s - h) / Math.min(w * 1.45, (sb - sa) / 2)) ** 2)) * w * 1.25;
      return { x: q.x + (A.x - qa.x) * u + (B.x - qb.x) * v, y: q.y + (A.y - qa.y) * u + (B.y - qb.y) * v - naik, hadap: l.sisi, lari: !naik, ...(typeof lain === "function" ? lain(f) : lain) };
    });
  };

  // Office: mendarat dari pegas, memanjat dinding, terpeleset di atap, memantul di atap sebelah, lalu jatuh.
  const penyet = (f) => 1 - .45 * Math.exp(-5 * f) * Math.cos(f * 12);
  tambah(.25, (f) => di(0, 44, TANAH_Y, { gepeng: penyet(f), asap: Math.sin(Math.PI * f) * 1.4, pantai: f < .5 }));
  tambah(.75, (f) => di(0, 44, antara(TANAH_Y, 74, f + .05 * Math.sin(f * Math.PI * 4)), { putar: -20 * Math.min(1, f * 8) + 9 * Math.sin(f * Math.PI * 8), lari: 1 }));
  lompat(.2, 0, [44, 74], [98, 34], 26, (f) => ({ putar: -20 * (1 - f) }));
  tambah(.2, (f) => di(0, antara(98, 150, f), 33, { lari: 1, putar: 30 * f * f }));
  lompat(.2, 0, [150, 33], [200, 78], 14, (f) => ({ putar: 30 + 160 * f, tengah: 1 }));
  lompat(.2, 0, [200, 78], [lintas[0].keluar, TANAH_Y], 34, (f) => ({ putar: 190 + 170 * f, tengah: 1 }));
  tambah(.2, (f) => di(0, lintas[0].keluar, TANAH_Y, { gepeng: penyet(f), pusing: 1 }));
  menyeberang(0, (f) => ({ pusing: f < .2 }));

  // Distrik Hiburan: naik bianglala dua putaran.
  awal = naskah.length;
  masukKe(.35, 1, 206);
  lompat(.15, 1, [206, TANAH_Y], [214, 158], 26, (f) => ({ skala: antara(1, .6, f) }));
  tambah(1.15, (f) => { const e = f - .5 * Math.sin(2 * Math.PI * f) / (2 * Math.PI), a = e * 4 * Math.PI; return di(1, 214 - 58 * Math.sin(a), 100 + 58 * Math.cos(a), { skala: .6, kincir: e * 720 }); });
  lompat(.2, 1, [214, 158], [262, TANAH_Y], 30, (f) => ({ skala: antara(.6, 1, f) }));
  jalanDi(.15, 1, 262, lintas[1].keluar);
  menyeberang(1);

  // Warnet: masuk, main sebentar, keluar lagi.
  awal = naskah.length;
  masukKe(.35, 2, 223);
  tambah(.2, (f) => di(2, 223, antara(172, 170, f), { skala: antara(1, .62, f), lari: 1, pintu: 1, tampak: Math.min(1, 3 - 3 * f) }));
  tambah(1, (f) => di(2, 223, 170, { tampak: 0, layar: Math.sin(f * 28) > -.2 ? 1 : 0 }));
  tambah(.2, (f) => di(2, 223, antara(170, 172, f), { skala: antara(.62, 1, f), lari: 1, pintu: 1, tampak: Math.min(1, 3 * f) }));
  jalanDi(.25, 2, 223, lintas[2].keluar);
  menyeberang(2);

  // Perpustakaan: berlari mengelilingi gedungnya dua kali, lalu pusing. Pusingnya masih terbawa di jalan.
  awal = naskah.length;
  masukKe(.25, 3, 160);
  tambah(1.1, (f) => { const a = f * 4 * Math.PI, c = Math.cos(a); return di(3, 160 + 128 * Math.sin(a), antara(172, 156, Math.min(1, f * 12)) + 22 * c * Math.min(1, f * 12), { hadap: c < 0 ? -1 : 1, lari: 1, belakang: c < 0, skala: .9 + .1 * c }); });
  tambah(.4, (f) => di(3, 160, antara(178, 172, f), { pusing: 1, putar: 13 * Math.sin(f * Math.PI * 2) }));
  jalanDi(.25, 3, 160, lintas[3].keluar, (f) => ({ pusing: 1, putar: 8 * Math.sin(f * Math.PI * 2) }));
  menyeberang(3, (f) => (f < .6 ? { pusing: 1, putar: 8 * Math.sin(f * 24) } : {}));

  // Toserba: pintunya dibuka, dino masuk, keluar naik motor mengantar pesanan.
  awal = naskah.length;
  const kemudi = lintas[4].sisi;
  masukKe(.35, 4, 136);
  tambah(.25, (f) => di(4, 136, TANAH_Y, { garasi: halus(f) }));
  tambah(.2, (f) => di(4, 136, antara(172, 169, f), { garasi: 1, lari: 1, skala: antara(1, .7, f), tampak: Math.min(1, 3 - 3 * f) }));
  tambah(.25, () => di(4, 136, 169, { garasi: 1, tampak: 0 }));
  tambah(.35, (f) => di(4, 136, antara(169, 174, f), { garasi: 1, naik: 1, hadap: kemudi, skala: antara(.7, 1, f), tampak: Math.min(1, 3 * f) }));
  tambah(.25, (f) => di(4, 136, 174, { garasi: 1, naik: 1, hadap: kemudi, putar: -20 * halus(f) }));
  jalanDi(.35, 4, 136, lintas[4].keluar, (f) => ({ naik: 1, garasi: 1 - f, putar: -20 * (1 - f) }));
  menyeberang(4, { naik: 1 }, 2);

  // Harta karun: parkir, ganti baju pantai, menyalakan api unggun, lalu dilontarkan pegas dari tanda X.
  awal = naskah.length;
  const m = -kemudi, duduk = 160 - m * 48, turun = 160 + m * 40, santai = { parkir: 1, pantai: 1 };
  apiX = 160 - m * 98; parkirX = 160 + m * 100;
  jalanDi(.12, 5, lintas[4].masuk, parkirX, { naik: 1 });
  lompat(.15, 5, [parkirX, 160], [turun, TANAH_Y], 30, { parkir: 1, hadap: -m });
  tambah(.38, (f) => di(5, turun, TANAH_Y, { hadap: -m, parkir: 1, asap: Math.sin(Math.PI * f) * 1.5, pantai: f > .5 }));
  jalanDi(.2, 5, turun, duduk, santai);
  tambah(.65, (f) => di(5, duduk, TANAH_Y, { ...santai, hadap: -m, putar: 12 * Math.sin(Math.PI * f), api: halus(Math.min(1, f * 2.2)) }));
  jalanDi(.2, 5, duduk, 203, { ...santai, api: 1 });
  tambah(.12, (f) => di(5, 203, TANAH_Y - 17 * f, { ...santai, api: 1, pegas: .35 * f }));
  tambah(.13, (f) => di(5, 203, TANAH_Y - 48 * antara(.35, .15, f), { ...santai, api: 1, pegas: antara(.35, .15, f), gepeng: 1 - .25 * f }));
  tambah(.05, (f) => di(5, 203, TANAH_Y - 48 * antara(.15, 1, f), { ...santai, api: 1, pegas: antara(.15, 1, f) }));
  tutupPulau();
  const dari = di(5, 203, TANAH_Y - 48), ke = di(0, 44, TANAH_Y), tinggi = Math.hypot(ke.x - dari.x, ke.y - dari.y) * .3;
  tambah(1.3, (f) => ({ x: antara(dari.x, ke.x, f), y: antara(dari.y, ke.y, f) - tinggi * lengkung(f), pantai: 1, tengah: 1, putar: 360 * f, parkir: Math.max(0, 1 - 3 * f), api: Math.max(0, 1 - 2 * f), pegas: Math.max(0, (1 - 1.6 * f) * (1 + .25 * Math.sin(f * 40))) }));

  detik = bagian * naskah[babak].lama;
  // Tanpa animasi, dino cukup berdiri di antara dua pulau pertama.
  if (tenang.matches) { const p = garis.getPointAtLength((titik[0] + titik[1]) / 2 - w); tampil({ x: p.x, y: p.y }); } else tampil(naskah[babak].pose(bagian));
}

function tampil(p) {
  const h = p.hadap || 1, k = p.skala ?? 1, g = p.gepeng ?? 1, a = (nama, besar) => { alat[nama].style.opacity = besar > 0 ? 1 : 0; };
  dino.style.transformOrigin = p.tengah ? "50% 55%" : "50% 94%";
  dino.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-94%) rotate(${(p.putar || 0) * h}deg) scale(${k * (1 + (1 - g) * .5)},${k * g})`;
  dino.style.opacity = p.tampak ?? 1;
  dino.classList.toggle("balik", h < 0);
  for (const c of ["lari", "belakang", "pusing", "pantai", "naik"]) dino.classList.toggle(c, !!p[c]);
  asap.style.transform = `scale(${p.asap || 0})`;
  kincir.style.animation = p.kincir == null ? "" : "none";
  kincir.style.transform = p.kincir == null ? "" : `rotate(${p.kincir}deg)`;
  a("pintu", p.pintu); a("layar", p.layar); a("garasi", p.garasi); a("api", p.api); a("pegas", p.pegas);
  alat.garasi.setAttribute("transform", `translate(0 ${172 * (1 - (p.garasi || 0))}) scale(1 ${p.garasi || 0})`);
  alat.api.setAttribute("transform", `translate(${apiX} 182) scale(${p.api || 0})`);
  alat.pegas.setAttribute("transform", `translate(203 172) scale(1 ${p.pegas || 0})`);
  alat.parkir.style.opacity = p.parkir || 0;
  alat.parkir.setAttribute("transform", `translate(${parkirX} 176) scale(${parkirX > 160 ? -1 : 1} 1)`);
}

function main(kini) {
  detik += Math.min(.05, (kini - terakhir) / 1000);
  terakhir = kini;
  while (detik >= naskah[babak].lama) { detik -= naskah[babak].lama; babak = (babak + 1) % naskah.length; }
  tampil(naskah[babak].pose(detik / naskah[babak].lama));
  jalan = requestAnimationFrame(main);
}
new ResizeObserver(() => { if (!kotak.length) gambarJalur(); susunNaskah(); }).observe(peta);
new IntersectionObserver(([e]) => {
  cancelAnimationFrame(jalan);
  if (!e.isIntersecting || tenang.matches) return;
  if (!naskah.length) { gambarJalur(); susunNaskah(); }
  terakhir = performance.now();
  jalan = requestAnimationFrame(main);
}).observe(peta);
