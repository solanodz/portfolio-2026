"""
Turn the rendered frames into one strip per icon.

  python3 blender/make_sprites.py FRAMES_DIR public/article-icons

Each strip is a single row of square frames, left to right, frame 0 (the
resting glyph) first. Only the alpha is used: the site masks a block of the
text colour with it and shows one frame at a time (see `.row-icon` in
app/globals.css). Needs Pillow.
"""

import glob
import os
import sys

from PIL import Image

FRAME = 128  # px per frame in the strip; the icon is shown at 36px

source, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

names = sorted({os.path.basename(p).rsplit("-", 1)[0] for p in glob.glob(f"{source}/*-[0-9][0-9].png")})
for name in names:
    frames = sorted(glob.glob(f"{source}/{name}-[0-9][0-9].png"))
    strip = Image.new("RGBA", (FRAME * len(frames), FRAME), (255, 255, 255, 0))
    for index, path in enumerate(frames):
        alpha = Image.open(path).convert("RGBA").resize((FRAME, FRAME), Image.LANCZOS).getchannel("A")
        frame = Image.new("RGBA", (FRAME, FRAME), (255, 255, 255, 0))
        frame.putalpha(alpha)
        strip.paste(frame, (index * FRAME, 0))
    target = f"{out}/{name}.webp"
    strip.save(target, "WEBP", lossless=True, method=6)
    print(f"{name}: {len(frames)} frames, {os.path.getsize(target) / 1024:.0f} KB")
