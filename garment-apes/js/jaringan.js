// Sambungan antarpemain lewat PeerJS (WebRTC). Pembuat room = tuan rumah.
const AWALAN = 'garment-apes-v1-';
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ';
export const PANJANG_KODE = 5;
export const rapikanKode = (s) => String(s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, PANJANG_KODE);
const kodeBaru = () => Array.from(crypto.getRandomValues(new Uint32Array(PANJANG_KODE)), n => HURUF[n % HURUF.length]).join('');

// HP sering memutus sambungan ke perantara saat pindah aplikasi (misalnya kirim link di WA).
function jagaSambungan(peer) {
  const sambung = () => { if (!peer.destroyed && peer.disconnected) try { peer.reconnect(); } catch { /* dicoba lagi nanti */ } };
  peer.on('disconnected', () => setTimeout(sambung, 800));
  const lihat = () => { if (!document.hidden) sambung(); };
  document.addEventListener('visibilitychange', lihat);
  const jam = setInterval(sambung, 4000);
  peer.on('close', () => { clearInterval(jam); document.removeEventListener('visibilitychange', lihat); });
}

export function bukaRoom({ masuk, pesan, keluar }) {
  return new Promise((jadi, gagal) => {
    let coba = 0, selesai = false;
    const buka = () => {
      const kode = kodeBaru(), peer = new Peer(AWALAN + kode, { debug: 0 });
      const batas = setTimeout(() => { if (!selesai) { selesai = true; peer.destroy(); gagal(new Error('lambat')); } }, 15000);
      peer.on('open', () => { if (selesai) return; selesai = true; clearTimeout(batas); jagaSambungan(peer); jadi({ kode, tutup: () => peer.destroy() }); });
      peer.on('error', (e) => {
        if (selesai) return;
        clearTimeout(batas); peer.destroy();
        if (e.type === 'unavailable-id' && ++coba < 5) buka(); else { selesai = true; gagal(e); }
      });
      peer.on('connection', (c) => {
        c.on('open', () => masuk(c));
        c.on('data', (d) => { if (d && typeof d === 'object') pesan(c, d); });
        c.on('close', () => keluar(c));
        c.on('error', () => keluar(c));
      });
    };
    buka();
  });
}

export function masukRoom(kode, { pesan, putus }) {
  return new Promise((jadi, gagal) => {
    const peer = new Peer({ debug: 0 });
    let tersambung = false, batal = false, sambungan = null; const mulai = performance.now();
    const menyerah = (sebab) => { if (tersambung || batal) return; batal = true; clearInterval(jam); peer.destroy(); gagal(new Error(sebab)); };
    let sebab = 'gagal';
    const sambung = () => {
      if (batal || tersambung) return;
      if (sambungan) try { sambungan.close(); } catch { /* abaikan */ }
      const c = sambungan = peer.connect(AWALAN + kode, { reliable: true, serialization: 'json' });
      if (!c) return;
      c.on('open', () => {
        if (tersambung || batal) return c.close();
        tersambung = true; clearInterval(jam); jagaSambungan(peer);
        jadi({ kirim: (d) => { if (c.open) c.send(d); }, tutup: () => { batal = true; peer.destroy(); } });
      });
      c.on('data', (d) => { if (c === sambungan && d && typeof d === 'object') pesan(d); });
      c.on('close', () => { if (tersambung && !batal) putus(); });
    };
    let siap = false, terakhir = 0;
    peer.on('open', () => { siap = true; terakhir = performance.now(); sambung(); });
    peer.on('error', (e) => { if (e.type === 'peer-unavailable') sebab = 'tidak-ada'; else if (!siap) sebab = 'internet'; });
    // Pembuat room mungkin sedang di aplikasi lain, jadi dicoba ulang sebentar.
    const jam = setInterval(() => {
      const kini = performance.now();
      if (kini - mulai > (sebab === 'tidak-ada' ? 13000 : 24000)) return menyerah(siap ? sebab : 'internet');
      if (siap && kini - terakhir > (sebab === 'tidak-ada' ? 3000 : 9000)) { terakhir = kini; sambung(); }
    }, 500);
  });
}
