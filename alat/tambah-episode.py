"""Masukkan satu episode ke komik/ (boleh diulang untuk mengganti halaman).

python alat/tambah-episode.py 1 "Judul episode" <folder berisi hal-01.jpg, hal-02.jpg, ...>
Tambahan: --sampul x1,y1,x2,y2  = potong halaman 1 jadi sampul seri
          --kecil hal,x,y,sisi  = kotak untuk gambar kecil di daftar
"""
import argparse, json, shutil, time
from pathlib import Path
from PIL import Image

a = argparse.ArgumentParser(); a.add_argument("no", type=int); a.add_argument("judul"); a.add_argument("sumber", type=Path)
a.add_argument("--sampul"); a.add_argument("--kecil", default="1,0,0,800"); a = a.parse_args()
KOMIK = Path(__file__).resolve().parent.parent / "komik"
berkas = sorted(a.sumber.glob("hal-*.jpg"))
if not berkas: raise SystemExit(f"Tidak ada hal-*.jpg di {a.sumber}")
folder = f"ep{a.no:02d}"; tujuan = KOMIK / folder
if tujuan.exists(): shutil.rmtree(tujuan)
tujuan.mkdir()

hexa = lambda c: "#%02x%02x%02x" % tuple(c)
beda = lambda p, q: max(abs(x - y) for x, y in zip(p, q))

def sela(im):
    """Baris sela antarpanel (satu warna penuh): daftar (y, warna)."""
    k = im.resize((16, im.height), Image.BOX).load()
    return [(y, k[0, y]) for y in range(im.height) if all(beda(k[x, y], k[0, y]) < 5 for x in range(16)) and (max(k[0, y]) < 40 or min(k[0, y]) > 235)]

halaman = []; warna = (10, 12, 21)
for i, f in enumerate(berkas, 1):
    im = Image.open(f).convert("RGB")
    im.save(tujuan / f"{i:02d}.webp", quality=84, method=5)
    s = sela(im); atas = s[0][1] if s else warna; bawah = s[-1][1] if s else warna
    h = {"w": im.width, "h": im.height, "atas": hexa(atas)}
    if beda(atas, bawah) > 60:
        y = next(y for y, c in s if beda(c, bawah) < 60)
        h.update(bawah=hexa(bawah), ganti=round(y / im.height * 100, 2))
    warna = bawah; halaman.append(h)

n, x, y, sisi = map(int, a.kecil.split(","))
Image.open(berkas[n - 1]).convert("RGB").crop((x, y, x + sisi, y + sisi)).resize((240, 240), Image.LANCZOS).save(tujuan / "kecil.webp", quality=84)
if a.sampul: Image.open(berkas[0]).convert("RGB").crop(tuple(map(int, a.sampul.split(",")))).save(KOMIK / "sampul.webp", quality=86)

data = KOMIK / "episode.js"
semua = json.loads(data.read_text("utf-8").split("=", 1)[1].rstrip().rstrip(";")) if data.exists() else []
semua = sorted([e for e in semua if e["no"] != a.no] + [{"no": a.no, "judul": a.judul, "folder": folder, "versi": int(time.time()), "halaman": halaman}], key=lambda e: e["no"])
data.write_text("// Dibuat oleh alat/tambah-episode.py\nconst EPISODE = " + json.dumps(semua, ensure_ascii=False, indent=1) + ";\n", "utf-8")
print(f"Episode {a.no}: {len(halaman)} halaman, {sum(p.stat().st_size for p in tujuan.iterdir()) / 1e6:.1f} MB; ganti warna di {[i for i, h in enumerate(halaman, 1) if 'ganti' in h]}")
