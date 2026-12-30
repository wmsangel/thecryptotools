#!/usr/bin/env python3
"""News reel + 4:5 post for the 29.12 release (trade cost calculator, grid backtest, tax dates).

    cd social/scripts && lockf -k /tmp/izn-render.lock python3 make_release_reel.py [--sheet]

The only figures are the worked example of the calculator at its sourced default fee and
the deadlines table (both printed on the site with their sources).
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

import brief_draw as m
from reel_anim import Reel, card, chip

OUT = Path(__file__).resolve().parent.parent / "out"


def title(lines, size=104, color=m.TEXT):
    return m.text(lines, "Bold", size, color, width=m.W, center=True, gap=1.1)


def row(label, value, hi=False):
    img = card(920, 130, border=m.GREEN if hi else m.BORDER)
    d = ImageDraw.Draw(img)
    d.text((44, 40), label, font=m.font("Medium", 40), fill=m.MUTED)
    f = m.font("Bold", 52)
    d.text((876 - d.textlength(value, font=f), 34), value, font=f, fill=m.GREEN if hi else m.TEXT)
    return img


def build():
    r = Reel()
    s = r.scene(0.0, 4.6)
    s.add(chip("NEW · FREE TOOL"), None, 330, at=0.0, fx="pop")
    s.add(title(["What does", "a trade"], size=112), 0, 460, at=0.2, fx="up")
    s.add(title(["really cost?"], size=112, color=m.GREEN), 0, 710, at=0.5, fx="up")
    s.add(row("Position", "$1,000"), None, 910, at=1.1, fx="right")
    s.add(row("Fee per side", "0.1%"), None, 1060, at=1.4, fx="right")
    s.add(row("5 trades a day, 30 days", "$300", True), None, 1210, at=1.9, fx="right")
    s.add(m.text(["Fees only. Spread and slippage come on top."], "Medium", 36, m.MUTED, center=True), 0, 1390, at=2.4, fx="fade")

    s = r.scene(5.4, 9.8)
    s.add(title(["Grid backtest:", "the whole capital"], size=92), 0, 360, at=0.0, fx="up")
    for i, (a, b) in enumerate([("Total capital", "cash + unsold coins"), ("Tied up", "the peak amount"), ("Deepest fall", "grid vs holding")]):
        s.add(row(a, b), None, 720 + i * 160, at=0.5 + 0.35 * i, fx="left")

    s = r.scene(10.6, 14.6)
    s.hold = True
    s.add(title(["Also new:"], size=92), 0, 380, at=0.0, fx="pop")
    s.add(title(["tax deadlines", "for 10 countries"], size=80, color=m.GREEN), 0, 520, at=0.35, fx="up")
    btn = card(900, 140, fill=m.GREEN, border=m.GREEN, radius=40)
    bd = ImageDraw.Draw(btn)
    f = m.font("Bold", 50)
    bd.text(((900 - bd.textlength("thecryptotools.com", font=f)) / 2, 40), "thecryptotools.com", font=f, fill=m.INK)
    s.add(btn, None, 920, at=0.9, fx="up")
    s.add(m.text(["Free · no sign-up · not financial advice"], "Medium", 38, m.MUTED, center=True), 0, 1120, at=1.3, fx="fade")

    r.footer = m.text(["TheCryptoTools"], "SemiBold", 36, m.MUTED, center=True)
    return r


def post(path):
    """1080x1350 picture: the same content as one still."""
    img = Image.new("RGBA", (1080, 1350), m.BG + (255,))
    m.paste(img, chip("NEW ON THECRYPTOTOOLS"), (1080 - chip("NEW ON THECRYPTOTOOLS").width) // 2, 90)
    m.paste(img, title(["What does a trade", "really cost?"], size=92), 0, 220)
    for i, (a, b, hi) in enumerate([("Position", "$1,000", False), ("Fee per side", "0.1%", False), ("Round trip", "$2", False), ("5 a day, 30 days", "$300", True)]):
        m.paste(img, row(a, b, hi), 80, 500 + i * 145)
    m.paste(img, m.text(["Fees only: spread and slippage come on top.", "0.1% = Binance spot regular rate, checked 29.12.2026."], "Medium", 34, m.MUTED, center=True), 0, 1100)
    m.paste(img, m.text(["thecryptotools.com"], "Bold", 48, m.GREEN, center=True), 0, 1240)
    img.convert("RGB").save(path)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    post(OUT / "release-1229-post.png")
    reel = build()
    if "--sheet" in sys.argv:
        reel.contact_sheet(OUT / "release-1229-sheet.png")
    else:
        reel.render(OUT / "release-1229-reel.mp4")
