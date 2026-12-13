/** 每門沿用自己嘅墨畫。重疊筆數只控制殘跡，唔代表額外命中。 */
type Path = 'surge' | 'pulse' | 'erupt' | 'arc' | 'fan' | 'fall' | 'pierce' | 'aura' |
  'trail' | 'rise' | 'seal' | 'breath' | 'ripple' | 'frost' | 'coil' | 'return' | 'drift' | 'sway' | 'bloom' | 'split' | 'gather' | 'climb' | 'echo' | 'dash' | 'sweep' | 'bead';
export type BrushScore = readonly [path: Path, strokes: number, size: number, life: number, turn: number];

export const ART_BRUSH: Readonly<Record<string, BrushScore>> = {
  'art_river_fist': ['surge', 3, 1.16, .46, 0], // 長河拳
  'sl_luohan_fist': ['pulse', 2, .83, .32, .1], // 羅漢拳
  'pr_mountain_split': ['erupt', 1, 1.64, .65, -.1], // 裂嶽神拳
  'art_stone_palm': ['erupt', 1, 1.22, .49, .12], // 裂石殘掌
  'art_wind_chase': ['arc', 1, 1.35, .44, -1.1], // 追風腿
  'tm_flying_needle': ['fan', 3, .9, .38, .1], // 唐門飛針
  'art_rain_sword': ['fall', 1, 1.39, .54, 0], // 聽雨劍意
  'pr_wind_thread': ['fan', 3, 1.13, .41, -.12], // 穿風引線劍
  'art_thunder_blade': ['fall', 1, 1.63, .48, .06], // 驚雷刀
  'art_spear_cloud': ['pierce', 1, 1.45, .46, 0], // 穿雲槍
  'art_iron_body': ['aura', 2, 1.03, .54, .08], // 鐵布衫
  'pr_diamond_body': ['aura', 3, 1.4, .67, -.14], // 金剛不壞體
  'qg_broken_bridge': ['trail', 2, .72, .43, .16], // 斷橋步
  'pr_cloud_step': ['rise', 3, 1.23, .71, -.21], // 踏雲九霄
  'art_weiqi_trap': ['seal', 1, 1.46, .62, -.14], // 珍瓏棋局
  '基礎吐納': ['breath', 1, .74, .68, 0], // 基礎吐納
  'art_bridge_step': ['trail', 2, .89, .54, -.07], // 斷橋步
  'art_tomb_sword': ['fall', 1, 1.27, .63, .35], // 無銘劍意
  'art_lake_breath': ['ripple', 2, 1.16, .72, .03], // 寒湖吐納
  'art_nine_shadow': ['trail', 3, 1.08, .55, -.31], // 九影迷踪步
  'art_cold_palm': ['frost', 1, 1.37, .72, .1], // 寒霜掌
  'art_moon_sword': ['arc', 1, 1.42, .61, -1.62], // 弄月劍法
  'art_void_breath': ['breath', 1, 1.16, .85, .26], // 空冥吐納
  'art_silk_hand': ['coil', 2, 1.01, .67, 1.71], // 柔絲手
  'art_hook_silk': ['return', 1, 1.19, .5, -1], // 鐵線鉤法
  'art_meteor_palm': ['fall', 2, 1.26, .46, -.27], // 流星掌
  'art_tiger_breath': ['pulse', 2, 1.36, .54, -.1], // 虎嘯內勁
  'art_spring_well': ['rise', 2, .94, .63, .1], // 涌泉訣
  'art_shadow_needle': ['pierce', 1, .98, .31, .04], // 無影針訣
  'qg_snow_track': ['trail', 3, .67, .48, -.12], // 踏雪無痕
  'qg_swallow_turn': ['trail', 3, 1.06, .57, .27], // 燕子三轉
  'qg_feiyan': ['rise', 1, 1.19, .55, -.42], // 飛燕功
  'qg_canopy_void': ['rise', 2, 1.06, .71, .24], // 凌虛步
  'art_staff_iron': ['erupt', 1, 1.21, .38, -.36], // 鐵杖訣
  'art_whip_silk': ['coil', 1, 1.4, .46, -2.24], // 柔絲鞭法
  'art_bow_star': ['pierce', 1, 1.42, .53, -.18], // 逐星箭意
  'qg_reed_drift': ['drift', 2, .79, .78, -.58], // 蘆花身法
  'qg_wall_cat': ['rise', 3, .73, .54, .19], // 壁虎遊牆
  'art_sand_palm': ['drift', 2, 1.19, .56, .48], // 流沙掌
  'jy_ash_manual': ['erupt', 2, .93, .4, .17], // 灰中拳
  'art_mirror_breath': ['ripple', 1, 1.38, .81, -.05], // 澄心鏡息
  'qg_lotus_steps': ['ripple', 3, .85, .65, .16], // 踏蓮步
  'art_heavy_halberd': ['fall', 1, 1.45, .49, -.42], // 開山戟意
  'qy_cloud_sword': ['rise', 1, 1.21, .56, -.43], // 青雲初劍
  'qy_mist_step': ['drift', 2, 1.1, .63, .14], // 雲中步
  'qy_piercing_needle': ['pierce', 1, 1.31, .33, -.43], // 破雲刺
  'qy_sky_intent': ['fan', 2, 1.31, .54, -.52], // 青冥劍意
  'td_open_blade': ['fall', 1, 1.36, .52, .38], // 天刀開山
  'td_wind_slash': ['arc', 1, 1.29, .34, -.77], // 裂風斬
  'td_thunder_combo': ['arc', 3, 1.06, .32, 1.2], // 雷鳴連刀
  'td_no_return': ['pierce', 1, 1.54, .4, .1], // 天刀無回
  'em_soft_palm': ['coil', 1, 1.09, .58, .86], // 峨嵋柔掌
  'em_silk_wrap': ['coil', 2, .93, .6, -1.43], // 繞指柔
  'em_golden_palm': ['surge', 2, 1.14, .58, -.24], // 金頂綿掌
  'em_heart_breath': ['breath', 2, 1.04, .68, .36], // 峨嵋心法
  'sl_weituo': ['pulse', 1, 1.23, .34, -.06], // 韋陀杖意
  'sl_iron_shirt': ['aura', 2, 1.17, .43, .12], // 鐵布衫功
  'sl_yijin': ['rise', 1, 1.14, .75, .08], // 易筋吐納
  'wd_sword_form': ['arc', 1, 1.19, .59, 1.55], // 武當劍式
  'wd_tai_push': ['coil', 2, 1.18, .61, 2.34], // 太極推手
  'wd_pure_yang': ['rise', 2, 1.26, .72, -.14], // 純陽吐納
  'wd_wuji_sword': ['coil', 2, 1.31, .65, -2.8], // 無極劍意
  'tm_shadow_step': ['trail', 2, .99, .48, -.36], // 影步
  'tm_poison_dart': ['pierce', 1, 1.1, .45, .13], // 淬毒鏢
  'tm_thousand_mech': ['fan', 3, 1.12, .38, -.08], // 千機手
  'mj_blood_palm': ['return', 1, 1.17, .62, .51], // 血影掌
  'mj_devil_breath': ['coil', 1, 1.08, .73, -1.9], // 魔息吐納
  'mj_soul_drain': ['return', 2, .91, .56, -.22], // 吸脈指
  'mj_asura_slash': ['arc', 2, 1.33, .46, -1.44], // 修羅斬
  'hs_pine_sword': ['drift', 2, 1.09, .56, -.61], // 松風劍
  'hs_cloud_step': ['rise', 3, 1.03, .59, -.22], // 雲臺步
  'hs_split_peak': ['fall', 1, 1.62, .44, -.08], // 劈岳劍
  'hs_yue_breath': ['erupt', 1, 1.12, .67, 0], // 華嶽吐納
  'art_drunken_fist': ['sway', 2, 1.09, .58, 1.04], // 醉八仙拳
  'th_finger_flick': ['pierce', 1, .87, .3, .07], // 彈指神通
  'th_flute_sword': ['pulse', 3, 1.02, .47, -.17], // 玉簫劍法
  'th_falling_petals': ['drift', 3, 1.14, .72, .73], // 落英神劍掌
  'th_qimen_array': ['seal', 2, 1.19, .76, .71], // 奇門一氣
  'wg_embroidery_needle': ['fan', 2, .92, .38, .14], // 繡花奪命針
  'wg_silent_step': ['trail', 1, .82, .36, -.1], // 無聲遁跡
  'wg_yin_soft_palm': ['return', 2, 1.06, .62, -1.08], // 陰柔化勁掌
  'wg_root_severed_creed': ['breath', 1, 1.06, .77, -.46], // 忘根訣
  'art_guqin_song': ['pulse', 3, 1.17, .53, .08], // 廣陵絕響
  'art_poetry_sword': ['sway', 1, 1.45, .56, -.76], // 詩劍風流
  'art_ink_illusion': ['trail', 3, 1.13, .7, .39], // 潑墨迷蹤
  'art_buddha_heart': ['aura', 1, 1.29, .67, .05], // 金剛不壞
  'art_dao_breath': ['coil', 1, 1.28, .79, 1.6], // 太乙玄清
  'art_heretic_scripture': ['return', 2, 1.2, .47, .43], // 天魔邪功
  'pr_blood_lotus': ['bloom', 1, 1.66, .78, 1.04], // 血蓮千刃
  'pr_crimson_moon': ['return', 1, 1.51, .65, -1.28], // 赤月飲血劍
  'pr_nine_chain': ['surge', 3, 1.25, .52, 1.1], // 九連環掌
  'pr_heaven_spear': ['pierce', 1, 1.72, .54, .04], // 貫日神槍
  'pr_soul_lock': ['seal', 1, 1.35, .67, -1.08], // 鎖魂指
  'pr_mist_blind': ['drift', 2, 1.38, .75, -.19], // 迷蹤散霧手
  'pr_vajra_palm': ['pulse', 2, 1.47, .5, 0], // 金剛不壞掌
  'pr_floating_blade': ['drift', 3, 1.13, .64, -1.06], // 飄絮刀
  'pr_star_fall': ['fall', 3, 1.43, .54, -.32], // 流星墜月
  'pr_blood_sea': ['surge', 2, 1.28, .64, .24], // 血海心經
  'pr_thunder_heart': ['pulse', 3, 1.23, .37, -.1], // 雷動心法
  'pr_seal_meridian': ['seal', 2, 1.08, .74, -.61], // 封脈真經
  'pr_void_breath': ['breath', 2, 1.33, .87, -.36], // 太虛吐納
  'pr_shadow_flash': ['trail', 3, 1.05, .38, .22], // 鬼影閃
  'pr_tide_step': ['ripple', 2, 1.31, .6, .17], // 觀潮步
};

/** 身高單位。回流沿兩人實際距離走，身法／內功一律以自己為起點。 */
export function sampleBrush(score: BrushScore, index: number, t: number, gap: number) {
  const [path, count, , , turn] = score;
  const p = 1 - (1 - t) ** 3;
  const bow = Math.sin(Math.PI * t);
  const side = index - (count - 1) / 2;
  let x = 0, y = 0, scale = .69 + p * .43, angle = turn * (p - .35);
  switch (path) {
    case 'bead': y = -.62 + .85 * t ** 2; scale = .36 + .48 * t; break;
    case 'gather': x = side * 1.4 * (1 - p); y = -side * .4 * bow; angle *= side; break;
    case 'split': x = side * p; y = side * p * .9; angle *= side; break;
    case 'climb': x = .22 * Math.sin(6*t + index); y = .44 - p * .88 + side * .16; break;
    case 'echo': x = .12 * p - index * .19; scale = .52 + .4 * Math.abs(Math.sin(6*t)); break;
    case 'dash': x = -gap * (1 - p) + .32 * p - .18 * index; y = side * .08; break;
    case 'sweep': x = -.53 + p * .96; y = .18 + bow * .17 + side * .12; break;
    case 'surge': x = -.36 + p * .54 + side * .11; y = -.09 * bow; break;
    case 'pulse': scale = .36 + p * .85; break;
    case 'erupt': y = .48 - p * .51; x = side * .22; break;
    case 'arc': x = .3 * Math.sin((p - .42) * Math.PI); y = -.26 * bow + side * .21; break;
    case 'fan': x = -.38 + .65 * p; y = side * (.09 + p * .28); angle += side * .42; break;
    case 'fall': x = side * .28 + turn * (1 - p); y = -.64 + .79 * p; break;
    case 'pierce': x = -.39 + .72 * p; y = x * turn; break;
    case 'aura': scale = .78 + .28 * bow; y = -.09 * p; break;
    case 'trail': x = -.21 * index - .25 * p; y = .37 - .08 * bow; break;
    case 'rise': y = .34 - .83 * p; x = side * .21; break;
    case 'seal': scale = 1.32 - .53 * p; angle = turn * (1 - p); break;
    case 'breath': y = .14 - .34 * t; scale = .53 + .55 * bow; break;
    case 'ripple': y = .43; scale = .32 + .92 * p; break;
    case 'frost': x = .16 * p; y = .21 - .32 * p; scale = .4 + Math.sqrt(t) * .95; break;
    case 'coil': x = side * Math.cos(angle) * .48; y = side * Math.sin(angle) * .48; break;
    case 'return': x = -gap * t; y = -.23 * bow + side * .21; scale = 1.12 - .46 * t; break;
    case 'drift': x = .23 * Math.sin(t * 5 + index * 2); y = -.32 + t * .68; break;
    case 'sway': x = .28 * Math.sin(6 * t + index * Math.PI); y = -.28 * bow; angle = turn * x * 2; break;
    case 'bloom': scale = .25 + .99 * Math.sin(t * 2.25); angle = turn * t; break;
  }
  return { x, y, scale, angle };
}

/** 未決定命中前只喺自身蓄勢，逐卷墨路縮喺自己身邊，唔提早擊中敵人。 */
export function drawGather(ctx: CanvasRenderingContext2D, image: HTMLImageElement, score: BrushScore,
  x: number, y: number, height: number, progress: number, routed = false) {
  if (progress <= 0 || progress >= 1) return;
  const [path, , size, , turn] = score;
  if (routed) {
    const count = Math.min(2, score[1]);
    for (let i = 0; i < count; i++) {
      const brush = sampleBrush(score, i * (score[1] - 1), progress, .58);
      const span = height * .72 * brush.scale;
      ctx.save();
      ctx.globalAlpha *= Math.sin(progress * Math.PI) * (count === 1 ? .63 : .43);
      ctx.translate(x + brush.x * height * .8, y + brush.y * height);
      ctx.rotate(brush.angle);
      ctx.drawImage(image, -span / 2, -span / 2, span, span);
      ctx.restore();
    }
    return;
  }
  const lift = path === 'fall' ? -.57 : path === 'erupt' ? .41 : path === 'rise' ? .31 : 0;
  const reach = path === 'fan' || path === 'pierce' ? -.46 : path === 'arc' ? -.29 : -.12;
  const t = 1 - progress;
  const span = height * Math.min(1.1, size) * (.4 + t * .52);
  ctx.save();
  ctx.globalAlpha *= Math.sin(progress * Math.PI) * .64;
  ctx.translate(x + height * (reach * t + progress * .24), y + height * lift * t);
  ctx.rotate(-turn * t);
  ctx.drawImage(image, -span / 2, -span / 2, span, span);
  ctx.restore();
}
