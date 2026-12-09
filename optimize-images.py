#!/usr/bin/env python3
"""
optimize-images.py - kompres gambar portfolio ke WebP dan perbarui semua referensinya otomatis.

Cara pakai (jalankan dari folder project, tempat index.html berada):
    pip install pillow
    python optimize-images.py --dry-run     # lihat rencana & estimasi, tidak mengubah apa pun
    python optimize-images.py               # konversi + perbarui referensi di .html/.js/.css
    python optimize-images.py --delete-originals   # (opsional, setelah situs dicek) hapus file asli yang sudah diganti

Yang dilakukan:
  1. Mencari gambar .png/.jpg/.jpeg yang BENAR-BENAR dirujuk oleh file teks project.
  2. Gambar > 150 KB dikonversi ke .webp (kualitas 80) dan dikecilkan bila sisi terpanjangnya melebihi batas
     (hero 2400 px, lainnya 1800 px). File asli TIDAK disentuh kecuali memakai --delete-originals.
  3. logo.png (favicon) dikecilkan ke 512 px dan disimpan sebagai logo-512.png (tetap PNG demi kompatibilitas favicon).
  4. Semua referensi di file teks diganti ke nama baru. og-image.jpg sengaja dibiarkan (preview sosial media).
  5. Aman dijalankan ulang: yang sudah dikonversi dilewati.
"""
import argparse
import re
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Pillow belum terpasang. Jalankan: pip install pillow")

ROOT = Path(__file__).resolve().parent
TEXT_EXT = {".html", ".js", ".css", ".json", ".xml", ".md"}
IMG_EXT = {".png", ".jpg", ".jpeg"}
SKIP_DIRS = {"node_modules", ".git", ".vercel", "_img_backup"}
SKIP_FILES = {"og-image.jpg"}            # dibiarkan: dipakai crawler sosial media
PNG_RESIZE = {"logo.png": 512}           # tetap PNG, hanya diperkecil -> logo-512.png
HERO_FILES = {"foto3.png", "foto4.png"}  # gambar hero layar penuh
MIN_BYTES = 150 * 1024
QUALITY = 80
MAX_SIDE_HERO = 2400
MAX_SIDE_DEFAULT = 1800


def rel(p: Path) -> str:
    return p.relative_to(ROOT).as_posix()


def walk(exts):
    for p in ROOT.rglob("*"):
        if p.is_file() and p.suffix.lower() in exts and not (set(p.relative_to(ROOT).parts) & SKIP_DIRS):
            yield p


def read_text(p: Path):
    try:
        with open(p, "r", encoding="utf-8", newline="") as f:  # newline="" -> CRLF/LF dipertahankan
            return f.read()
    except UnicodeDecodeError:
        return None


def ref_pattern(path_rel: str) -> re.Pattern:
    # cocok untuk 'x.png', "./x.png", "/x.png", url(x.png); tidak cocok untuk 'folder/x.png' saat mencari 'x.png'
    return re.compile(r"(?<![\w./-])(?P<pre>\./|/)?" + re.escape(path_rel) + r"(?![\w])")


def kb(n: int) -> str:
    return f"{n / 1024:,.0f} KB".replace(",", ".")


def convert(src: Path, dst: Path, max_side: int, as_png: bool = False):
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        im.thumbnail((max_side, max_side), Image.LANCZOS)  # hanya mengecilkan, rasio tetap
        has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
        if as_png:
            im.convert("RGBA" if has_alpha else "RGB").save(dst, "PNG", optimize=True)
        else:
            im = im.convert("RGBA" if has_alpha else "RGB")
            im.save(dst, "WEBP", quality=QUALITY, method=4)
        return im.size


def main():
    ap = argparse.ArgumentParser(description="Kompres gambar ke WebP dan perbarui referensinya.")
    ap.add_argument("--dry-run", action="store_true", help="hanya tampilkan rencana")
    ap.add_argument("--delete-originals", action="store_true", help="hapus file asli yang sudah digantikan")
    args = ap.parse_args()

    texts = {p: read_text(p) for p in walk(TEXT_EXT)}
    texts = {p: t for p, t in texts.items() if t is not None}
    blob = "\n".join(texts.values())

    imgs = sorted(walk(IMG_EXT), key=lambda p: -p.stat().st_size)
    plan = []  # (src, dst, max_side, as_png)
    taken = set()
    for p in imgs:
        r = rel(p)
        if p.name in SKIP_FILES or not ref_pattern(r).search(blob):
            continue
        if p.name in PNG_RESIZE:
            dst, side, as_png = p.with_name(p.stem + f"-{PNG_RESIZE[p.name]}.png"), PNG_RESIZE[p.name], True
        elif p.stat().st_size >= MIN_BYTES:
            dst = p.with_suffix(".webp")
            if dst in taken:
                dst = p.with_name(p.stem + "_" + p.suffix.lstrip(".").lower() + ".webp")
            side, as_png = (MAX_SIDE_HERO if p.name in HERO_FILES else MAX_SIDE_DEFAULT), False
        else:
            continue
        taken.add(dst)
        plan.append((p, dst, side, as_png))

    if not plan:
        print("Tidak ada gambar yang perlu dikonversi (sudah beres, atau tidak ada yang dirujuk).")
        return

    before = after = 0
    done = []
    print(f"{'file':44} {'sebelum':>10} {'sesudah':>10}  ukuran baru")
    for src, dst, side, as_png in plan:
        sb = src.stat().st_size
        if args.dry_run:
            print(f"{rel(src)[:44]:44} {kb(sb):>10} {'-':>10}  -> {rel(dst)}")
            before += sb
            continue
        if not (dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime):
            size = convert(src, dst, side, as_png)
        else:
            with Image.open(dst) as im:
                size = im.size
        sa = dst.stat().st_size
        if sa >= sb * 0.95:  # tidak berguna -> batalkan, pakai file asli
            dst.unlink()
            print(f"{rel(src)[:44]:44} {kb(sb):>10} {'(lewati)':>10}  tidak lebih kecil")
            before += sb
            after += sb
            continue
        before += sb
        after += sa
        done.append((src, dst))
        print(f"{rel(src)[:44]:44} {kb(sb):>10} {kb(sa):>10}  {size[0]}x{size[1]}")

    if args.dry_run:
        print(f"\nDry-run: {len(plan)} gambar akan diproses (total asli {kb(before)}). Tidak ada yang diubah.")
        return

    # ---- perbarui referensi di file teks ----
    changed = {}
    for tp, txt in texts.items():
        new = txt
        for src, dst in sorted(done, key=lambda x: -len(rel(x[0]))):
            new = ref_pattern(rel(src)).sub(lambda m, d=dst: (m.group("pre") or "") + rel(d), new)
        if new != txt:
            with open(tp, "w", encoding="utf-8", newline="") as f:
                f.write(new)
            changed[rel(tp)] = True

    print(f"\nTotal gambar: {kb(before)} -> {kb(after)}  (hemat {kb(before - after)}, {100 * (before - after) / max(before, 1):.0f}%)")
    print("File teks yang diperbarui:", ", ".join(sorted(changed)) or "-")

    if args.delete_originals:
        blob2 = "\n".join(read_text(p) or "" for p in walk(TEXT_EXT))
        for src, _ in done:
            if ref_pattern(rel(src)).search(blob2):
                print("  tetap disimpan (masih dirujuk):", rel(src))
            else:
                src.unlink()
        print("File asli yang sudah tidak dipakai dihapus.")
    else:
        print("File asli masih ada. Cek situs dulu; kalau aman, jalankan lagi dengan --delete-originals.")


if __name__ == "__main__":
    main()