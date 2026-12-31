// Tampilan Kocokan. Hasilnya sudah ditentukan (acak.js) sebelum Mang Djarot mulai mengocok; animasinya hanya membukanya.
// Semua tersimpan di perangkat ini saja, tidak ada yang dikirim.
(() => {
  const $ = (id) => document.getElementById(id), KUNCI = "kocokanStudio";
  const buat = (tag, kelas, isi) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (isi !== undefined) e.textContent = isi; return e; };
  const salahSatu = (l) => l[Math.floor(Math.random() * l.length)]; // hanya untuk omongan dan hiasan
  const PILIHAN = {
    arisan: "Satu nama keluar tiap putaran. Yang sudah dapat tidak ikut dikocok lagi.",
    undian: "Ambil satu atau beberapa pemenang sekaligus.",
    kelompok: "Semua nama dibagi rata ke beberapa kelompok.",
    urutan: "Semua nama diberi nomor giliran.",
  };
  const KOCOK = { undian: ["Putar papannya", "Putar lagi"], kelompok: ["Kocok kartunya", "Kocok ulang"], urutan: ["Putar bolanya", "Putar lagi"] };
  const pelan = matchMedia("(prefers-reduced-motion:reduce)");
  const WARNA = ["#ffd23f", "#5fcf8a", "#8fd0ff", "#ff9a4d", "#f3f6f1", "#f7a3c4"];
  const isian = $("isian"), panggung = $("panggung"), papan = $("papan"), wadah = $("hasil");

  // ---- Simpanan ----
  // Arisan punya daftar sendiri, supaya undian di tengah bulan tidak menimpa anggota arisan.
  let ingat, tersimpan = true;
  function muat() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch {}
    const teks = (v) => (typeof v === "string" ? v : ""), angka = (v, b) => (Number.isInteger(v) && v > 0 ? v : b);
    const deret = (v) => Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === "string");
    const h = s.hasil || {}, sah = (x, cocok) => (x && Number.isFinite(x.w) && cocok(x.isi) ? x : null);
    ingat = {
      pilihan: Object.hasOwn(PILIHAN, s.pilihan) ? s.pilihan : "arisan",
      daftar: { arisan: teks(s.daftar?.arisan), umum: teks(s.daftar?.umum) },
      pemenang: angka(s.pemenang, 1), cara: s.cara === "isi" ? "isi" : "kelompok", kelompok: angka(s.kelompok, 2), isi: angka(s.isi, 5),
      riwayat: Array.isArray(s.riwayat) ? s.riwayat.filter((r) => typeof r?.nama === "string" && Number.isFinite(r.w)) : [],
      hasil: { undian: sah(h.undian, deret), kelompok: sah(h.kelompok, (v) => Array.isArray(v) && v.length > 0 && v.every(deret)), urutan: sah(h.urutan, deret) },
    };
  }
  function simpan() {
    try { localStorage.setItem(KUNCI, JSON.stringify(ingat)); tersimpan = true; } catch { tersimpan = false; }
  }
  const laci = () => (ingat.pilihan === "arisan" ? "arisan" : "umum");
  const nama = () => bacaNama(ingat.daftar[laci()]);
  const hasilSekarang = () => {
    if (ingat.pilihan !== "arisan") return ingat.hasil[ingat.pilihan];
    const { riwayat } = ingat;
    return riwayat.length ? { w: riwayat.at(-1).w, riwayat, sisa: sisaArisan(nama(), riwayat).sisa } : null;
  };

  // ---- Isian ----
  let siapDulu = false;
  function segarkan() {
    const p = ingat.pilihan, n = nama(), kembar = cariKembar(n), arisan = p === "arisan", { sisa, hilang } = sisaArisan(n, arisan ? ingat.riwayat : []);
    isian.pilihan.value = p;
    $("ketPilihan").textContent = PILIHAN[p];
    $("jumlah").textContent = n.length + " nama";
    $("kembar").hidden = !kembar.length;
    if (kembar.length) {
      const lima = kembar.slice(0, 5).map((k) => `${k.nama} (${k.kali} kali)`).join(", ") + (kembar.length > 5 ? `, dan ${kembar.length - 5} nama lain` : "");
      $("kembar").firstElementChild.textContent = `Nama kembar: ${lima}. ` + (arisan ? "Dihitung punya jatah lebih dari satu." : p === "undian" ? "Peluangnya jadi lebih besar." : "Dianggap orang yang berbeda.");
    }
    for (const s of isian.querySelectorAll(".setel")) s.hidden = s.dataset.untuk !== p;
    const tulis = (e, v) => { if (document.activeElement !== e) e.value = v || ""; };
    tulis($("pemenang"), ingat.pemenang); tulis($("bagi"), ingat[ingat.cara]);
    $("cara").value = ingat.cara;
    const alasan = halangan(p, n, ingat, sisa);
    $("ketBagi").textContent = p === "kelompok" && !alasan ? ringkasKelompok(n.length, jumlahKelompok(n.length, ingat)) : "";
    $("mulai").disabled = !!alasan;
    $("mulai").textContent = arisan && n.length && !sisa.length ? "Arisan selesai" : arisan ? `Kocok putaran ${ingat.riwayat.length + 1}` : KOCOK[p][0];
    $("halangan").textContent = alasan || (tersimpan ? "" : "Browser ini tidak mengizinkan penyimpanan. Salin hasilnya sebelum halaman ditutup.");
    $("riwayat").hidden = !arisan || !ingat.riwayat.length;
    $("riwayat").querySelector("ol").replaceChildren(...ingat.riwayat.map((r) => {
      const li = buat("li", "", r.nama), t = buat("time", "", new Date(r.w).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }));
      t.dateTime = new Date(r.w).toISOString();
      li.append(t);
      return li;
    }));
    $("hilang").hidden = !hilang.length;
    $("hilang").textContent = `Sudah dapat, tapi namanya tidak ada di daftar: ${hilang.join(", ")}. Kalau ejaannya diubah, samakan lagi supaya tidak ikut dikocok.`;
    $("sisa").textContent = sisa.length ? `Belum dapat (${sisa.length}): ${sisa.join(", ")}` : "Semua sudah dapat.";
    pasangAlat(n);
    if (!hasilSekarang() && siapDulu !== !alasan) { siapDulu = !alasan; ucap(siapDulu ? "siap" : "sapa"); }
  }
  const ganti = (ubah) => { ubah(); simpan(); segarkan(); };
  isian.addEventListener("change", (e) => {
    if (e.target.name !== "pilihan") return;
    const dari = ingat.daftar[laci()];
    ganti(() => {
      ingat.pilihan = e.target.value;
      if (!ingat.daftar[laci()].trim() && !(ingat.pilihan === "arisan" && ingat.riwayat.length)) ingat.daftar[laci()] = dari;
    });
    $("nama").value = ingat.daftar[laci()];
    pasangHasil();
  });
  $("nama").oninput = () => ganti(() => { ingat.daftar[laci()] = $("nama").value; });
  $("kembar").querySelector("button").onclick = () => {
    $("nama").value = tanpaKembar(nama()).join("\n");
    $("nama").oninput();
    $("nama").focus();
  };
  $("cara").onchange = () => ganti(() => { ingat.cara = $("cara").value; });
  for (const [id, kolom] of [["pemenang", () => "pemenang"], ["bagi", () => ingat.cara]]) {
    const e = $(id), min = () => (kolom() === "kelompok" ? 2 : 1), pasang = (v) => ganti(() => { ingat[kolom()] = v; });
    e.oninput = () => pasang(Number(e.value));
    e.onblur = segarkan;
    const geser = (d) => () => { pasang(Math.max(min(), (ingat[kolom()] || 0) + d)); e.value = ingat[kolom()]; };
    e.previousElementSibling.onclick = geser(-1);
    e.nextElementSibling.onclick = geser(1);
  }

  // ---- Omongan ----
  function ucap(apa, siapa = "") {
    $("omongan").textContent = salahSatu(UCAPAN[apa][ingat.pilihan] || UCAPAN[apa]).replace("{nama}", () => siapa);
  }

  // ---- Alat ----
  // Papan putar memuat semua nama. Kalau terlalu banyak untuk ditulisi, nama yang lewat dibaca di papan kecil di atas jarum.
  const roda = $("roda"), tulisanJarum = $("papanNama").lastElementChild, SVG = "http://www.w3.org/2000/svg";
  let putaran = 0, isiRoda = null, gerak = 0;
  const potong = (t, n) => { const h = [...t]; return h.length > n ? h.slice(0, n - 1).join("") + "…" : t; };
  const miringkan = (d) => { putaran = d; roda.setAttribute("transform", `rotate(${d % 360})`); };
  function pasangRoda(n) {
    const kunci = JSON.stringify(n);
    if (kunci === isiRoda) return;
    isiRoda = kunci;
    const isi = n.length ? n : Array(8).fill(""), juring = Math.min(isi.length, 360), sudut = 360 / juring, r = 98;
    const titik = (d) => `${(r * Math.sin(d * Math.PI / 180)).toFixed(2)} ${(-r * Math.cos(d * Math.PI / 180)).toFixed(2)}`;
    roda.replaceChildren(...Array.from({ length: juring }, (_, i) => {
      const e = document.createElementNS(SVG, "path"), siku = [];
      for (let k = 0, m = Math.max(1, Math.ceil(sudut / 18)); k <= m; k++) siku.push(titik((i + k / m) * sudut));
      e.setAttribute("d", juring > 1 ? `M0 0L${siku.join("L")}z` : `M${siku.join("L")}z`);
      e.setAttribute("fill", WARNA[i === juring - 1 && i % 6 === 0 ? 3 : i % 6]);
      if (juring > 90) e.style.stroke = "none";
      return e;
    }));
    if (n.length && n.length <= 32) roda.append(...n.map((x, i) => {
      const t = document.createElementNS(SVG, "text");
      t.setAttribute("transform", `rotate(${(i + .5) * sudut - 90})`);
      t.setAttribute("x", 92);
      t.setAttribute("dy", ".35em");
      t.setAttribute("font-size", Math.min(14, 330 / n.length, 118 / Math.min(14, [...x].length)).toFixed(1));
      t.textContent = potong(x, 14);
      return t;
    }));
    const menang = ingat.hasil.undian?.isi[0], i = n.findIndex((x) => x === menang);
    miringkan(i < 0 ? 0 : putaranKe(0, i, n.length, 0, 0));
  }
  function pasangAlat(n) {
    panggung.dataset.alat = ingat.pilihan;
    panggung.querySelector(".orang").setAttribute("viewBox", { arisan: "-66 -52 226 352", kelompok: "-66 -62 240 362" }[ingat.pilihan] || "-206 -52 366 352");
    if (ingat.pilihan === "undian") pasangRoda(n);
  }
  function putarRoda(i, n, keliling, lama) {
    const dari = putaran, ke = putaranKe(dari, i, n.length, keliling, Math.random() * .7 - .35), mulai = performance.now();
    cancelAnimationFrame(gerak);
    (function langkah() {
      const t = Math.min(1, (performance.now() - mulai) / lama);
      miringkan(dari + (ke - dari) * (1 - (1 - t) ** 3));
      const kini = potong(n[namaDiJarum(putaran, n.length)], 18);
      if (tulisanJarum.textContent !== kini) tulisanJarum.textContent = kini;
      if (t < 1) gerak = requestAnimationFrame(langkah);
    })();
  }

  // ---- Hasil ----
  const besarHuruf = (n) => Math.max(5, [...n].length + 1);
  function secarik(tag, n, i, jeda) {
    const e = buat(tag, "kertasNama");
    if (i !== null) e.append(buat("b", "", i + 1));
    e.style.setProperty("--bola", (i || 0) % 6 === 4 ? "#c7bdf2" : WARNA[(i || 0) % 6]);
    e.append(buat("span", "", n));
    e.style.setProperty("--jeda", jeda);
    e.style.setProperty("--huruf", besarHuruf(n));
    return e;
  }
  // Mengembalikan lamanya hasil terbuka, dalam milidetik.
  function gambarHasil() {
    const p = ingat.pilihan, h = hasilSekarang(), arisan = p === "arisan";
    panggung.classList.toggle("ada", !!h);
    papan.hidden = $("lihat").hidden = !h;
    wadah.replaceChildren();
    panggung.querySelector(".serpih")?.remove();
    if (!h) return 0;
    wadah.className = "hasil " + p;
    wadah.scrollTop = 0;
    $("judulHasil").textContent = { arisan: `Putaran ${h.riwayat?.length}, yang dapat`, undian: h.isi?.length > 1 ? `${h.isi.length} pemenang` : "Pemenangnya", kelompok: `${h.isi?.length} kelompok`, urutan: "Urutan main" }[p];
    const isi = arisan ? [h.riwayat.at(-1).nama] : h.isi, jeda = Math.min(p === "undian" ? 700 : 260, 3000 / isi.length);
    let lama = isi.length * jeda;
    if (p === "kelompok") {
      // Kartunya dibagikan bergiliran: satu nama ke tiap kelompok, lalu keliling lagi.
      const tim = buat("div", "tim"), semua = isi.flat().length, sela = Math.min(150, 3000 / semua);
      lama = 250 + semua * sela;
      isi.forEach((k, i) => {
        const s = buat("section"), ol = buat("ol");
        s.style.setProperty("--warna", WARNA[i % WARNA.length]);
        s.style.setProperty("--jeda", 0);
        ol.append(...k.map((n, j) => { const li = buat("li", "", n); li.style.setProperty("--jeda", 250 + (j * isi.length + i) * sela); return li; }));
        s.append(buat("h3", "", `Kelompok ${i + 1}`), ol);
        tim.append(s);
      });
      wadah.append(tim);
    } else if (isi.length === 1) {
      wadah.classList.add("satu");
      wadah.append(secarik("div", isi[0], null, 0));
    } else {
      const ol = buat("ol", "banyak");
      ol.append(...isi.map((n, i) => secarik("li", n, i, i * jeda)));
      wadah.append(ol);
    }
    const habis = arisan && !h.sisa.length;
    $("ulang").hidden = habis;
    $("ulang").textContent = arisan ? `Kocok putaran ${h.riwayat.length + 1}` : KOCOK[p][1];
    $("batalkan").hidden = !arisan;
    $("salin").textContent = "Salin untuk WhatsApp";
    return lama + 450;
  }
  function pasangHasil() {
    panggung.classList.add("langsung");
    gambarHasil();
    if (hasilSekarang()) ucap("balik"); else { siapDulu = !$("mulai").disabled; ucap(siapDulu ? "siap" : "sapa"); }
  }
  function serpihan() {
    const s = buat("div", "serpih");
    s.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 36; i++) {
      const e = buat("i"), arah = Math.random() * Math.PI * 2, jauh = 160 + Math.random() * 420;
      e.style.cssText = `--w:${salahSatu(WARNA)};--x:${Math.cos(arah) * jauh}px;--y:${Math.sin(arah) * jauh * .7 + 160}px;--r:${Math.random() * 900 - 450}deg;--jeda:${Math.random() * 180}`;
      s.append(e);
    }
    papan.prepend(s);
  }

  // ---- Mengocok ----
  let waktu = [], buka = null;
  const nanti = (f, ms) => waktu.push(setTimeout(f, ms));
  const berhenti = () => { waktu.forEach(clearTimeout); waktu = []; };
  function penuh(ya) {
    panggung.classList.toggle("penuh", ya);
    isian.inert = $("atas").inert = ya;
    document.documentElement.style.overflow = ya ? "hidden" : "";
  }
  function mulai() {
    if (buka) return;
    const p = ingat.pilihan, n = nama(), { sisa } = sisaArisan(n, p === "arisan" ? ingat.riwayat : []);
    if (halangan(p, n, ingat, sisa)) return;
    const w = Date.now(), nomor = p === "undian" ? kocok(n.map((_, i) => i)).slice(0, ingat.pemenang) : [];
    if (p === "arisan") ingat.riwayat.push({ nama: sisa[acakSampai(sisa.length)], w });
    else ingat.hasil[p] = { w, dari: n.length, isi: p === "kelompok" ? bagiKelompok(n, jumlahKelompok(n.length, ingat)) : p === "undian" ? nomor.map((i) => n[i]) : kocok(n) };
    simpan();
    // Papan berhenti satu kali untuk tiap pemenang, paling banyak tiga. Sisanya langsung dibuka supaya tidak kelamaan.
    const henti = nomor.slice(0, 3), tandai = (i) => { if (n.length <= 360) roda.children[i].classList.add("sudah"); };

    berhenti();
    for (const e of roda.querySelectorAll(".sudah")) e.classList.remove("sudah");
    papan.hidden = $("lihat").hidden = true;
    panggung.classList.remove("ada", "langsung", "keluar");
    $("suara").textContent = "";
    penuh(true);
    let sudah = false;
    // Dipanggil sekali waktu toples berhenti, dan sekali lagi kalau penonton melewati sisa animasinya.
    buka = (langsung) => {
      berhenti();
      panggung.classList.remove("mengocok", "keluar");
      panggung.classList.toggle("langsung", langsung);
      panggung.classList.toggle("membuka", !langsung);
      if (!sudah) {
        sudah = true;
        cancelAnimationFrame(gerak);
        if (p === "undian") {
          if (namaDiJarum(putaran, n.length) !== henti.at(-1) || langsung) miringkan(putaranKe(0, henti.at(-1), n.length, 0, 0));
          henti.slice(0, -1).forEach(tandai);
        }
        segarkan();
        const lama = gambarHasil(), h = hasilSekarang(), menang = p === "arisan" ? h.riwayat.at(-1).nama : h.isi[0];
        ucap(p === "arisan" ? (h.sisa.length ? "arisan" : "tamat") : p === "undian" && h.isi.length === 1 ? "undian1" : p, menang);
        if (!langsung) {
          if (p === "arisan" || p === "undian") serpihan();
          return nanti(() => buka(true), lama);
        }
      }
      buka = null;
      const pindah = document.activeElement === $("lewati") || !panggung.contains(document.activeElement) || !document.activeElement.offsetParent;
      $("lewati").hidden = true;
      if (pindah) $("salin").focus({ preventScroll: true });
      $("suara").textContent = $("judulHasil").textContent + ": " + (p === "kelompok" ? hasilSekarang().isi.map((k, i) => `kelompok ${i + 1}, ${k.join(", ")}`).join("; ") : [...wadah.querySelectorAll(".kertasNama span")].map((e) => e.textContent).join(", "));
    };
    if (pelan.matches) return buka(true);
    ucap("kocok");
    panggung.classList.add("mengocok");
    $("lewati").hidden = false;
    $("lewati").focus({ preventScroll: true });
    nanti(() => ucap("tegang"), 1700);
    if (p === "undian") {
      let t = 0;
      henti.forEach((i, k) => {
        const lama = k ? 1500 : 3200;
        nanti(() => { if (k) tandai(henti[k - 1]); putarRoda(i, n, k ? 2 : 5, lama); }, t);
        t += lama + 700;
      });
      return nanti(() => buka(false), t);
    }
    nanti(() => panggung.classList.replace("mengocok", "keluar"), 2900);
    nanti(() => buka(false), 3450);
  }
  isian.onsubmit = (e) => { e.preventDefault(); mulai(); };
  $("ulang").onclick = mulai;
  $("lewati").onclick = () => buka?.(true);
  function keluar() { penuh(false); $("mulai").disabled ? $("nama").focus() : $("mulai").focus(); }
  $("keluar").onclick = keluar;
  $("lihat").onclick = () => { panggung.classList.add("langsung"); penuh(true); $("salin").focus({ preventScroll: true }); };
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || $("yakin").open || !panggung.classList.contains("penuh")) return;
    buka ? buka(true) : keluar();
  });

  // ---- Salin, batal, dan arisan baru ----
  async function salin(teks) {
    try { await navigator.clipboard.writeText(teks); return true; } catch {}
    const t = buat("textarea");
    t.value = teks; t.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.append(t); t.select();
    let bisa = false;
    try { bisa = document.execCommand("copy"); } catch {}
    t.remove();
    return bisa;
  }
  $("salin").onclick = async () => {
    const bisa = await salin(teksWhatsApp(ingat.pilihan, hasilSekarang()));
    $("salin").textContent = bisa ? "Tersalin" : "Gagal menyalin, coba lagi";
    $("salin").focus({ preventScroll: true });
    if (bisa) { ucap("salin"); $("suara").textContent = "Hasil tersalin."; }
    setTimeout(() => { $("salin").textContent = "Salin untuk WhatsApp"; }, 2500);
  };
  function yakin(tanya, tombol, lakukan) {
    const d = $("yakin"), ya = d.querySelector(".bahaya");
    $("tanyaYakin").textContent = tanya;
    ya.textContent = tombol;
    d.returnValue = "";
    d.onclose = () => { if (d.returnValue === "ya") lakukan(); };
    d.showModal();
  }
  const hapusRiwayat = (ubah) => { ganti(ubah); pasangHasil(); if (panggung.classList.contains("penuh")) keluar(); };
  $("batalkan").onclick = () => {
    const r = ingat.riwayat.at(-1);
    yakin(`Batalkan putaran ${ingat.riwayat.length}? ${r.nama} dihapus dari riwayat dan ikut dikocok lagi.`, "Batalkan putaran", () => hapusRiwayat(() => { ingat.riwayat = ingat.riwayat.filter((x) => x !== r); }));
  };
  $("arisanBaru").onclick = () => yakin(`Hapus riwayat ${ingat.riwayat.length} putaran dan mulai dari awal? Daftar namanya tetap ada.`, "Hapus riwayat", () => hapusRiwayat(() => { ingat.riwayat = []; }));

  function awal() { muat(); $("nama").value = ingat.daftar[laci()]; segarkan(); pasangHasil(); }
  // Dibuka di dua tab: ikuti yang terakhir berubah supaya pemenang arisan tidak terulang.
  addEventListener("storage", (e) => { if ((e.key === KUNCI || e.key === null) && !buka) { if ($("yakin").open) $("yakin").close("tidak"); awal(); } });
  awal();
})();
