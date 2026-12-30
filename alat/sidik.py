"""Buat ulang font/sidik/ (rekaman bentuk huruf untuk pencarian dari gambar). Jalankan sesudah daftar-font.py:
python alat/sidik.py   lalu buka http://127.0.0.1:8795/alat/sidik.html di Chrome dan tunggu "Selesai"."""
import functools, http.server, pathlib, re, threading

AKAR = pathlib.Path(__file__).parent.parent
TUJUAN = AKAR / "font" / "sidik"
TUJUAN.mkdir(exist_ok=True)


class Peladen(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        isi = self.rfile.read(int(self.headers["Content-Length"]))
        cocok = re.fullmatch(r"/simpan/(\d+\.txt|daftar\.json)", self.path)
        if cocok:
            (TUJUAN / cocok[1]).write_bytes(isi)
        elif self.path == "/selesai":
            print(isi.decode(), flush=True)
            threading.Thread(target=self.server.shutdown).start()
        self.send_response(200)
        self.end_headers()

    def log_message(self, *a):
        pass


http.server.ThreadingHTTPServer(("127.0.0.1", 8795), functools.partial(Peladen, directory=AKAR)).serve_forever()
