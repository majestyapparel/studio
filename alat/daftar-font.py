"""Buat ulang font/daftar.js dari Google Fonts. Pakai: python -X utf8 alat/daftar-font.py
Hanya font berlisensi terbuka (OFL, Apache, UFL) yang punya huruf latin. Butuh `gh` yang sudah login."""
import json, pathlib, re, subprocess, urllib.request

# Pilihan tangan: cocok untuk nama, nomor, dan tulisan dada jersey.
JERSEY = """Anton|Anton SC|Bebas Neue|Oswald|Teko|Graduate|Black Ops One|Faster One|Racing Sans One|Bungee|Bungee Inline
Bungee Shade|Quantico|Squada One|Saira Stencil One|Saira Extra Condensed|Saira Condensed|Barlow Condensed|Big Shoulders
Big Shoulders Stencil|Big Shoulders Inline|Orbitron|Audiowide|Russo One|Staatliches|Sports World|Alfa Slab One|Archivo Black
Archivo Narrow|Changa One|Chakra Petch|Fjalla One|Goldman|Jersey 10|Jersey 15|Jersey 20|Jersey 25|Kanit|Khand|League Gothic
Passion One|Pathway Gothic One|Rajdhani|Rubik Mono One|Sarpanch|Six Caps|Stalinist One|Wallpoet|Zen Dots|Tourney|Turret Road
Stick No Bills|Protest Strike|Protest Guerrilla|Sedgwick Ave Display|Smooch Sans|Antonio|Koulen|Tomorrow|Michroma|Gugi|Iceland
Iceberg|Nova Square|Oxanium|Exo 2|Aldrich|Allerta Stencil|Stardos Stencil|Sirin Stencil|Bowlby One|Bowlby One SC|Titan One
Luckiest Guy|Lilita One|Londrina Solid|Bangers|Permanent Marker|Rock Salt|Yellowtail|Lobster|Pacifico|Damion|Kaushan Script
Racing Sans One|Holtwood One SC|Sancreek|Rye|Ewert|Germania One|New Rocker|Metal Mania|Pirata One|UnifrakturCook|Grenze Gotisch
Sixtyfour|Press Start 2P|Bungee Outline|Londrina Outline|Monoton|Fascinate Inline|Ultra|Chango|Gravitas One|Poller One
Plaster|Geostar Fill|Syncopate|Krona One|Unbounded|Dela Gothic One|Climate Crisis|Rubik Glitch|Rubik Wet Paint|Danfo"""
JERSEY = {n.strip() for n in re.split(r"[|\n]", JERSEY)}
KAT = {"Sans Serif": "sans", "Serif": "serif", "Display": "display", "Handwriting": "tangan", "Monospace": "mono"}


def gh(jalur):
    return json.loads(subprocess.run(["gh", "api", jalur], capture_output=True, check=True).stdout)


def kunci(nama):
    return re.sub("[^a-z0-9]", "", nama.lower())


commit = gh("repos/google/fonts/commits/main")["sha"]
folder = {}
for x in gh(f"repos/google/fonts/git/trees/{commit}")["tree"]:
    if x["path"] not in ("ofl", "apache", "ufl"):
        continue
    pohon = gh(f"repos/google/fonts/git/trees/{x['sha']}?recursive=1")
    assert not pohon["truncated"]
    for f in pohon["tree"]:
        if f["type"] == "blob":
            nama, _, berkas = f["path"].partition("/")
            folder.setdefault(nama, (x["path"], {}))[1][berkas] = f["size"]

teks = urllib.request.urlopen("https://fonts.google.com/metadata/fonts").read().decode()
hasil, lewat = [], []
for m in json.loads(teks[teks.index("{"):])["familyMetadataList"]:
    if "latin" not in m["subsets"] or m["isNoto"] or "Symbols" in m["classifications"] or "Barcode" in m["family"]:
        continue
    lis, isi = folder.get(kunci(m["family"]), ("", {}))
    surat = [b for b in isi if re.fullmatch(r"(OFL|LICENSE|LICENCE|UFL)\.txt", b)]
    statis = [b for b in isi if b.startswith("static/") and b.count("/") == 1 and b.endswith(".ttf")]
    ttf = statis or [b for b in isi if "/" not in b and b.endswith(".ttf")]
    if not ttf or not surat:
        lewat.append(m["family"])
        continue
    berkas = sorted(ttf) + surat[:1]
    hasil.append([m["family"], KAT[m["category"]], int(m["family"] in JERSEY), int(any("[" in b for b in ttf)),
                  f"{lis}/{kunci(m['family'])}", berkas, sum(isi[b] for b in berkas),
                  sorted(m["fonts"], key=lambda g: (g.endswith("i"), int(g.rstrip("i")))),
                  m["dateAdded"], m["popularity"], ", ".join(m["designers"][:2])])

hasil.sort(key=lambda h: h[9])
for i, h in enumerate(hasil):
    h[9] = i
keluar = pathlib.Path(__file__).parent.parent / "font" / "daftar.js"
keluar.write_text("// Dibuat oleh alat/daftar-font.py\n// nama, jenis, jersey, variabel, folder, berkas, ukuran, gaya, tanggal, urutan populer, pembuat\n"
                  f'const SUMBER = "https://raw.githubusercontent.com/google/fonts/{commit}/";\nconst FONT = [\n'
                  + ",\n".join(json.dumps(h, ensure_ascii=False, separators=(",", ":")) for h in hasil) + "\n];\n",
                  encoding="utf-8", newline="\n")
print(len(hasil), "font;", sum(h[2] for h in hasil), "jersey;", sum(h[3] for h in hasil), "variabel; dilewati:", lewat)
print("nama jersey tidak ditemukan:", JERSEY - {h[0] for h in hasil})
