#!/usr/bin/env python3
"""Animation engine for TheCryptoTools reels (owner rule 22.12 / 25.12: real animation,
not a slideshow, no zoom or fade on a static picture).

A reel is a list of scenes. A scene is a list of elements; every element enters on its own
cue (slide up / from the side / pop / draw / type / fill) with an ease-out, and when the scene
ends the elements leave to the left one after another, so no two scenes ever overlap. The
background glow drifts slowly behind everything (it is the only thing that moves without a
cue and it carries no text). Frames are drawn with Pillow (same look as the daily brief,
see brief_draw.py) and piped to ffmpeg: 1080x1920, 30 fps, no audio.

    from reel_anim import Reel
    r = Reel()
    s = r.scene(0.0, 3.5)
    s.add(img, x, y, at=0.2, fx="up")            # static layer
    s.add_dyn(lambda k: img_for_progress(k), x, y, at=0.5, fx="fade")   # animated layer, k = seconds since cue
    r.render("out.mp4"); r.contact_sheet("sheet.png")
"""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

import brief_draw as m

W, H, FPS = m.W, m.H, m.FPS
EXIT = 0.4
STAG = 0.04  # elements leave one after another; the next scene starts after the last has gone


def card(w, h, fill=m.CARD, border=m.BORDER, radius=34, width=3):
    img = m.layer(w, h)
    ImageDraw.Draw(img).rounded_rectangle([0, 0, w - 1, h - 1], radius=radius, fill=fill + (255,), outline=border + (255,), width=width)
    return img


def chip(label, fill=m.GREEN, ink=m.INK, size=40, pad=(38, 18)):
    f = m.font("Bold", size)
    d = ImageDraw.Draw(m.layer(10, 10))
    tw = int(d.textlength(label, font=f))
    img = m.layer(tw + pad[0] * 2, size + pad[1] * 2 + 8)
    dd = ImageDraw.Draw(img)
    dd.rounded_rectangle([0, 0, img.width - 1, img.height - 1], radius=img.height // 2, fill=fill + (255,))
    dd.text((pad[0], pad[1] - 2), label, font=f, fill=ink)
    return img


class Element:
    def __init__(self, img, x, y, at, fx, dyn=None, dur=0.6):
        self.img, self.x, self.y, self.at, self.fx, self.dyn, self.dur = img, x, y, at, fx, dyn, dur


class Scene:
    def __init__(self, t0, t1):
        self.t0, self.t1, self.items = t0, t1, []
        self.hold = False  # last scene: stays on screen to the end instead of leaving

    def add(self, img, x, y, at=0.0, fx="up", dur=0.6):
        """x=None centres horizontally. `at` is seconds after the scene start."""
        self.items.append(Element(img, x, y, at, fx, None, dur))
        return self

    def add_dyn(self, fn, w, h, x, y, at=0.0, fx="fade", dur=0.5):
        """fn(k) -> RGBA image of size (w, h); k = seconds since the element's cue."""
        self.items.append(Element(None, x, y, at, fx, (fn, w, h), dur))
        return self


class Reel:
    def __init__(self):
        self.scenes = []
        self.bg = m.Background()
        self.tail = 1.2
        self.footer = None
        self.cta = None

    def scene(self, t0, t1):
        s = Scene(t0, t1)
        self.scenes.append(s)
        return s

    @property
    def total(self):
        last = self.scenes[-1]
        if last.hold:
            return last.t1 + self.tail
        return last.t1 + EXIT + STAG * 10 + self.tail

    def frame(self, t):
        fr = self.bg.draw(t)
        for s in self.scenes:
            for i, it in enumerate(s.items):
                cue = s.t0 + it.at
                k = t - cue
                if k <= 0:
                    continue
                pi = min(1.0, k / it.dur)
                out = (t - (s.t1 + STAG * i)) / EXIT
                if s.hold:
                    out = 0
                if out >= 1:
                    continue
                img = it.img
                if it.dyn:
                    fn, w, h = it.dyn
                    img = fn(k)
                w, h = img.size
                x = it.x if it.x is not None else (W - w) // 2
                y, a, sc = it.y, 1.0, 1.0
                if it.fx == "up":
                    y += 150 * (1 - m.ease(pi))
                    a = m.ease(pi * 1.6)
                elif it.fx == "right":
                    x += int(1100 * (1 - m.ease(pi)))
                elif it.fx == "left":
                    x -= int(1100 * (1 - m.ease(pi)))
                elif it.fx == "pop":
                    sc = 0.55 + 0.45 * m.back(pi)
                    a = m.ease(pi * 3)
                elif it.fx == "draw":  # reveal left to right
                    cw = max(1, int(w * m.ease(pi)))
                    img = img.crop((0, 0, cw, h))
                elif it.fx == "fade":
                    a = m.ease(pi)
                if out > 0:  # leave to the left, staggered
                    e = max(0.0, out) ** 3
                    x -= int(1250 * e)
                    a *= 1 - 0.2 * e
                if x + w < -40 or x > W + 40:
                    continue
                m.paste(fr, img, x, y, a, sc)
        if self.footer is not None:
            m.paste(fr, self.footer, 0, 1560)
        d = ImageDraw.Draw(fr)
        d.rounded_rectangle([80, 1650, 1000, 1656], radius=3, fill=m.BORDER)
        d.rounded_rectangle([80, 1650, 80 + 920 * min(1.0, t / self.total), 1656], radius=3, fill=m.TEAL)
        return fr

    def render(self, path):
        n = int(self.total * FPS)
        enc = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
             "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(path)],
            stdin=subprocess.PIPE)
        for i in range(n):
            enc.stdin.write(self.frame(i / FPS).convert("RGB").tobytes())
        enc.stdin.close()
        if enc.wait():
            sys.exit("ffmpeg failed")
        print(path, f"{self.total:.1f}s")

    def contact_sheet(self, path, step=0.75, cols=8):
        """Every `step` seconds, small: to check by eye that things move, nothing overlaps or is cut."""
        ts = [i * step for i in range(int(self.total / step))]
        tw, th = 216, 384
        rows = (len(ts) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * tw, rows * th), (0, 0, 0))
        for i, t in enumerate(ts):
            sheet.paste(self.frame(t).convert("RGB").resize((tw, th)), ((i % cols) * tw, (i // cols) * th))
        sheet.save(path)
        print(path, f"{len(ts)} frames, every {step}s")
