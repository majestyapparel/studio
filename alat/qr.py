"""Membuat barcode donasi (QR) dari alamatnya: python alat/qr.py https://alamat-donasi
Butuh: pip install segno. Hasil: donasi.svg di folder utama."""
import sys
from pathlib import Path
import segno
segno.make(sys.argv[1], error="m", micro=False).save(
    str(Path(__file__).parent.parent / "donasi.svg"), border=3, dark="#1c2052", light="#ffffff", xmldecl=False, svgclass=None, lineclass=None, omitsize=True)
