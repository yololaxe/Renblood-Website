"""Compile the approved source files without changing the logo artwork.

Requires Pillow. All generated assets are checked in, so normal web builds do not need Python.
"""
from pathlib import Path
import re
import shutil
import xml.etree.ElementTree as ET
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
MASTER = ROOT / "artwork/brand"
OUTPUT = ROOT / "public/brand"

def main():
    svg = (MASTER / "renblood.svg").read_text(encoding="utf-8")
    root = ET.fromstring(svg)
    if root.attrib.get("viewBox") != "0 0 800 800":
        raise ValueError("Unexpected SVG master.")
    allowed = {"svg", "defs", "linearGradient", "stop", "circle", "path"}
    if any(element.tag.split("}")[-1] not in allowed for element in root.iter()):
        raise ValueError("Unexpected SVG element.")
    svg = re.sub(r"<!--.*?-->", "", svg, flags=re.S)
    svg = re.sub(r">\s+<", "><", svg).strip() + "\n"
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "renblood.svg").write_text(svg, encoding="utf-8", newline="\n")
    shutil.copyfile(MASTER / "renblood-2048.png", OUTPUT / "renblood-2048.png")
    with Image.open(MASTER / "renblood-2048.png") as original:
        logo = original.convert("RGBA")
    if logo.size != (2048, 2048):
        raise ValueError("Expected the approved 2048px master.")
    for size in (192, 512):
        logo.resize((size, size), Image.Resampling.LANCZOS).save(OUTPUT / f"renblood-{size}.png", optimize=True)
    for name in ("favicon.png", "old_favicon.png", "accueil/logo.png", "accueil/renblood-kingdom.png"):
        shutil.copyfile(OUTPUT / "renblood-512.png", ROOT / "public" / name)
    print("Approved brand compiled. SVG shapes and master PNG preserved.")

if __name__ == "__main__":
    main()
