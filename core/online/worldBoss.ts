/**
 * 全服共鬥世界首領（2026-11-28 玩家要求；設計同單機一致，見 core/life/worldBoss.ts）。
 *
 * - 伺服器讀玩家雲端存檔，自己用 simulateWorldBossFight 計傷害；前端唔可以提交傷害。
 * - 各人境界唔同，傷害用「佔自己面對嘅首領氣血比例」累積入全服血池（WORLD_BOSS_SHARED_POOL 條命）。
 * - 每人每日三次（香港凌晨四時換日），同單機共用次數：前端收到結果後記入單機紀錄。
 * - 換週自動重置血池同名冊。血池清零＝討伐成功，有出手嘅人下週論功時多一台。
 * - CAS 交易＋操作編號收據，同門派會武一樣處理重試同連點。
 */
import { z } from 'zod';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { WORLD_BOSS_DAILY_TRIES, WORLD_BOSS_SHARED_POOL } from '@data/redesign/worldBossParams';
import { economyDay } from '../life/accountEconomy';
import { simulateWorldBossFight, worldBossFor, worldBossWeek, type WorldBossLogEntry } from '../life/worldBoss';
import { OnlineError } from './commands';

export interface WorldBossContributor {
  name: string;
  /** 累積比例（以首領一條命為單位） */
  total: number;
  best: number;
  day: string;
  tries: number;
}

export interface WorldBossWorldPayload {
  week: number;
  pool: number;
  defeated: boolean;
  contributors: Record<string, WorldBossContributor>;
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
  me: { total: number; best: number; triesLeft: number };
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

/** 新一週：重置血池同名冊 */
function rotate(world: WorldBossWorld, now: number): boolean {
  const week = worldBossWeek(now).index;
  if (world.payload.week === week) return false;
  world.payload = { week, pool: WORLD_BOSS_SHARED_POOL, defeated: false, contributors: {} };
  return true;
}

function overview(world: WorldBossWorld, user: string, now: number): WorldBossOverview {
  const p = world.payload;
  const me = p.contributors[user];
  const today = economyDay(now);
  const top = Object.values(p.contributors)
    .sort((a, b) => b.total - a.total)
    .slice(0, 10)
    .map((c) => ({ name: c.name, total: Math.round(c.total * 1000) / 1000 }));
  return {
    week: p.week,
    bossId: worldBossFor(p.week).entry.id,
    poolMax: WORLD_BOSS_SHARED_POOL,
    poolLeft: Math.max(0, p.pool),
    defeated: p.defeated,
    top,
    me: {
      total: me?.total ?? 0,
      best: me?.best ?? 0,
      triesLeft: Math.max(0, WORLD_BOSS_DAILY_TRIES - (me && me.day === today ? me.tries : 0)),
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
        : { name: life.character.name, total: prev?.total ?? 0, best: prev?.best ?? 0, day: today, tries: 0 };
      if (mine.tries >= WORLD_BOSS_DAILY_TRIES) throw new OnlineError(429, '今日挑戰次數已用完，明日再來。');
      const fight = simulateWorldBossFight(life, p.week, this.seed() >>> 0);
      mine.tries += 1;
      mine.name = life.character.name;
      mine.total += fight.ratio;
      mine.best = Math.max(mine.best, fight.ratio);
      p.contributors[user] = mine;
      if (!p.defeated) {
        p.pool -= fight.ratio;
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
