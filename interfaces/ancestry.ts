import { z } from 'zod';
import { wuxiaAttributeKeys, type WuxiaAttribute } from './lifeEngine';

/** 帳戶層祖蔭（跨世永久，唔跟人生存檔） */
export interface AncestryMeta {
  version: 1;
  /** 未花嘅祖蔭點 */
  points: number;
  /** 歷來總共拎過幾多（顯示用） */
  earnedTotal: number;
  lives: number;
  /** 五維天賦等級 0–5 */
  talents: Record<WuxiaAttribute, number>;
  /** 歷代學過嘅武學 id（可解鎖範圍） */
  artsSeen: string[];
  unlockedArts: string[];
  /** 下一世開局帶住嘅家傳武學 */
  familyArts: string[];
  /** 家傳欄位數（1 或 2） */
  familySlots: number;
  /** 已領過祖蔭嘅家族里程碑 id（首次先有，同一個只領一次）；舊資料冇＝空 */
  milestones?: string[];
  /** 玉石：免費同付費（測試額度）分開記帳，跨世保留 */
  jade?: { free: number; paidTest: number; /** 最後領測試額度嗰日（每日一次） */ testDay?: string };
  /** 抽卡：兩個卡池各自嘅心願同保底進度（換代保留） */
  gacha?: {
    pulls: number;
    banners: Record<string, { wish?: string; sinceWish: number; total: number }>;
    /** 各類卡池目前所選流派小冊；冇值嘅舊存檔按舊心願揀返相容小冊。 */
    selection?: Partial<Record<'jianghu' | 'zhenben', string>>;
  };
  /** 家族秘笈收藏：stars＝升階數、copies＝未處理嘅重複本 */
  /** 家族秘笈收藏；外功嘅 vols＝收咗邊幾卷（舊記錄冇 vols＝成套七卷） */
  manuals?: Record<string, { stars: number; copies: number; vols?: number[]; /** 突破重數 */ breaks?: number; /** 突破用重複冊 */ extra?: number }>;
  /** 書頁（抽取直接取得，或重複秘笈手動轉成） */
  pages?: number;
  /** 銀兩換書頁：當日日期同已換次數（每日有上限） */
  silverPages?: { day: string; count: number };
  /** 今日書頁換淬鐵次數 */
  pageIron?: { day: string; count: number };
  /** 已領過玉石嘅成就 id（帳戶首次） */
  jadeAchv?: string[];
  /** 在線奇遇（見 core/life/encounters.ts） */
  encounter?: EncounterState;
  economy?: AccountEconomy;
}

export interface AccountEconomy {
  highestTier: number;
  guides: string[];
  rewards: string[];
  totals: Record<string, number>;
  lifeKey: string;
  last: Record<string, number>;
  daily?: { day: string; selected: string[]; claimed: string[]; base: Record<string, number> };
  onlineCredited?: Record<string, number>;
  /** 伺服器補發付費玉石已入帳高水位（按來源） */
  onlinePaidCredited?: Record<string, number>;
}

export interface EncounterState {
  /** 下次可以彈奇遇嘅時間（ms） */
  nextAt: number;
  arrivalDeferred?: boolean;
  seq: number;
  done: number;
  expired: number;
  /** 彈咗出嚟、未揀 */
  offer?: { tpl: string; at: number };
  /** 已揀路線、限期進行中 */
  active?: {
    tpl: string;
    route: string;
    startAt: number;
    deadline: number;
    /** 之前幾代累積嘅進度 */
    carried: number;
    base: { lifeKey: string; value: number };
    progress: number;
    /** 「賺銀兩」考驗：上次見到嘅身上銀兩（只計增加） */
    lastMoney?: number;
  };
  /** 最近一次結果（介面提示用） */
  last?: { tpl: string; result: 'done' | 'expired'; reward?: string; vol?: number; at: number };
}

export const ancestryMetaSchema = z.object({
  version: z.literal(1),
  points: z.number().int().min(0),
  earnedTotal: z.number().int().min(0),
  lives: z.number().int().min(0),
  talents: z.record(z.enum(wuxiaAttributeKeys), z.number().int().min(0).max(10)),
  artsSeen: z.array(z.string()),
  unlockedArts: z.array(z.string()),
  familyArts: z.array(z.string()),
  familySlots: z.number().int().min(1).max(2),
  milestones: z.array(z.string()).optional(),
  jade: z.object({ free: z.number().min(0), paidTest: z.number().min(0), testDay: z.string().optional() }).optional(),
  gacha: z
    .object({
      pulls: z.number().int().min(0),
      selection: z.object({ jianghu: z.string().optional(), zhenben: z.string().optional() }).optional(),
      banners: z.record(
        z.string(),
        z.object({ wish: z.string().optional(), sinceWish: z.number().int().min(0), total: z.number().int().min(0) }),
      ),
    })
    .optional(),
  manuals: z.record(z.string(), z.object({ stars: z.number().int().min(0), copies: z.number().int().min(0), vols: z.array(z.number().int()).optional(), breaks: z.number().int().min(0).optional(), extra: z.number().int().min(0).optional() })).optional(),
  pages: z.number().int().min(0).optional(),
  silverPages: z.object({ day: z.string(), count: z.number().int().min(0) }).optional(),
  pageIron: z.object({ day: z.string(), count: z.number().int().min(0) }).optional(),
  jadeAchv: z.array(z.string()).optional(),
  economy: z.object({
    highestTier: z.number().int().min(0), guides: z.array(z.string()), rewards: z.array(z.string()),
    totals: z.record(z.string(),z.number()), lifeKey: z.string(), last: z.record(z.string(),z.number()),
    daily: z.object({ day: z.string(), selected: z.array(z.string()), claimed: z.array(z.string()), base: z.record(z.string(),z.number()) }).optional(),
    onlineCredited: z.record(z.string(),z.number()).optional(),
    onlinePaidCredited: z.record(z.string(),z.number()).optional(),
  }).optional(),
  encounter: z
    .object({
      nextAt: z.number(),
      arrivalDeferred: z.boolean().optional(),
      seq: z.number().int().min(0),
      done: z.number().int().min(0),
      expired: z.number().int().min(0),
      offer: z.object({ tpl: z.string(), at: z.number() }).optional(),
      active: z
        .object({
          tpl: z.string(),
          route: z.string(),
          startAt: z.number(),
          deadline: z.number(),
          carried: z.number().min(0),
          base: z.object({ lifeKey: z.string(), value: z.number() }),
          progress: z.number().min(0),
          lastMoney: z.number().optional(),
        })
        .optional(),
      last: z
        .object({
          tpl: z.string(),
          result: z.enum(['done', 'expired']),
          reward: z.string().optional(),
          vol: z.number().optional(),
          at: z.number(),
        })
        .optional(),
    })
    .optional(),
});
