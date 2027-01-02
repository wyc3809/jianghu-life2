/**
 * 三派三十六門武學名冊（玩家定 2026-12-27）：重質不重量。
 * - 每派十二門：銀 4、金 3、玉 3、鑽 2。江湖秘笈只出銀金，珍本奇功只出玉鑽。
 * - 其餘武學收起：資料仍留喺 content/martial，舊存檔同事件用到舊 id 就按 RETIRED_ARTS 轉成保留武學。
 *   想重開某門，將佢由 RETIRED_ARTS 移返入 ART_ROSTER 即可。
 * 特色數目：銀 1、金 2、玉 3、鑽 3＋獨門絕技（tests/art_roster.test.ts 逐門核對）。
 */
export type RosterGrade = 'silver' | 'gold' | 'jade' | 'diamond';
export type RosterSchool = 'xueren' | 'jingang' | 'qingling';

export interface RosterEntry {
  school: RosterSchool;
  grade: RosterGrade;
  /** 內功、輕功：一句講明有咩用（詳情第一句） */
  use?: string;
  /** 鑽品：獨門絕技名（對應嘅效果欄見 data/skills/artTraits.ts ULTIMATE_KEYS） */
  ultimate?: string;
}

const s = (school: RosterSchool, grade: RosterGrade, extra: Omit<RosterEntry, 'school' | 'grade'> = {}): RosterEntry => ({ school, grade, ...extra });

export const ART_ROSTER: Readonly<Record<string, RosterEntry>> = {
  // 修羅血戰道（攻）
  art_river_fist: s('xueren', 'silver'),
  art_thunder_blade: s('xueren', 'silver'),
  art_spear_cloud: s('xueren', 'silver'),
  qg_swallow_turn: s('xueren', 'silver', { use: '搶先：趁對手未受重傷時出手更重，亦較難被打中。' }),
  td_wind_slash: s('xueren', 'gold'),
  hs_split_peak: s('xueren', 'gold'),
  mj_devil_breath: s('xueren', 'gold', { use: '催勁：出手更重，受擊時反震對手。' }),
  td_no_return: s('xueren', 'jade'),
  mj_asura_slash: s('xueren', 'jade'),
  tm_poison_dart: s('xueren', 'jade'),
  pr_blood_lotus: s('xueren', 'diamond', { ultimate: '血蓮綻' }),
  pr_blood_sea: s('xueren', 'diamond', { use: '以血養戰：氣血越低越強，命中即回血，垂危時還能翻身。', ultimate: '血海不枯' }),
  // 不動金剛（守）
  sl_luohan_fist: s('jingang', 'silver'),
  art_cold_palm: s('jingang', 'silver'),
  基礎吐納: s('jingang', 'silver', { use: '養內力：連場出招也不易枯竭。' }),
  qg_wall_cat: s('jingang', 'silver', { use: '護身：開場先有一層護體，亦較難被打中。' }),
  wd_tai_push: s('jingang', 'gold'),
  sl_weituo: s('jingang', 'gold'),
  em_silk_wrap: s('jingang', 'gold'),
  sl_iron_shirt: s('jingang', 'jade', { use: '捱打：氣血厚、受傷輕，打你的人自己也痛。' }),
  sl_yijin: s('jingang', 'jade', { use: '均衡：攻、守、內力一併提升，哪一派都合用。' }),
  em_golden_palm: s('jingang', 'jade'),
  pr_vajra_palm: s('jingang', 'diamond', { ultimate: '金鐘震嶽' }),
  pr_diamond_body: s('jingang', 'diamond', { use: '久戰不倒：每回合自行回血，反震更強，開場即有金身。', ultimate: '金身不壞' }),
  // 逍遙遊（身法）
  art_rain_sword: s('qingling', 'silver'),
  art_bow_star: s('qingling', 'silver'),
  art_void_breath: s('qingling', 'silver', { use: '養內力：內力深厚，恢復也快。' }),
  qg_snow_track: s('qingling', 'silver', { use: '閃避：對手更容易打空。' }),
  tm_shadow_step: s('qingling', 'gold', { use: '搶攻：趁對手未受重傷時出手更重，出手更準、更易中要害。' }),
  th_flute_sword: s('qingling', 'gold'),
  wg_silent_step: s('qingling', 'gold', { use: '反擊：閃過一招即回內力，下一擊更重。' }),
  wd_wuji_sword: s('qingling', 'jade'),
  qy_sky_intent: s('qingling', 'jade'),
  th_qimen_array: s('qingling', 'jade', { use: '靈動：閃得開、打得準，內力源源不絕。' }),
  pr_star_fall: s('qingling', 'diamond', { ultimate: '流星趕月' }),
  pr_cloud_step: s('qingling', 'diamond', { use: '來去無蹤：開場四擊必定閃開，閃過即反擊。', ultimate: '踏雲無跡' }),
};

/** 收起嘅武學 → 保留武學（同類：外功對外功、內功對內功、輕功對輕功） */
export const RETIRED_ARTS: Readonly<Record<string, string>> = {
  // 銀・外功
  art_stone_palm: 'art_river_fist', art_silk_hand: 'art_river_fist', mj_blood_palm: 'art_river_fist', art_heretic_scripture: 'art_river_fist',
  art_hook_silk: 'art_thunder_blade', td_open_blade: 'art_thunder_blade', art_heavy_halberd: 'art_spear_cloud',
  art_tomb_sword: 'art_rain_sword', art_moon_sword: 'art_rain_sword', qy_cloud_sword: 'art_rain_sword',
  wd_sword_form: 'art_rain_sword', hs_pine_sword: 'art_rain_sword', art_poetry_sword: 'art_rain_sword',
  art_bridge_step: 'art_bow_star', art_wind_chase: 'art_bow_star', art_shadow_needle: 'art_bow_star',
  tm_flying_needle: 'art_bow_star', th_finger_flick: 'art_bow_star', wg_embroidery_needle: 'art_bow_star',
  art_nine_shadow: 'art_cold_palm', art_meteor_palm: 'art_cold_palm', art_whip_silk: 'art_cold_palm',
  art_sand_palm: 'art_cold_palm', jy_ash_manual: 'art_cold_palm', art_weiqi_trap: 'art_cold_palm',
  art_staff_iron: 'sl_luohan_fist', em_soft_palm: 'sl_luohan_fist', art_drunken_fist: 'sl_luohan_fist',
  // 銀・內功
  art_tiger_breath: 'mj_devil_breath', art_iron_body: 'sl_iron_shirt', art_buddha_heart: 'sl_iron_shirt',
  art_lake_breath: 'art_void_breath', art_spring_well: 'art_void_breath', art_mirror_breath: 'art_void_breath',
  art_guqin_song: 'art_void_breath', art_dao_breath: 'art_void_breath',
  // 銀・輕功
  qg_feiyan: 'qg_swallow_turn', qg_reed_drift: 'qg_swallow_turn', qg_broken_bridge: 'qg_wall_cat',
  qg_canopy_void: 'qg_snow_track', qg_lotus_steps: 'qg_snow_track', art_ink_illusion: 'qg_snow_track',
  // 金
  qy_mist_step: 'th_flute_sword', hs_cloud_step: 'th_flute_sword',
  // 玉
  qy_piercing_needle: 'tm_poison_dart', td_thunder_combo: 'td_no_return', mj_soul_drain: 'mj_asura_slash',
  tm_thousand_mech: 'wd_wuji_sword', th_falling_petals: 'qy_sky_intent', wg_yin_soft_palm: 'em_golden_palm',
  em_heart_breath: 'sl_yijin', hs_yue_breath: 'sl_yijin', wg_root_severed_creed: 'sl_yijin', wd_pure_yang: 'th_qimen_array',
  // 鑽
  pr_crimson_moon: 'pr_blood_lotus', pr_mountain_split: 'pr_blood_lotus', pr_heaven_spear: 'pr_blood_lotus',
  pr_soul_lock: 'pr_vajra_palm', pr_mist_blind: 'pr_vajra_palm',
  pr_nine_chain: 'pr_star_fall', pr_wind_thread: 'pr_star_fall', pr_floating_blade: 'pr_star_fall',
  pr_thunder_heart: 'pr_blood_sea', pr_seal_meridian: 'pr_diamond_body', pr_void_breath: 'pr_diamond_body',
  pr_shadow_flash: 'pr_cloud_step', pr_tide_step: 'pr_cloud_step',
};

export const isRetiredArt = (id: string): boolean => Object.hasOwn(RETIRED_ARTS, id);

/** 轉換存檔時重複嘅藏卷每份折幾多書頁（按品階；舊版重複本一律 20 頁） */
export const RETIRED_DUPLICATE_PAGES: Record<RosterGrade, number> = { silver: 20, gold: 40, jade: 80, diamond: 160 };
