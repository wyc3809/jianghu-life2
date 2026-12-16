"""按字碼分段，輸入姓名時只下載文楷標題子集以外所需嘅字。沿用 OFL-LXGW-WenKai-TC.txt。"""
import hashlib
import sys
from pathlib import Path
from build_game_title_font import ROOT, SOURCE_SHA256, TTFont, Subsetter, Options

source = Path(sys.argv[1])
assert hashlib.sha256(source.read_bytes()).hexdigest() == SOURCE_SHA256
dest = ROOT / 'src/assets/fonts/names'
dest.mkdir(exist_ok=True)
codes = TTFont(source).getBestCmap()
rules = []
ranges = [(start, 512) for start in [0, *range(0x3400, 0xa000, 512)]]
ranges += [(start, 8192) for start in range(0x20000, 0x34000, 8192)]
for start, size in ranges:
    if not any(c in codes for c in range(start, start + size)):
        continue
    font = TTFont(source, recalcTimestamp=False)
    options = Options()
    options.name_IDs = ['*']
    subset = Subsetter(options=options)
    subset.populate(unicodes=range(start, start + size))
    subset.subset(font)
    family = 'Jianghu Names'
    names = {1: family, 2: 'Bold', 3: f'{family} {start}', 4: f'{family} Bold', 6: f'JianghuNames-{start}', 16: family, 17: 'Bold'}
    font['name'].names = [n for n in font['name'].names if n.nameID not in names]
    for key, value in names.items():
        font['name'].setName(value, key, 3, 1, 0x409)
    font.flavor = 'woff2'
    font.save(dest / f'{start:x}.woff2')
    rules.append(f"@font-face {{ font-family:'Jianghu Names'; font-weight:700; font-display:swap; src:url('./{start:x}.woff2') format('woff2'); unicode-range:U+{start:X}-{start+size-1:X}; }}")
(dest / 'names.css').write_text('\n'.join(rules) + '\n')
