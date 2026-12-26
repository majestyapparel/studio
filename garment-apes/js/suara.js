// Semua suara dibuat langsung oleh browser, tanpa berkas audio.
let ac = null, induk = null, bising = null, jamMusik = null, ketukan = 0, waktuKetuk = 0;
let senyap = localStorage.getItem('apes-senyap') === '1';
export const apaSenyap = () => senyap;

export function bangunkan() {
  if (!ac) {
    const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
    ac = new K(); induk = ac.createGain(); induk.gain.value = senyap ? 0 : 0.5; induk.connect(ac.destination);
    bising = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = bising.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
}
export function gantiSenyap() {
  senyap = !senyap; localStorage.setItem('apes-senyap', senyap ? '1' : '0');
  if (induk) induk.gain.value = senyap ? 0 : 0.5;
  return senyap;
}
function nada(dari, ke, lama, keras = 0.3, jenis = 'triangle', nanti = 0) {
  if (!ac) return; const t = ac.currentTime + nanti, o = ac.createOscillator(), g = ac.createGain();
  o.type = jenis; o.frequency.setValueAtTime(dari, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, ke), t + lama);
  g.gain.setValueAtTime(keras, t); g.gain.exponentialRampToValueAtTime(0.001, t + lama);
  o.connect(g).connect(induk); o.start(t); o.stop(t + lama + 0.02);
}
function desis(lama, keras, saring, nanti = 0) {
  if (!ac) return; const t = ac.currentTime + nanti, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = bising; f.type = 'lowpass'; f.frequency.value = saring;
  g.gain.setValueAtTime(keras, t); g.gain.exponentialRampToValueAtTime(0.001, t + lama);
  s.connect(f).connect(g).connect(induk); s.start(t, Math.random() * 0.5, lama + 0.02);
}
export const bunyi = {
  klik: () => nada(520, 760, 0.07, 0.15, 'square'),
  hitung: () => nada(440, 440, 0.12, 0.25, 'square'),
  mulai: () => { nada(660, 880, 0.3, 0.3, 'square'); desis(0.3, 0.2, 3000); },
  tanda: () => { nada(300, 300, 0.09, 0.16, 'square'); nada(300, 300, 0.09, 0.16, 'square', 0.14); },
  hantam: () => { nada(130, 32, 0.4, 0.9, 'sine'); desis(0.28, 0.6, 900); desis(0.7, 0.12, 5000, 0.12); },
  dorong: () => { desis(0.12, 0.2, 1800); },
  kena: () => { nada(180, 420, 0.16, 0.35, 'sawtooth'); desis(0.1, 0.3, 1200); },
  slengkat: () => { desis(0.3, 0.3, 2600); nada(240, 620, 0.22, 0.12, 'triangle'); },
  jatuh: () => { nada(980, 210, 0.3, 0.22, 'sine'); nada(120, 45, 0.22, 0.7, 'sine', 0.24); desis(0.14, 0.4, 700, 0.24); },
  tusuk: () => { nada(1500, 260, 0.07, 0.16, 'square'); nada(150, 55, 0.12, 0.45, 'sine', 0.02); desis(0.05, 0.22, 4200); },
  jahit: () => { for (let i = 0; i < 5; i++) nada(700 - i * 60, 300, 0.05, 0.2, 'square', i * 0.055); nada(820, 160, 0.6, 0.26, 'sine', 0.28); },
  rol: () => { nada(95, 60, 0.5, 0.3, 'triangle'); desis(0.5, 0.16, 500); },
  gunting: () => { desis(0.07, 0.4, 7000); desis(0.09, 0.5, 6000, 0.12); nada(2100, 1500, 0.06, 0.12, 'square', 0.12); nada(700, 140, 0.5, 0.26, 'sine', 0.2); },
  gepeng: () => { nada(900, 90, 0.55, 0.28, 'sine'); nada(160, 70, 0.18, 0.4, 'square', 0.02); },
  menang: () => [523, 659, 784, 1047].forEach((f, i) => nada(f, f, 0.28, 0.25, 'square', i * 0.12)),
};
const BAS = [55, 0, 55, 82, 0, 55, 73, 0, 49, 0, 49, 73, 0, 49, 65, 62];
export function musik(nyala) {
  if (!nyala) { clearInterval(jamMusik); jamMusik = null; return; }
  if (jamMusik || !ac) return;
  waktuKetuk = ac.currentTime + 0.1; ketukan = 0;
  jamMusik = setInterval(() => {
    if (waktuKetuk < ac.currentTime) waktuKetuk = ac.currentTime + 0.05;
    while (waktuKetuk < ac.currentTime + 0.25) {
      const n = waktuKetuk - ac.currentTime, i = ketukan % 16;
      if (BAS[i]) nada(BAS[i] * 2, BAS[i] * 2, 0.16, 0.16, 'triangle', n);
      if (i % 8 === 0) nada(110, 40, 0.14, 0.3, 'sine', n);
      if (i % 8 === 4) desis(0.09, 0.1, 2600, n);
      if (i % 2 === 1) desis(0.03, 0.04, 9000, n);
      ketukan++; waktuKetuk += 0.14;
    }
  }, 80);
}
