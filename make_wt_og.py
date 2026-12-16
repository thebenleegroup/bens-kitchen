from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
BG = (14, 17, 22)
LIME = (198, 244, 50)
OFF = (243, 255, 220)
SUB = (198, 232, 137)
MUT = (150, 165, 140)
CARD = (23, 38, 15)

ANTON = "/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf"
ROBO = "/usr/share/fonts/truetype/google-fonts/ofl/roboto/Roboto[wdth,wght].ttf"

def f(path, size): return ImageFont.truetype(path, size)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img, "RGBA")

# soft lime glow top-right
glow = Image.new("RGBA", (W, H), (0,0,0,0))
gd = ImageDraw.Draw(glow)
for i, a in enumerate([10, 14, 18, 24]):
    r = 520 - i*90
    gd.ellipse([W-360-r, -260-r, W-360+r, -260+r], fill=(198,244,50,a))
from PIL import ImageFilter
glow = glow.filter(ImageFilter.GaussianBlur(60))
img.paste(glow, (0,0), glow)
d = ImageDraw.Draw(img, "RGBA")

# left lime bar
d.rectangle([0,0,12,H], fill=LIME)

def tracked(draw, xy, text, font, fill, tracking=0, anchor_left=True):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        w = draw.textlength(ch, font=font)
        x += w + tracking
    return x - tracking

PAD = 74
# eyebrow
eb = f(ROBO, 26)
endx = tracked(d, (PAD, 60), "BEN'S KITCHEN", eb, LIME, tracking=8)
d.text((endx+22, 62), "·  WESTSIDE ROUND ROBINS", font=f(ROBO, 24), fill=MUT)

# Title
big = f(ANTON, 150)
d.text((PAD-4, 120), "TUESDAY", font=big, fill=OFF)
d.text((PAD-4, 262), "LADDER", font=big, fill=LIME)

# details
det = f(ROBO, 40)
d.text((PAD, 456), "Tue Dec 22  ·  6:00 - 9:00 PM", font=det, fill=OFF)
ven = f(ROBO, 30)
d.text((PAD, 506), "Westwood Park  ·  West LA", font=ven, fill=MUT)

# chips bottom
chips = ["4-COURT LADDER", "WIN & MOVE UP", "SIGN UP SOLO"]
cf = f(ROBO, 23)
cx = PAD
cy = 556
for c in chips:
    w = d.textlength(c, font=cf)
    bw = w + 40
    d.rounded_rectangle([cx, cy, cx+bw, cy+44], radius=22, fill=(255,255,255,12), outline=(198,244,50,90))
    d.text((cx+20, cy+9), c, font=cf, fill=SUB)
    cx += bw + 14

# right-side ladder motif: 4 stacked courts
rx, rw = W-300, 210
ry = 150
gap = 18
ch_h = 74
labels = ["COURT 1", "COURT 2", "COURT 3", "COURT 4"]
lf = f(ROBO, 22)
nf = f(ANTON, 40)
for i in range(4):
    y0 = ry + i*(ch_h+gap)
    top = (i == 0)
    fill = (198,244,50,38) if top else (255,255,255,10)
    outline = LIME if top else (255,255,255,60)
    d.rounded_rectangle([rx, y0, rx+rw, y0+ch_h], radius=14, fill=fill, outline=outline, width=2 if top else 1)
    # net line
    d.line([rx+rw//2, y0+10, rx+rw//2, y0+ch_h-10], fill=(255,255,255,45), width=2)
    num = str(i+1)
    d.text((rx+16, y0+14), labels[i], font=lf, fill=OFF if top else MUT)
    # up arrow on top court
    if top:
        ax = rx+rw-34
        d.polygon([(ax, y0+22),(ax-12, y0+40),(ax+12, y0+40)], fill=LIME)
img.save("wt-og.jpg", quality=92)
print("saved wt-og.jpg", img.size)
