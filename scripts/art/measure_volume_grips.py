"""由七卷圖集量度主角手部握點，更新 src/fx/art/volumeGrips.json（特效由手出發嘅錨點）。

外來圖集冇握點資料先用。做法：去走細長兵器淨低身軀，手＝兵器同身軀相接處；空手就取身前最遠嘅手位。
用法（repo 根目錄）：python3 scripts/art/measure_volume_grips.py [--check 舊圖資料夾] id...
--check：只對照現有握點，唔寫檔。
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
GRIPS = ROOT / 'src/fx/art/volumeGrips.json'
SHEETS = ROOT / 'public/ink/art/martial/volumes'
W, H, FX, FY = 240, 160, 106, 143


def components(mask):
    """四連通分塊，回傳每塊座標。"""
    seen = np.zeros_like(mask)
    for y0, x0 in zip(*np.where(mask)):
        if seen[y0, x0]:
            continue
        stack, pts = [(y0, x0)], []
        seen[y0, x0] = True
        while stack:
            y, x = stack.pop()
            pts.append((y, x))
            for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    stack.append((ny, nx))
        yield np.array(pts)


def grip(cell, armed):
    mask = np.array(cell) > 110
    body = np.array(Image.fromarray((mask*255).astype('uint8')).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(9))) > 0
    front = np.zeros_like(mask)
    front[8:FY-42, FX-4:] = True  # 膝頭以下唔計
    if armed:
        thin = [c for c in components(mask & ~body) if len(c) > 22 and c[:, 1].max() > FX + 6 and c[:, 0].mean() < FY - 26]
        if thin:
            # 兵器係身前最長嗰條
            weapon = max(thin, key=lambda c: np.hypot(np.ptp(c[:, 0]), np.ptp(c[:, 1])))
            by, bx = np.where(body)
            d = ((weapon[:, None, 0] - by[None])**2 + (weapon[:, None, 1] - bx[None])**2).min(1)
            y, x = weapon[d <= d.min() + 9].mean(0)
            return [round(float(x - FX), 1), round(float(FY - y), 1)]
    ys, xs = np.where(mask & front)
    if not len(xs):
        return [20.0, 60.0]
    near = xs >= xs.max() - 3
    return [round(float(xs[near].mean() - FX - 2), 1), round(float(FY - ys[near].mean()), 1)]


def measure(art, folder, armed):
    sheet = Image.open(folder / f'{art}.webp').convert('RGBA').getchannel('A')
    return [[grip(sheet.crop((c*W, r*H, (c+1)*W, (r+1)*H)), armed) for c in range(8)] for r in range(7)]


if __name__ == '__main__':
    args = sys.argv[1:]
    check = args[0] == '--check'
    folder = Path(args[1]) if check else SHEETS
    ids = args[2 if check else 0:]
    catalog = {}
    for name in ('catalog', 'premium'):
        for skill in json.loads((ROOT / f'content/martial/{name}.json').read_text())['skills']:
            catalog[skill['id']] = skill.get('weaponKind') not in (None, 'hidden')
    data = json.loads(GRIPS.read_text())
    for art in ids:
        got = measure(art, folder, catalog[art])
        if check:
            err = np.hypot(*(np.array(got) - np.array(data[art])).transpose(2, 0, 1))
            print(f'{art:20} 中位 {np.median(err):.1f} 接觸格中位 {np.median(err[:, 4]):.1f} 最大 {err[:, 4].max():.1f}')
        else:
            # 差得遠時：舊點仲喺身上就保留（多數係量錯落袖口），唔喺身上就係動作改咗，用量度值；擊中同收勢兩格一律用量度值
            before = data.get(art, got)
            sheet = np.array(Image.open(folder / f'{art}.webp').convert('RGBA').getchannel('A').filter(ImageFilter.MaxFilter(5))) > 110
            def pick(r, c):
                g, b = got[r][c], before[r][c]
                if c in (4, 5) or np.hypot(g[0]-b[0], g[1]-b[1]) <= 30:
                    return g
                y, x = min(H-1, max(0, round(FY-b[1]))), min(W-1, max(0, round(FX+b[0])))
                return b if sheet[r*H+y, c*W+x] else g
            data[art] = [[pick(r, c) for c in range(8)] for r in range(7)]
            kept = sum(data[art][r][c] != got[r][c] for r in range(7) for c in range(8))
            print(f'{art:20} 更新 {56 - kept} 格，保留 {kept} 格')
    if not check:
        GRIPS.write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n')
