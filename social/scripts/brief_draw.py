"""Drawing helpers for the daily brief (morning-brief.py): fonts, easing, layers,
text and the animated background."""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
BG = (7, 11, 20)
GREEN = (22, 179, 120)
TEAL = (45, 212, 191)
TEXT = (238, 242, 248)
MUTED = (147, 164, 189)
CARD = (15, 23, 41)
BORDER = (32, 46, 76)
INK = (4, 33, 29)


def font(weight, size):
    return ImageFont.truetype(str(Path.home() / "Library/Fonts" / f"IBMPlexSans-{weight}.ttf"), size)


def clamp(x):
    return max(0.0, min(1.0, x))


def ease(x):
    return 1 - (1 - clamp(x)) ** 3


def back(x):
    x = clamp(x) - 1
    return 1 + 2.4 * x**3 + 1.4 * x**2


def layer(w, h):
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def paste(frame, img, x, y, alpha=1.0, scale=1.0):
    if alpha <= 0.01:
        return
    if abs(scale - 1) > 0.002:
        w, h = img.size
        nw, nh = int(w * scale), int(h * scale)
        x, y = x - (nw - w) / 2, y - (nh - h) / 2
        img = img.resize((nw, nh), Image.LANCZOS)
    if alpha < 0.999:
        img = img.copy()
        img.putalpha(img.getchannel("A").point(lambda v: int(v * alpha)))
    frame.alpha_composite(img, (int(x), int(y))) if x >= 0 and y >= 0 else frame.paste(img, (int(x), int(y)), img)


def text(lines, weight, size, color, width=W, center=False, gap=1.14):
    f = font(weight, size)
    lh = int(size * gap)
    img = layer(width, lh * len(lines) + size // 3)
    d = ImageDraw.Draw(img)
    for i, line in enumerate(lines):
        x = (width - d.textlength(line, font=f)) / 2 if center else 0
        d.text((x, i * lh), line, font=f, fill=color)
    return img


def glow(color, radius, alpha):
    img = layer(radius * 2, radius * 2)
    ImageDraw.Draw(img).ellipse([radius // 2, radius // 2, radius * 3 // 2, radius * 3 // 2], fill=color + (alpha,))
    return img.filter(ImageFilter.GaussianBlur(radius / 4))


class Background:
    def __init__(self):
        self.glows = [glow(GREEN, 520, 80), glow(TEAL, 420, 60), glow((60, 90, 200), 460, 55)]
        rnd = random.Random(7)
        self.dots = [(rnd.random() * W, rnd.random() * H, 2 + rnd.random() * 3, 18 + rnd.random() * 40) for _ in range(46)]

    def draw(self, t):
        img = Image.new("RGBA", (W, H), BG + (255,))
        pos = [
            (-300 + 160 * math.sin(t * 0.55), -160 + 120 * math.cos(t * 0.4)),
            (560 + 150 * math.cos(t * 0.5), 700 + 220 * math.sin(t * 0.33)),
            (-100 + 260 * math.sin(t * 0.27 + 2), 1280 + 110 * math.cos(t * 0.6)),
        ]
        for g, (x, y) in zip(self.glows, pos):
            img.paste(g, (int(x), int(y)), g)
        lines = layer(W, H)
        d = ImageDraw.Draw(lines)
        off = (t * 26) % 108
        for x in range(0, W + 108, 108):
            d.line([(x, 0), (x, H)], fill=(120, 150, 200, 16), width=2)
        for i in range(-1, H // 108 + 2):
            y = i * 108 + off
            d.line([(0, y), (W, y)], fill=(120, 150, 200, 16), width=2)
        for x, y, rad, speed in self.dots:
            yy = (y - speed * t) % H
            d.ellipse([x - rad, yy - rad, x + rad, yy + rad], fill=TEAL + (85,))
        img.alpha_composite(lines)
        return img
