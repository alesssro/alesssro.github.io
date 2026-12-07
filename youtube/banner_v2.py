"""Banner de YouTube v2 (2048x1152): todo dentro de la zona segura 1235x338 centrada."""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H = "/home/Aless/Documentos/Traducciones/web/youtube"
B = "/usr/share/fonts/google-noto/NotoSans-Bold.ttf"; SB = "/usr/share/fonts/google-noto/NotoSans-SemiBold.ttf"
W, Hh = 2048, 1152
SX0, SY0, SX1, SY1 = (W-1235)//2, (Hh-338)//2, (W+1235)//2, (Hh+338)//2   # 406,407,1641,745
import numpy as np
yy, xx = np.mgrid[0:Hh, 0:W].astype(np.float32)
base = np.zeros((Hh, W, 3), np.float32); base[:] = (5, 6, 12)
def brillo(cx, cy, r, col, k):
    g = np.clip(1 - np.hypot(xx - cx, yy - cy) / r, 0, 1) ** k
    return g[..., None] * np.array(col, np.float32)
base += brillo(W * 0.92, -Hh * 0.05, W * 0.75, (28, 38, 92), 1.4)
base += brillo(-W * 0.05, Hh * 1.05, W * 0.55, (52, 42, 20), 1.3)
im = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
d = ImageDraw.Draw(im)
sello = Image.open(f"{H}/sello800.png").convert("RGBA")
S = 300; sello = sello.resize((S, S), Image.LANCZOS)
sx, sy = SX0 + 10, (SY0 + SY1)//2 - S//2
im.paste(sello, (sx, sy), sello)
tx = sx + S + 40; maxw = SX1 - 10 - tx
def ajusta(txt, f, z):
    while ImageFont.truetype(f, z).getlength(txt) > maxw: z -= 1
    return ImageFont.truetype(f, z)
t1 = ajusta("Traducciones Alesssro", B, 96)
t2 = ajusta("Clásicos de consola traducidos al español", SB, 40)
juegos = "Stella Deus · Knights in the Nightmare · Namco x Capcom · Vandal Hearts · Eternal Eyes"
t3 = ajusta(juegos, SB, 28)
pill_txt = "EN DIRECTO CADA DÍA · 21:00 · YouTube y Twitch"
z = 30
while ImageFont.truetype(B, z).getlength(pill_txt) + 70 > maxw: z -= 1
t4 = ImageFont.truetype(B, z)
y = SY0 + 2
d.text((tx, y), "Traducciones Alesssro", font=t1, fill=(240, 243, 255)); y += t1.size + 22
d.text((tx, y), "Clásicos de consola traducidos al español", font=t2, fill=(255, 205, 64)); y += t2.size + 18
d.text((tx, y), juegos, font=t3, fill=(170, 180, 215)); y += t3.size + 26
pw = int(t4.getlength(pill_txt)) + 70; ph = t4.size + 26
d.rounded_rectangle((tx, y, tx + pw, y + ph), radius=ph//2, fill=(229, 45, 63))
d.ellipse((tx + 20, y + ph//2 - 8, tx + 36, y + ph//2 + 8), fill=(255, 255, 255))
d.text((tx + 48, y + (ph - t4.size)//2 - 3), pill_txt, font=t4, fill=(255, 255, 255))
fin = y + ph
print("pastilla hasta x=", tx+pw, "; texto hasta y=", fin, " zona segura hasta", SY1, " ancho max", maxw)
im.save(sys.argv[1])
# vista de la zona segura
g = im.copy(); ImageDraw.Draw(g).rectangle((SX0, SY0, SX1, SY1), outline=(0, 255, 0), width=3); g.save(sys.argv[1].replace(".png", "_zona.png"))
