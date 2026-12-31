// Donasi dan kotak saran di bawah peta.
// Ganti alamat donasi: ubah di sini, lalu jalankan `python alat/qr.py <alamat>` supaya barcodenya ikut berubah.
const DONASI = { alamat: "https://saweria.co/Playdead", tombol: "Donasi lewat Saweria" };
// Kotak saran dikirim ke Google Form. "form" = alamat formResponse, sisanya nomor isian (entry.xxx) di form itu.
// Selama "form" kosong, kotak sarannya tidak ditampilkan.
const SARAN = { form: "", jenis: "", isi: "", nama: "" };

const tombolDonasi = document.getElementById("tombolDonasi");
tombolDonasi.href = DONASI.alamat;
tombolDonasi.textContent = DONASI.tombol;

const kotakSaran = document.getElementById("saran"), kabarSaran = document.getElementById("kabarSaran");
const kirimSaran = kotakSaran.querySelector("button");
if (!SARAN.form) document.body.classList.add("tanpaSaran");
kotakSaran.onsubmit = async (e) => {
  e.preventDefault();
  const d = new FormData(kotakSaran), isi = d.get("isi").trim();
  if (!isi) { kabarSaran.textContent = "Tulis dulu saran atau request-nya."; kotakSaran.isi.focus(); return; }
  kirimSaran.disabled = true;
  kabarSaran.textContent = "Mengirim…";
  try {
    if (!SARAN.form) throw 0;
    // Jawaban Google Form tidak bisa dibaca dari situs lain; yang ketahuan hanya kalau tidak tersambung.
    await fetch(SARAN.form, { method: "POST", mode: "no-cors", body: new URLSearchParams({ [SARAN.jenis]: d.get("jenis"), [SARAN.isi]: isi, [SARAN.nama]: d.get("nama").trim() }) });
    kotakSaran.classList.add("masuk");
    kabarSaran.textContent = d.get("jenis") + " sudah masuk kotak. Terima kasih!";
    // Suratnya masuk dulu ke lubang kotak, baru kertas kosong berikutnya keluar.
    setTimeout(() => { kotakSaran.isi.value = ""; kotakSaran.classList.remove("masuk"); kirimSaran.disabled = false; }, 900);
  } catch {
    kabarSaran.textContent = "Belum terkirim. Periksa internetnya, lalu coba lagi. Tulisannya masih ada.";
    kirimSaran.disabled = false;
  }
};
