/** 雙章餘波連載：排下一幕、按選擇同結局組成事件。文案喺 data/story/aftermath.ts。 */
import type { GameEffect, GameEvent, LifeGameState } from '@interfaces/lifeEngine';
import { AFTERMATH_THREADS, type AftermathContext, type AftermathGain, type AftermathThread, type Pick3 } from '@data/story/aftermath';
import type { Ending } from '@data/redesign/qiandengEndings';
import type { YanmenEnding } from '@data/redesign/yanmenEndings';

/** 兩幕之間至少隔幾多個月（一般玩家每日約過三十九個月，即每日約兩幕） */
export const AFTERMATH_GAP_MONTHS = 18;
const PREFIX = 'af_', NEXT = 'af_next_month', LAST = 'af_last_thread', LETTERS: Pick3[] = ['a', 'b', 'c'];
const pickKey = (id: string) => `${PREFIX}picks_${id}`;
const readyThreads = () => AFTERMATH_THREADS.filter((t) => t.ready);

function picksOf(state: LifeGameState, id: string): string {
  return String(state.character.flags[pickKey(id)] ?? '');
}
function context(state: LifeGameState, thread: AftermathThread): AftermathContext {
  const f = state.character.flags;
  return { picks: picksOf(state, thread.id), qd: (f.qd_ending ?? 'dark') as Ending, ym: f.ym_ending as YanmenEnding | undefined, sharedBun: String(f.qd_origin ?? '')[0] !== '乙' };
}

/** 數值隨境界放大，同境界事件包一致 */
function effectsOf(g: AftermathGain | undefined, tier: number, nameOf: (npcId: string) => string | undefined): GameEffect[] {
  if (!g) return [];
  const sv = (n: number) => Math.sign(n) * Math.max(1, Math.round(Math.abs(n) * (1 + tier * 0.5)));
  return [
    ...(g.money ? [{ type: 'money' as const, amount: sv(g.money) }] : []),
    ...(g.hp ? [{ type: 'health' as const, amount: sv(g.hp) }] : []),
    ...(g.maxHp ? [{ type: 'maxHealth' as const, amount: sv(g.maxHp) }] : []),
    ...(g.maxQi ? [{ type: 'maxQi' as const, amount: sv(g.maxQi) }] : []),
    ...(g.martial ? [{ type: 'martial' as const, amount: g.martial }] : []),
    ...(g.rep ? [{ type: 'reputation' as const, amount: sv(g.rep) }] : []),
    ...(g.attr ? [{ type: 'attr' as const, delta: g.attr }] : []),
    ...(g.nature ? [{ type: 'nature' as const, delta: g.nature }] : []),
    ...(g.bond ? [{ type: 'memory' as const, npcId: g.bond[0], text: g.bond[2], affinity: g.bond[1] }] : []),
    ...(g.bond && nameOf(g.bond[0]) ? [{ type: 'narrate' as const, text: `${nameOf(g.bond[0])}記住了這件事，待你親近了幾分。` }] : []),
  ];
}

/** 指定一幕嘅事件；preview 俾輸出稿同測試用 */
export function buildAftermathEvent(state: LifeGameState, thread: AftermathThread): GameEvent | null {
  const x = context(state, thread), n = x.picks.length, scene = thread.scenes[n];
  if (!scene) return null;
  const tier = state.character.cultivation?.tier ?? 0, text = (t: string | ((x: AftermathContext) => string)) => (typeof t === 'string' ? t : t(x));
  return {
    id: `${PREFIX}${thread.id}_${n + 1}`,
    title: `${thread.name} · ${scene.title}`,
    body: text(scene.body),
    tags: ['story', 'aftermath'],
    weight: 1,
    choices: scene.choices.map((c, i) => {
      const effects = effectsOf(c.gain, tier, (id) => state.npcs?.[id]?.name), cost = effects.reduce((sum, e) => sum + (e.type === 'money' ? Math.max(0, -e.amount) : 0), 0);
      return {
        id: LETTERS[i]!, text: c.text, ...(cost ? { requirements: { minMoney: cost } } : {}),
        outcomes: [{ effects: [{ type: 'narrate', text: text(c.result) }, ...effects, { type: 'flag', key: pickKey(thread.id), value: x.picks + LETTERS[i]! }, { type: 'flag', key: LAST, value: thread.id }, { type: 'flag', key: NEXT, value: state.character.stats.monthsLived + AFTERMATH_GAP_MONTHS }] }],
      };
    }),
  };
}

/** 今個月輪到邊一幕：夠間隔、已解鎖、未完；盡量唔連住兩幕同一條故事 */
export function nextAftermathEvent(state: LifeGameState): GameEvent | null {
  const f = state.character.flags;
  if (state.character.stats.monthsLived < Number(f[NEXT] ?? 0)) return null;
  const open = readyThreads().filter((t) => (t.after === 'ym' ? f.ym_ending : f.qd_ending) && picksOf(state, t.id).length < t.scenes.length);
  if (!open.length) return null;
  // 同時最多兩條故事：開咗頭嘅先講完
  const started = open.filter((t) => picksOf(state, t.id)), pool = started.length >= 2 ? started : [...started, ...open.filter((t) => !picksOf(state, t.id)).slice(0, 2 - started.length)];
  return buildAftermathEvent(state, pool.find((t) => t.id !== f[LAST]) ?? pool[0]!);
}

/** 讀檔後由 pending id 還原事件 */
export function lookupAftermathEvent(state: LifeGameState, id: string): GameEvent | null {
  const t = AFTERMATH_THREADS.find((x) => id.startsWith(`${PREFIX}${x.id}_`));
  const ev = t ? buildAftermathEvent(state, t) : null;
  return ev?.id === id ? ev : null;
}

/** 玩家暫時走開：隔幾個月再出同一幕 */
export function deferAftermath(state: LifeGameState): string {
  state.character.flags[NEXT] = state.character.stats.monthsLived + 4;
  return '你記着這件事，過些日子再去看看。';
}

/** 結果卡標題係咪連載劇情（劇情全文要一次過出齊） */
export const isAftermathTitle = (title: string) => AFTERMATH_THREADS.some((t) => title.startsWith(`${t.name} · `));
