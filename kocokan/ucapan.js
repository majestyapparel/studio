// Omongan Mang Djarot waktu mengocok. {nama} diganti nama yang keluar.
const UCAPAN = {
  sapa: ["Sini, setor nama-namanya. Mang yang ngocok, dijamin nggak ada titipan.", "Alat siap, tangan siap. Namanya mana, bosku?", "Mang netral, bosku. Disogok gorengan juga tetap netral. Gorengannya sih diterima."],
  siap: {
    arisan: ["Nama sudah masuk toples. Tinggal bilang kocok!", "Toples udah penuh, tangan Mang udah gatel nih."],
    undian: ["Nama sudah nempel di papan. Tinggal diputar, bosku!", "Papannya sudah Mang minyakin. Jangan kedip ya."],
    kelompok: ["Kartu sudah siap. Mang ini lulusan sulap pasar malam, bosku.", "Lengkap semua? Mang bagi pakai kartu, biar gaya."],
    urutan: ["Bola sudah masuk mesin. Siapa duluan, biar bola yang ngomong.", "Mesinnya warisan tukang bakso, bolanya jangan dimakan ya."],
  },
  balik: ["Hasil yang tadi masih Mang simpan, bosku."],
  kocok: {
    arisan: ["Kocok kocok kocok! Awas, ketekan tato Mang!", "Goyang terus, jangan kasih kendor!", "Bismillah dulu, bosku. Mang kocok ya!", "Ini jurus kocok warisan kakek tukang es."],
    undian: ["Putaaar! Yang pusing pegangan!", "Muter terus, kayak pikiran di tanggal tua!", "Awas, minggir dikit, papannya ngebut!"],
    kelompok: ["Lihat nih, kartunya terbang! Belajarnya dari kipas angin.", "Kocok kartu dulu. Mata ke kartu, jangan ke kumis Mang!", "Srrrt! Tenang, belum ada yang jatuh. Belum."],
    urutan: ["Engkolnya Mang putar, bolanya jumpalitan!", "Putar bolanya! Bunyinya kayak perut belum sarapan.", "Yang di dalam mohon bersabar, ini ujian."],
  },
  tegang: {
    arisan: ["Eits, ada yang nongol…", "Sebentar, kertasnya lagi malu…"],
    undian: ["Pelan… pelan… jarumnya lagi milih…", "Jangan ditiup ya, biar adil…"],
    kelompok: ["Siap-siap, mau Mang bagi…", "Jangan pada ngintip dulu ya…"],
    urutan: ["Eits, ada yang mau gelinding…", "Dikit lagi, sabar, ini bukan antre sembako…"],
  },
  arisan: ["Selamat, {nama}! Mang nggak minta apa-apa. Tapi kalau ada kopi, ya jangan ditolak.", "{nama} dapat! Yang lain senyum dulu, giliran pasti ada.", "Nah, {nama}! Tuan rumah berikutnya nih. Gorengannya jangan pelit, bosku."],
  tamat: ["{nama} dapat yang terakhir. Tamat, semua kebagian! Mang terharu, kacamata sampai ngembun."],
  undian1: ["Pemenangnya {nama}! Muka hoki emang susah ditiru.", "{nama} menang! Yang belum, jangan musuhin Mang ya.", "Jarumnya nunjuk {nama}. Mang mah cuma tukang putar."],
  undian: ["Nih para pemenang! Baris yang rapi, jangan dorong-dorongan.", "Hoki borongan! Yang belum dapat, sini Mang puk-puk."],
  kelompok: ["Adil, bosku. Yang kepisah sama gebetan, sabar ya.", "Sudah dibagi rata. Jangan ada yang tukeran diam-diam, Mang lihat lho.", "Nih timnya. Yang sekelompok sama mantan, semangat!"],
  urutan: ["Ini urutannya. Yang pertama jangan gemeteran, yang terakhir jangan ketiduran.", "Antre yang tertib, kayak mau dapat sembako.", "Yang dapat nomor buntut, tenang, jagoan memang datang belakangan."],
  salin: ["Sudah Mang salin. Tinggal tempel di grup, bosku."],
};
