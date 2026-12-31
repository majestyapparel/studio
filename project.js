// Daftar project di peta. Yang paling atas tampil duluan di tempatnya.
// Contoh: { nama: "Nama project", ket: "Satu kalimat penjelasan", tempat: "office", alamat: "nama-folder/", gambar: "nama-folder/sampul.jpg" }
// "isi": tulisan pendek yang melayang bergantian di atas pulaunya, satu project satu gelembung (paling banyak tiga sekaligus). Kalau dikosongkan, dipakai namanya.
// "tempat": office, hiburan, warnet, perpustakaan, atau toserba. "gambar" boleh dikosongkan.
// Pulau yang belum punya project tampil sebagai sketsa, lalu berwarna sendiri begitu ada isinya.
const PROJECT = [
  { nama: "Trouble Maker: Exlegend", ket: "Komik isekai. Satu warnet pindah ke dalam game.", tempat: "hiburan", isi: ["Komik Trouble Maker", "Cerita isekai"], alamat: "komik/", gambar: "komik/sampul.webp" },
  { nama: "Cari dan buat font", ket: "Cari di 1.608 font, atau buat font sendiri dari gambar huruf.", tempat: "office", isi: ["Cari font", "Buat font sendiri", "Tebak font dari gambar"], alamat: "font/", gambar: "font/sampul.webp" },
  { nama: "Kocokan", ket: "Kocok nama untuk arisan, undian, bagi kelompok, atau urutan main. Yang mengocok Mang Djarot.", tempat: "office", isi: ["Kocok arisan", "Undian", "Bagi kelompok"], alamat: "kocokan/", gambar: "kocokan/sampul.webp" },
];
