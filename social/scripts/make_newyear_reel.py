#!/usr/bin/env python3
"""New Year 2027 greeting: the year as a chain of twelve blocks, and 2027 is the next one.

    cd social/scripts && lockf -k /tmp/izn-render.lock python3 make_newyear_reel.py [--sheet]

Writes social/newyear2027/reel.mp4 and post.png. No figures or forecasts anywhere.
"""
import math
import random
import sys
from pathlib import Path

from PIL import ImageDraw

import brief_draw as m
from reel_anim import Reel, card

OUT = Path(__file__).resolve().parent.parent / "newyear2027"
GOLD = (255, 196, 87)
WARM = [(255, 196, 87), (255, 120, 90), (45, 212, 191), (22, 179, 120)]
MONTHS = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split()
BW, BH, GX, GY = 200, 170, 40, 56
LEFT = (m.W - (4 * BW + 3 * GX)) // 2


def cell(i):
    """Position of block i: rows snake left-right so the chain never jumps across the frame."""
    row, col = divmod(i, 4)
    if row % 2:
        col = 3 - col
    return LEFT + col * (BW + GX), row * (BH + GY)


def block(i):
    img = card(BW, BH, radius=28)
    d = ImageDraw.Draw(img)
    f = m.font("Bold", 56)
    d.text(((BW - d.textlength(MONTHS[i], font=f)) / 2, 34), MONTHS[i], font=f, fill=m.TEXT)
    d.rounded_rectangle([34, 124, BW - 34, 138], radius=7, fill=m.GREEN + (255,))
    return img


def link(i):
    """The piece of chain between block i-1 and block i: (image, x, y)."""
    (x0, y0), (x1, y1) = cell(i - 1), cell(i)
    if y0 == y1:
        img = m.layer(GX, 12)
        ImageDraw.Draw(img).rounded_rectangle([0, 0, GX - 1, 11], radius=6, fill=m.TEAL + (255,))
        return img, min(x0, x1) + BW, y0 + BH // 2 - 6
    img = m.layer(12, GY)
    ImageDraw.Draw(img).rounded_rectangle([0, 0, 11, GY - 1], radius=6, fill=m.TEAL + (255,))
    return img, x0 + BW // 2 - 6, y0 + BH


def garland(k):
    """A string of warm bulbs that light up left to right, then twinkle."""
    img = m.layer(m.W, 190)
    d = ImageDraw.Draw(img)
    pts = [(x, 40 + 50 * math.sin(math.pi * ((x % 540) / 540))) for x in range(0, m.W + 1, 12)]
    d.line(pts, fill=(70, 90, 120, 255), width=4)
    for j, x in enumerate(range(45, m.W, 90)):
        y = 40 + 50 * math.sin(math.pi * ((x % 540) / 540))
        lit = m.ease((k - j * 0.07) / 0.3)
        if lit <= 0:
            continue
        c = WARM[j % len(WARM)]
        a = int(255 * lit * (0.72 + 0.28 * math.sin(k * 5 + j * 1.7)))
        d.ellipse([x - 30, y - 8, x + 30, y + 52], fill=c + (a // 5,))
        d.ellipse([x - 13, y + 6, x + 13, y + 40], fill=c + (a,))
    return img


def confetti(height, seed=5, n=130):
    rnd = random.Random(seed)
    bits = [(rnd.random() * m.W, rnd.random(), 220 + 260 * rnd.random(), rnd.random() * 6.28,
             rnd.choice(WARM + [m.TEXT])) for _ in range(n)]

    def draw(k):
        img = m.layer(m.W, height)
        d = ImageDraw.Draw(img)
        for x, delay, speed, ph, c in bits:
            y = -30 + (k - delay * 1.6) * speed
            if k < delay * 1.6 or y > height:
                continue
            xx = x + 34 * math.sin(k * 2.2 + ph)
            w = 6 + 10 * abs(math.sin(k * 6 + ph))  # flips as it falls
            d.rounded_rectangle([xx - w / 2, y, xx + w / 2, y + 24], radius=3, fill=c + (235,))
        return img

    return draw


def next_block(k):
    """The thirteenth block: its border fills, then 2027 is inside."""
    w, h = 900, 470
    img = card(w, h, border=GOLD, radius=56, width=8)
    d = ImageDraw.Draw(img)
    f = m.font("SemiBold", 46)
    s = "NEXT BLOCK"
    d.text(((w - d.textlength(s, font=f)) / 2, 44), s, font=f, fill=m.MUTED)
    f2 = m.font("Bold", 300)
    digits = "2027"
    x = (w - d.textlength(digits, font=f2)) / 2
    for i, ch in enumerate(digits):  # digits drop in one after another
        p = m.back((k - 0.2 - 0.18 * i) / 0.5)
        if k > 0.2 + 0.18 * i:
            d.text((x, 82 - 120 * (1 - p)), ch, font=f2, fill=GOLD)
        x += d.textlength(ch, font=f2)
    return img


def title(lines, size, color=m.TEXT):
    return m.text(lines, "Bold", size, color, width=m.W, center=True, gap=1.1)


def build():
    r = Reel()
    s = r.scene(0.0, 5.2)
    s.add_dyn(garland, m.W, 190, 0, 60, at=0.0, fx="fade", dur=0.2)
    s.add(title(["December 31"], 112), 0, 290, at=0.0, fx="up")
    s.add(title(["2026, block by block"], 62, m.TEAL), 0, 440, at=0.3, fx="up")
    for i in range(12):
        x, y = cell(i)
        at = 0.6 + 0.24 * i
        s.add(block(i), x, 700 + y, at=at, fx="up", dur=0.35)
        if i:
            img, lx, ly = link(i)
            s.add(img, lx, 700 + ly, at=at + 0.1, fx="draw", dur=0.2)

    s = r.scene(6.7, 10.9)
    s.hold = True
    s.add_dyn(confetti(1600), m.W, 1600, 0, 0, at=0.7, fx="fade", dur=0.1)
    s.add_dyn(garland, m.W, 190, 0, 60, at=0.0, fx="fade", dur=0.2)
    s.add_dyn(next_block, 900, 470, None, 360, at=0.0, fx="up")
    s.add(title(["Happy", "New Year!"], 150), 0, 920, at=1.2, fx="up")
    s.add(m.text(["Calm charts and honest numbers."], "Medium", 46, m.MUTED, center=True), 0, 1300, at=1.9, fx="right")
    s.add(title(["thecryptotools.com"], 54, m.GREEN), 0, 1430, at=2.4, fx="left")
    r.footer = m.text(["TheCryptoTools"], "SemiBold", 36, m.MUTED, center=True)
    return r


def post(reel):
    """1080×1350 still in the same look."""
    img = reel.bg.draw(3.0).crop((0, 0, m.W, 1350))
    m.paste(img, garland(3.0), 0, 0)
    bits = confetti(1350, seed=11, n=90)(2.6)
    img.alpha_composite(bits)
    # twelve months as a slim chain of squares above the thirteenth block
    for i in range(12):
        x = 62 + i * 82
        sq = card(66, 66, radius=16)
        d = ImageDraw.Draw(sq)
        f = m.font("Bold", 24)
        d.text(((66 - d.textlength(MONTHS[i], font=f)) / 2, 18), MONTHS[i], font=f, fill=m.TEXT)
        m.paste(img, sq, x, 220)
        if i:
            ImageDraw.Draw(img).rounded_rectangle([x - 18, 250, x + 2, 256], radius=3, fill=m.TEAL)
    m.paste(img, next_block(5.0), 90, 360)
    m.paste(img, title(["Happy New Year!"], 112), 0, 910)
    m.paste(img, m.text(["Calm charts and honest numbers."], "Medium", 46, m.MUTED, center=True), 0, 1090)
    m.paste(img, title(["thecryptotools.com"], 52, m.GREEN), 0, 1200)
    img.convert("RGB").save(OUT / "post.png")


if __name__ == "__main__":
    reel = build()
    OUT.mkdir(parents=True, exist_ok=True)
    post(reel)
    if "--sheet" in sys.argv:
        reel.contact_sheet(OUT / "sheet.png")
    else:
        reel.render(OUT / "reel.mp4")
