"""封面用字體子集（EA0.177.0）：只收封面同片頭會用到嘅字，封面唔使等成套字體。

用法：python3 scripts/art/build_title_font_subset.py（需要 fonttools、brotli）
改咗封面字句之後重跑；tests/title_fonts.test.ts 會檢查有冇漏字。
"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
SOURCES = ['InkStartScreen', 'InkOpening', 'TitleTools']
FONTS = [('Jianghu Brush TC', 400, 'parchment-brush'), ('Jianghu Wuxia Titles', 700, 'wuxia-titles')]

chars = set(map(chr, range(0x20, 0x7f)))
for name in SOURCES:
    chars |= {c for c in (ROOT / f'src/components/ink/{name}.tsx').read_text() if ord(c) > 0x7f}
rules = ['/* 由 scripts/art/build_title_font_subset.py 產生，唔好手改 */']
for family, weight, file in FONTS:
    font = TTFont(ROOT / f'src/assets/fonts/{file}.woff2')
    have = sorted(c for c in map(ord, chars) if c in font.getBestCmap())
    options = subset.Options(flavor='woff2', layout_features=['*'])
    sub = subset.Subsetter(options)
    sub.populate(unicodes=have)
    sub.subset(font)
    font.flavor = 'woff2'
    out = ROOT / f'src/assets/fonts/title-{file}.woff2'
    font.save(out)
    ranges = ','.join(f'U+{c:X}' for c in have)
    rules.append(f"@font-face {{ font-family:'{family}'; font-weight:{weight}; font-style:normal; font-display:swap; src:url('./title-{file}.woff2') format('woff2'); unicode-range:{ranges}; }}")
    print(out.name, out.stat().st_size, len(have))
(ROOT / 'src/assets/fonts/title-fonts.css').write_text('\n'.join(rules) + '\n')


def without(points):
    """整套字體嘅 unicode-range：避開封面有用、字體又冇嘅字，否則瀏覽器會為搵嗰個字落載成套字體"""
    spans, start = [], 0
    for p in sorted(points) + [0x110000]:
        if p > start:
            spans.append(f'U+{start:X}' + (f'-{p - 1:X}' if p - 1 > start else ''))
        start = p + 1
    return ','.join(spans)


for css, (family, weight, file) in zip(['src/components/ink/parchment-ui.css', 'src/styles.css'], FONTS):
    cmap = TTFont(ROOT / f'src/assets/fonts/{file}.woff2').getBestCmap()
    path = ROOT / css
    text = path.read_text()
    head, rest = text.split('font-display', 1)
    line, rest = rest.split('}', 1)
    line = line.split('unicode-range')[0].rstrip()
    path.write_text(f'{head}font-display{line}\n  unicode-range: {without([ord(c) for c in chars if ord(c) not in cmap])};\n}}{rest}')
