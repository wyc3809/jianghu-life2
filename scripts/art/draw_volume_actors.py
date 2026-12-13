"""逐卷斗笠人物動畫。由 repo 根目錄執行 python scripts/art/draw_volume_actors.py。
每行一卷，從左到右八格，人物向右，腳底 (106,143)。無需輸入圖像。
"""
import ast
import json
import math
import re
import sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path('src/fx/art')
OUT = Path('public/ink/art/martial/volumes')
OUT.mkdir(exist_ok=True)
FAMILY = {row['id']: row['family'] for row in json.loads((ROOT/'martialExpansion.json').read_text())}
FAMILY.update(re.findall(r"pose\('([^']+)', '([^']+)'", (ROOT/'martialPoses.ts').read_text()))
ROUTES = {k: ast.literal_eval(v) for k,v in re.findall(r'^  (\w+): (\[.*?\]), //', (ROOT/'volumeMotion.ts').read_text(), re.M)}

# 本門首式、架高修正、腰轉、出手角、袖擺相位。後六式跟隨逐卷墨路。
SCHOOLS = {
    'art_river_fist': ('wave', -3, -6, -11, 0),
    'art_stone_palm': ('chop', 0, 1, 2, 43),
    'art_bridge_step': ('low', 3, -5, -8, 86),
    'art_tomb_sword': ('pierce', -1, 2, 5, 129),
    'art_rain_sword': ('drop', 2, -4, -5, 172),
    'art_nine_shadow': ('hide', -2, 3, 8, 215),
    'art_cold_palm': ('snap', 1, -3, -2, 258),
    'art_moon_sword': ('moon', -3, 4, 11, 301),
    'art_silk_hand': ('sway', 0, -2, 1, 344),
    'art_thunder_blade': ('wave', 3, 5, -9, 27),
    'art_wind_chase': ('wave', -1, -1, 4, 70),
    'art_hook_silk': ('coil', 2, 6, -6, 113),
    'art_meteor_palm': ('chop', -2, 0, 7, 156),
    'art_shadow_needle': ('echo', 1, -6, -3, 199),
    'art_spear_cloud': ('rise', -3, 1, 10, 242),
    'art_staff_iron': ('cut', 0, -5, 0, 285),
    'art_whip_silk': ('drift', 3, 2, -10, 328),
    'art_bow_star': ('rise', -1, -4, 3, 11),
    'art_sand_palm': ('fan', 2, 3, -7, 54),
    'jy_ash_manual': ('wave', -2, -3, 6, 97),
    'art_heavy_halberd': ('drop', 1, 4, -4, 140),
    'qy_cloud_sword': ('moon', -3, -2, 9, 183),
    'qy_mist_step': ('return', 0, 5, -1, 226),
    'qy_piercing_needle': ('line', 3, -1, -11, 269),
    'qy_sky_intent': ('lift', -1, 6, 2, 312),
    'td_open_blade': ('chop', 2, 0, -8, 355),
    'td_wind_slash': ('sweep', -2, -6, 5, 38),
    'td_thunder_combo': ('burst', 1, 1, -5, 81),
    'td_no_return': ('cut', -3, -5, 8, 124),
    'em_soft_palm': ('moon', 0, 2, -2, 167),
    'em_silk_wrap': ('moon', 3, -4, 11, 210),
    'em_golden_palm': ('wave', -1, 3, 1, 253),
    'sl_luohan_fist': ('seal', 2, -3, -9, 296),
    'sl_weituo': ('chop', -2, 4, 4, 339),
    'wd_sword_form': ('moon', 1, -2, -6, 22),
    'wd_tai_push': ('gather', -3, 5, 7, 65),
    'wd_wuji_sword': ('sway', 0, -1, -3, 108),
    'tm_flying_needle': ('snap', 3, 6, 10, 151),
    'tm_poison_dart': ('fan', -1, 0, 0, 194),
    'tm_thousand_mech': ('line', 2, -6, -10, 237),
    'mj_blood_palm': ('wave', -2, 1, 3, 280),
    'mj_soul_drain': ('seal', 1, -5, -7, 323),
    'mj_asura_slash': ('chop', -3, 2, 6, 6),
    'hs_pine_sword': ('lift', 0, -4, -4, 49),
    'hs_cloud_step': ('drift', 3, 3, 9, 92),
    'hs_split_peak': ('chop', -1, -3, -1, 135),
    'art_drunken_fist': ('drift', 2, 4, -11, 178),
    'th_finger_flick': ('echo', -2, -2, 2, 221),
    'th_flute_sword': ('low', 1, 5, -8, 264),
    'th_falling_petals': ('moon', -3, -1, 5, 307),
    'wg_embroidery_needle': ('line', 0, 6, -5, 350),
    'wg_yin_soft_palm': ('moon', 3, 0, 8, 33),
    'art_weiqi_trap': ('bloom', -1, -6, -2, 76),
    'art_poetry_sword': ('arc', 2, 1, 11, 119),
    'art_heretic_scripture': ('echo', -2, -5, 1, 162),
    'pr_blood_lotus': ('moon', 1, 2, -9, 205),
    'pr_crimson_moon': ('moon', -3, -4, 4, 248),
    'pr_nine_chain': ('moon', 0, 3, -6, 291),
    'pr_wind_thread': ('line', 3, -3, 7, 334),
    'pr_mountain_split': ('wave', -1, 4, -3, 17),
    'pr_heaven_spear': ('climb', 2, -2, 10, 60),
    'pr_soul_lock': ('echo', -2, 5, 0, 103),
    'pr_mist_blind': ('moon', 1, -1, -10, 146),
    'pr_vajra_palm': ('wave', -3, 6, 3, 189),
    'pr_floating_blade': ('moon', 0, 0, -7, 232),
    'pr_star_fall': ('chop', 3, -6, 6, 275),
}

# 蓄勢手角、出手角、隨勢手角、腰傾、步闊、後臂角、抬腿、起手兵器角、落勢兵器角
FORMS = {
    'wave': (-58,12,30,28,58,157,0,65,5),
    'chop': (80,-32,-62,39,69,146,0,124,-39),
    'low': (-68,-21,6,48,74,188,0,-53,8),
    'line': (25,1,-10,24,64,213,0,22,0),
    'moon': (56,21,-42,13,49,222,14,135,32),
    'lift': (-58,33,65,-5,44,251,32,-65,61),
    'return': (25,26,-58,-12,43,254,16,25,-17),
    'coil': (83,-6,54,17,49,130,25,155,-21),
    'gather': (142,8,32,8,53,32,0,167,27),
    'surge': (-48,0,17,37,68,195,0,58,0),
    'drop': (92,-38,-54,43,65,133,0,112,-45),
    'dash': (-74,6,-24,52,75,189,-20,164,3),
    'split': (64,-12,-43,19,69,150,0,82,-19),
    'fan': (148,38,4,14,52,217,-16,149,42),
    'rain': (63,-22,-41,29,44,125,27,86,-37),
    'cut': (128,-27,-59,35,72,203,0,173,-31),
    'burst': (-99,29,63,-4,62,164,0,-42,34),
    'drift': (132,14,-35,0,38,232,31,151,14),
    'arc': (85,32,-18,24,55,173,-25,128,23),
    'sweep': (-68,-27,-4,49,75,147,0,-44,-12),
    'sway': (8,33,-17,-20,61,257,0,76,46),
    'hide': (170,-10,31,40,50,213,17,184,-7),
    'rise': (-84,43,63,5,47,211,-18,-57,48),
    'climb': (-34,52,74,-6,39,235,35,-12,63),
    'snap': (48,12,-39,17,47,248,0,48,5),
    'echo': (-37,17,-18,21,56,36,-14,61,4),
    'seal': (74,4,15,1,37,59,0,97,53),
    'pierce': (11,3,-12,30,71,201,0,3,0),
    'pulse': (-73,18,47,4,56,155,0,36,22),
    'bloom': (168,45,18,-9,45,142,19,175,35),
    'bead': (88,-50,-66,30,43,215,0,96,-59),
}
W,H,S = 240,160,4
def unit(deg):
    a = math.radians(deg)
    return complex(math.cos(a), math.sin(a))

def mix(a,b,t):
    return a+(b-a)*t

def joint(root,end,length,bend):
    d = end-root
    return (root+end)/2 + bend*1j*d/max(.1,abs(d))*math.sqrt(max(0,length**2-abs(d)**2/4))

class Painter:
    def __init__(self):
        self.mask = Image.new('L',(W*S,H*S))
        self.pen = ImageDraw.Draw(self.mask)

    def poly(self,*points):
        self.pen.polygon([((106+p.real)*S,(143-p.imag)*S) for p in points],255)

    def oval(self,p,w,h):
        x,y=106+p.real,143-p.imag
        self.pen.ellipse(((x-w)*S,(y-h)*S,(x+w)*S,(y+h)*S),255)

    def stroke(self,a,b,w,r):
        n=1j*(b-a)/max(.01,abs(b-a))
        self.poly(a-n*w,a+n*w,b+n*r,b-n*r)

    def plume(self,a,b,c,d,width):
        # 飛白以收尖筆鋒留出負空間，避免把整件披風畫成一塊。
        old=a
        w=width
        for i in range(1,13):
            t=i/12
            p=a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3
            r=width*(1-t**2)**.72
            self.stroke(old,p,w,r)
            if i<12:self.oval(p,r,r)
            old,w=p,r

    def cloth(self,p,length,fall,wind,w):
        a=p-length*.39-1j*(fall*.69+wind*1.55)
        b=p-length*.78-1j*(fall*.57-wind*1.94)
        end=p-length-fall*1j
        self.plume(p,a,b,end,w)
        self.plume(p,a,b+w*1.8j,end+4+w*1.6j,w*.41)
        self.plume(p,a,b-w*1.5j,end+7-w*1.1j,w*.35)

    def leg(self,hip,ankle,knee):
        self.stroke(hip,knee,9,6)
        self.oval(knee,6.4,6)
        self.stroke(knee,ankle,5.6,3.2)
        self.plume(hip-3,hip-14-10j,knee-9+6j,knee-3-2j,4.5)
        self.plume(knee-2,knee-8-2j,ankle-6+8j,ankle-1j,3)
        cuff=mix(knee,ankle,.46)
        self.poly(knee-6,knee+5,cuff+6,cuff+3-2j,cuff-6,cuff-4+3j,knee-8+3j)
        a=ankle
        self.poly(a-3+4j,a+3+4j,a+4,a+7-1.5j,a+10-2j,a+11-.5j,a+10-4j,a+8-5j,a+4-5j,a-1-4j,a-4-5j,a-3-2j)

    def arm(self,shoulder,hand,side,phase):
        elbow=joint(shoulder,hand,15,-side)
        cuff=mix(elbow,hand,.69)
        self.stroke(shoulder,elbow,6.3,5.6)
        self.oval(elbow,5.8,5.6)
        self.stroke(elbow,hand,5,2.4)
        self.stroke(elbow,cuff,6,5)
        self.poly(shoulder,elbow-7-2j,elbow-9-8j,cuff-3-8j,cuff-1-4j,cuff,elbow+4j)
        self.plume(cuff-2j,cuff-7-7j,elbow-7-5j,elbow-15+phase*1j,2.3)
        self.oval(hand,3,3)

    def head(self,neck,tilt,wind):
        f=unit(tilt)
        n=f*1j
        a=neck+7j
        self.stroke(neck-3j,a,5,5)
        self.oval(a,6,7.6)
        self.poly(a+4+4j,a+7-1j,a+6-1j,a+5-5j,a+1-6j,a-2)
        self.cloth(neck+5j,26,6,wind,2)
        self.cloth(neck+4j,21,10,wind+1,1.1)
        h=a+2*n
        self.poly(h-19*f,h-6*f+5*n,h+9*n,h+8*f+4*n,h+18*f,h+5*f-1.4*n,h-11*f-1*n)
        self.stroke(h+6*n,h+10*n-1*f,2,1)
        self.stroke(h+6*n,h+11*n+2*f,1,.1)
        self.plume(h-4*f,h-12*f-6*n,h-10*f-12*n,h-16*f-17*n,.64)

    def prop(self,kind,a,ang,phase):
        u=unit(ang)
        v=1j*u
        if kind in ('sword','blade','flute','hook'):
            self.stroke(a-10*u,a+7*u,1.25,1.45)
            self.oval(a-9*u,1.9,1.9)
            self.cloth(a-9*u,14,8,phase,1.1)
            if kind=='flute':
                self.stroke(a,a+31*u,1.6,1.3)
                return
            b=a+6*u
            self.stroke(b-5*v,b+5*v,1.5,1.15)
            if kind=='blade':
                self.poly(b+2*v,b+24*u+3*v,b+39*u+8*v,b+33*u-1*v,b+26*u-3*v,b-1.5*v)
            elif kind=='hook':
                self.stroke(b,b+30*u,1.7,1.2)
                self.poly(b+27*u,b+31*u,b+31*u+10*v,b+23*u+5*v,b+28*u+6*v)
            else:
                self.poly(b+1.8*v,b+33*u+1.1*v,b+42*u,b+33*u-1.1*v,b-1.8*v)
        elif kind in ('staff','spear','halberd'):
            b=a+36*u
            self.stroke(a-57*u,b,1.6,1.45)
            if kind=='staff':
                self.stroke(b-4*u,b+9*u,2.4,2.1)
            else:
                self.poly(b-2*u,b+4*v,b+16*u,b-4*v)
                self.cloth(b-3*u,17,5,phase,2.5)
                if kind=='halberd':
                    self.poly(b-15*u,b-14*u+12*v,b-9*u+8*v,b+5*u+10*v,b-6*u+3*v,b-7*u)
        elif kind=='bow':
            for sign in (-1,1):
                tip=a-15*u+sign*32*v
                self.plume(a,a+2*u+sign*25*v,tip-7*v*sign,tip+3*u,1.9)
                self.stroke(tip+3*u,a-27*u,.55,.62)
            self.stroke(a-29*u,a+17*u,.86,.69)
            self.poly(a+14*u+2*v,a+22*u,a+14*u-2*v)
        elif kind=='whip':
            self.stroke(a-6*u,a+12*u,1.35,1.2)
            self.plume(a+11*u,a+62*u+44*v,a+36*u-57*v,a+60*u,1.45)
        elif kind in ('finger','palm','step'):
            self.stroke(a,a+7*u,1.8,.86)
            if kind!='finger':
                self.stroke(a,a+6*u+2*v,1.45,.68)
                self.stroke(a,a+5*u-2*v,1.36,.62)
        elif kind in ('needle','dart'):
            self.stroke(a,a+14*u,1.1,.22)
            if kind=='dart':self.stroke(a,a+10*u+6*v,1.35,.3)
        elif kind=='mechanism':
            self.stroke(a-9*u,a+10*u,4,3)
            for i in (-1,0,1):self.stroke(a+2*i*v,a+16*u+3*i*v,1,.54)
        elif kind=='weiqi':
            self.stroke(a,a+5*u,1.4,1)
            self.oval(a+6*u,2,2)

def frame(kind,style,route,i):
    _,level,turn,angle,seed=style
    pre,hit,end,lean,width,free,lift,ready,finish=FORMS[route]
    effort=[.08,.54,.95,1,1,.84,.46,.09][i]
    reach=[17,20,24,27,29,28,21,16][i]
    swing=[.05,.6,1,.57,0,0,.33,.1][i]
    follow=[0,0,0,0,0,1,.62,.07][i]
    drive=[0,-.26,-.48,.34,1,.84,.34,0][i]
    arm= mix(-12,hit+angle,effort)+swing*(pre-hit)+follow*(end-hit)
    tilt=9+drive*(lean-9)+turn*effort
    spread=mix(33,width,effort)
    wind=math.sin(math.radians(seed)+i*.83)*5
    back=complex(-spread*.54,5+max(0,-lift)*effort)
    if kind in ("step","kick"):back=complex(back.real,5)
    front=complex(spread*.46,5+max(0,lift)*effort)
    if kind=='step':
        front=complex(front.real+12*max(0,drive),5+(18+hit*.24)*max(0,drive))
    if kind=='kick':
        # 踢腿式將重心移向支撐腳，提膝後才展腿。
        tilt=mix(tilt,-18+turn,effort)
        back=complex(mix(-16,-9,effort),5)
        front=complex(mix(14,21,effort),5+[0,4,24,41,0,0,24,0][i])
        if route=="fan" and i==3:front=complex(32,54)
    x=drive*6
    back=complex(max(x-42,back.real),back.imag)
    y=min(51+level-abs(tilt)*.21,*(p.imag+math.sqrt(max(36,49**2-(p.real-x)**2)) for p in (back,front)))
    hip=complex(x,y)
    if kind=='kick' and i in (4,5):
        kick={'wave':(7,-12),'sweep':(-34,-26),'coil':(13,42),'echo':(19,0),
              'fan':(38,11),'climb':(56,45),'dash':(-4,6)}
        front=hip+unit(kick[route][i-4])*47
    chest=hip+unit(90-tilt)*27
    neck=chest+unit(90-tilt)*5
    rear=chest-4
    lead=chest+4
    # 側身時收肘，讓手腕同帽沿之間留白。
    if 44<arm<136:arm=43 if arm<88 else 137
    hand=lead+unit(arm)*reach
    ang=mix(33,finish+angle*.45,effort)+swing*(ready-finish)+follow*(end-hit)*.8
    guard=mix(228,free,effort)+turn
    if 36<guard<140:guard=32 if guard<84 else 142
    other=rear+unit(guard)*mix(17,27,effort)
    if kind=='kick':
        other=rear+unit(203+turn)*reach
    if kind in ('spear','staff','halberd','bow'):
        ang=max(-36,min(52,ang*.64))
        hand=lead+unit(max(-31,min(39,arm*.6)))*reach
        other=hand-27*unit(ang)
    if kind in ('step','kick'):
        hand=lead+unit(min(43,arm+27))*reach
    if kind=="kick" and i in (4,5) and front.imag>hip.imag+20:
        hand=lead+unit(145)*reach
    # 限制長道具在格內，改握角而非壓扁角色。
    if kind in ('sword','blade','flute','hook','staff','spear','halberd','bow','whip'):
        def inside(a):
            u=unit(a)
            if kind=='bow':tips=[hand-13*u+s*32j*u for s in (-1,1)]
            elif kind=='whip':tips=[hand+61*u,hand+47*u+19j*u,hand+42*u-27j*u]
            elif kind in ('staff','spear','halberd'):tips=[hand-60*u,hand+54*u]
            else:tips=[hand+50*u,hand-11*u]
            return all(-97<t.real<130 and 2<t.imag<139 for t in tips)
        ang=next((ang+d*s for d in range(181) for s in (-1,1) if inside(ang+d*s)),ang)
        if kind in ('staff','spear','halberd','bow'):other=hand-27*unit(ang)
    p=Painter()
    p.leg(hip-3,back,joint(hip-3,back,24,1))
    p.leg(hip+3,front,joint(hip+3,front,24,1))
    p.arm(rear,other,-1,wind)
    p.stroke(hip,chest,8.8,11)
    p.oval(hip,10,9)
    p.oval(chest,10,8.4)
    p.poly(hip+7,hip+14-15j,hip+4-12j,hip-5-17j,hip-19-22j,hip-8)
    gust=effort*11+max(0,drive)*5
    p.cloth(hip,42+gust,max(8,min(y-6,31-gust)),wind,7.8)
    p.cloth(hip+4j,35+gust,min(y-4,36-gust*.55),-wind,5.2)
    p.cloth(hip+9j,47+gust,14-gust*.47,-wind,3.6)
    p.cloth(neck-4j,41+gust,23-gust*.81,wind,5.3)
    p.cloth(neck-3j,34+gust,8-gust*.8,wind+4,2)
    p.head(neck,-5-tilt*.32+turn*.4,wind)
    p.arm(lead,hand,1,wind)
    p.prop(kind,hand,ang,wind)
    mask=p.mask.resize((W,H),Image.Resampling.LANCZOS)
    return mask,front if kind in ("kick","step") else hand

def build(art):
    style=SCHOOLS[art]
    family=FAMILY[art]
    atlas=Image.new('L',(8*W,7*H))
    grips=[]
    rows=[style[0],*ROUTES[art]]
    assert len(set(rows))==7, art
    for v,route in enumerate(rows):
        anchors=[]
        for i in range(8):
            mask,hand=frame(family,style,route,i)
            bounds=mask.point(lambda x:255 if x>=80 else 0).getbbox()
            if bounds[0]<2 or bounds[1]<2 or bounds[2]>W-2 or bounds[3]!=143:
                raise ValueError((art,v,i,bounds))
            atlas.paste(mask,(W*i,H*v))
            anchors.append([round(hand.real,1),round(hand.imag,1)])
        grips.append(anchors)
    ink=Image.new('RGBA',atlas.size,(17,17,23,255))
    ink.putalpha(atlas)
    ink.save(OUT/(art+'.webp'),lossless=True,method=3)
    return grips

if __name__=='__main__':
    assert ROUTES.keys()==SCHOOLS.keys()
    anchors={art:build(art) for art in (sys.argv[1:] or SCHOOLS)}
    if not sys.argv[1:]:
        (ROOT/'volumeGrips.json').write_text(json.dumps(anchors,separators=(',',':'))+'\n')
