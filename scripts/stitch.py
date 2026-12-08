"""Stitch the viewport shots from shoot.sh into one full-page PNG.

usage: stitch.py <dir> <out.png> [scale]

<dir>.y holds the real scroll offset of every shot. Offsets repeat when the
page bottom is reached, so later shots with no new rows are skipped.
"""
import glob
import sys

from PIL import Image

d, out = sys.argv[1], sys.argv[2]
scale = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
files = sorted(glob.glob(d + '/s_*.png'))
ims = [Image.open(f).convert('RGB') for f in files]
offsets = [int(line) for line in open(d + '.y').read().split()]
h = ims[0].height
pieces = []
for i, im in enumerate(ims):
    if i == 0:
        pieces.append(im)
        continue
    new = offsets[i] - offsets[i - 1]
    if new <= 0:
        continue
    pieces.append(im.crop((0, h - new, im.width, h)))
sheet = Image.new('RGB', (ims[0].width, sum(p.height for p in pieces)), 'white')
y = 0
for p in pieces:
    sheet.paste(p, (0, y))
    y += p.height
if scale != 1.0:
    sheet = sheet.resize((int(sheet.width * scale), int(sheet.height * scale)), Image.LANCZOS)
sheet.save(out, optimize=True)
print(out, sheet.size)
