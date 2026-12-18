"""Draws the app icon set from our own mascot, a cheeky coral octopus in a backwards red cap.

Run from the project root:  python scripts/make-icon.py   (needs Pillow)
"""
from PIL import Image, ImageChops, ImageDraw

S = 2048  # draw large, shrink for smooth edges
INK = (16, 22, 48, 255)
SKIN = (255, 126, 160, 255)
SHADE = (226, 88, 132, 255)
CAP = (232, 52, 52, 255)
CAP_DARK = (170, 30, 40, 255)
WHITE = (255, 255, 255, 255)
SEA_TOP = (41, 182, 230)
SEA_BOTTOM = (6, 40, 74)

LINE = 30  # outline thickness at draw size


def chain(points, r0, r1, steps=40):
    """Circles along a bent path, shrinking from r0 to r1: one tentacle."""
    (x0, y0), (cx, cy), (x1, y1) = points
    for i in range(steps + 1):
        t = i / steps
        x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t**2 * x1
        y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t**2 * y1
        yield x, y, r0 + (r1 - r0) * t


ARMS = [
    ((650, 1250), (380, 1500), (250, 1380)),
    ((820, 1330), (700, 1750), (480, 1690)),
    ((1024, 1360), (1040, 1700), (920, 1810)),
    ((1228, 1330), (1350, 1750), (1570, 1690)),
    ((1398, 1250), (1670, 1500), (1800, 1340)),
]
HEAD = (500, 470, 1548, 1470)


def body(draw, grow, color):
    for arm in ARMS:
        for x, y, r in chain(arm, 135, 52):
            draw.ellipse((x - r - grow, y - r - grow, x + r + grow, y + r + grow), fill=color)
    a, b, c, d = HEAD
    draw.ellipse((a - grow, b - grow, c + grow, d + grow), fill=color)


def mascot():
    im = Image.new('RGBA', (S, S))
    d = ImageDraw.Draw(im)
    body(d, LINE, INK)
    body(d, 0, SKIN)
    for x, y in [(330, 1420), (560, 1690), (940, 1760), (1500, 1690), (1720, 1400)]:
        d.ellipse((x - 24, y - 24, x + 24, y + 24), fill=SHADE)
    # eyes, looking forward with a raised brow
    for cx in (820, 1228):
        d.ellipse((cx - 170, 820, cx + 170, 1190), fill=WHITE, outline=INK, width=LINE)
        d.ellipse((cx - 55, 915, cx + 125, 1115), fill=INK)
        d.ellipse((cx + 20, 940, cx + 85, 1005), fill=WHITE)
    d.line((660, 800, 930, 770), fill=INK, width=44)
    d.line((1110, 768, 1390, 806), fill=INK, width=44)
    for cx in (640, 1408):
        d.ellipse((cx - 75, 1190, cx + 75, 1270), fill=SHADE)
    # cheeky open grin with tongue
    d.chord((860, 1110, 1190, 1400), 0, 180, fill=INK)
    d.chord((935, 1270, 1115, 1385), 0, 180, fill=(255, 90, 90, 255))
    # backwards cap: dome, band and the brim poking out behind
    d.ellipse((1340, 560, 1700, 690), fill=CAP_DARK, outline=INK, width=LINE)
    d.pieslice((560, 330, 1488, 1010), 180, 360, fill=CAP, outline=INK, width=LINE)
    d.rounded_rectangle((540, 630, 1508, 735), 50, fill=CAP_DARK, outline=INK, width=LINE)
    d.ellipse((964, 300, 1084, 390), fill=CAP_DARK, outline=INK, width=LINE)
    d.chord((900, 560, 1148, 780), 180, 360, fill=SKIN, outline=INK, width=24)
    return im


def sea():
    im = Image.new('RGBA', (S, S))
    d = ImageDraw.Draw(im)
    for y in range(S):
        t = y / (S - 1)
        d.line((0, y, S, y), fill=tuple(round(a + (b - a) * t) for a, b in zip(SEA_TOP, SEA_BOTTOM)) + (255,))
    for x, y, r in [(300, 420, 70), (1720, 360, 100), (1820, 900, 45), (210, 960, 40), (1560, 190, 40)]:
        d.ellipse((x - r, y - r, x + r, y + r), outline=(255, 255, 255, 200), width=18)
    return im


def placed(art, scale):
    """The mascot centred on a transparent square, filling `scale` of its width."""
    art = art.crop(art.getbbox())
    side = round(S * scale)
    ratio = side / max(art.size)
    art = art.resize((round(art.width * ratio), round(art.height * ratio)), Image.LANCZOS)
    out = Image.new('RGBA', (S, S))
    out.paste(art, ((S - art.width) // 2, (S - art.height) // 2), art)
    return out


def save(im, name, size):
    im.resize((size, size), Image.LANCZOS).save(f'assets/images/{name}')


art = mascot()
full = Image.alpha_composite(sea(), placed(art, 0.86))
save(full.convert('RGB'), 'icon.png', 1024)
save(full, 'favicon.png', 64)
# Android crops adaptive icons to a circle or squircle, so the mascot stays in the middle.
save(placed(art, 0.6), 'android-icon-foreground.png', 1024)
save(sea(), 'android-icon-background.png', 1024)
# Android 12+ masks the splash image to a circle, so it needs the same breathing room.
save(placed(art, 0.64), 'splash-icon.png', 512)

# Themed (monochrome) icons use only the alpha channel: punch the face out of the silhouette.
alpha = placed(art, 0.6).getchannel('A')
ink = placed(art, 0.6).convert('L').point(lambda v: 255 if v > 60 else 0)
mono = Image.new('RGBA', (S, S), (255, 255, 255, 0))
mono.putalpha(ImageChops.multiply(alpha, ink))
save(mono, 'android-icon-monochrome.png', 1024)
