// Hitung-hitungan Kocokan: membaca daftar nama, mengacak dengan adil, dan menyusun teks hasil. Tidak menyentuh tampilan.

// Angka bulat 0 sampai n-1, semuanya berpeluang sama. Angka di ujung yang bikin berat sebelah dibuang, lalu diambil lagi.
function acakSampai(n) {
  const wadah = new Uint32Array(1), batas = Math.floor(2 ** 32 / n) * n;
  do crypto.getRandomValues(wadah); while (wadah[0] >= batas);
  return wadah[0] % n;
}
// Fisher-Yates. Daftar aslinya tidak diubah.
function kocok(daftar) {
  const d = [...daftar];
  for (let i = d.length - 1; i > 0; i--) { const j = acakSampai(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}

const NOMOR = /^[(\[]?(?:(?:\d\uFE0F?\u20E3|\u{1F51F})+|\d{1,4}\s*[.):\]](?!\d)|\d{1,4}\s*[-–]\s)\s*/u;
const rapikan = (t) => t.replace(/^[\s*_~•·▪●\-–]+/u, "").replace(NOMOR, "").replace(/^[\s*_~]+|[\s*_~]+$/g, "").replace(/\s+/g, " ");
// Satu nama per baris atau dipisah koma. Nomor urut dan tanda daftar dari tempelan WhatsApp dibuang.
function bacaNama(teks) {
  let baris = teks.replace(/[\u200B\u200E\u200F\u2060\uFEFF\u202A-\u202E\u2066-\u2069]/g, "").split(/\r?\n/).filter((b) => b.trim());
  // "1 Budi" tanpa titik hanya dianggap nomor kalau angkanya memang berurutan dari atas ke bawah.
  const angka = baris.map((b) => Number(b.match(/^\s*(\d{1,4})\s+\p{L}/u)?.[1]));
  if (baris.length > 1 && angka.every((a, i) => a === angka[0] + i)) baris = baris.map((b) => b.replace(/^\s*\d+\s+/, ""));
  return baris.flatMap((b) => b.split(",")).map(rapikan).filter(Boolean);
}
const kunciNama = (n) => n.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
function cariKembar(nama) {
  const ada = new Map();
  for (const n of nama) { const k = kunciNama(n), x = ada.get(k); x ? x.kali++ : ada.set(k, { nama: n, kali: 1 }); }
  return [...ada.values()].filter((x) => x.kali > 1);
}
const tanpaKembar = (nama) => { const ada = new Set(); return nama.filter((n) => !ada.has(kunciNama(n)) && ada.add(kunciNama(n))); };

// Arisan: tiap kemenangan memakai satu nama di daftar. Nama yang ditulis dua kali berarti punya dua jatah.
function sisaArisan(nama, riwayat) {
  const sisa = [...nama], hilang = [];
  for (const r of riwayat) {
    const persis = sisa.indexOf(r.nama), i = persis < 0 ? sisa.findIndex((n) => kunciNama(n) === kunciNama(r.nama)) : persis;
    i < 0 ? hilang.push(r.nama) : sisa.splice(i, 1);
  }
  return { sisa, hilang };
}
// Papan putar: nama ke-0 mulai tepat di bawah jarum, berurutan searah jarum jam. Putaran dalam derajat.
const namaDiJarum = (putaran, n) => Math.floor(((((-putaran % 360) + 360) % 360) / 360) * n) % n;
// Putaran berikutnya yang berhenti di nama ke-i, sesudah paling sedikit "keliling" kali memutar. geser: -0,4 sampai 0,4 lebar nama.
function putaranKe(dari, i, n, keliling, geser) {
  const tuju = -((i + .5 + geser) / n) * 360, maju = (((tuju - dari) % 360) + 360) % 360;
  return dari + keliling * 360 + maju;
}
const jumlahKelompok = (n, setel) => (setel.cara === "isi" ? Math.ceil(n / setel.isi) : setel.kelompok);
// Dibagikan bergiliran seperti kartu, jadi selisih isinya paling banyak satu.
function bagiKelompok(nama, banyak) {
  const k = Array.from({ length: banyak }, () => []);
  kocok(nama).forEach((n, i) => k[i % banyak].push(n));
  return k;
}

// Alasan belum bisa dikocok, atau kosong kalau sudah siap.
function halangan(pilihan, nama, setel, sisa) {
  const n = nama.length, bulat = (v, min) => Number.isInteger(v) && v >= min;
  if (!n) return "Isi dulu nama-namanya.";
  if (n < 2) return "Tambah satu nama lagi, minimal dua.";
  if (pilihan === "arisan" && !sisa.length) return "Semua sudah dapat. Mulai arisan baru untuk mengocok dari awal.";
  if (pilihan === "undian") {
    if (!bulat(setel.pemenang, 1)) return "Isi jumlah pemenang, minimal 1.";
    if (setel.pemenang > n) return `Pemenangnya ${setel.pemenang}, namanya baru ${n}.`;
  }
  if (pilihan === "kelompok") {
    if (setel.cara === "isi") {
      if (!bulat(setel.isi, 1)) return "Isi jumlah orang per kelompok, minimal 1.";
      if (setel.isi >= n) return `Cuma jadi satu kelompok. Isi angka di bawah ${n}.`;
    } else {
      if (!bulat(setel.kelompok, 2)) return "Isi jumlah kelompok, minimal 2.";
      if (setel.kelompok > n) return `Kelompoknya ${setel.kelompok}, namanya baru ${n}.`;
    }
  }
  return "";
}
function ringkasKelompok(n, banyak) {
  const kecil = Math.floor(n / banyak), lebih = n % banyak;
  if (!lebih) return `Jadi ${banyak} kelompok, masing-masing ${kecil} orang.`;
  return `Jadi ${banyak} kelompok: ${lebih} berisi ${kecil + 1} orang, ${banyak - lebih} berisi ${kecil} orang.`;
}

const tulisWaktu = (w) => {
  const d = new Date(w);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) + ", " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
};
const bernomor = (l) => l.map((n, i) => `${i + 1}. ${n}`).join("\n");
function teksWhatsApp(pilihan, hasil) {
  const kaki = `\n\nDikocok Mang Djarot, ${tulisWaktu(hasil.w)}`;
  if (pilihan === "arisan") {
    const { riwayat, sisa } = hasil, ke = riwayat.length;
    return `*Arisan putaran ${ke}*\nYang dapat: *${riwayat[ke - 1].nama}*` + (ke > 1 ? `\n\nSudah dapat:\n${bernomor(riwayat.map((r) => r.nama))}` : "")
      + (sisa.length ? `\n\nBelum dapat:\n${bernomor(sisa)}` : "\n\nSemua sudah dapat.") + kaki;
  }
  if (pilihan === "undian") return (hasil.isi.length === 1 ? `*Pemenang undian*\n${hasil.isi[0]}` : `*Pemenang undian*\n${bernomor(hasil.isi)}`) + `\n\nDari ${hasil.dari} nama` + kaki.slice(1);
  if (pilihan === "kelompok") return "*Pembagian kelompok*\n\n" + hasil.isi.map((k, i) => `*Kelompok ${i + 1}*\n${bernomor(k)}`).join("\n\n") + kaki;
  return `*Urutan main*\n${bernomor(hasil.isi)}` + kaki;
}
