// Mang Djarot a.k.a. warga lokal: penjaga Studio yang bisa ditanya dan ingat obrolan sebelumnya.
// Alamat AI (server di alat/asisten-server) ditulis di index.html, data-ai. Kalau kosong atau tidak menjawab, dipakai jawaban dari pengetahuan.json.

(() => {
  const KUNCI = "obrolanStudio", akar = new URL("../", document.currentScript.src), AI = document.currentScript.dataset.ai;
  const $ = (id) => document.getElementById(id);
  const warga = $("warga"), ucapan = $("ucapan"), omongan = $("omongan"), tautan = $("tautanUcapan"), tombol = $("penjaga"), form = $("tanya"), isian = form.tulisan;

  // ---- Ingatan: tersimpan hanya di perangkat pengunjung ----
  const orangBaru = () => ({ orang: crypto.randomUUID(), nama: "", pesan: [] });
  let ingat = orangBaru();
  try { const s = JSON.parse(localStorage.getItem(KUNCI)); if (Array.isArray(s?.pesan)) ingat = { orang: s.orang || ingat.orang, nama: String(s.nama || ""), pesan: s.pesan.filter((p) => typeof p?.teks === "string") }; } catch {}
  // Ingatan tidak dibatasi umur. Kalau penuh, yang paling lama dibuang secukupnya untuk yang baru.
  // Tempat simpan di browser dipakai bersama komik dan project lain, jadi Mang hanya memakai sebagiannya.
  const PENUH = 2e6;
  const simpan = () => {
    let isi = JSON.stringify(ingat), batas = PENUH;
    for (;;) {
      if (isi.length > batas) {
        let lebih = isi.length - batas, n = 0;
        while (lebih > 0 && n < ingat.pesan.length - 1) lebih -= JSON.stringify(ingat.pesan[n++]).length + 1;
        ingat.pesan.splice(0, n);
        isi = JSON.stringify(ingat);
      }
      try { return localStorage.setItem(KUNCI, isi); } catch {
        if (ingat.pesan.length < 2) return;
        batas = isi.length * .9;
      }
    }
  };
  const catat = (dari, teks, topik) => { const p = { dari, teks, w: Date.now(), ...(topik && { topik }) }; ingat.pesan.push(p); simpan(); return p; };

  const rapi = (t) => " " + t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim() + " ";
  const UMUM = new Set("yang dan atau ini itu ada apa saja bisa buat untuk dari dengan aku saya kamu mang djarot bosku gimana bagaimana kalau kalo mau tidak nggak gak juga sudah belum lagi dong nya kita tadi kemarin sebelumnya ingat masih pernah bahas tanya nanya aja saja nih deh ya udah soal".split(" "));
  const kata = (t) => new Set(rapi(t).trim().split(" ").filter((k) => k.length > 2 && !UMUM.has(k)));
  const TANYA_INGATAN = /(ingat|inget|kemarin|kemaren|sebelumnya|terakhir|(tadi|pernah|udah|sudah).*(bahas|tanya|nanya|ngobrol|bilang|ngomong)|(bahas|tanya|nanya|ngobrolin) apa)/i;
  // Kenalan, salam, dan pertanyaan soal ingatan tidak disebut lagi sebagai bahan obrolan.
  const basaBasi = (t) => TANYA_INGATAN.test(t) || /\b(nama ?(ku|saya|aku|gue|gua|gw)|(panggil|kenalin,?) (saya|aku|gue|gua|gw))\b/i.test(t) || (tahu && ["salam", "terimakasih", "kabar", "canda", "siapa"].includes(cariTopik(t)?.id));
  const kapan = (w) => {
    const hari = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(w).setHours(0, 0, 0, 0)) / 864e5);
    return hari <= 0 ? "tadi" : hari === 1 ? "kemarin" : hari < 7 ? hari + " hari lalu" : new Date(w).toLocaleDateString("id-ID", { day: "numeric", month: "long" });
  };
  // Obrolan lama yang nyambung dengan pertanyaan sekarang, urut waktu.
  function cariIngatan(tanya, banyak, lewati) {
    const k = kata(tanya), lama = ingat.pesan.slice(0, Math.max(0, ingat.pesan.length - lewati));
    const cocok = lama.map((p, i) => ({ i, p, n: p.dari === "tamu" ? [...kata(p.teks)].filter((x) => k.has(x)).length : 0 })).filter((x) => x.n && !basaBasi(x.p.teks));
    let pilih = cocok.sort((a, b) => b.n - a.n || b.i - a.i).slice(0, banyak);
    if (TANYA_INGATAN.test(tanya) && pilih.length < banyak) {
      const ada = new Set(pilih.map((x) => x.i));
      for (let i = lama.length - 1; i >= 0 && pilih.length < banyak; i--) if (lama[i].dari === "tamu" && !ada.has(i) && !basaBasi(lama[i].teks)) pilih.push({ i, p: lama[i] });
    }
    return pilih.sort((a, b) => a.i - b.i).map(({ i, p }) => ({ tanya: p, jawab: lama[i + 1]?.dari === "mang" ? lama[i + 1] : null }));
  }
  const BUKAN_NAMA = new Set("mau ingin pengen lagi sedang bukan tidak nggak gak suka dari di ke yang butuh cari punya bisa sudah udah belum baru orang juga cuma mang siapa apa kamu itu ini".split(" "));
  function kenalan(t) {
    const m = t.match(/(?:\bnama\s*(?:ku|saya|aku|gue|gua|gw)(?:\s+(?:adalah|itu))?|^\s*nama(?=\s+\S+\s*$)|\bpanggil\s+(?:saya|aku|gue|gua|gw)(?:\s+aja)?|\bkenalin,?\s*(?:saya|aku))\s+([\p{L}][\p{L}'.-]{1,19})/iu);
    if (!m || BUKAN_NAMA.has(m[1].toLowerCase())) return false;
    ingat.nama = m[1][0].toUpperCase() + m[1].slice(1);
    simpan();
    return true;
  }

  // ---- Jawaban yang disiapkan ----
  let tahu = null;
  const muat = () => tahu ? Promise.resolve(tahu) : fetch(new URL("asisten/pengetahuan.json?8", akar)).then((r) => r.json()).then((j) => (tahu = j));
  function cariTopik(tanya) {
    const t = rapi(tanya);
    let baik = null, nilai = 0;
    for (const p of tahu.topik) {
      const n = p.kunci.reduce((s, k) => s + (t.includes(" " + k + " ") || t.includes(" " + k + "nya ") ? k.length + (k.includes(" ") ? 6 : 0) : 0), 0);
      if (n > nilai) { baik = p; nilai = n; }
    }
    return baik;
  }
  function jawabSendiri(tanya, baruKenal) {
    if (baruKenal) return { teks: `Salam kenal, ${ingat.nama}! Namanya sudah Mang catat di hati, soalnya buku Mang dipakai ganjel meja. Mau dibantu apa?` };
    if (/(siapa nama ?(ku|saya|aku|gue|gua|gw)|nama ?(ku|saya|aku|gue|gua|gw) siapa)/i.test(tanya)) return { teks: ingat.nama ? `${ingat.nama}, kan? Muka boleh lupa, nama mah nempel.` : "Lah, belum pernah kenalan. Siapa namanya, bosku?" };
    if (TANYA_INGATAN.test(tanya)) {
      const lama = cariIngatan(tanya, 4, 1);
      if (!lama.length) return { teks: "Kita belum bahas apa-apa, bosku. Mulai sekarang Mang ingat, tenang." };
      return { teks: `Ingat lah${ingat.nama ? ", " + ingat.nama : ", bosku"}. Ini yang pernah ditanyain:\n` + lama.map((x) => `• ${kapan(x.tanya.w)}: "${pendek(x.tanya.teks)}"`).join("\n") + "\nMau lanjut yang mana?" };
    }
    if (WAKTU.test(tanya)) {
      const d = new Date();
      return { teks: `Sekarang ${d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, jam ${d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}. Jam tangan Mang boleh nemu, tapi akurat, bosku.` };
    }
    const p = cariTopik(tanya);
    if (p) {
      const pernah = ingat.pesan.slice(0, -1).findLast((x) => x.topik === p.id && x.dari === "mang");
      if (pernah && p.ulang) return { teks: p.ulang, topik: p };
      const ulang = pernah && p.tautan && Date.now() - pernah.w > 36e5;
      return { teks: (ulang ? `Ini kan sudah ditanyain ${kapan(pernah.w)}, tapi buat bosku Mang ulangin. ` : "") + pilihSatu(p.jawab), topik: p };
    }
    return { teks: pilihSatu(["Waduh, yang itu Mang belum tahu, bosku. Daripada ngarang, coba tanya soal font, komik, kocokan, atau isi Studio.", "Nah, ini di luar wilayah Mang. Kalau soal font, komik, kocokan, atau isi Studio, Mang jagonya."]) };
  }
  const LUPAKAN = /\b(lupain|lupakan|hapus)\b.*\b(semua|semuanya|obrolan|omongan|ingatan|nama|gue|gua|gw|saya|aku)\b/i;
  const WAKTU = /\b(jam|pukul|hari|tanggal|tgl|bulan|tahun) (berapa|apa)\b/i;
  const bagianHari = () => { const j = new Date().getHours(); return j < 4 || j >= 18 ? "malam" : j < 11 ? "pagi" : j < 15 ? "siang" : "sore"; };
  const pilihSatu = (j) => (Array.isArray(j) ? j[Math.floor(Math.random() * j.length)] : j);
  const pendek = (t) => (t.length > 70 ? t.slice(0, 67).trimEnd() + "…" : t);

  async function tanyaAI(tanya) {
    if (!AI) return null;
    const lama = cariIngatan(tanya, 6, 10);
    const ingatan = [ingat.nama && "Nama pengunjung: " + ingat.nama, ingat.pesan.length > 10 && "Sudah pernah mengobrol sejak " + kapan(ingat.pesan[0].w) + ".",
      ...lama.map((x) => `${kapan(x.tanya.w)}, pengunjung: ${x.tanya.teks.slice(0, 180)}${x.jawab ? " | Mang Djarot: " + x.jawab.teks.slice(0, 180) : ""}`)].filter(Boolean).join("\n");
    try {
      const r = await fetch(AI, { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ orang: ingat.orang, nama: ingat.nama, ingatan, zona: Intl.DateTimeFormat().resolvedOptions().timeZone, obrolan: ingat.pesan.slice(-10).map((p) => ({ dari: p.dari, teks: p.teks.slice(0, 600) })) }) });
      return r.ok ? (await r.json()).jawab || null : null;
    } catch { return null; }
  }

  // ---- Ngobrol: satu ucapan pada satu waktu, seperti berhadapan langsung ----
  const pelan = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let sibuk = false, ketik = 0;
  function ucap(teks, topik) {
    clearInterval(ketik);
    warga.classList.remove("mikir");
    $("suara").textContent = teks;
    tautan.replaceChildren();
    const selesai = () => {
      clearInterval(ketik);
      omongan.textContent = teks;
      warga.classList.remove("bicara");
      const t = tahu?.topik.find((x) => x.id === topik)?.tautan;
      if (!t || tautan.firstChild) return;
      const a = document.createElement("a");
      a.textContent = t[0];
      a.href = new URL(t[1], akar);
      if (t[1][0] === "#") a.onclick = tutup;
      tautan.append(a);
    };
    omongan.onclick = selesai;
    if (pelan) return selesai();
    omongan.textContent = "";
    warga.classList.add("bicara");
    const mulai = performance.now();
    ketik = setInterval(() => {
      const n = Math.floor((performance.now() - mulai) / 24);
      if (n >= teks.length) return selesai();
      omongan.textContent = teks.slice(0, n);
      omongan.scrollTop = omongan.scrollHeight;
    }, 40);
  }
  async function bilang(tanya) {
    tanya = tanya.trim().slice(0, 500);
    if (!tanya || sibuk) return;
    if (LUPAKAN.test(tanya) && !/\bjangan\b/i.test(tanya)) {
      ingat = orangBaru();
      try { localStorage.removeItem(KUNCI); } catch {}
      isian.value = ""; ajak();
      return ucap("Siap, ingatan Mang di perangkat ini sudah dihapus, bosku. Kita kenalan lagi dari awal. Siapa namanya?");
    }
    sibuk = true; isian.readOnly = true;
    clearInterval(ketik);
    const baruKenal = kenalan(tanya);
    catat("tamu", tanya);
    warga.classList.remove("bicara"); warga.classList.add("mikir");
    omongan.textContent = "Hmm…"; tautan.replaceChildren();
    const [jawabAI] = await Promise.all([tanyaAI(tanya), new Promise((r) => setTimeout(r, 500))]);
    const j = jawabAI ? { teks: jawabAI, topik: TANYA_INGATAN.test(tanya) ? null : cariTopik(tanya) } : jawabSendiri(tanya, baruKenal);
    catat("mang", j.teks, j.topik?.id);
    isian.value = ""; isian.readOnly = false; sibuk = false;
    if (!form.hidden) ucap(j.teks, j.topik?.id);
  }
  function sapa() {
    const akhir = ingat.pesan.findLast((p) => p.dari === "tamu" && !basaBasi(p.teks));
    if (!ingat.pesan.length) return ucap(`Oi, met ${bagianHari()}! Mang Djarot nih, warga lokal kampung sini. Tampang doang yang serem. Siapa namanya, bosku?`);
    if (Date.now() - ingat.pesan.at(-1).w < 18e5) return ucap(`Nah, balik lagi ${ingat.nama || "bosku"}. Lanjut, mau ngobrolin apa?`);
    ucap(`Wih, ${ingat.nama || "bosku"} balik lagi! ` + (akhir ? `Terakhir, ${kapan(akhir.w)}, kita ngobrolin "${pendek(akhir.teks)}". Mau lanjut, apa ada yang baru?` : "Mau ngobrolin apa kita?"));
  }
  async function buka() {
    try { await muat(); } catch { return; }
    mendarat();
    warga.style.setProperty("--layar", document.documentElement.clientWidth + "px");
    warga.classList.add("ngobrol"); tombol.setAttribute("aria-expanded", "true");
    ucapan.hidden = form.hidden = false;
    sapa();
    if (matchMedia("(hover:hover)").matches) isian.focus();
  }
  function tutup() {
    clearInterval(ketik);
    warga.classList.remove("ngobrol", "bicara", "mikir"); tombol.setAttribute("aria-expanded", "false");
    ucapan.hidden = form.hidden = true;
  }
  tombol.onclick = () => (form.hidden ? buka() : tutup());
  $("dadah").onclick = () => { tutup(); tombol.focus({ preventScroll: true }); };
  warga.onkeydown = (e) => { if (e.key === "Escape" && !form.hidden) { tutup(); tombol.focus({ preventScroll: true }); } };
  form.onsubmit = (e) => { e.preventDefault(); bilang(isian.value); };
  const ajak = () => { $("ajakan").textContent = ingat.nama ? `Oi, ${ingat.nama}!` : "Sini, ngobrol!"; };
  ajak();
  // Papan ketik HP menutupi bagian bawah layar; naikkan supaya tulisannya tetap kelihatan.
  if (window.visualViewport) visualViewport.onresize = visualViewport.onscroll = () => {
    const v = visualViewport;
    warga.style.setProperty("--papan", (v.scale > 1.05 || form.hidden ? 0 : Math.max(0, Math.round(innerHeight - v.height - v.offsetTop))) + "px");
  };

  // ---- Jatuh dari ketinggian waktu halaman digeser ke bawah ----
  let h = 0, laju = 0, jalan = 0, tadi = 0, yAkhir = scrollY, turun = 0, geserAkhir = 0;
  function mendarat() {
    cancelAnimationFrame(jalan); jalan = 0; h = laju = turun = 0;
    warga.classList.remove("jatuh"); tombol.style.removeProperty("--h");
  }
  function jatuh(w) {
    const dt = Math.min(.05, (w - tadi) / 1000); tadi = w;
    laju = Math.min(laju + 2400 * dt, 1500);
    h -= laju * dt;
    // Selama masih digeser dia belum sampai tanah.
    const tahan = innerHeight * .34;
    if (h < tahan && w - geserAkhir < 140) { h = tahan; laju = 300; }
    if (h <= 0) {
      mendarat();
      warga.classList.remove("mendarat"); void warga.offsetWidth; warga.classList.add("mendarat");
      return;
    }
    tombol.style.setProperty("--h", h.toFixed(1) + "px");
    jalan = requestAnimationFrame(jatuh);
  }
  addEventListener("scroll", () => {
    const d = scrollY - yAkhir; yAkhir = scrollY;
    if (pelan || !form.hidden) return;
    if (d <= 0) { turun = 0; return; }
    turun += d; geserAkhir = performance.now();
    if (jalan || turun < 60) return;
    h = innerHeight; laju = 0; tadi = performance.now();
    warga.classList.remove("mendarat"); warga.classList.add("jatuh");
    tombol.style.setProperty("--h", h + "px");
    jalan = requestAnimationFrame(jatuh);
  }, { passive: true });
})();
