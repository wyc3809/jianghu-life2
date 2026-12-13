import type { BrushScore } from './brushScore';

// 以身高為單位，向右、向上為正。三個關鍵姿勢分別係蓄勢、接觸、餘勢。
// 各門保留自己嘅圖集及筆觸，以下只編排步法、重心同墨路。
type Pose = readonly [advance: number, lift: number, lean: number];
function move(pre: Pose, hit: Pose, follow: Pose, score: BrushScore) {
  return { keys: [[0,0,0], pre, hit, follow, [0,0,0]] as Pose[], score };
}
const motions = {
  return: move([.14,0,6], [.04,.04,-4], [-.22,.08,-12], ['return',2,1,.56,-.6]),
  coil: move([-.16,.08,-12], [.04,.19,7], [.16,.04,12], ['coil',2,1,.53,5]),
  gather: move([-.19,0,-9], [.09,0,6], [.02,0,-4], ['gather',2,1.12,.47,1]),
  surge: move([-.12,.04,-5], [.14,.09,8], [.21,0,5], ['surge',3,1.25,.51,.24]),
  bead: move([.03,.16,-5], [0,0,11], [-.07,.06,-4], ['bead',1,1.11,.46,0]),
  drop: move([-.08,.39,-9], [.06,.02,13], [.08,0,8], ['fall',1,1.49,.42,0]),
  dash: move([-.23,0,9], [.15,0,10], [.27,0,-5], ['dash',3,1,.38,0]),
  split: move([0,.21,-8], [.09,0,9], [-.06,0,3], ['split',2,1,.44,.86]),
  fan: move([.08,0,-11], [.01,.12,3], [-.14,.02,9], ['fan',3,1,.51,.46]),
  rain: move([-.15,.21,-6], [.01,.29,8], [.1,.09,10], ['fall',3,.85,.58,.34]),
  cut: move([-.07,.08,-13], [.1,0,12], [.18,0,10], ['pierce',1,1.32,.35,.73]),
  burst: move([-.14,0,10], [.04,0,0], [-.12,.15,-9], ['erupt',3,1.18,.46,-.21]),
  drift: move([.04,.23,0], [.09,.17,4], [-.13,.11,-8], ['drift',3,.86,.7,.4]),
  arc: move([-.14,.14,-7], [.07,.24,9], [.2,.06,3], ['arc',2,1.09,.51,1.2]),
  sweep: move([-.15,0,12], [.05,0,14], [.16,0,-9], ['sweep',2,1.2,.45,-.8]),
  sway: move([.15,0,-10], [-.06,0,7], [.14,0,-11], ['sway',2,.96,.63,1.34]),
  hide: move([-.26,.12,-6], [.08,0,8], [-.2,0,3], ['trail',3,.98,.4,.31]),
  rise: move([-.05,0,12], [.09,.14,-6], [.15,.27,-8], ['rise',2,1.1,.45,.27]),
  climb: move([-.14,.11,4], [.04,.32,-4], [.12,.16,5], ['climb',3,.9,.57,-.9]),
  snap: move([.03,0,-12], [.12,0,10], [-.17,0,-6], ['pulse',1,1.07,.29,0]),
  echo: move([-.11,0,-5], [.12,.03,5], [-.09,.06,7], ['echo',3,.92,.58,0]),
  seal: move([.01,.1,-6], [0,0,0], [0,0,6], ['seal',1,1.2,.65,-1.32]),
  pierce: move([-.2,0,-5], [.16,0,7], [.08,0,1], ['pierce',2,1.12,.38,-.14]),
  pulse: move([0,0,9], [.06,.06,-6], [-.09,0,-6], ['pulse',2,1.22,.49,.36]),
  bloom: move([-.09,0,-4], [.02,.16,-6], [-.06,.2,6], ['bloom',3,1.11,.65,2.1]),
};
type Route = keyof typeof motions;
type Sequence = readonly [Route, Route, Route, Route, Route, Route];
// 卷一保留本門原式。以下依 volumes.json 嘅招名，逐式指定卷二至卷七。
export const VOLUME_ROUTES: Readonly<Record<string, Sequence>> = {
  art_river_fist: ['return', 'coil', 'gather', 'surge', 'drop', 'dash'], // 逆流、翻江倒海、百川歸海、怒濤拍岸、大河落日、萬里奔流
  art_stone_palm: ['split', 'fan', 'drop', 'rain', 'cut', 'burst'], // 開碑、碎玉、崩崖手、落石無聲、斷岳、石破天驚
  art_bridge_step: ['drift', 'arc', 'sweep', 'return', 'sway', 'surge'], // 殘雪、踏月、孤橋橫渡、回身掃葉、風過斷橋、橋斷水流
  art_tomb_sword: ['hide', 'rise', 'dash', 'return', 'climb', 'cut'], // 埋鋒、孤墳、問劍無名、藏鋒歸鞘、冢中龍吟、無名一劍
  art_rain_sword: ['bead', 'rain', 'dash', 'echo', 'drift', 'rise'], // 簷滴、夜雨、穿林打葉、雨打芭蕉、一蓑煙雨、雨過天青
  art_nine_shadow: ['fan', 'sway', 'dash', 'echo', 'gather', 'snap'], // 分影、化形、移形換位、鬼影重重、九幻歸一、影殺
  art_cold_palm: ['seal', 'rain', 'sweep', 'surge', 'pierce', 'burst'], // 凝冰、霜降、冰封千里、雪擁藍關、寒徹骨髓、玄冰碎
  art_moon_sword: ['rise', 'arc', 'sweep', 'drift', 'sway', 'drop'], // 撈月、望舒、月照寒江、花間弄影、邀月同醉、月落烏啼
  art_silk_hand: ['coil', 'return', 'pierce', 'seal', 'fan', 'gather'], // 纏絲、牽機、抽絲剝繭、蠶縛、千絲萬縷、作繭自縛
  art_thunder_blade: ['snap', 'pulse', 'dash', 'coil', 'drop', 'burst'], // 電閃、雷鳴、奔雷、霹靂連環、雷霆萬鈞、天雷破
  art_wind_chase: ['sweep', 'coil', 'echo', 'fan', 'climb', 'dash'], // 掃堂、旋踢、疾風連環、鴛鴦連腿、風捲殘雲、追魂奪命
  art_hook_silk: ['return', 'rise', 'seal', 'sweep', 'gather', 'pierce'], // 回鉤、倒拔、鎖喉鉤、鐵索橫江、鉤魂、千鈞一線
  art_meteor_palm: ['dash', 'arc', 'drop', 'echo', 'split', 'rain'], // 飛星、趕月、星垂平野、流星趕月、隕星、星河倒瀉
  art_shadow_needle: ['pierce', 'hide', 'seal', 'snap', 'rain', 'drop'], // 穿楊、暗渡、銀針封穴、無聲無息、漫天花雨、針落無痕
  art_spear_cloud: ['sway', 'return', 'fan', 'gather', 'pierce', 'climb'], // 游龍、回馬槍、梨花亂舞、百鳥朝鳳、一槍穿雲、龍騰九霄
  art_staff_iron: ['rise', 'drop', 'split', 'sweep', 'seal', 'snap'], // 撐天、點地、伏魔杖、橫掃千軍、鐵壁銅牆、定海神針
  art_whip_silk: ['sway', 'return', 'climb', 'sweep', 'dash', 'fan'], // 靈蛇、回鞭、捲雲、打草驚蛇、銀龍鞭、鞭影漫天
  art_bow_star: ['echo', 'pierce', 'climb', 'arc', 'drop', 'dash'], // 連珠、穿楊、射鵰、追月、落星、趕月箭
  art_sand_palm: ['drop', 'rise', 'rain', 'sweep', 'seal', 'gather'], // 沉沙、飛沙、黃沙漫天、沙海無邊、陷足、沙埋
  jy_ash_manual: ['sweep', 'drift', 'rise', 'hide', 'pulse', 'burst'], // 撥灰、餘燼、爐中火、灰中藏刃、死灰復燃、化骨揚灰
  art_heavy_halberd: ['sweep', 'split', 'pierce', 'dash', 'rise', 'arc'], // 橫戈、劈浪、戟指天下、破陣、力拔山河、方天畫戟
  qy_cloud_sword: ['drift', 'arc', 'climb', 'burst', 'rise', 'dash'], // 出岫、凌雲、青雲直上、雲開見日、白雲出岫、平步青雲
  qy_mist_step: ['drift', 'pierce', 'hide', 'bloom', 'climb', 'sway'], // 踏霧、穿雲、雲深不知、霧裡看花、騰雲、雲中漫步
  qy_piercing_needle: ['pierce', 'dash', 'burst', 'arc', 'rise', 'climb'], // 一線天、穿隙、撥雲見日、雲破月來、刺穹、直上青冥
  qy_sky_intent: ['rise', 'snap', 'sweep', 'drop', 'rain', 'climb'], // 問天、叩關、青冥浩蕩、天外飛仙、碧落、九天青冥
  td_open_blade: ['split', 'cut', 'drop', 'burst', 'dash', 'fan'], // 斷嶺、劈雲、力劈華山、開天闢地、一刀兩斷、刀山
  td_wind_slash: ['return', 'coil', 'drift', 'dash', 'arc', 'snap'], // 迴風、旋刀、風捲狂沙、破風、颶風斬、風刃無形
  td_thunder_combo: ['echo', 'surge', 'rain', 'snap', 'dash', 'drop'], // 連雷、疊浪、雷霆三疊、電光火石、奔雷連斬、九天驚雷
  td_no_return: ['hide', 'snap', 'dash', 'drop', 'return', 'split'], // 孤注、絕路、有去無回、破釜沉舟、背水一刀、刀斷人亡
  em_soft_palm: ['sway', 'surge', 'return', 'pierce', 'drift', 'rain'], // 拂柳、春風、以柔克剛、綿裡藏針、柳絮隨風、春風化雨
  em_silk_wrap: ['seal', 'return', 'sway', 'coil', 'split', 'fan'], // 纏腕、牽絲、繞指柔腸、百轉千迴、解衣、情絲萬縷
  em_golden_palm: ['pulse', 'fan', 'bloom', 'sweep', 'gather', 'rise'], // 佛光、普照、金頂佛光、雲海、萬佛朝宗、峨嵋金頂
  sl_luohan_fist: ['drop', 'rise', 'sway', 'pulse', 'echo', 'split'], // 伏虎、降龍、羅漢醉打、金剛怒目、十八羅漢、大伏魔拳
  sl_weituo: ['seal', 'drop', 'rise', 'sweep', 'gather', 'pulse'], // 護法、降魔、韋陀獻杵、橫擔降魔、定心、金剛韋陀
  wd_sword_form: ['arc', 'coil', 'return', 'gather', 'cut', 'fan'], // 抱月、回環、太極劍圈、七星聚會、真武蕩魔、神門十三
  wd_tai_push: ['return', 'sweep', 'sway', 'rise', 'hide', 'surge'], // 攬雀尾、單鞭、雲手、白鶴亮翅、倒攆猴、撥千斤
  wd_wuji_sword: ['pulse', 'split', 'fan', 'coil', 'return', 'gather'], // 混元、兩儀、四象、八卦、陰陽倒轉、無極歸元
  tm_flying_needle: ['pierce', 'drift', 'fan', 'rain', 'return', 'burst'], // 穿花、暗香、滿天星、暴雨梨花、回燕、孔雀開屏
  tm_poison_dart: ['snap', 'seal', 'echo', 'sway', 'gather', 'cut'], // 見血、封喉、七步斷魂、毒蛇吐信、附骨、斷腸
  tm_thousand_mech: ['snap', 'echo', 'fan', 'return', 'seal', 'pierce'], // 機簧、連弩、千機萬變、機關算盡、天羅地網、千機一發
  mj_blood_palm: ['return', 'snap', 'seal', 'rain', 'drift', 'surge'], // 噬血、赤手、血手印、血雨腥風、化血、血海無涯
  mj_soul_drain: ['return', 'gather', 'drift', 'coil', 'fan', 'sway'], // 吸功、奪元、化功、北冥、吸星、移脈換血
  mj_asura_slash: ['return', 'cut', 'fan', 'drop', 'coil', 'burst'], // 噬魂、斬業、修羅場、阿鼻、六道輪迴、修羅滅世
  hs_pine_sword: ['arc', 'rise', 'fan', 'surge', 'drift', 'rain'], // 迎客、古松、蒼松翠柏、松濤、風入松、勁松傲雪
  hs_cloud_step: ['rise', 'climb', 'arc', 'drop', 'sweep', 'pierce'], // 登臨、攀雲、雲臺望月、絕壁、一覽眾山、雲臺問劍
  hs_split_peak: ['cut', 'drop', 'pierce', 'rise', 'split', 'rain'], // 斷峰、裂谷、華山一線、劈山救母、獨劈華山、劍劈三峰
  art_drunken_fist: ['hide', 'return', 'sway', 'rise', 'arc', 'dash'], // 醉臥、倒酒、八仙過海、鐵拐李、曹國舅、醉打山門
  th_finger_flick: ['snap', 'drift', 'pulse', 'pierce', 'fan', 'drop'], // 彈石、流螢、彈指神通、隔空、指點江山、一指千鈞
  th_flute_sword: ['pulse', 'sweep', 'surge', 'return', 'rise', 'echo'], // 吹簫、碧海、碧海潮生、簫聲咽、鳳凰台、玉簫劍歌
  th_falling_petals: ['bloom', 'rise', 'drop', 'surge', 'split', 'drift'], // 桃花、飛花、落英神掌、桃花流水、花落人亡、春殘
  wg_embroidery_needle: ['pierce', 'bloom', 'return', 'echo', 'coil', 'snap'], // 穿線、繡花、引線、針鋒相對、繡口錦心、奪命針
  wg_yin_soft_palm: ['sway', 'drop', 'return', 'drift', 'gather', 'split'], // 陰柔、化骨、借力打力、陰風、化勁歸元、反噬其身
  art_weiqi_trap: ['fan', 'snap', 'return', 'sway', 'seal', 'gather'], // 布局、打劫、倒脫靴、大龍、收官、珍瓏殺局
  art_poetry_sword: ['rise', 'echo', 'sway', 'sweep', 'coil', 'rain'], // 起興、對仗、平仄、長歌、醉中劍、詩成泣鬼
  art_heretic_scripture: ['rise', 'return', 'split', 'pulse', 'gather', 'coil'], // 魔焰、噬心、天魔解體、魔音灌耳、萬魔歸宗、天魔亂舞
  pr_blood_lotus: ['bloom', 'drift', 'rise', 'coil', 'fan', 'burst'], // 蓮開、血瓣、紅蓮業火、千刃迴旋、血蓮綻、業火紅蓮
  pr_crimson_moon: ['arc', 'seal', 'rise', 'return', 'cut', 'rain'], // 血月、月蝕、赤月當空、飲血狂歌、月下修羅、血染蒼穹
  pr_nine_chain: ['arc', 'echo', 'gather', 'sway', 'coil', 'burst'], // 一環、雙環、連環扣、九曲、環環相扣、九連歸一
  pr_wind_thread: ['return', 'pierce', 'snap', 'climb', 'fan', 'dash'], // 引線、穿針、風過無痕、一線穿雲、千絲萬劍、穿心
  pr_mountain_split: ['pulse', 'rise', 'split', 'sweep', 'drop', 'burst'], // 撼山、崩雲、開山裂石、移山、嶽崩、天崩地裂
  pr_heaven_spear: ['burst', 'dash', 'rise', 'drop', 'pierce', 'bloom'], // 破曉、長虹、日出東方、金烏墜、貫日長虹、烈日焚天
  pr_soul_lock: ['seal', 'snap', 'gather', 'return', 'fan', 'split'], // 定魄、封神、攝魂、勾魂、三魂七魄、鎖魂奪魄
  pr_mist_blind: ['rise', 'drift', 'sway', 'seal', 'hide', 'echo'], // 起霧、迷眼、移魂大法、霧鎖江天、蹤跡全無、迷蹤幻影
  pr_vajra_palm: ['pulse', 'seal', 'drop', 'surge', 'snap', 'burst'], // 金身、不壞、金剛伏魔、般若掌、大力金剛、金剛不壞
  pr_floating_blade: ['drift', 'sway', 'rain', 'drop', 'coil', 'dash'], // 柳絮、隨風、飄雪、落花無意、絮亂、飛絮勁
  pr_star_fall: ['drop', 'rise', 'coil', 'fan', 'rain', 'split'], // 星落、摘星、斗轉星移、星羅棋布、流星雨、月墜星沉
};

export function volumeMotion(id?: string | null, volume = 1) {
  if (!id || !Number.isInteger(volume) || volume < 2 || volume > 7) return;
  return motions[VOLUME_ROUTES[id]?.[volume - 2]];
}

// 只取樣視覺，唔推進戰鬥時鐘，停頓時腳步同樣停低。
export function volumePose(motion: ReturnType<typeof volumeMotion>, time: number, contact: number, duration: number) {
  if (!motion || time <= 0 || time >= duration || contact <= 0 || duration <= contact) return { dx: 0, dy: 0, lean: 0 };
  const phase = time < contact ? 2 * time / contact : 2 + 2 * (time - contact) / (duration - contact);
  const i = Math.min(3, Math.floor(phase));
  const t = phase - i;
  const eased = t * t * (3 - 2 * t);
  const a = motion.keys[i], b = motion.keys[i + 1];
  const mix = (k: number) => a[k] + (b[k] - a[k]) * eased;
  return { dx: mix(0), dy: mix(1), lean: mix(2) };
}

// 起手用不同節拍取本門手腳幀。接觸前 20ms 起回到原時鐘，連擊與收招幀保持同步。
export function volumeFrameTime(motion: ReturnType<typeof volumeMotion>, t: number, contact: number) {
  const end = contact - .02;
  if (!motion || t <= 0 || t >= end) return t;
  const p = t / end;
  switch (motion.score[0]) {
    case 'dash': case 'pierce': case 'bead': case 'seal': return end * p ** 2.2;
    case 'rise': case 'erupt': case 'surge': return end * (1 - (1 - p) ** 2.4);
    case 'fall': case 'arc': case 'climb': return end * Math.sin(p * Math.PI / 2);
    case 'return': case 'coil': case 'sway': return end * (p + .15 * Math.sin(2 * Math.PI * p));
    case 'split': case 'gather': case 'bloom': return end * (p - .15 * Math.sin(2 * Math.PI * p));
    default: return t;
  }
}
