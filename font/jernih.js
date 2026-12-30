// Memperjelas gambar kecil atau buram sebelum dicari fontnya: diperbesar halus, bintik JPEG diredam, tepi huruf ditajamkan.
function kabur(u, w, h, s) {
  const r = Math.max(1, Math.ceil(s * 2.5)), k = Array.from({ length: r * 2 + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * s * s))), j = k.reduce((a, b) => a + b), t = new Float32Array(u.length), v = new Float32Array(u.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const b = y * w + x;
    let a = 0;
    if (x >= r && x < w - r) for (let i = -r; i <= r; i++) a += k[i + r] * u[b + i];
    else for (let i = -r; i <= r; i++) a += k[i + r] * u[y * w + Math.max(0, Math.min(w - 1, x + i))];
    t[y * w + x] = a / j;
  }
  for (let y = 0; y < h; y++) for (let i = -r; i <= r; i++) {
    const b = Math.max(0, Math.min(h - 1, y + i)) * w, f = k[i + r] / j;
    for (let x = 0; x < w; x++) v[y * w + x] += f * t[b + x];
  }
  return v;
}
// Saringan kejut: warna di kedua sisi tepi ditarik menjauh sampai tepinya tegas.
function tajamkan(u, w, h, ulang, s) {
  const kecil = (p, q) => p * q <= 0 ? 0 : Math.abs(p) < Math.abs(q) ? p : q;
  let g;
  for (let n = 0; n < ulang; n++) {
    if (n % 3 === 0) g = kabur(u, w, h, s);
    const v = u.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) {
      const gx = (g[i + 1] - g[i - 1]) / 2, gy = (g[i + w] - g[i - w]) / 2, m = gx * gx + gy * gy;
      if (m < .5) continue;
      const xx = g[i + 1] + g[i - 1] - 2 * g[i], yy = g[i + w] + g[i - w] - 2 * g[i], xy = (g[i + w + 1] + g[i - w - 1] - g[i + w - 1] - g[i - w + 1]) / 4;
      const a = Math.max(-1, Math.min(1, (xx * gx * gx + 2 * xy * gx * gy + yy * gy * gy) / m));
      const l = u[i] - u[i - 1], r = u[i + 1] - u[i], t = u[i] - u[i - w], b = u[i + w] - u[i];
      v[i] = u[i] - .5 * a * Math.sqrt(kecil(l, r) ** 2 + kecil(t, b) ** 2);
    }
    u = v;
  }
  return u;
}
function jernihkan(sumber, kali) {
  let c = sumber;
  for (let k = kali; k > 1.01;) {
    const s = Math.min(2, k), b = document.createElement("canvas");
    b.width = Math.round(c.width * s);
    b.height = Math.round(c.height * s);
    const x = b.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingQuality = "high";
    x.drawImage(c, 0, 0, b.width, b.height);
    c = b;
    k /= s;
  }
  const { width: w, height: h } = c, x = c.getContext("2d", { willReadFrequently: true }), d = x.getImageData(0, 0, w, h);
  for (let k = 0; k < 3; k++) {
    let u = new Float32Array(w * h);
    for (let i = 0; i < u.length; i++) u[i] = d.data[i * 4 + k];
    u = tajamkan(kabur(u, w, h, kali * .45), w, h, Math.round(kali * 4), Math.max(.8, kali * .4));
    for (let i = 0; i < u.length; i++) d.data[i * 4 + k] = u[i];
  }
  x.putImageData(d, 0, 0);
  return c;
}
