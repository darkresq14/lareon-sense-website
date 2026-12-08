"""Tile viewport shots into contact sheets. usage: sheet.py <dir> <outPrefix> <cols> [scale]"""
import glob
import sys

from PIL import Image

d, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3])
scale = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
files = sorted(glob.glob(d + '/s_*.png'))
ims = [Image.open(f).convert('RGB') for f in files]
w, h = ims[0].size
per = cols * 2
for k in range(0, len(ims), per):
    part = ims[k : k + per]
    rows = (len(part) + cols - 1) // cols
    sheet = Image.new('RGB', (w * cols, h * rows), 'white')
    for i, im in enumerate(part):
        sheet.paste(im, ((i % cols) * w, (i // cols) * h))
    if scale != 1.0:
        sheet = sheet.resize((int(sheet.width * scale), int(sheet.height * scale)))
    name = f'{out}_{k // per}.png'
    sheet.save(name)
    print(name, sheet.size)
