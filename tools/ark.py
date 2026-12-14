# Kontaktark: python tools/ark.py ut.png bild1.png bild2.png ... (fyra i bredd, halv storlek)
import sys
from PIL import Image
ut, filer = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in filer]
w = max(i.width for i in ims) // 2; h = max(i.height for i in ims) // 2
n = min(4, len(ims)); rows = (len(ims) + n - 1) // n
ark = Image.new('RGB', (w * n + 8 * (n - 1), h * rows + 8 * (rows - 1)), (255, 255, 255))
for k, im in enumerate(ims):
    ark.paste(im.resize((im.width // 2, im.height // 2)), ((k % n) * (w + 8), (k // n) * (h + 8)))
ark.save(ut)
