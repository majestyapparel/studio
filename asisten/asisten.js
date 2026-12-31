// Mang Djarot a.k.a. warga lokal: penjaga Studio yang bisa ditanya dan ingat obrolan sebelumnya.
// Alamat AI (server di alat/asisten-server) ditulis di index.html, data-ai. Kalau kosong atau tidak menjawab, dipakai jawaban dari pengetahuan.json.

(() => {
  const KUNCI = "obrolanStudio", akar = new URL("../", document.currentScript.src), AI = document.currentScript.dataset.ai;
  const $ = (id) => document.getElementById(id);
  const kotak = $("obrolan"), daftar = $("isiObrolan"), tombol = $("penjaga"), form = $("tanya"), isian = form.tulisan, saran = $("saranTanya");

  // ---- Ingatan: tersimpan hanya di perangkat pengunjung ----
  let ingat = { nama: "", pesan: [] };
  try { const s = JSON.parse(localStorage.getItem(KUNCI)); if (Array.isArray(s?.pesan)) ingat = { nama: String(s.nama || ""), pesan: s.pesan.filter((p) => typeof p?.teks === "string") }; } catch {}
  const simpan = () => {
    ingat.pesan = ingat.pesan.slice(-400);
    try { localStorage.setItem(KUNCI, JSON.stringify(ingat)); } catch {}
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
    const cocok = lama.map((p, i) => ({ i, p, n: p.dari === "tamu" && !basaBasi(p.teks) ? [...kata(p.teks)].filter((x) => k.has(x)).length : 0 })).filter((x) => x.n);
    let pilih = cocok.sort((a, b) => b.n - a.n || b.i - a.i).slice(0, banyak);
    if (TANYA_INGATAN.test(tanya) && pilih.length < banyak) {
      const ada = new Set(pilih.map((x) => x.i));
      pilih = pilih.concat(lama.map((p, i) => ({ i, p })).filter((x) => x.p.dari === "tamu" && !ada.has(x.i) && !basaBasi(x.p.teks)).slice(-(banyak - pilih.length)));
    }
    return pilih.sort((a, b) => a.i - b.i).map(({ i, p }) => ({ tanya: p, jawab: lama[i + 1]?.dari === "mang" ? lama[i + 1] : null }));
  }
  const BUKAN_NAMA = new Set("mau ingin pengen lagi sedang bukan tidak nggak gak suka dari di ke yang butuh cari punya bisa sudah udah belum baru orang juga cuma mang siapa apa kamu itu ini".split(" "));
  function kenalan(t) {
    const m = t.match(/(?:\bnama\s*(?:ku|saya|aku|gue|gua|gw)?\s*(?:adalah|itu)?|\bpanggil\s+(?:saya|aku|gue|gua|gw)(?:\s+aja)?|\bkenalin,?\s*(?:saya|aku))\s+([\p{L}][\p{L}'.-]{1,19})/iu);
    if (!m || BUKAN_NAMA.has(m[1].toLowerCase())) return false;
    ingat.nama = m[1][0].toUpperCase() + m[1].slice(1);
    simpan();
    return true;
  }

  // ---- Jawaban yang disiapkan ----
  let tahu = null;
  const muat = () => tahu ? Promise.resolve(tahu) : fetch(new URL("asisten/pengetahuan.json?3", akar)).then((r) => r.json()).then((j) => (tahu = j));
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
    const p = cariTopik(tanya);
    if (p) {
      const pernah = ingat.pesan.slice(0, -1).findLast((x) => x.topik === p.id && x.dari === "mang");
      const ulang = pernah && p.tautan && Date.now() - pernah.w > 36e5;
      return { teks: (ulang ? `Ini kan sudah ditanyain ${kapan(pernah.w)}, tapi buat bosku Mang ulangin. ` : "") + pilihSatu(p.jawab), topik: p };
    }
    return { teks: pilihSatu(["Waduh, yang itu Mang belum tahu, bosku. Daripada ngarang, coba tanya soal font, komik, atau isi Studio.", "Nah, ini di luar wilayah Mang. Kalau soal font, komik, atau isi Studio, Mang jagonya."]) };
  }
  const pilihSatu = (j) => (Array.isArray(j) ? j[Math.floor(Math.random() * j.length)] : j);
  const pendek = (t) => (t.length > 70 ? t.slice(0, 67).trimEnd() + "…" : t);

  async function tanyaAI(tanya) {
    if (!AI) return null;
    const lama = cariIngatan(tanya, 6, 10);
    const ingatan = [ingat.nama && "Nama pengunjung: " + ingat.nama, ingat.pesan.length > 10 && "Sudah pernah mengobrol sejak " + kapan(ingat.pesan[0].w) + ".",
      ...lama.map((x) => `${kapan(x.tanya.w)}, pengunjung: ${x.tanya.teks.slice(0, 180)}${x.jawab ? " | Mang Djarot: " + x.jawab.teks.slice(0, 180) : ""}`)].filter(Boolean).join("\n");
    try {
      const r = await fetch(AI, { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ ingatan, obrolan: ingat.pesan.slice(-10).map((p) => ({ dari: p.dari, teks: p.teks.slice(0, 600) })) }) });
      return r.ok ? (await r.json()).jawab || null : null;
    } catch { return null; }
  }

  // ---- Tampilan ----
  function gelembung(p) {
    const d = document.createElement("div");
    d.className = "kata " + p.dari;
    d.textContent = p.teks;
    const t = p.dari === "mang" && p.topik && tahu?.topik.find((x) => x.id === p.topik)?.tautan;
    if (t) {
      const a = document.createElement("a");
      a.textContent = t[0];
      a.href = new URL(t[1], akar);
      if (t[1][0] === "#") a.onclick = () => { if (innerWidth < 760) tutup(); };
      d.append(a);
    }
    daftar.append(d);
    daftar.scrollTop = daftar.scrollHeight;
    return d;
  }
  function pilihan() {
    saran.replaceChildren(...tahu.topik.filter((t) => t.tanya).slice(0, 4).map((t) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = t.tanya; b.onclick = () => kirim(t.tanya);
      return b;
    }));
  }
  let sibuk = false;
  async function kirim(tanya) {
    tanya = tanya.trim().slice(0, 500);
    if (!tanya || sibuk) return;
    sibuk = true; isian.value = ""; saran.hidden = true;
    const baruKenal = kenalan(tanya);
    gelembung(catat("tamu", tanya));
    const tunggu = gelembung({ dari: "mang", teks: "…" });
    tunggu.classList.add("mikir");
    tombol.classList.add("bicara");
    const [jawabAI] = await Promise.all([tanyaAI(tanya), new Promise((r) => setTimeout(r, 450))]);
    const j = jawabAI ? { teks: jawabAI, topik: TANYA_INGATAN.test(tanya) ? null : cariTopik(tanya) } : jawabSendiri(tanya, baruKenal);
    tunggu.remove();
    gelembung(catat("mang", j.teks, j.topik?.id));
    tombol.classList.remove("bicara");
    saran.hidden = !!(j.topik || jawabAI);
    daftar.scrollTop = daftar.scrollHeight;
    sibuk = false;
  }
  function sapa() {
    daftar.replaceChildren();
    ingat.pesan.slice(-30).forEach(gelembung);
    const pernah = ingat.pesan.length, akhir = ingat.pesan.findLast((p) => p.dari === "tamu" && !basaBasi(p.teks));
    if (!pernah) gelembung({ dari: "mang", teks: "Oi, selamat datang di Studio! Mang Djarot nih, warga lokal. Tampang doang yang serem. Siapa namanya, bosku? Atau langsung tanya aja." });
    else if (Date.now() - ingat.pesan.at(-1).w > 18e5) gelembung({ dari: "mang", teks: `Wih, ${ingat.nama || "bosku"} balik lagi! ` + (akhir ? `Terakhir, ${kapan(akhir.w)}, nanya "${pendek(akhir.teks)}". Mau lanjut, apa ada yang baru?` : "Mau dibantu apa?") });
  }
  async function buka() {
    try { await muat(); } catch { tahu = null; }
    if (!tahu) return;
    kotak.hidden = false; tombol.setAttribute("aria-expanded", "true"); document.body.classList.add("ngobrol");
    pilihan(); saran.hidden = false; sapa();
    if (matchMedia("(hover:hover)").matches) isian.focus();
  }
  function tutup() { kotak.hidden = true; tombol.setAttribute("aria-expanded", "false"); document.body.classList.remove("ngobrol"); }
  tombol.onclick = () => (kotak.hidden ? buka() : tutup());
  $("tutupObrolan").onclick = () => { tutup(); tombol.focus(); };
  kotak.onkeydown = (e) => { if (e.key === "Escape") { tutup(); tombol.focus(); } };
  form.onsubmit = (e) => { e.preventDefault(); kirim(isian.value); };
  // Melupakan butuh dua klik supaya tidak kepencet.
  const lupa = $("lupakan");
  let yakin;
  lupa.onclick = () => {
    clearTimeout(yakin);
    if (!lupa.classList.contains("yakin")) { lupa.classList.add("yakin"); lupa.textContent = "Yakin? Klik lagi"; yakin = setTimeout(batal, 4000); return; }
    batal(); ingat = { nama: "", pesan: [] };
    try { localStorage.removeItem(KUNCI); } catch {}
    ajak(); sapa(); saran.hidden = false;
  };
  const batal = () => { lupa.classList.remove("yakin"); lupa.textContent = "Lupakan obrolan"; };
  const ajak = () => { $("ajakan").textContent = ingat.nama ? `Oi, ${ingat.nama}!` : "Tanya Mang Djarot"; };
  ajak();
  if (AI) $("ketIngatan").textContent = "Dijawab AI, bisa keliru. Obrolan diingat di perangkat ini. Jangan tulis data pribadi.";
})();
