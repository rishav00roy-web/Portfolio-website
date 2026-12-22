import sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
import os
os.makedirs(dst, exist_ok=True)
for l in ["sky","far","mid","low","cliff","fg"]:
    im = Image.open(f"{src}/{l}.png")
    if l == "sky":
        im = im.convert("RGB")
    im.save(f"{dst}/{l}.webp", "WEBP", quality=84 if l != "sky" else 94, method=5)
    print(l, os.path.getsize(f"{dst}/{l}.webp")//1024, "KB")
