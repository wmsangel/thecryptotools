#!/usr/bin/env python3
"""Daily brief, morning (default) or evening (argument "evening"): collect licensed data, render a post image (1080x1350),
a motion reel (1080x1920) and a caption text.

Usage (project root): python3 social/scripts/morning-brief.py [evening]
Writes social/out/brief-<day>[-evening].{json,png,mp4,txt}.
Agenda: releases.ts, NYSE table and src/lib/macro/week-events.json (dates copied from the
publisher, with URL). News: social/news/<day>.json, hand-checked items in our own
words with a primary source URL, at most 3 days old; no file means no news block. Morning shows 7-day
crypto changes, evening shows 1-day changes. A block whose source does not
answer, or whose figure is too old, is left out. Nothing is estimated.
"""
import csv
import io
import json
import subprocess
import sys
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from PIL import Image, ImageDraw

import brief_draw as m

ROOT = Path(__file__).resolve().parents[2]
NOW = datetime.now(timezone.utc)
DAY = (NOW + timedelta(hours=6)).date()
BW = 920
EVENING = "evening" in sys.argv[1:]
RED, AMBER = (242, 109, 109), (245, 184, 75)

# NYSE holidays/early closes, copied from nyse.com/markets/hours-calendars.
NYSE_CHECKED = date(2026, 12, 21)
NYSE = [
    (date(2026, 12, 24), "early close 1:00 p.m. ET"),
    (date(2026, 12, 25), "closed, Christmas Day"),
    (date(2027, 1, 1), "closed, New Year's Day"),
    (date(2027, 1, 18), "closed, Martin Luther King, Jr. Day"),
    (date(2027, 2, 15), "closed, Washington's Birthday"),
]


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "thecryptotools-brief/1.0"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read().decode("utf-8-sig")


def nice(d):
    return f"{d.strftime('%a %b')} {d.day}"


def fresh(d, max_days=4):
    if not 0 <= (DAY - d).days <= max_days:
        raise ValueError(f"stale: {d}")


# --- collectors --------------------------------------------------------------
def c_crypto():
    """Bybit spot: last price, 24h change, and change against the price 168 hours ago."""
    api = "https://api.bybit.com/v5/market/"
    out = {}
    for sym in ("BTC", "ETH"):
        tick = json.loads(get(f"{api}tickers?category=spot&symbol={sym}USDT"))["result"]["list"][0]
        hours = json.loads(get(f"{api}kline?category=spot&symbol={sym}USDT&interval=60&limit=169"))["result"]["list"]
        assert len(hours) == 169
        price = float(tick["lastPrice"])
        out[sym] = {"price": price, "d1": float(tick["price24hPcnt"]) * 100, "d7": (price / float(hours[-1][1]) - 1) * 100}
    return out


def c_fng():
    rows = json.loads(get("https://api.alternative.me/fng/?limit=2"))["data"]
    day = lambda r: datetime.fromtimestamp(int(r["timestamp"]), timezone.utc).date()
    fresh(day(rows[0]), 1)
    return {"value": int(rows[0]["value"]), "label": rows[0]["value_classification"], "prev": int(rows[1]["value"])}


def c_us10y():
    def year(y):
        url = ("https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/"
               f"{y}/all?type=daily_treasury_yield_curve&field_tdr_date_value={y}&page&_format=csv")
        return [r for r in csv.DictReader(io.StringIO(get(url))) if r.get("Date") and r.get("10 Yr")]

    # The file is per year: in the first days of January the last two readings are in the previous one.
    rows = year(DAY.year) if DAY > date(DAY.year, 1, 10) else []
    if len(rows) < 2:
        try:
            rows = year(DAY.year) + year(DAY.year - 1)
        except Exception:
            rows = year(DAY.year - 1)
    d = lambda r: datetime.strptime(r["Date"], "%m/%d/%Y").date()
    rows.sort(key=d, reverse=True)
    fresh(d(rows[0]))
    v, p = float(rows[0]["10 Yr"]), float(rows[1]["10 Yr"])
    return {"value": v, "bp": round((v - p) * 100), "date": d(rows[0]).isoformat()}


def c_eurusd():
    url = "https://data-api.ecb.europa.eu/service/data/EXR/D.USD.EUR.SP00.A?lastNObservations=2&format=csvdata"
    rows = sorted(csv.DictReader(io.StringIO(get(url))), key=lambda r: r["TIME_PERIOD"], reverse=True)
    d = date.fromisoformat(rows[0]["TIME_PERIOD"])
    fresh(d)
    v, p = float(rows[0]["OBS_VALUE"]), float(rows[1]["OBS_VALUE"])
    return {"value": v, "pct": (v / p - 1) * 100, "date": d.isoformat()}


def c_nyse():
    if not 0 <= (DAY - NYSE_CHECKED).days <= 60:
        raise ValueError("NYSE table needs re-checking")
    rows = [(d, s) for d, s in NYSE if 0 <= (d - DAY).days <= 14]
    assert rows
    return [[d.isoformat(), s] for d, s in rows[:2]]


def c_calendar():
    res = subprocess.run(["npx", "--yes", "tsx", "social/scripts/brief-calendar.ts", DAY.isoformat()], cwd=ROOT, capture_output=True, text=True, check=True)
    return json.loads(res.stdout)


def c_extra():
    j = json.loads((ROOT / "src/lib/macro/week-events.json").read_text())
    if not 0 <= (DAY - date.fromisoformat(j["checkedOn"])).days <= 30:
        raise ValueError("week-events.json needs re-checking")
    return [e for e in j["events"] if e["url"].startswith("https://") and e["date"] >= DAY.isoformat()]


def c_news():
    rows = json.loads((ROOT / "social/news" / f"{DAY.isoformat()}.json").read_text())
    rows = [r for r in rows if r["url"].startswith("https://") and 0 <= (DAY - date.fromisoformat(r["date"])).days <= 3]
    assert rows
    return rows[:3]


def collect():
    data, missing = {}, {}
    for name, fn in [("crypto", c_crypto), ("fng", c_fng), ("us10y", c_us10y),
                     ("eurusd", c_eurusd), ("nyse", c_nyse), ("calendar", c_calendar), ("extra", c_extra), ("news", c_news)]:
        try:
            data[name] = fn()
        except Exception as e:
            missing[name] = f"{type(e).__name__}: {e}"
    return data, missing


# --- blocks ------------------------------------------------------------------
def box(h, w=BW):
    img = m.layer(w, h)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=28, fill=m.CARD + (238,), outline=m.BORDER, width=2)
    return img, d


def t(d, xy, s, weight, size, color, right=False):
    f = m.font(weight, size)
    x, y = xy
    if right:
        x -= d.textlength(s, font=f)
    d.text((x, y), s, font=f, fill=color)
    return d.textlength(s, font=f)


def signed(v, unit="%"):
    return f"{v:+.1f}{unit}" if unit == "%" else f"{v:+d} {unit}"


def tone(v):
    return m.GREEN if v > 0 else RED if v < 0 else m.MUTED


def b_coin(sym, c):
    w = 450
    h, size = (250, 72) if EVENING else (176, 58)
    img, d = box(h, w)
    t(d, (30, 20), sym, "Bold", 38, m.MUTED)
    t(d, (w - 30, 28), "Bybit spot", "Regular", 21, m.MUTED, right=True)
    t(d, (30, 88 if EVENING else 66), f"${c['price']:,.0f}", "Bold", size, m.TEXT)
    chg, span = (c["d1"], "24 hours") if EVENING else (c["d7"], "7 days")
    if EVENING:
        t(d, (30, h - 48), f"{signed(chg)} in {span}", "SemiBold", 34, tone(chg))
    else:
        w1 = t(d, (30, 133), f"{signed(c['d1'])} 24h", "SemiBold", 28, tone(c["d1"]))
        t(d, (56 + w1, 133), f"{signed(c['d7'])} 7d", "SemiBold", 28, tone(c["d7"]))
    return img


def b_stats(data):
    cells = []
    if y := data.get("us10y"):
        cells.append(("US 10Y yield", f"{y['value']:.2f}%", f"{signed(y['bp'], 'bp')} · Treasury {nice(date.fromisoformat(y['date']))[4:]}", m.MUTED))
    if e := data.get("eurusd"):
        cells.append(("EUR/USD", f"{e['value']:.4f}", f"{e['pct']:+.2f}% · ECB {nice(date.fromisoformat(e['date']))[4:]}", m.MUTED))
    if not cells:
        return None
    img, d = box(150)
    step = BW / len(cells)
    for i, (label, value, note, color) in enumerate(cells):
        x = 24 + i * step
        t(d, (x, 20), label, "Medium", 21, m.MUTED)
        t(d, (x, 52), value, "Bold", 40, m.TEXT)
        t(d, (x, 108), note, "Regular", 19, color)
    return img


def b_fng(f, progress=1.0):
    img, d = box(124)
    value = round(f["value"] * progress)
    colors = [(229, 72, 77), (242, 131, 10), (224, 180, 0), (123, 191, 58), (22, 163, 74)]
    bounds = [(0, 24), (25, 44), (45, 54), (55, 74), (75, 100)]
    color = next(c for c, (lo, hi) in zip(colors, bounds) if lo <= value <= hi)
    t(d, (30, 16), "Fear & Greed", "SemiBold", 27, m.TEXT)
    w = t(d, (228, 6), str(value), "Bold", 46, color)
    t(d, (242 + w, 18), f["label"], "SemiBold", 27, color)
    t(d, (BW - 30, 18), f"yesterday {f['prev']} · alternative.me", "Regular", 22, m.MUTED, right=True)
    x = lambda v: 30 + (BW - 60) * v / 100
    for c, (lo, hi) in zip(colors, bounds):
        d.rounded_rectangle([x(lo), 82, x(min(100, hi + 1)) - 4, 94], radius=6, fill=c)
    px = x(value)
    d.ellipse([px - 14, 74, px + 14, 102], fill=m.TEXT, outline=m.BG, width=5)
    return img


def agenda(data, full=False):
    """Today's rows and the rows ahead: (date, time, name, source)."""
    rows = [(e["date"], e["time"], e["name"], e["source"]) for e in data.get("extra", [])]
    covered = {e["date"] for e in data.get("extra", []) if e.get("markets")}
    rows += [(d, "", "NYSE " + w.split(",")[0], "NYSE") for d, w in data.get("nyse", []) if d not in covered]
    release_names = {"jobs": "US jobs report", "cpi": "US CPI inflation", "ppi": "US PPI inflation", "fomc": "Fed rate decision",
                     "pce": "US PCE and core PCE, income, spending", "gdp": "US GDP estimate", "ecb": "ECB rate decision", "boj": "BoJ rate decision"}
    if cal := data.get("calendar"):
        for e in cal["events"]:
            src = {"fomc": "Federal Reserve", "pce": "BEA", "gdp": "BEA", "ecb": "ECB", "boj": "Bank of Japan"}.get(e["kind"], "BLS")
            rows.append((e["date"], e["time"].replace("EST", "ET").replace("EDT", "ET"), release_names[e["kind"]], src))
    rows.sort(key=lambda r: (r[0], r[1]))
    today = [r for r in rows if r[0] == DAY.isoformat()]
    ahead = [r for r in rows if r[0] > DAY.isoformat()]
    near = [r for r in ahead if (date.fromisoformat(r[0]) - DAY).days <= 7]
    if not full:  # the picture keeps at most 8 rows; minor surveys and minutes go first
        minor = {(e["date"], e["name"]) for e in data.get("extra", []) if e.get("minor")}
        if len(near) > 8:
            near = [r for r in near if (r[0], r[2]) not in minor]
        near = near[:8]
    later = [r for r in ahead if r[3] == "BLS" or r[3] == "Federal Reserve"]
    if later and later[0] not in near and (full or len(near) < 8):
        near.append(later[0])
    return today, near


def fit(d, s, weight, size, width):
    f = m.font(weight, size)
    while d.textlength(s, font=f) > width and len(s) > 4:
        s = s[:-2].rstrip() + "…"
    return s


def b_agenda(data):
    today, ahead = agenda(data)
    rows = 46 * (max(1, len(today)) + len(ahead))
    img, d = box(rows + 138)
    t(d, (30, 14), "Today", "Bold", 34, m.TEAL)
    y = 62

    def row(y, when, r, color):
        t(d, (30, y), when, "SemiBold", 27, color)
        t(d, (190, y), r[1], "Regular", 25, m.MUTED)
        t(d, (368, y - 1), fit(d, r[2], "Medium", 28, BW - 398), "Medium", 28, m.TEXT)

    if not today:
        t(d, (30, y), "No scheduled releases today", "Medium", 28, m.MUTED)
        y += 46
    for r in today:
        row(y, r[1] or "All day", (r[0], "", r[2], r[3]), AMBER)
        y += 46
    t(d, (30, y), "Ahead", "Bold", 30, m.TEAL)
    y += 48
    for r in ahead:
        row(y, nice(date.fromisoformat(r[0])), r, AMBER if r[3] in ("BEA", "BLS", "Federal Reserve") else m.TEXT)
        y += 46
    sources = ", ".join(dict.fromkeys(r[3] for r in today + ahead))
    t(d, (30, rows + 104), fit(d, f"Sources: {sources}", "Regular", 17, BW - 60), "Regular", 17, m.MUTED)
    return img


def wrap(d, s, f, width):
    lines = [""]
    for word in s.split():
        trial = (lines[-1] + " " + word).strip()
        if d.textlength(trial, font=f) <= width or not lines[-1]:
            lines[-1] = trial
        else:
            lines.append(word)
    return lines


def b_news(rows):
    probe = ImageDraw.Draw(m.layer(1, 1))
    f = m.font("Medium", 25)
    wrapped = [wrap(probe, r["text"], f, BW - 230) for r in rows]
    img, d = box(64 + sum(32 * len(w) + 14 for w in wrapped))
    t(d, (30, 14), "In the news", "SemiBold", 30, m.TEXT)
    y = 62
    for r, lines in zip(rows, wrapped):
        d.rounded_rectangle([30, y + 8, 40, y + 18], radius=3, fill=m.TEAL)
        for i, line in enumerate(lines):
            t(d, (58, y + i * 32), line, "Medium", 25, m.TEXT)
        t(d, (BW - 30, y + 2), r["source"], "Regular", 19, m.MUTED, right=True)
        t(d, (BW - 30, y + 26), nice(date.fromisoformat(r["date"])), "Regular", 19, m.MUTED, right=True)
        y += 32 * len(lines) + 14
    return img


def header():
    img = m.layer(BW, 150)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, 120, 8], radius=4, fill=m.GREEN)
    t(d, (0, 26), "Evening wrap" if EVENING else "Good morning", "Bold", 60, m.TEXT)
    t(d, (BW, 30), nice(DAY), "Bold", 42, m.TEAL, right=True)
    t(d, (BW, 86), "TheCryptoTools", "SemiBold", 27, m.MUTED, right=True)
    t(d, (0, 100), f"{'What changed today' if EVENING else 'Crypto & macro brief'} · snapshot {NOW:%H:%M} UTC", "Regular", 28, m.MUTED)
    return img


def footer():
    return m.text([f"Data as of {NOW.day} {NOW:%b %Y, %H:%M} UTC. Not financial advice.", "thecryptotools.com"], "Regular", 24, m.MUTED, center=True, gap=1.4)


# --- outputs -----------------------------------------------------------------
def make_blocks(data):
    """(page, x, block, key). Morning: agenda, market, news. Evening: market first."""
    market, ag, news = [], [], []
    if c := data.get("crypto"):
        market += [(0, b_coin("BTC", c["BTC"]), "btc"), (470, b_coin("ETH", c["ETH"]), "eth")]
    if s_ := b_stats(data):
        market.append((0, s_, "stats"))
    if "fng" in data:
        market.append((0, b_fng(data["fng"]), "fng"))
    if any(k in data for k in ("extra", "nyse", "calendar")):
        ag.append((0, b_agenda(data), "agenda"))
    if "news" in data:
        news.append((0, b_news(data["news"]), "news"))
    groups = [g for g in ((market, ag, news) if EVENING else (ag, market, news)) if g]
    return [(p, x, img, key) for p, g in enumerate(groups) for x, img, key in g]


def layout(blocks, top, gap):
    """Assign y to each block; the two coin cards share a row."""
    y, out = top, []
    for page, x, img, key in blocks:
        out.append((page, x, y, img, key))
        if key != "btc":
            y += img.height + gap
    return out


def still(blocks, path):
    hdr, ftr = header(), footer()
    body_h = sum(b[2].height + 10 for b in blocks if b[3] != "btc")
    body = m.layer(BW, body_h)
    for _, x, y, img, _ in layout(blocks, 0, 10):
        body.alpha_composite(img, (x, y))
    room = 1350 - 186 - 88
    k = min(1.0, room / body_h)
    if k < 1:
        body = body.resize((int(BW * k), int(body_h * k)), Image.LANCZOS)
    fr = m.Background().draw(3.0).crop((0, 0, 1080, 1350))
    fr.alpha_composite(hdr, (80, 30))
    fr.alpha_composite(body, ((1080 - body.width) // 2, 186 + max(0, (room - body.height) // 2)))
    fr.paste(ftr, (0, 1350 - 80), ftr)
    fr.convert("RGB").save(path)


def row_bounds(data, key, height):
    """(first animated row, y edges) of the agenda and news cards, matching b_agenda and b_news."""
    if key == "agenda":
        today, ahead = agenda(data)
        y = 62 + 46 * max(1, len(today))
        edges = [62 + 46 * i for i in range(max(1, len(today)) + 1)] + [y + 48 + 46 * i for i in range(len(ahead) + 1)]
        return 1, edges + [height - 4]
    probe = ImageDraw.Draw(m.layer(1, 1))
    edges = [58]
    for r in data["news"]:
        edges.append(edges[-1] + 32 * len(wrap(probe, r["text"], m.font("Medium", 25), BW - 230)) + 14)
    return 0, edges


def rows_in(img, first, edges, k):
    """The card with its rows sliding in from the right one after another; rows before `first` stay put."""
    out, (blank, _) = img.copy(), box(img.height)
    for i, (y0, y1) in enumerate(zip(edges, edges[1:])):
        if i < first:
            continue
        e = m.ease((k - 0.25 - 0.2 * (i - first)) / 0.45)
        if e >= 1:
            continue
        area = (28, y0, BW - 28, y1)
        empty, row = blank.crop(area), img.crop(area)
        moved, dx = empty.copy(), round(260 * (1 - e))
        moved.paste(row.crop((0, 0, row.width - dx, row.height)), (dx, 0))
        out.paste(Image.blend(empty, moved, max(0.0, e)), area[:2])
    return out


def reel(data, blocks, path):
    hdr, ftr, bg = header(), footer(), m.Background()
    count = max(b[0] for b in blocks) + 1
    pages = []
    for p in range(count):
        group = [b for b in blocks if b[0] == p]
        h = sum(b[2].height + 36 for b in group if b[3] != "btc") - 36
        # Лента Instagram режет 9:16 до 4:5: видно y 285–1635, держим смысловое в 300–1620
        pages.append(layout(group, 500 + max(0, (1040 - h) // 3), 36))
        assert 500 + h <= 1550, f"страница {p}: блоки ({h}px) не помещаются в зону 4:5"
    cta1 = m.text(["Free tools and the", "full macro calendar"], "Bold", 78, m.TEXT, center=True)
    button = m.layer(BW, 130)
    bd = ImageDraw.Draw(button)
    bd.rounded_rectangle([0, 0, BW - 1, 129], radius=34, fill=m.GREEN)
    f = m.font("Bold", 42)
    bd.text(((BW - bd.textlength("thecryptotools.com", font=f)) / 2, 38), "thecryptotools.com", font=f, fill=m.INK)
    bio = m.text(["Link in bio"], "SemiBold", 42, m.TEAL, center=True)

    spans, start = [], 0.0
    for page in pages:
        length = 4.0 if page[0][4] == "news" else 5.0
        spans.append((start, start + length))
        start += length
    total = start + 2.3
    enc = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", str(m.FPS), "-i", "-",
         "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(path)], stdin=subprocess.PIPE)
    frames = int(total * m.FPS)
    for n in range(frames):
        s = n / m.FPS
        fr = bg.draw(s)
        m.paste(fr, hdr, 80, 320)
        for p, (a, b) in enumerate(spans):
            if not a <= s < b:
                continue
            for i, (_, x, y, img, key) in enumerate(pages[p]):
                # leave to the left, one block after another (owner rule 25.12: no plain fade between frames)
                leave = m.ease((s - (b - 0.5 + 0.06 * i)) / 0.38)
                # the first block of the reel is on screen from frame 0 (the cover)
                delay = -1 if p == 0 and (i == 0 or key == "eth") else {"eth": 0.1}.get(key, 0.1 + 0.8 * i)
                k = s - a - delay
                if k <= 0:
                    continue
                if key == "fng":
                    img = b_fng(data["fng"], m.ease(k / 1.4))
                if key in ("agenda", "news"):
                    img = rows_in(img, *row_bounds(data, key, img.height), s - a if p == 0 else k)
                m.paste(fr, img, 80 + x - int(1250 * leave**3), y + 90 * (1 - m.back(k / 0.6)), m.ease(k / 0.3))
        if s >= spans[-1][1]:
            k = s - spans[-1][1]
            m.paste(fr, cta1, 0, 640 + 60 * (1 - m.ease(k / 0.6)), m.ease(k / 0.4))
            m.paste(fr, button, 80, 930, m.ease((k - 0.4) / 0.3), 0.75 + 0.25 * m.back((k - 0.4) / 0.5))
            m.paste(fr, bio, 0, 1100, m.ease((k - 0.7) / 0.4))
        m.paste(fr, ftr, 0, 1560)
        d = ImageDraw.Draw(fr)
        d.rounded_rectangle([80, 1622, 1000, 1628], radius=3, fill=m.BORDER)
        d.rounded_rectangle([80, 1622, 80 + 920 * (n + 1) / frames, 1628], radius=3, fill=m.TEAL)
        enc.stdin.write(fr.convert("RGB").tobytes())
    enc.stdin.close()
    if enc.wait():
        sys.exit("ffmpeg failed")


def caption(data):
    head = f"{'Evening wrap' if EVENING else 'Good morning'}. {nice(DAY)}, snapshot {NOW:%H:%M} UTC."
    ag, mk, news, src = [], [], [], []
    today, ahead = agenda(data, full=True)
    line = lambda r: f"• {nice(date.fromisoformat(r[0]))}{', ' + r[1] if r[1] else ''}: {r[2]}"
    ag = ["Today:"] + ([line(r) for r in today] or ["• no scheduled releases"]) + ["Ahead:"] + [line(r) for r in ahead]
    src += [r[3] for r in today + ahead]
    if c := data.get("crypto"):
        for k, v in c.items():
            week = "" if EVENING else f", {signed(v['d7'])} 7d"
            mk.append(f"{k} ${v['price']:,.0f} ({signed(v['d1'])} 24h{week})")
        src.append("Bybit spot market (USDT pairs)")
    if f := data.get("fng"):
        mk.append(f"Fear & Greed {f['value']}, {f['label']} (yesterday {f['prev']}). Source: alternative.me")
    if y := data.get("us10y"):
        mk.append(f"US 10Y {y['value']:.2f}% ({signed(y['bp'], 'bp')}), {nice(date.fromisoformat(y['date']))}")
        src.append("U.S. Treasury")
    if e := data.get("eurusd"):
        mk.append(f"EUR/USD {e['value']:.4f}, {nice(date.fromisoformat(e['date']))} reference rate")
        src.append("European Central Bank")
    if rows := data.get("news"):
        news = ["News:"] + [f"• {r['text']} ({r['source']}: {r['url']})" for r in rows]
    parts = [mk, ag, news] if EVENING else [ag, mk, news]
    body = "\n\n".join("\n".join(p) for p in parts if p)
    return (f"{head}\n\n{body}\n\nSources: {', '.join(dict.fromkeys(src))}. Not financial advice.\n"
            "Full calendar and free tools: thecryptotools.com (link in bio).")


def reel_caption(data):
    """A second, different caption for the reel (the picture post carries the full one)."""
    today, ahead = agenda(data)
    key = next((r for r in ahead if r[3] in ("BEA", "BLS", "Federal Reserve", "ECB")), None)
    first = f"{'How the day is going' if EVENING else 'Before you open a chart'}, {nice(DAY)}."
    lines = [first]
    if c := data.get("crypto"):
        lines.append(f"Bitcoin ${c['BTC']['price']:,.0f}, {signed(c['BTC']['d1'])} in 24 hours (Bybit spot).")
    if today:
        lines.append(f"On today's list: {today[0][2]}.")
    if key:
        lines.append(f"Next big date: {key[2]}, {nice(date.fromisoformat(key[0]))}.")
    lines.append("Which one are you watching?" if not EVENING else "What did you notice today?")
    lines.append("Sources on screen. Not financial advice. Tools and calendar: thecryptotools.com (link in bio).")
    sets = [["#bitcoin #cryptonews #macro", "#ethereum #fomc #cryptotools"], ["#btc #cryptomarket #economiccalendar", "#crypto #inflation #tradingtools"]]
    return "\n".join(lines) + "\n\n" + sets[DAY.toordinal() % 2][int(EVENING)]


def main():
    data, missing = collect()
    if "crypto" not in data and "calendar" not in data:
        sys.exit(f"not enough data: {missing}")
    stem = ROOT / "social/out" / f"brief-{DAY.isoformat()}{'-evening' if EVENING else ''}"
    stem.parent.mkdir(parents=True, exist_ok=True)
    Path(f"{stem}.json").write_text(json.dumps({"snapshotUtc": NOW.isoformat(timespec="seconds"), "data": data, "missing": missing}, indent=2))
    blocks = make_blocks(data)
    still(blocks, f"{stem}.png")
    reel(data, blocks, f"{stem}.mp4")
    Path(f"{stem}.txt").write_text(caption(data) + "\n\n" + ("#eveningwrap #ethereum #feargreed #cryptotools" if EVENING else "#morningbrief #bitcoin #macro #cryptomarket") + "\n")
    Path(f"{stem}-reel.txt").write_text(reel_caption(data) + "\n")
    print(stem, "missing:", missing or "none")


if __name__ == "__main__":
    main()
