import os
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from reportlab.lib.pagesizes import A4, landscape

ROOT = Path('D:/Game-Development/jackaroo-home')
SHOTS = Path('D:/Game-Development/pdf_shots')
OUT = Path('D:/Game-Development/NOIRVALE_Jackaroo_Client_Preview.pdf')

FONT_DIR = ROOT / 'node_modules/@expo-google-fonts'
pdfmetrics.registerFont(TTFont('Cinzel', str(FONT_DIR / 'cinzel/700Bold/Cinzel_700Bold.ttf')))
pdfmetrics.registerFont(TTFont('Inter', str(FONT_DIR / 'inter/400Regular/Inter_400Regular.ttf')))
pdfmetrics.registerFont(TTFont('InterMed', str(FONT_DIR / 'inter/500Medium/Inter_500Medium.ttf')))
pdfmetrics.registerFont(TTFont('InterSemi', str(FONT_DIR / 'inter/600SemiBold/Inter_600SemiBold.ttf')))
pdfmetrics.registerFont(TTFont('InterBold', str(FONT_DIR / 'inter/700Bold/Inter_700Bold.ttf')))

PW, PH = 842, 595
GOLD = HexColor('#E7BE7A')
GOLD_LIGHT = HexColor('#F7E2B0')
GOLD_DEEP = HexColor('#B98A45')
CREAM = HexColor('#F6F1E6')
SOFT = HexColor('#C8CDDB')
MUTED = HexColor('#9AA1B5')
DIM = HexColor('#6E7488')
INK = HexColor('#2A1C07')


def make_bg():
    w, h = 1684, 1190
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u = xx / w
    v = yy / h
    base = np.zeros((h, w, 3), dtype=np.float32)
    top = np.array([9, 11, 20], dtype=np.float32)
    bot = np.array([6, 8, 14], dtype=np.float32)
    for k in range(3):
        base[:, :, k] = top[k] * (1 - v) + bot[k] * v
    g1 = np.exp(-(((u - 0.33) / 0.42) ** 2 + ((v - 0.52) / 0.55) ** 2) * 2.4)
    g2 = np.exp(-(((u - 0.72) / 0.3) ** 2 + ((v - 0.5) / 0.55) ** 2) * 2.6)
    g3 = np.exp(-(((u - 0.5) / 0.8) ** 2 + ((v - 0.02) / 0.3) ** 2) * 2.0)
    base[:, :, 0] += g1 * 16 + g2 * 46 + g3 * 16
    base[:, :, 1] += g1 * 20 + g2 * 30 + g3 * 15
    base[:, :, 2] += g1 * 36 + g2 * 12 + g3 * 22
    vig = np.clip(1.15 - 0.55 * (((u - 0.5) * 1.15) ** 2 + ((v - 0.5) * 1.15) ** 2), 0.55, 1.0)
    base *= vig[:, :, None]
    rng = np.random.default_rng(7)
    noise = rng.normal(0, 1.5, (h, w, 1)).astype(np.float32)
    base += noise
    im = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB')
    # gold dust
    overlay = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    px = overlay.load()
    for _ in range(260):
        x = int(rng.uniform(0.02, 0.98) * w)
        y = int(rng.uniform(0.03, 0.97) * h)
        a = int(rng.uniform(14, 60))
        r = 1 if rng.random() < 0.75 else 2
        for dx in range(-r, r + 1):
            for dy in range(-r, r + 1):
                if 0 <= x + dx < w and 0 <= y + dy < h and dx * dx + dy * dy <= r * r:
                    px[x + dx, y + dy] = (247, 214, 152, a)
    overlay = overlay.filter(ImageFilter.GaussianBlur(0.4))
    im = Image.alpha_composite(im.convert('RGBA'), overlay).convert('RGB')
    p = SHOTS / '_bg.jpg'
    im.save(p, quality=93)
    return p


BG = make_bg()
EMBLEM = ImageReader(str(ROOT / 'assets/noirvale/emblem.png'))

PAGES = [
    {
        'img': '02_lobby.png',
        'kicker': '01  ·  THE LOBBY',
        'title': ('An Invitation', 'to Play'),
        'desc': 'Quick Match, Create Room, Browse Rooms and Demo Match sit in a balanced 2×2 grid on mobile and a single row on wide screens. A darker, richer navy-and-gold palette gives every action a solid, premium feel.',
        'points': ['Mobile 2-up  ·  Wide 4-up actions', 'Interactive How to Play card calls', 'Global header on every page'],
    },
    {
        'img': '03_table.png',
        'kicker': '02  ·  THE TABLE',
        'title': ('A Living', 'Jackaroo Board'),
        'desc': 'The straight wooden board, glass marbles, cards and hand stay faithful to the approved design — now brought to life with refined motion, quiet confidence and focused turns.',
        'points': ['Glowing clock ring on the active avatar', 'One front-facing card rests on the deck', 'Timer pauses while marbles travel'],
    },
    {
        'img': '04_play.png',
        'kicker': '03  ·  GAMEPLAY',
        'title': ('Every Move,', 'Made Elegant'),
        'desc': 'A played card glides front-face-up onto the central deck while the hand reduces cleanly. Marbles then travel hole by hole with calm, stepped hops before the turn advances.',
        'points': ['One card, one player, one turn at a time', 'Smooth hole-by-hole marble animation', 'Round-end shuffle and fresh deal'],
    },
    {
        'img': '05_rewards.png',
        'kicker': '04  ·  DAILY REWARDS',
        'title': ('Rewards That', 'Feel Royal'),
        'desc': 'Claim Now opens the dedicated Daily Rewards page first. Claiming there sends a single, satisfying flight of coins into the balance — with a crafted metallic clink and no automatic replay.',
        'points': ['Dedicated Rewards page flow', 'Larger coins with layered metallic sound', 'One-time claim animation — never repeats'],
    },
    {
        'img': '06_rules_sheet.png',
        'kicker': '05  ·  RULES, REFINED',
        'title': ('Rules at', 'a Glance'),
        'desc': 'A compact, luxurious rules sheet keeps the original artwork front and centre, with every card call and essential table rule reduced to a clean, scannable layout.',
        'points': ['Full artwork, perfectly framed', 'Compact nine-card call grid', 'House rules without the clutter'],
    },
    {
        'img': '07_announcement_sheet.png',
        'kicker': '06  ·  NEWS & UPDATES',
        'title': ('A First Look,', 'Beautifully Framed'),
        'desc': 'Every News card is interactive. Rules and announcements open in polished sheets with aligned imagery, reduced copy and an unmistakable demo-only message.',
        'points': ['Tap any News card to open its sheet', 'Consistent 16:9 image framing', 'Clear, honest demo disclosure'],
    },
]


def text_w(txt, font, size):
    return pdfmetrics.stringWidth(txt, font, size)


def wrap(txt, font, size, max_w):
    words = txt.split()
    lines, cur = [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if text_w(t, font, size) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def _tracked(c, x, y, txt, font, size, color, tracking):
    c.saveState()
    t = c.beginText(x, y)
    t.setFont(font, size)
    t.setCharSpace(tracking)
    t.setFillColor(color)
    t.textOut(txt)
    c.drawText(t)
    c.restoreState()


def draw_tracked(c, x, y, txt, font, size, color, tracking=2.0):
    _tracked(c, x, y, txt, font, size, color, tracking)


def draw_center_tracked(c, cx, y, txt, font, size, color, tracking=2.0):
    w = text_w(txt, font, size) + tracking * max(0, len(txt) - 1)
    _tracked(c, cx - w / 2, y, txt, font, size, color, tracking)


def diamond(c, x, y, r, color, alpha=1.0):
    c.saveState()
    c.setFillColor(color)
    c.setFillAlpha(alpha)
    p = c.beginPath()
    p.moveTo(x, y + r)
    p.lineTo(x + r, y)
    p.lineTo(x, y - r)
    p.lineTo(x - r, y)
    p.close()
    c.drawPath(p, stroke=0, fill=1)
    c.restoreState()


def line(c, x1, y1, x2, y2, color=GOLD, alpha=0.3, width=0.6):
    c.saveState()
    c.setStrokeColor(color)
    c.setStrokeAlpha(alpha)
    c.setLineWidth(width)
    c.line(x1, y1, x2, y2)
    c.restoreState()


def draw_bg(c, cover=False):
    c.drawImage(str(BG), 0, 0, PW, PH)
    # frame
    c.saveState()
    c.setStrokeColor(GOLD)
    c.setStrokeAlpha(0.22)
    c.setLineWidth(0.7)
    c.rect(20, 20, PW - 40, PH - 40)
    c.setStrokeAlpha(0.08)
    c.rect(25, 25, PW - 50, PH - 50)
    c.restoreState()
    # corner ornaments
    for cx, cy, sx, sy in [(20, 20, 1, 1), (PW - 20, 20, -1, 1), (20, PH - 20, 1, -1), (PW - 20, PH - 20, -1, -1)]:
        line(c, cx + sx * 8, cy + sy * 8, cx + sx * 34, cy + sy * 8, GOLD, 0.5, 0.9)
        line(c, cx + sx * 8, cy + sy * 8, cx + sx * 8, cy + sy * 26, GOLD, 0.5, 0.9)
        diamond(c, cx + sx * 12, cy + sy * 12, 2.2, GOLD, 0.8)
    if cover:
        # warm glow behind phone
        c.saveState()
        c.setFillColor(GOLD)
        c.setFillAlpha(0.045)
        c.ellipse(480, 70, 800, 560, stroke=0, fill=1)
        c.restoreState()


def draw_phone(c, shot, x, y, w, h, idx):
    # halo
    c.saveState()
    c.setFillColor(GOLD)
    c.setFillAlpha(0.05)
    c.roundRect(x - 14, y - 16, w + 28, h + 32, 42, stroke=0, fill=1)
    c.restoreState()
    # layered shadow
    for i, a in enumerate([0.16, 0.13, 0.1, 0.07]):
        c.saveState()
        c.setFillColor(HexColor('#000000'))
        c.setFillAlpha(a)
        c.roundRect(x - 5 - i * 2, y - 9 - i * 4, w + 10 + i * 4, h + 10, 30 + i * 3, stroke=0, fill=1)
        c.restoreState()
    # side buttons
    c.saveState()
    c.setFillColor(HexColor('#242838'))
    c.roundRect(x - 2.4, y + h * 0.66, 2.8, 30, 1.4, stroke=0, fill=1)
    c.roundRect(x - 2.4, y + h * 0.56, 2.8, 18, 1.4, stroke=0, fill=1)
    c.roundRect(x + w - 0.4, y + h * 0.6, 2.8, 38, 1.4, stroke=0, fill=1)
    c.restoreState()
    # outer metallic frame
    c.saveState()
    c.setFillColor(HexColor('#171A25'))
    c.setStrokeColor(GOLD)
    c.setStrokeAlpha(0.85)
    c.setLineWidth(1.1)
    c.roundRect(x, y, w, h, 28, stroke=1, fill=1)
    c.setFillAlpha(1)
    c.setStrokeAlpha(0.18)
    c.setStrokeColor(HexColor('#FFFFFF'))
    c.setLineWidth(0.5)
    c.roundRect(x + 2.2, y + 2.2, w - 4.4, h - 4.4, 26, stroke=1, fill=0)
    c.restoreState()
    # inner bezel
    c.saveState()
    c.setFillColor(HexColor('#090A10'))
    c.roundRect(x + 5, y + 5, w - 10, h - 10, 24, stroke=0, fill=1)
    c.restoreState()
    # clipped screenshot
    ix, iy, iw, ih = x + 8, y + 8, w - 16, h - 16
    c.saveState()
    p = c.beginPath()
    p.roundRect(ix, iy, iw, ih, 20)
    c.clipPath(p, stroke=0, fill=0)
    c.drawImage(ImageReader(str(SHOTS / shot)), ix, iy, iw, ih)
    c.restoreState()
    # notch
    c.saveState()
    c.setFillColor(HexColor('#06070B'))
    c.setStrokeColor(HexColor('#FFFFFF'))
    c.setStrokeAlpha(0.1)
    c.setLineWidth(0.5)
    c.roundRect(x + w / 2 - 27, y + h - 21, 54, 11, 5.5, stroke=1, fill=1)
    c.setFillColor(HexColor('#1B2030'))
    c.circle(x + w / 2 + 15, y + h - 15.5, 1.6, stroke=0, fill=1)
    c.restoreState()
    # caption
    draw_center_tracked(c, x + w / 2, y - 17, f'LIVE CAPTURE  ·  0{idx}  ·  iPhone viewport', 'InterMed', 6.4, DIM, 1.2)


def draw_header_footer(c, page_no, total=8):
    draw_tracked(c, 58, PH - 36, 'NOIRVALE', 'Cinzel', 8.4, GOLD, 2.6)
    txt = 'PRIVATE CLIENT PREVIEW'
    w = text_w(txt, 'InterMed', 6.8) + 1.8 * (len(txt) - 1)
    draw_tracked(c, PW - 58 - w, PH - 36, txt, 'InterMed', 6.8, DIM, 1.8)
    line(c, 58, 40, PW - 58, 40, GOLD, 0.2, 0.5)
    draw_tracked(c, 58, 25, 'ROYAL JACKAROO  ·  LIVE DEMO', 'InterMed', 6.6, DIM, 1.4)
    c.saveState()
    c.setFont('InterMed', 7.2)
    c.setFillColor(GOLD)
    c.drawRightString(PW - 58, 25, f'{page_no:02d}  /  0{total}')
    c.restoreState()
    diamond(c, PW / 2, 40, 2.2, GOLD, 0.55)


def draw_cover(c):
    draw_bg(c, cover=True)
    # emblem + kicker
    c.drawImage(EMBLEM, 58, PH - 92, 58, 58, mask='auto')
    draw_tracked(c, 128, PH - 53, 'PRIVATE CLIENT PREVIEW  ·  MMXXVI', 'InterSemi', 8.2, GOLD, 2.2)
    draw_tracked(c, 128, PH - 68, 'LUXURY CARD-GAME EXPERIENCE', 'InterMed', 6.6, MUTED, 1.6)

    c.saveState()
    c.setFont('Cinzel', 61)
    c.setFillColor(CreamColor := HexColor('#F8E6BC'))
    c.drawString(56, PH - 168, 'NOIRVALE')
    c.restoreState()
    draw_tracked(c, 60, PH - 194, 'ROYAL JACKAROO  ·  LIVE DEMONSTRATION', 'Cinzel', 12.6, CREAM, 1.7)
    line(c, 60, PH - 212, 168, PH - 212, GOLD, 0.75, 1.0)
    diamond(c, 182, PH - 212, 3.2, GOLD, 0.9)
    line(c, 196, PH - 212, 420, PH - 212, GOLD, 0.18, 0.5)

    desc = ('A luxury card-game experience designed, engineered and delivered as a live, '
            'iPhone-ready preview. From the royal home to the Jackaroo table — every detail crafted for this presentation.')
    y = PH - 242
    for ln in wrap(desc, 'Inter', 10.6, 372)[:4]:
        c.saveState()
        c.setFont('Inter', 10.6)
        c.setFillColor(SOFT)
        c.drawString(60, y, ln)
        c.restoreState()
        y -= 17.5

    # focus statement box
    bx, by, bw, bh = 58, 226, 388, 78
    c.saveState()
    c.setFillColor(GOLD)
    c.setFillAlpha(0.055)
    c.roundRect(bx, by, bw, bh, 13, stroke=0, fill=1)
    c.setStrokeColor(GOLD)
    c.setStrokeAlpha(0.32)
    c.setLineWidth(0.7)
    c.roundRect(bx, by, bw, bh, 13, stroke=1, fill=0)
    c.restoreState()
    line(c, bx + 16, by + bh - 14, bx + 16, by + 14, GOLD, 0.6, 1.6)
    c.saveState()
    c.setFont('InterMed', 9.8)
    c.setFillColor(GOLD_LIGHT)
    c.drawString(bx + 28, by + bh - 24, 'Two days. Complete focus. One vision.')
    c.setFont('Inter', 9.2)
    c.setFillColor(HexColor('#D8DCE8'))
    for i, ln in enumerate([
        'Personal priorities were set aside to give this project',
        'full attention — every screen refined with care.',
    ]):
        c.drawString(bx + 28, by + bh - 40 - i * 13.5, ln)
    c.restoreState()

    # chips
    chips = ['LIVE ON HTTPS', 'IPHONE READY', '48-HOUR BUILD', 'DEMO PREVIEW']
    cx = 60
    cy = 184
    for ch in chips:
        w = text_w(ch, 'InterSemi', 7.0) + 2.0 * (len(ch) - 1) + 18
        c.saveState()
        c.setFillColor(GOLD)
        c.setFillAlpha(0.08)
        c.roundRect(cx, cy, w, 24, 8, stroke=0, fill=1)
        c.setStrokeColor(GOLD)
        c.setStrokeAlpha(0.34)
        c.setLineWidth(0.6)
        c.roundRect(cx, cy, w, 24, 8, stroke=1, fill=0)
        c.restoreState()
        draw_tracked(c, cx + 9, cy + 8.6, ch, 'InterSemi', 7.0, GOLD_LIGHT, 1.4)
        cx += w + 6

    # live URL box
    ux, uy, uw, uh = 58, 104, 388, 58
    c.saveState()
    c.setFillColor(HexColor('#0B0E18'))
    c.setFillAlpha(0.85)
    c.roundRect(ux, uy, uw, uh, 13, stroke=0, fill=1)
    c.setStrokeColor(GOLD)
    c.setStrokeAlpha(0.38)
    c.setLineWidth(0.7)
    c.roundRect(ux, uy, uw, uh, 13, stroke=1, fill=0)
    c.restoreState()
    draw_tracked(c, ux + 16, uy + uh - 20, 'LIVE PREVIEW  ·  OPEN ON IPhone SAFARI'.replace('IPhone', 'iPhone'), 'InterSemi', 7.2, GOLD, 1.6)
    c.saveState()
    c.setFont('InterBold', 12.2)
    c.setFillColor(CREAM)
    c.drawString(ux + 16, uy + 16, 'web-dist-mocha-ten.vercel.app')
    c.restoreState()
    diamond(c, ux + uw - 24, uy + 25, 4.2, GOLD, 0.95)

    draw_phone(c, '01_home.png', 532, 67, 220, 458, 1)
    # cover footer (no page number on cover)
    line(c, 58, 40, PW - 58, 40, GOLD, 0.2, 0.5)
    draw_tracked(c, 58, 25, 'NOIRVALE  ·  PRIVATE & CONFIDENTIAL', 'InterMed', 6.6, DIM, 1.4)
    c.saveState()
    c.setFont('InterMed', 6.8)
    c.setFillColor(DIM)
    c.drawRightString(PW - 58, 25, 'CURRENT BUILD: DEMO PREVIEW  ·  NO CASH VALUE')
    c.restoreState()
    diamond(c, PW / 2, 40, 2.2, GOLD, 0.55)


def draw_info_page(c, pg, page_no):
    draw_bg(c)
    draw_header_footer(c, page_no, 8)
    x = 60
    draw_tracked(c, x, 520, pg['kicker'], 'InterSemi', 8.4, GOLD, 2.4)
    y = 478
    for ln in pg['title']:
        c.saveState()
        c.setFont('Cinzel', 31)
        c.setFillColor(CREAM)
        c.drawString(x, y, ln)
        c.restoreState()
        y -= 37
    line(c, x, y + 4, x + 40, y + 4, GOLD, 0.8, 1.2)
    diamond(c, x + 51, y + 4, 3, GOLD, 0.9)
    y -= 24
    c.saveState()
    c.setFont('Inter', 10.3)
    c.setFillColor(SOFT)
    for ln in wrap(pg['desc'], 'Inter', 10.3, 372)[:6]:
        c.drawString(x, y, ln)
        y -= 17.2
    c.restoreState()
    y -= 10
    line(c, x, y + 8, x + 372, y + 8, GOLD, 0.14, 0.5)
    y -= 12
    for pt in pg['points']:
        diamond(c, x + 4, y + 3.6, 2.6, GOLD, 0.95)
        c.saveState()
        c.setFont('InterMed', 10.1)
        c.setFillColor(HexColor('#E4E7F0'))
        c.drawString(x + 16, y, pt)
        c.restoreState()
        y -= 23
    draw_phone(c, pg['img'], 532, 67, 220, 458, page_no)


def draw_closing(c):
    draw_bg(c)
    draw_header_footer(c, 8, 8)
    x = 60
    draw_tracked(c, x, 520, '07  ·  THE FULL EXPERIENCE', 'InterSemi', 8.4, GOLD, 2.4)
    y = 478
    for ln in ('Built With', 'Complete Focus'):
        c.saveState()
        c.setFont('Cinzel', 31)
        c.setFillColor(CREAM)
        c.drawString(x, y, ln)
        c.restoreState()
        y -= 37
    line(c, x, y + 4, x + 40, y + 4, GOLD, 0.8, 1.2)
    diamond(c, x + 51, y + 4, 3, GOLD, 0.9)
    y -= 24
    desc = ('In just two days, personal commitments were set aside to deliver a complete, live and iPhone-ready demonstration — '
            'from the royal home and refined lobby to the living Jackaroo table.')
    c.saveState()
    c.setFont('Inter', 10.3)
    c.setFillColor(SOFT)
    for ln in wrap(desc, 'Inter', 10.3, 372)[:5]:
        c.drawString(x, y, ln)
        y -= 17.2
    c.restoreState()
    y -= 12
    for pt in ['Global header across every page', 'Fast splash with fully preloaded artwork', 'One-time hero animation  ·  focused, calm motion']:
        diamond(c, x + 4, y + 3.6, 2.6, GOLD, 0.95)
        c.saveState()
        c.setFont('InterMed', 10.1)
        c.setFillColor(HexColor('#E4E7F0'))
        c.drawString(x + 16, y, pt)
        c.restoreState()
        y -= 22

    # closing statement box
    bx, by, bw, bh = 58, 178, 388, 76
    c.saveState()
    c.setFillColor(GOLD)
    c.setFillAlpha(0.06)
    c.roundRect(bx, by, bw, bh, 14, stroke=0, fill=1)
    c.setStrokeColor(GOLD)
    c.setStrokeAlpha(0.34)
    c.setLineWidth(0.7)
    c.roundRect(bx, by, bw, bh, 14, stroke=1, fill=0)
    c.restoreState()
    line(c, bx + 16, by + bh - 14, bx + 16, by + 14, GOLD, 0.6, 1.6)
    c.saveState()
    c.setFont('InterMed', 10.0)
    c.setFillColor(GOLD_LIGHT)
    c.drawString(bx + 28, by + bh - 24, 'Prepared with complete dedication for client review.')
    c.setFont('Inter', 9.2)
    c.setFillColor(HexColor('#D8DCE8'))
    c.drawString(bx + 28, by + bh - 40, 'Current build is a demonstration preview — sample players and')
    c.drawString(bx + 28, by + bh - 53.5, 'virtual coins only, with no cash value.')
    c.restoreState()

    # live URL pill
    ux, uy, uw, uh = 58, 104, 388, 58
    c.saveState()
    c.setFillColor(HexColor('#0B0E18'))
    c.setFillAlpha(0.85)
    c.roundRect(ux, uy, uw, uh, 13, stroke=0, fill=1)
    c.setStrokeColor(GOLD)
    c.setStrokeAlpha(0.38)
    c.setLineWidth(0.7)
    c.roundRect(ux, uy, uw, uh, 13, stroke=1, fill=0)
    c.restoreState()
    draw_tracked(c, ux + 16, uy + uh - 20, 'LIVE PREVIEW  ·  THANK YOU', 'InterSemi', 7.2, GOLD, 1.6)
    c.saveState()
    c.setFont('InterBold', 12.2)
    c.setFillColor(CREAM)
    c.drawString(ux + 16, uy + 16, 'https://web-dist-mocha-ten.vercel.app')
    c.restoreState()
    diamond(c, ux + uw - 24, uy + 25, 4.2, GOLD, 0.95)

    draw_phone(c, '08_store.png', 532, 67, 220, 458, 8)


def main():
    c = canvas.Canvas(str(OUT), pagesize=landscape(A4))
    c.setTitle('NOIRVALE — Royal Jackaroo Client Preview')
    c.setAuthor('NOIRVALE')
    c.setSubject('Private client preview of the NOIRVALE Jackaroo demo')
    draw_cover(c)
    c.showPage()
    for i, pg in enumerate(PAGES):
        draw_info_page(c, pg, i + 2)
        c.showPage()
    draw_closing(c)
    c.showPage()
    c.save()
    print('WROTE', OUT, OUT.stat().st_size)


if __name__ == '__main__':
    main()
