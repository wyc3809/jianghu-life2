/**
 * 全服共鬥世界首領（2026-11-28 玩家要求；設計同單機一致，見 core/life/worldBoss.ts）。
 *
 * - 伺服器讀玩家雲端存檔，自己用 simulateWorldBossFight 計傷害；前端唔可以提交傷害。
 * - 2026-12-24 平衡檢視：全服一隻首領，血池用傷害實數；總血量跟上週出手人數同每場平均傷害調（worldBossPoolFor）。
 * - 個人論功按全服累計傷害排名（WORLD_BOSS_RANK_TIERS），換週時定案記入 payload.last。
 * - 每人每日三次（香港凌晨四時換日），同單機共用次數：前端收到結果後記入單機紀錄。
 * - 換週自動重置血池同名冊。血池清零＝討伐成功，有出手嘅人下週論功時多一台。
 * - CAS 交易＋操作編號收據，同門派會武一樣處理重試同連點。
 */
import { z } from 'zod';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { WORLD_BOSS_DAILY_TRIES, WORLD_BOSS_POOL_FILL, WORLD_BOSS_POOL_FLOOR, WORLD_BOSS_RANK_TIERS } from '@data/redesign/worldBossParams';
import { economyDay } from '../life/accountEconomy';
import { simulateWorldBossFight, worldBossFor, worldBossWeek, type WorldBossLogEntry } from '../life/worldBoss';
import { OnlineError } from './commands';

export interface WorldBossContributor {
  name: string;
  /** 本週累積傷害（實數；v2 前舊資料係比例） */
  total: number;
  best: number;
  day: string;
  tries: number;
  /** 本週出手場數 */
  fights?: number;
}

/** 上週定案：排名分級、出手人數、每場平均傷害 */
export interface WorldBossLastWeek {
  week: number;
  tiers: Record<string, number>;
  participants: number;
  perFight: number;
  defeated: boolean;
}

export interface WorldBossWorldPayload {
  /** 2＝傷害實數血池（2026-12-24） */
  v?: number;
  week: number;
  pool: number;
  poolMax?: number;
  defeated: boolean;
  contributors: Record<string, WorldBossContributor>;
  last?: WorldBossLastWeek;
}

export interface WorldBossWorld {
  revision: number;
  payload: WorldBossWorldPayload;
}

export interface WorldBossReceipt {
  user_id: string;
  request_id: string;
  input: string;
  result: unknown;
}

export interface WorldBossRepository {
  load(): Promise<WorldBossWorld>;
  profile(user: string): Promise<LifeGameState | null>;
  receipt(user: string, id: string): Promise<WorldBossReceipt | null>;
  save(world: WorldBossWorld, expected: number, receipt: WorldBossReceipt | null): Promise<boolean>;
}

export interface WorldBossOverview {
  week: number;
  bossId: string;
  poolMax: number;
  poolLeft: number;
  defeated: boolean;
  top: { name: string; total: number }[];
  /** rankTier：按目前排名預計嘅論功段（-1＝未出手）；lastWeekTier：上週定案段（冇就 undefined） */
  me: { total: number; best: number; triesLeft: number; rank?: number; rankTier?: number; lastWeekTier?: number; lastWeekShared?: boolean };
  contributors: number;
}

export interface WorldBossChallengeResult {
  overview: WorldBossOverview;
  ratio: number;
  damage: number;
  bossHp: number;
  heroDown: boolean;
  strikes: number[];
  /** 對打重播（舊收據冇呢兩欄，前端退回跳字） */
  heroMaxHp?: number;
  log?: WorldBossLogEntry[];
  /** 今次出手後全服已討伐成功（自己有份） */
  sharedWin: boolean;
}

const envelope = z.object({
  action: z.enum(['overview', 'challenge']),
  requestId: z.string().min(8).max(100).optional(),
  data: z.object({}).strict().default({}),
}).strict();

/** 按累計傷害排名定論功段：users 已由高到低排 */
export function worldBossRankTiers(users: string[]): Record<string, number> {
  const out: Record<string, number> = {};
  const n = users.length;
  users.forEach((u, i) => {
    const share = i / Math.max(1, n);
    out[u] = WORLD_BOSS_RANK_TIERS.find((t) => share < t.topShare)?.tier ?? 0;
  });
  return out;
}

function ranked(p: WorldBossWorldPayload): string[] {
  return Object.entries(p.contributors).filter(([, c]) => c.total > 0).sort((a, b) => b[1].total - a[1].total).map(([u]) => u);
}

/** 新一週總血量：上週人數 × 每場平均 × 每日次數 × 7 × 比例，唔低過保底 */
export function worldBossPoolFor(last: Pick<WorldBossLastWeek, 'participants' | 'perFight'> | undefined): number {
  if (!last || !(last.participants > 0) || !(last.perFight > 0)) return WORLD_BOSS_POOL_FLOOR;
  return Math.max(WORLD_BOSS_POOL_FLOOR, Math.round(last.participants * last.perFight * WORLD_BOSS_DAILY_TRIES * 7 * WORLD_BOSS_POOL_FILL));
}

/** 新一週：上週定案（排名分級、人數、每場平均），再重置血池同名冊 */
function rotate(world: WorldBossWorld, now: number): boolean {
  const week = worldBossWeek(now).index;
  const old = world.payload;
  if (old.week === week && old.v === 2) return false;
  if (old.week === week) {
    // 舊版本週資料（比例血池）：改用實數血池，名冊保留但歸零傷害
    world.payload = { v: 2, week, pool: WORLD_BOSS_POOL_FLOOR, poolMax: WORLD_BOSS_POOL_FLOOR, defeated: false, contributors: Object.fromEntries(Object.entries(old.contributors).map(([u, c]) => [u, { ...c, total: 0, best: 0, fights: 0 }])), last: old.last };
    return true;
  }
  const order = ranked(old);
  const fights = Object.values(old.contributors).reduce((n, c) => n + (c.fights ?? 0), 0);
  const damage = Object.values(old.contributors).reduce((n, c) => n + c.total, 0);
  const last: WorldBossLastWeek = {
    week: old.week,
    tiers: worldBossRankTiers(order),
    participants: order.length,
    perFight: old.v === 2 && fights > 0 ? damage / fights : 0,
    defeated: old.defeated,
  };
  const poolMax = worldBossPoolFor(last);
  world.payload = { v: 2, week, pool: poolMax, poolMax, defeated: false, contributors: {}, last };
  return true;
}

function overview(world: WorldBossWorld, user: string, now: number): WorldBossOverview {
  const p = world.payload;
  const me = p.contributors[user];
  const today = economyDay(now);
  const order = ranked(p);
  const top = order.slice(0, 10).map((u) => ({ name: p.contributors[u]!.name, total: Math.round(p.contributors[u]!.total) }));
  const rank = order.indexOf(user);
  const last = p.last && p.last.week === p.week - 1 ? p.last : undefined;
  const lastTier = last?.tiers[user];
  return {
    week: p.week,
    bossId: worldBossFor(p.week).entry.id,
    poolMax: p.poolMax ?? WORLD_BOSS_POOL_FLOOR,
    poolLeft: Math.max(0, p.pool),
    defeated: p.defeated,
    top,
    me: {
      total: me?.total ?? 0,
      best: me?.best ?? 0,
      triesLeft: Math.max(0, WORLD_BOSS_DAILY_TRIES - (me && me.day === today ? me.tries : 0)),
      rank: rank >= 0 ? rank + 1 : undefined,
      rankTier: rank >= 0 ? worldBossRankTiers(order)[user] : -1,
      ...(lastTier !== undefined ? { lastWeekTier: lastTier, lastWeekShared: Boolean(last?.defeated) } : {}),
    },
    contributors: Object.keys(p.contributors).length,
  };
}

export class WorldBossService {
  constructor(
    private repo: WorldBossRepository,
    private now: () => number,
    private seed: () => number,
  ) {}

  async execute(user: string, raw: unknown): Promise<WorldBossOverview | WorldBossChallengeResult> {
    const input = envelope.parse(raw);
    const mutation = input.action === 'challenge';
    if (mutation && !input.requestId) throw new OnlineError(400, '欠缺操作編號，請重新操作。');
    const signature = JSON.stringify({ action: input.action });
    for (let attempt = 0; attempt < 10; attempt++) {
      if (mutation) {
        const prior = await this.repo.receipt(user, input.requestId!);
        if (prior) {
          if (prior.input !== signature) throw new OnlineError(409, '同一操作編號不可變更內容。');
          return prior.result as WorldBossChallengeResult;
        }
      }
      const world = await this.repo.load();
      const expected = world.revision;
      const now = this.now();
      const changed = rotate(world, now);
      if (!mutation) {
        if (changed && !(await this.repo.save(world, expected, null))) continue;
        return overview(world, user, now);
      }
      const life = await this.repo.profile(user);
      if (!life || life.phase !== 'playing' || !life.character.alive) {
        throw new OnlineError(409, '請先保存目前人物，再挑戰世界首領。');
      }
      const p = world.payload;
      const today = economyDay(now);
      const prev = p.contributors[user];
      const mine: WorldBossContributor = prev && prev.day === today
        ? { ...prev }
        : { name: life.character.name, total: prev?.total ?? 0, best: prev?.best ?? 0, day: today, tries: 0, fights: prev?.fights ?? 0 };
      if (mine.tries >= WORLD_BOSS_DAILY_TRIES) throw new OnlineError(429, '今日挑戰次數已用完，明日再來。');
      const fight = simulateWorldBossFight(life, p.week, this.seed() >>> 0);
      mine.tries += 1;
      mine.name = life.character.name;
      mine.total += fight.damage;
      mine.best = Math.max(mine.best, fight.damage);
      mine.fights = (mine.fights ?? 0) + 1;
      p.contributors[user] = mine;
      if (!p.defeated) {
        p.pool -= fight.damage;
        if (p.pool <= 0) { p.pool = 0; p.defeated = true; }
      }
      const result: WorldBossChallengeResult = {
        overview: overview(world, user, now),
        ratio: fight.ratio,
        damage: fight.damage,
        bossHp: fight.bossHp,
        heroDown: fight.heroDown,
        strikes: fight.strikes,
        heroMaxHp: fight.heroMaxHp,
        log: fight.log,
        sharedWin: p.defeated,
      };
      const receipt: WorldBossReceipt = { user_id: user, request_id: input.requestId!, input: signature, result };
      if (await this.repo.save(world, expected, receipt)) return result;
    }
    throw new OnlineError(503, '首領戰況太繁忙，請用原操作重試。');
  }
}
