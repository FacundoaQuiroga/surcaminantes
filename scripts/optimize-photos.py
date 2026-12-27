#!/usr/bin/env python3
"""Optimize website photographs in place; Git retains the previous originals."""
import argparse
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageOps

parser = argparse.ArgumentParser()
parser.add_argument("--apply", action="store_true", help="Write optimized images; default is a dry run")
args = parser.parse_args()
root = Path(__file__).resolve().parents[1] / "public/assets/images"
if not (root / "fotografias-web").is_dir():
    raise SystemExit("No se encuentra la carpeta de fotografías")
total_before = total_after = count = 0
for folder in ("fotografias-web", "web-optimizadas", "user"):
    for path in sorted((root / folder).rglob("*")):
        if not path.is_file() or path.suffix.lower() not in (".jpg", ".jpeg", ".png", ".webp"):
            continue
        if path.name.lower() == "_dsc0475.jpg":
            print("PORTADA (sin cambios):", path.relative_to(root))
            continue
        old = path.stat().st_size
        with Image.open(path) as src:
            if getattr(src, "is_animated", False):
                print("OMITIDA animación:", path.relative_to(root))
                continue
            im = ImageOps.exif_transpose(src)
            original_size = im.size
            fmt = src.format
            if max(im.size) <= 1920 and old <= 250_000:
                continue
            im.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
            options = {}
            if src.info.get("icc_profile"):
                options["icc_profile"] = src.info["icc_profile"]
            if fmt == "JPEG":
                im = im.convert("RGB")
                options.update(quality=83, optimize=True, progressive=True)
            elif fmt == "WEBP":
                options.update(quality=83, method=6)
            elif fmt == "PNG":
                options.update(optimize=True)
            else:
                continue
            buf = BytesIO()
            im.save(buf, format=fmt, **options)
            data = buf.getvalue()
            new = len(data)
            if new >= old and original_size == im.size:
                continue
            with Image.open(BytesIO(data)) as check:
                check.verify()
            if args.apply:
                tmp = path.with_name(path.name + ".opt-tmp")
                tmp.write_bytes(data)
                tmp.replace(path)
            count += 1
            total_before += old
            total_after += new
            print(f"{path.relative_to(root)}: {original_size} -> {im.size} | {old/1000:.0f} -> {new/1000:.0f} KB")
print(f"Total: {count} imágenes | {total_before/1e6:.2f} -> {total_after/1e6:.2f} MB")
print("Aplicado" if args.apply else "Simulación: no se modificaron archivos")
