#!/usr/bin/env python3
"""Reel `balance-checker-reel` (Sat 26.12): animated, built with reel_anim.py.

    cd social/scripts && python3 make_balance_reel.py [--sheet]

Writes social/out/balance-checker-reel.mp4 (and a contact sheet with --sheet).
No market numbers anywhere: the cards show what the tool returns (labels and a result
arriving), not invented values.
"""
import sys
from pathlib import Path

from PIL import ImageDraw

import brief_draw as m
from reel_anim import Reel, card, chip

OUT = Path(__file__).resolve().parent.parent / "out"
CX = m.W // 2


def title(lines, size=104, color=m.TEXT, weight="Bold"):
    return m.text(lines, weight, size, color, width=m.W, center=True, gap=1.1)


def search_bar(k):
    """A search field where an address is typed, then the Check button lights up."""
    w, h = 900, 140
    img = card(w, h, fill=(10, 16, 30), border=m.GREEN if k > 0.1 else m.BORDER, radius=40, width=4)
    d = ImageDraw.Draw(img)
    full = "bc1q… paste any address"
    n = int(len(full) * min(1.0, max(0.0, (k - 0.2) / 1.4)))
    f = m.font("Medium", 44)
    d.text((44, 44), full[:n] + ("|" if (int(k * 3) % 2 == 0 and n < len(full) + 1) else ""), font=f, fill=m.TEXT if n else m.MUTED)
    done = k > 1.7
    pulse = 1 + (0.06 * __import__("math").sin((k - 1.7) * 9) if done else 0)
    bw, bh = int(220 * pulse), int(96 * pulse)
    bx, by = w - 24 - bw, (h - bh) // 2
    d.rounded_rectangle([bx, by, bx + bw, by + bh], radius=28, fill=(m.GREEN if done else m.BORDER) + (255,))
    f2 = m.font("Bold", 42)
    label = "Check"
    d.text((bx + (bw - d.textlength(label, font=f2)) / 2, by + 24), label, font=f2, fill=m.INK if done else m.MUTED)
    return img


def result_card(symbol, label, fill_from, size=(430, 470)):
    """A result card: symbol, label, and bars that fill as the answer 'arrives'."""
    w, h = size

    def draw(k):
        img = card(w, h)
        d = ImageDraw.Draw(img)
        d.text((40, 36), symbol, font=m.font("Bold", 96), fill=m.GREEN)
        d.text((40, 160), label, font=m.font("SemiBold", 36), fill=m.MUTED)
        for j, frac in enumerate((0.9, 0.62, 0.78)):
            y = 250 + j * 62
            d.rounded_rectangle([40, y, w - 40, y + 26], radius=13, fill=m.BORDER + (255,))
            p = m.ease((k - fill_from - 0.25 * j) / 0.7)
            if p > 0:
                d.rounded_rectangle([40, y, 40 + int((w - 80) * frac * p), y + 26], radius=13, fill=m.TEAL + (255,))
        return img

    return draw, w, h


def tx_row(k):
    w, h = 920, 170
    img = card(w, h)
    d = ImageDraw.Draw(img)
    d.text((40, 30), "Transactions", font=m.font("Bold", 48), fill=m.TEXT)
    d.text((40, 100), "how many times this address moved coins", font=m.font("Medium", 32), fill=m.MUTED)
    p = m.ease((k - 0.3) / 0.8)
    d.rounded_rectangle([w - 280, 62, w - 40, 98], radius=18, fill=m.BORDER + (255,))
    if p > 0:
        d.rounded_rectangle([w - 280, 62, w - 280 + int(240 * 0.7 * p), 98], radius=18, fill=m.GREEN + (255,))
    return img


def block_img(i):
    img = card(190, 200, radius=26)
    d = ImageDraw.Draw(img)
    d.text((28, 30), "block", font=m.font("SemiBold", 34), fill=m.TEAL)
    for j in range(3):
        d.rounded_rectangle([28, 96 + j * 28, 162 - (j * 24), 110 + j * 28], radius=7, fill=m.BORDER + (255,))
    return img


def build():
    r = Reel()

    # 1 — hook (first 2 seconds carry the whole idea)
    s = r.scene(0.0, 4.2)
    s.add(chip("NEW · FREE TOOL"), None, 310, at=0.0, fx="pop")
    s.add(title(["Paste a"], size=112), 0, 440, at=0.25, fx="up")
    s.add(title(["Bitcoin address."], size=112, color=m.GREEN), 0, 580, at=0.5, fx="up")
    s.add(title(["See its balance."], size=112), 0, 720, at=0.75, fx="up")
    s.add_dyn(search_bar, 900, 140, None, 1080, at=1.1, fx="fade")
    s.add(m.text(["Any public address. No wallet."], "Medium", 40, m.MUTED, center=True), 0, 1280, at=2.5, fx="up")

    # 2 — why it works
    s = r.scene(5.0, 9.0)
    s.add(title(["Addresses", "are public"], size=108), 0, 310, at=0.0, fx="up")
    for i in range(4):
        x = 85 + i * 240
        s.add(block_img(i), x, 780, at=0.5 + 0.4 * i, fx="right", dur=0.55)
        if i:
            link = m.layer(50, 10)
            ImageDraw.Draw(link).rounded_rectangle([0, 0, 49, 9], radius=5, fill=m.GREEN + (255,))
            s.add(link, x - 50, 875, at=0.7 + 0.4 * i, fx="draw", dur=0.3)
    s.add(m.text(["Anyone can look up a balance", "on the blockchain."], "Medium", 46, m.TEXT, center=True), 0, 1130, at=2.2, fx="up")
    s.add(chip("No wallet"), 150, 1360, at=2.7, fx="pop")
    s.add(chip("No login"), 560, 1360, at=3.0, fx="pop")

    # 3 — what you get
    s = r.scene(9.9, 14.0)
    s.add(title(["BTC and USD,", "side by side"], size=104), 0, 310, at=0.0, fx="up")
    f1, w1, h1 = result_card("BTC", "Confirmed balance", 1.0)
    f2, w2, h2 = result_card("USD", "Value at today's price", 1.5)
    s.add_dyn(f1, w1, h1, 80, 700, at=0.5, fx="left")
    s.add_dyn(f2, w2, h2, 570, 700, at=0.7, fx="right")
    s.add_dyn(tx_row, 920, 170, 80, 1230, at=1.9, fx="up")

    # 4 — call to action
    s = r.scene(14.9, 18.0)
    s.hold = True
    s.add(title(["Check an", "address"], size=128), 0, 440, at=0.0, fx="pop")
    btn = card(900, 140, fill=m.GREEN, border=m.GREEN, radius=40)
    bd = ImageDraw.Draw(btn)
    f = m.font("Bold", 50)
    bd.text(((900 - bd.textlength("thecryptotools.com", font=f)) / 2, 40), "thecryptotools.com", font=f, fill=m.INK)
    s.add(btn, None, 930, at=0.6, fx="up")
    s.add(m.text(["/bitcoin-address-balance-checker"], "Medium", 34, m.MUTED, center=True), 0, 1100, at=0.9, fx="fade")
    s.add(m.text(["Free · BTC only · nothing is stored"], "SemiBold", 42, m.TEXT, center=True), 0, 1220, at=1.3, fx="up")
    s.add(m.text(["Link in bio"], "SemiBold", 46, m.TEAL, center=True), 0, 1340, at=1.8, fx="fade")

    r.footer = m.text(["TheCryptoTools"], "SemiBold", 36, m.MUTED, center=True)
    return r


if __name__ == "__main__":
    reel = build()
    OUT.mkdir(parents=True, exist_ok=True)
    if "--sheet" in sys.argv:
        reel.contact_sheet(OUT / "balance-checker-reel-sheet.png")
    else:
        reel.render(OUT / "balance-checker-reel.mp4")
