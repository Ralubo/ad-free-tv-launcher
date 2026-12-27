"""Prepares pictures for the launcher.

python tools/build_assets.py            bundled backgrounds from assets/ and the launcher icon
python tools/build_assets.py --local    your own logos and backgrounds from local/ to local/generated/

Needs the packages from tools/requirements.txt.
"""
import io
import json
import re
import sys
from pathlib import Path

import numpy as np
import resvg_py
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / 'assets' / 'backgrounds'
PUBLIC = ROOT / 'src' / 'img' / 'backgrounds'
LOCAL = ROOT / 'local'
GENERATED = LOCAL / 'generated'
TILE = (512, 288)
SCREEN = (1920, 1080)
BLUR = (480, 270)

# Word marks from SVG: ground color, width relative to the tile, optional single logo color
WORDMARKS = {
    'ps5': ('#ffffff', 0.72, None),
    'ps4': ('#0070d1', 0.72, '#ffffff'),
    'netflix': ('#000000', 0.62, '#e50914'),
    'youtube': ('#ffffff', 0.68, None),
    'spotify': ('#000000', 0.64, None),
}
# Official app icons: icon height relative to the tile height, glossy edge to trim
ICONS = {'prime': (1.05, 0.02), 'disney': (1.3, 0.01), 'hbomax': (1.1, 0.07), 'rtlplus': (1.45, 0.02),
         'zdf': (1.15, 0.07), 'dazn': (1.02, 0.02), 'wow': (1.3, 0.01), 'rakuten': (1.02, 0.02)}


def render_svg(path, width):
    svg = path.read_text(encoding='utf-8')
    tag = re.search(r'<svg[^>]*>', svg, re.S).group(0)
    box = re.search(r'viewBox="([^"]+)"', tag)
    if box:
        w, h = re.split(r'[ ,]+', box.group(1).strip())[2:4]
        fixed = re.sub(r'\s(width|height)="[^"]*"', '', tag).replace('<svg', f'<svg width="{w}" height="{h}"', 1)
        svg = svg.replace(tag, fixed)
    return Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg, width=width)))).convert('RGBA')


def wordmark_tile(name, ground, share, color):
    logo = render_svg(LOCAL / 'logos' / f'{name}.svg', round(TILE[0] * share))
    if color:
        solid = Image.new('RGBA', logo.size, color)
        solid.putalpha(logo.getchannel('A'))
        logo = solid
    tile = Image.new('RGBA', TILE, ground)
    tile.alpha_composite(logo, ((TILE[0] - logo.width) // 2, (TILE[1] - logo.height) // 2))
    return tile.convert('RGB')


def icon_tile(name, scale, trim):
    """Centers the icon and extends its own background to the edges of the tile."""
    icon = Image.open(LOCAL / 'icons' / f'{name}.png').convert('RGB')
    size = icon.width
    edge = round(size * trim)
    icon = icon.crop((edge, edge, size - edge, size - edge))
    side = round(TILE[1] * scale)
    icon = icon.resize((side, side), Image.LANCZOS)
    top = (side - TILE[1]) // 2
    art = np.asarray(icon.crop((0, top, side, top + TILE[1])), dtype=np.float32)
    left = art[:, 2:8].mean(axis=1, keepdims=True)
    right = art[:, -8:-2].mean(axis=1, keepdims=True)
    pad = TILE[0] - side
    a, b = pad // 2, pad - pad // 2
    full = np.concatenate([np.repeat(left, a, 1), art, np.repeat(right, b, 1)], axis=1)
    return Image.fromarray(full.round().clip(0, 255).astype(np.uint8))


def gradient():
    """Dark abstract gradient, own design."""
    w, h = SCREEN
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    x, y = x / w, y / h
    image = np.zeros((h, w, 3), np.float32) + np.array([9, 11, 18], np.float32)
    for cx, cy, rx, ry, angle, color in (
            (0.18, 0.95, 0.60, 0.34, -0.5, (20, 66, 92)),
            (0.86, 0.20, 0.52, 0.30, -0.7, (74, 44, 104)),
            (0.62, 0.72, 0.50, 0.18, -0.6, (28, 84, 100)),
            (0.40, 0.18, 0.46, 0.14, -0.6, (22, 34, 74))):
        dx, dy = x - cx, (y - cy) * h / w
        u = dx * np.cos(angle) - dy * np.sin(angle)
        v = dx * np.sin(angle) + dy * np.cos(angle)
        image += np.exp(-((u / rx) ** 2 + (v / ry) ** 2) * 2.2)[..., None] * np.array(color, np.float32)
    image += np.random.default_rng(7).normal(0, 1.1, (h, w, 1))
    return Image.fromarray(image.clip(0, 255).astype(np.uint8))


def save_background(image, key, out):
    image = ImageOps.fit(ImageOps.exif_transpose(image).convert('RGB'), SCREEN, Image.LANCZOS)
    image.save(out / f'{key}.jpg', quality=86, optimize=True)
    soft = image.resize(BLUR, Image.LANCZOS).filter(ImageFilter.GaussianBlur(11))
    soft.save(out / f'{key}-blur.jpg', quality=90)
    image.resize((320, 180), Image.LANCZOS).save(out / f'{key}-thumb.jpg', quality=82)


def clean(folder):
    folder.mkdir(parents=True, exist_ok=True)
    for old in folder.glob('*'):
        old.unlink()


def glass_tiles():
    """Six glass tiles, own design."""
    glass = Image.new('RGBA', (1152, 1152))
    draw = ImageDraw.Draw(glass)
    draw.rounded_rectangle((110, 330, 1042, 822), 90, fill=(255, 255, 255, 46), outline=(255, 255, 255, 120), width=6)
    for row in range(2):
        for col in range(3):
            x, y = 180 + col * 272, 400 + row * 188
            draw.rounded_rectangle((x, y, x + 248, y + 160), 36, fill=(255, 255, 255, 110 if row or col else 245))
    return glass


def save_icon(path):
    """Launcher icon: glass tiles on the dark gradient."""
    ground = Image.open(PUBLIC / 'gradient.jpg').convert('RGBA').resize((2048, 1152)).crop((600, 0, 1752, 1152))
    Image.alpha_composite(ground, glass_tiles()).convert('RGB').resize((512, 512), Image.LANCZOS).save(path)


def save_banner(path):
    """Banner for Android TV: glass tiles next to the name."""
    banner = Image.open(PUBLIC / 'gradient.jpg').convert('RGBA').resize((1280, 720))
    banner.alpha_composite(glass_tiles().crop((90, 312, 1062, 840)).resize((520, 282), Image.LANCZOS), (70, 219))
    font = ImageFont.truetype(str(ROOT / 'src' / 'fonts' / 'inter-600.woff'), 120)
    ImageDraw.Draw(banner).text((640, 360), 'Launcher', font=font, fill='#ffffff', anchor='lm')
    path.parent.mkdir(parents=True, exist_ok=True)
    banner.convert('RGB').resize((640, 360), Image.LANCZOS).save(path, optimize=True)


def save_clear_icon(path):
    """Icon for Fire TV: no ground of its own, so that the gray of Amazon fills the whole tile."""
    size, width, height, gap = 1024, 300, 196, 32
    left, right = np.array((38, 160, 190)), np.array((134, 84, 190))
    ramp = left + (right - left) * np.linspace(0, 1, size)[:, None]
    colors = Image.fromarray(np.tile(ramp.round().astype(np.uint8), (size, 1, 1)))
    shape = Image.new('L', (size, size))
    draw = ImageDraw.Draw(shape)
    for row in range(2):
        for col in range(3):
            x, y = 30 + col * (width + gap), 160 + row * (height + gap)
            draw.rounded_rectangle((x, y, x + width - 1, y + height - 1), 46, fill=255)
    colors.paste('#ffffff', (0, 0, 30 + width + gap // 2, 160 + height + gap // 2))
    icon = Image.new('RGBA', (size, size), (255, 255, 255, 0))
    icon.paste(colors, (0, 0), shape)
    font = ImageFont.truetype(str(ROOT / 'src' / 'fonts' / 'inter-600.woff'), 206)
    ImageDraw.Draw(icon).text((size / 2, 770), 'Launcher', font=font, fill='#ffffff', anchor='mm')
    icon.resize((512, 512), Image.LANCZOS).save(path, optimize=True)


def build_icons():
    icon = ROOT / 'platforms' / 'tizen-legacy' / 'icon.png'
    save_icon(icon)
    android = ROOT / 'platforms' / 'android-tv' / 'res' / 'drawable-nodpi'
    save_banner(android / 'banner.png')
    save_clear_icon(android / 'icon.png')


def build_public():
    clean(PUBLIC)
    for key, dim in (('lake', 1), ('forest', 1), ('ocean', 0.68)):
        photo = Image.open(PHOTOS / f'{key}.jpg').convert('RGB')
        save_background(photo.point(lambda v, d=dim: round(v * d)), key, PUBLIC)
    save_background(gradient(), 'gradient', PUBLIC)
    build_icons()


def build_local():
    tiles, backgrounds = GENERATED / 'tiles', GENERATED / 'backgrounds'
    clean(tiles)
    clean(backgrounds)
    for name, args in WORDMARKS.items():
        if (LOCAL / 'logos' / f'{name}.svg').exists():
            wordmark_tile(name, *args).save(tiles / f'{name}.png', optimize=True)
    if (LOCAL / 'logos' / 'ard.svg').exists():
        render_svg(LOCAL / 'logos' / 'ard.svg', TILE[0]).convert('RGB').resize(TILE).save(tiles / 'ard.png', optimize=True)
    for name, args in ICONS.items():
        if (LOCAL / 'icons' / f'{name}.png').exists():
            icon_tile(name, *args).save(tiles / f'{name}.png', optimize=True)

    entries = []
    own = sorted(p for p in (LOCAL / 'backgrounds').glob('*') if p.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp'))
    for number, path in enumerate(own, 1):
        save_background(Image.open(path), f'local-{number}', backgrounds)
        entries.append({'key': f'local-{number}', 'name': path.stem})
    (GENERATED / 'backgrounds.json').write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'{len(list(tiles.glob("*")))} logos, {len(entries)} own backgrounds')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    build_local() if '--local' in sys.argv[1:] else build_public()
