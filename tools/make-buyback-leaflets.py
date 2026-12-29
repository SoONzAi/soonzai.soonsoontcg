#!/usr/bin/env python3
"""Generates the SoonSoonTCG buyback leaflets (1080x1350, Instagram/Telegram friendly) into assets/wtb/.

Run from the repo root:  python3 tools/make-buyback-leaflets.py
Needs Pillow. Uses assets/shop-logo.png and a few card crops from assets/wtb/.
Edit the CONTENT block below to change wording, percentages or which cards are shown.
No phone numbers: contact is by the public handles only.
"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "wtb")
W, H = 1080, 1350

# ---- CONTENT ---------------------------------------------------------------
PERCENT = "90%"
HANDLE = "@soonsoontcg"
CAROUSELL = "@xsoonx"
FOOTNOTE = "Up to 90% of market value, depending on the card, grade and condition. Final offer after we check your card."

LEAFLETS = {
    "buyback-leaflet.png": dict(
        kicker="POKÉMON  ·  ONE PIECE  ·  TRADING CARDS",
        title="BUYBACK",
        subtitle="Slabs & singles, vintage to modern",
        columns=[
            dict(name="VINTAGE", cards=[70, 57], lines=["Base · Jungle · Fossil · Neo", "e-Series & early Japanese", "Holos, promos, PSA 10 slabs"]),
            dict(name="MODERN", cards=[87, 147], lines=["SV · SWSH · Sun & Moon · Mega", "Alt Arts · SAR / SIR · promos", "PSA / BGS / CGC slabs"]),
        ],
        pills=["GRADED SLABS", "RAW SINGLES", "FAST QUOTES"],
    ),
    "buyback-slabs.png": dict(
        kicker="PSA  ·  BGS  ·  CGC  ·  TAG",
        title="WE BUY SLABS",
        subtitle="Graded cards at top market rates",
        columns=[
            dict(name="VINTAGE SLABS", cards=[61, 56], lines=["PSA 10 / 9 / 8", "WotC · e-Series · Neo", "Japanese & English"]),
            dict(name="MODERN SLABS", cards=[150, 160], lines=["PSA 10 · BGS 9.5 · CGC 10", "Alt Arts · SAR · SIR · promos", "One Piece manga & alt arts"]),
        ],
        pills=["FAST QUOTES", "FAIR MARKET RATES", "MEETUP OR SHIP"],
    ),
    "buyback-singles.png": dict(
        kicker="RAW  ·  NEAR MINT AND UP",
        title="WE BUY SINGLES",
        subtitle="Holos, full arts and chase cards",
        columns=[
            dict(name="VINTAGE SINGLES", cards=[70, 61], lines=["Holos & first editions", "Japanese & English", "Send photos for a quote"]),
            dict(name="MODERN SINGLES", cards=[147, 87], lines=["Full Arts · Alt Arts · SAR / SIR", "Promos & special sets", "Pokémon · One Piece"]),
        ],
        pills=["NEAR MINT RAW", "QUICK QUOTES", "MEETUP OR SHIP"],
    ),
}

# ---- palette (from the logo) ------------------------------------------------
BG_TOP, BG_BOT = (9, 12, 10), (14, 24, 16)
GREEN, GREEN_DK = (126, 200, 62), (58, 110, 32)
GOLD, GOLD_LT = (232, 190, 80), (250, 222, 140)
WHITE, MUTED = (246, 246, 240), (168, 178, 166)


def font(kind, size):
    path, idx = {
        "title": ("/System/Library/Fonts/Avenir Next Condensed.ttc", 8),   # Heavy
        "bold": ("/System/Library/Fonts/Avenir Next Condensed.ttc", 0),
        "demi": ("/System/Library/Fonts/Avenir Next Condensed.ttc", 2),
        "body": ("/System/Library/Fonts/Avenir Next.ttc", 2),
        "small": ("/System/Library/Fonts/Avenir Next.ttc", 5),
    }[kind]
    return ImageFont.truetype(path, size, index=idx)


def text_w(d, s, f, spacing=0):
    return d.textlength(s, font=f) + spacing * max(0, len(s) - 1)


def draw_text(d, xy, s, f, fill, spacing=0, anchor="l"):
    x, y = xy
    w = text_w(d, s, f, spacing)
    if anchor == "m":
        x -= w / 2
    elif anchor == "r":
        x -= w
    if not spacing:
        d.text((x, y), s, font=f, fill=fill)
        return
    for ch in s:
        d.text((x, y), ch, font=f, fill=fill)
        x += d.textlength(ch, font=f) + spacing


def background():
    img = Image.new("RGB", (W, H), BG_TOP)
    px = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        px.line([(0, y), (W, y)], fill=tuple(int(BG_TOP[i] + (BG_BOT[i] - BG_TOP[i]) * t) for i in range(3)))
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse([140, -260, 940, 460], fill=(40, 90, 34))
    g.ellipse([-200, 700, 420, 1300], fill=(22, 52, 24))
    g.ellipse([700, 760, 1300, 1380], fill=(22, 52, 24))
    glow = glow.filter(ImageFilter.GaussianBlur(150))
    img = ImageChops.add(img, glow)
    # faint diagonal texture
    tex = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    t = ImageDraw.Draw(tex)
    for x in range(-H, W, 34):
        t.line([(x, 0), (x + H, H)], fill=(255, 255, 255, 7), width=2)
    return Image.alpha_composite(img.convert("RGBA"), tex)


def rounded(img, radius):
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, img.size[0] - 1, img.size[1] - 1], radius=radius, fill=255)
    out = img.convert("RGBA")
    out.putalpha(mask)
    return out


def card_sprite(card_id, width, angle):
    src = Image.open(os.path.join(OUT, f"{card_id}.jpg")).convert("RGB")
    h = int(width * src.size[1] / src.size[0])
    card = rounded(src.resize((width, h), Image.LANCZOS), 14)
    # thin light border so the card reads against the dark background
    framed = Image.new("RGBA", (width + 8, h + 8), (255, 255, 255, 0))
    ImageDraw.Draw(framed).rounded_rectangle([0, 0, width + 7, h + 7], radius=18, fill=(235, 235, 225, 255))
    framed.alpha_composite(card, (4, 4))
    pad = 60
    canvas = Image.new("RGBA", (framed.size[0] + pad * 2, framed.size[1] + pad * 2), (0, 0, 0, 0))
    shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    sh = Image.new("RGBA", framed.size, (0, 0, 0, 190))
    sh.putalpha(framed.getchannel("A").point(lambda v: 190 if v else 0))
    shadow.alpha_composite(sh, (pad + 6, pad + 14))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(14)))
    canvas.alpha_composite(framed, (pad, pad))
    return canvas.rotate(angle, resample=Image.BICUBIC, expand=True)


def panel(base, box, title, cards, lines):
    x0, y0, x1, y1 = box
    layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle(box, radius=30, fill=(18, 30, 20, 215), outline=(126, 200, 62, 120), width=2)
    base.alpha_composite(layer)
    d = ImageDraw.Draw(base)
    # title chip
    f = font("title", 40)
    tw = text_w(d, title, f, 4) + 56
    cx = (x0 + x1) // 2
    chip = [cx - tw / 2, y0 - 30, cx + tw / 2, y0 + 30]
    d.rounded_rectangle(chip, radius=30, fill=GREEN)
    draw_text(d, (cx, y0 - 27), title, f, (10, 20, 8), 4, "m")
    # cards
    cw = 138
    centres = [x0 + (x1 - x0) * 0.30, x0 + (x1 - x0) * 0.70]
    for cid, cxm, ang in zip(cards, centres, (-7, 6)):
        sp = card_sprite(cid, cw, ang)
        # place by the card's centre (the sprite carries transparent shadow padding)
        cy_card = y0 + 40 + int(cw * 1.4) // 2
        base.alpha_composite(sp, (int(cxm - sp.size[0] / 2), int(cy_card - sp.size[1] / 2)))
    # bullet lines
    d = ImageDraw.Draw(base)
    ty = y1 - 134
    for s in lines:
        d.ellipse([x0 + 34, ty + 13, x0 + 46, ty + 25], fill=GREEN)
        draw_text(d, (x0 + 60, ty), s, font("demi", 26), WHITE)
        ty += 40


def build(name, spec):
    img = background()
    d = ImageDraw.Draw(img)

    # logo, cropped to a circle (the PNG has square corners)
    size = 160
    logo = Image.open(os.path.join(ROOT, "assets", "shop-logo.png")).convert("RGBA").resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, size - 1, size - 1], fill=255)
    logo.putalpha(mask)
    ring = Image.new("RGBA", (size + 20, size + 20), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse([0, 0, size + 19, size + 19], fill=(246, 246, 240, 255))
    img.alpha_composite(ring, (W // 2 - size // 2 - 10, 28))
    img.alpha_composite(logo, (W // 2 - size // 2, 38))

    draw_text(d, (W // 2, 214), spec["kicker"], font("demi", 26), GREEN, 5, "m")

    # title (placed by its measured box so the subtitle never collides)
    tf = font("title", 178 if len(spec["title"]) < 10 else 138)
    bb = d.textbbox((0, 0), spec["title"], font=tf, anchor="la")
    ty = 252 - bb[1]
    glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(glow).text((W // 2, ty), spec["title"], font=tf, fill=(126, 200, 62, 120), anchor="ma")
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(18)))
    d = ImageDraw.Draw(img)
    d.text((W // 2, ty), spec["title"], font=tf, fill=WHITE, anchor="ma")
    title_bottom = ty + bb[3]
    draw_text(d, (W // 2, title_bottom + 16), spec["subtitle"], font("body", 30), MUTED, 0, "m")

    # 90% badge: three blocks laid out by measured width
    by0 = title_bottom + 76
    bh = 138
    d.rounded_rectangle([110, by0, W - 110, by0 + bh], radius=26, fill=(8, 10, 8), outline=GOLD, width=4)
    f_up, f_pct, f_of = font("title", 42), font("title", 118), font("title", 34)
    w_up = text_w(d, "UP TO", f_up, 5)
    w_pct = d.textlength(PERCENT, font=f_pct)
    w_of = max(text_w(d, "OF", f_of, 5), text_w(d, "MARKET VALUE", f_of, 3))
    gap = 34
    x = (W - (w_up + w_pct + w_of + 2 * gap)) / 2
    draw_text(d, (x, by0 + bh / 2 - 27), "UP TO", f_up, WHITE, 5)
    d.text((x + w_up + gap, by0 + bh / 2), PERCENT, font=f_pct, fill=GOLD, anchor="lm")
    x3 = x + w_up + gap + w_pct + gap
    draw_text(d, (x3, by0 + bh / 2 - 40), "OF", f_of, WHITE, 5)
    draw_text(d, (x3, by0 + bh / 2 + 2), "MARKET VALUE", f_of, WHITE, 3)

    # two panels
    top = by0 + bh + 68
    bottom = top + 392
    gap = 28
    pw = (W - 2 * 60 - gap) // 2
    for i, col in enumerate(spec["columns"]):
        x0 = 60 + i * (pw + gap)
        panel(img, [x0, top, x0 + pw, bottom], col["name"], col["cards"], col["lines"])

    # pills
    d = ImageDraw.Draw(img)
    py = bottom + 28
    pill_f = font("demi", 25)
    widths = [text_w(d, p, pill_f, 2) + 44 for p in spec["pills"]]
    x = (W - (sum(widths) + 14 * (len(widths) - 1))) / 2
    for p, w in zip(spec["pills"], widths):
        d.rounded_rectangle([x, py, x + w, py + 48], radius=24, outline=GREEN, width=2, fill=(16, 28, 18))
        draw_text(d, (x + w / 2, py + 8), p, pill_f, WHITE, 2, "m")
        x += w + 14

    # call to action
    cy = py + 70
    d.rounded_rectangle([60, cy, W - 60, cy + 142], radius=28, fill=GREEN)
    draw_text(d, (W // 2, cy + 8), "MESSAGE US TO SELL", font("title", 50), (10, 20, 8), 5, "m")
    draw_text(d, (W // 2, cy + 70), f"WhatsApp  ·  Telegram  ·  Instagram  {HANDLE}", font("bold", 30), (10, 20, 8), 0, "m")
    draw_text(d, (W // 2, cy + 108), f"Carousell {CAROUSELL}", font("bold", 24), (30, 56, 22), 0, "m")

    draw_text(d, (W // 2, cy + 160), FOOTNOTE, font("small", 18), MUTED, 0, "m")
    out = os.path.join(OUT, name)
    img.convert("RGB").save(out, optimize=True)
    print("wrote", out, os.path.getsize(out) // 1024, "KB", "bottom text y =", cy + 160 + 22)


if __name__ == "__main__":
    for n, s in LEAFLETS.items():
        build(n, s)
