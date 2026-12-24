/**
 * 劇情匯出／比對。
 *   匯出：vite-node scripts/exportStory.mts            → production/story-export/*.md
 *   比對：vite-node scripts/exportStory.mts --diff <改過嘅資料夾>
 *        讀返玩家改過嘅檔，同現時遊戲文字逐段比較，列出有改動嘅【編號】。
 * 格式：一行以【編號】開頭即一段新文字，直到下一個【編號】或 # 標題為止。
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import * as QD from '../core/life/qiandeng';
import * as YM from '../core/life/yanmen';
import { memories } from '../core/life/qiandengOrigin';
import { listArcDefs } from '../core/life/arcs';
import { YM_ENDING_NAME } from '../data/redesign/yanmenEndings';
import { lookupEventBody } from '../data/events/eventBodies';
import { NATURE_ARC_EVENTS } from '../data/events/natureArcs';
import { PLAYABILITY_EVENTS } from '../data/events/playabilityPack';
import { LANTERN_STORY_EVENTS } from '../core/life/lanternStory';
import { ORDINARY_EVENTS } from '../data/events/ordinary';
import { EVENT_CATALOG } from '../data/events/catalog';
import { INJURY_CURE_EVENTS } from '../data/events/injuryCures';
import { SECRET_ART_EVENTS } from '../data/events/secretArts';
import { BOSS_ENCOUNTER_EVENTS } from '../data/events/bossEncounters';
import { PRACTICE_WANDER_EVENTS } from '../data/events/practiceWander';
import { JIANGHU_EXTRA_EVENTS } from '../data/events/jianghuExtra100';
import { ROAD_ENCOUNTER_EVENTS } from '../data/events/roadEncounters';
import { JINYONG_SPECIAL_EVENTS, JINYONG_ORDINARY_EVENTS } from '../data/events/jinyongTropes';
import { RANDOM_PACK_EVENTS } from '../core/life/packAdapter';
import { REALM_PACK_EVENTS } from '../data/events/realmPack';
import { lookupNarrateOverride } from '../data/events/narrateOverrides';

type Doc = string[];
const block = (d: Doc, id: string, text: string) => d.push(`【${id}】${text.trim()}`, '');
const HOW = [
  '> **點樣改**：只改每個【編號】後面嘅字。【編號】本身唔好改、唔好刪。',
  '> 一段可以有幾行，空行會保留。想刪走一段，留空就得（【編號】要留低）。',
  '> 「{線索}」呢類大括號係遊戲自動填入嘅位置，請保留。以 ※ 開頭嘅係說明，唔使改。',
  '',
];

function chapter(title: string, pages: QD.StoryPage[], labels: string[], key: string, extra: (d: Doc, p: number) => void, truth: Record<string, { body: string; choice: Record<QD.Answer, [string, string]> }>, endingName: Record<string, string>, outro: Record<string, string>, clues: [number, QD.Answer, string][], choiceIndex: (p: number) => number): Doc {
  const d: Doc = [`# ${title}`, '', ...HOW];
  pages.forEach((pg, p) => {
    d.push(`## ${labels[p]}〈${pg.title}〉`, '');
    block(d, `${key}.${p}.標題`, pg.title);
    if (p === 17) {
      d.push('※ 第十三幕按前面揀中幾多條線索，分三個結局；{線索} 會換成下面「線索句」揀中嗰幾句。', '');
      for (const [e, t] of Object.entries(truth)) {
        d.push(`### 結局：${endingName[e]}`, '');
        block(d, `${key}.真相.${e}.正文`, t.body.replace('{clues}', '{線索}'));
        for (const a of ['甲', '乙'] as const) {
          block(d, `${key}.真相.${e}.${a}.選項`, t.choice[a][0]);
          block(d, `${key}.真相.${e}.${a}.回應`, t.choice[a][1]);
        }
      }
      d.push('### 線索句（前面揀對先會講）', '');
      clues.forEach(([i, a, line]) => {
        const at = pages.findIndex((_, q) => pages[q].choice && choiceIndex(q) === i);
        d.push(`※ ${labels[at]}〈${pages[at].title}〉揀${a}`);
        block(d, `${key}.線索.${i}${a}`, line);
      });
      return;
    }
    if (pg.body) block(d, `${key}.${p}.正文`, pg.body);
    extra(d, p);
    if (pg.choice) for (const a of ['甲', '乙'] as const) {
      block(d, `${key}.${p}.${a}.選項`, pg.choice[a][0]);
      block(d, `${key}.${p}.${a}.回應`, pg.choice[a][1]);
    }
    if (p === pages.length - 1) {
      d.push('### 終幕最後一句（按結局）', '');
      for (const [e, t] of Object.entries(outro)) { d.push(`※ ${endingName[e]}`); block(d, `${key}.結尾.${e}`, t); }
    }
  });
  return d;
}

/** 第一章：storyText 入面按前文改寫／加句嘅位置 */
function qdExtra(d: Doc, p: number) {
  const base = QD.chapterOne[p].body;
  const variant = (answers: string, note: string, id: string) => {
    const t = QD.storyText(p, answers);
    if (t === base) return;
    const add = t.startsWith(base) ? t.slice(base.length) : t.endsWith(base) ? t.slice(0, t.length - base.length) : t;
    d.push(`※ ${note}`);
    block(d, `qd.${p}.${id}`, add);
  };
  const at = (i: number, a: string) => ' '.repeat(i) + a;
  if (p === 8) variant(at(0, '乙'), '若〈五十兩銀子〉揀乙：整段正文換成', '正文改寫.0乙');
  if (p === 11) { variant(at(5, '乙'), '若〈針腳有異〉揀乙：正文後加', '加句.5乙'); variant(at(6, '甲'), '若〈柴房夜雨〉揀甲：正文後加', '加句.6甲'); }
  if (p === 14) variant(at(6, '乙'), '若〈柴房夜雨〉揀乙：正文後加', '加句.6乙');
  if (p === 15) variant(at(9, '乙'), '若〈故人未死 · 雁門〉揀乙：正文前加', '加句.9乙');
}

function ymExtra(d: Doc, p: number) {
  const st = (flags: Record<string, unknown>) => ({ character: { flags } }) as never;
  if (p === 1) for (const [e, t] of Object.entries(YM.LETTER)) { d.push(`※ 第一章結局：${QD.ENDING_NAME[e as QD.Ending]}`); block(d, `ym.1.來信.${e}`, t); }
  if (p === 8) {
    d.push('※ 正文按出身回憶第一題揀甲／乙，最後一句有兩個版本');
    block(d, 'ym.8.正文.出身甲', YM.yanmenText(8, '', st({ qd_origin: '甲' })));
    block(d, 'ym.8.正文.出身乙', YM.yanmenText(8, '', st({ qd_origin: '乙' })));
  }
  if (p === 12) {
    block(d, 'ym.12.正文', YM.yanmenText(12, '', st({ qd_ending: 'dark' })).replace(YM.HAN_GREET.dark, '{韓七招呼}'));
    for (const [e, t] of Object.entries(YM.HAN_GREET)) { d.push(`※ {韓七招呼}，第一章結局：${QD.ENDING_NAME[e as QD.Ending]}`); block(d, `ym.12.韓七招呼.${e}`, t); }
  }
  if (p === 13) {
    const add = YM.yanmenText(13, '    乙').slice(YM.chapterTwo[13].body.length);
    d.push('※ 若第五幕揀乙：正文後加'); block(d, 'ym.13.加句.4乙', add);
  }
}

function arcsDoc(): Doc {
  const d: Doc = ['# 人物小故事', '', ...HOW, '> 每段：開場 → 玩家行動（按鈕字）→ 結果 → 記憶（人物頁「記得你…」嗰句）。', ''];
  for (const a of listArcDefs()) {
    d.push(`## 〈${a.title}〉`, '');
    block(d, `arc.${a.id}.標題`, a.title);
    a.beats.forEach((b, i) => {
      d.push(`### 第${i + 1}段${b.location ? `（${b.location}）` : ''}`, '');
      block(d, `arc.${a.id}.${i + 1}.開場`, b.opening);
      block(d, `arc.${a.id}.${i + 1}.行動`, b.approach);
      block(d, `arc.${a.id}.${i + 1}.結果`, b.result);
      block(d, `arc.${a.id}.${i + 1}.記憶`, b.memory);
    });
    if (a.bondMemory) block(d, `arc.${a.id}.深交記憶`, a.bondMemory);
    if (a.severMemory) block(d, `arc.${a.id}.絕交記憶`, a.severMemory);
  }
  return d;
}

function originDoc(): Doc {
  const d: Doc = ['# 出身回憶（開新角色時三題）', '', ...HOW];
  memories.forEach((m, i) => {
    d.push(`## 第${i + 1}題`, '');
    block(d, `origin.${i}.場景`, m.scene);
    for (const a of ['甲', '乙'] as const) { block(d, `origin.${i}.${a}.選項`, m.options[a][0]); block(d, `origin.${i}.${a}.回憶`, m.options[a][1]); }
  });
  return d;
}

const EVENT_GROUPS: [string, string, any[]][] = [
  ['01', '千燈鎮故事（客棧熄燈）', LANTERN_STORY_EVENTS], ['02', '日常', ORDINARY_EVENTS], ['03', '主事件', EVENT_CATALOG],
  ['04', '江湖雜事', JIANGHU_EXTRA_EVENTS], ['05', '名場面', JINYONG_SPECIAL_EVENTS], ['06', '名場面（日常）', JINYONG_ORDINARY_EVENTS],
  ['07', '療傷', INJURY_CURE_EVENTS], ['08', '秘笈', SECRET_ART_EVENTS], ['09', '修習遊歷', PRACTICE_WANDER_EVENTS],
  ['10', '路上遭遇', ROAD_ENCOUNTER_EVENTS], ['11', '首領遭遇', BOSS_ENCOUNTER_EVENTS], ['12', '隨機事件包', RANDOM_PACK_EVENTS],
  ['13', '境界事件', REALM_PACK_EVENTS], ['14', '性情事件', NATURE_ARC_EVENTS], ['15', '雜項', PLAYABILITY_EVENTS],
];

function eventsDoc(name: string, evs: any[]): Doc {
  const d: Doc = [`# 過月事件 · ${name}（${evs.length} 個）`, '', ...HOW];
  for (const e of evs) {
    d.push(`## ${e.title}`, '');
    block(d, `ev.${e.id}.標題`, e.title);
    block(d, `ev.${e.id}.正文`, lookupEventBody(e.id) ?? e.body ?? '');
    for (const c of e.choices) {
      block(d, `ev.${e.id}.${c.id}.選項`, c.text);
      const results: string[] = c.outcomes.flatMap((o: any) => o.effects.filter((x: any) => x.type === 'narrate').map((x: any) => x.text));
      const over = lookupNarrateOverride(e.id, c.id);
      results.forEach((r, i) => block(d, `ev.${e.id}.${c.id}.結果${results.length > 1 ? i + 1 : ''}`, over ?? r));
    }
  }
  return d;
}

export function buildAll(): Record<string, Doc> {
  const files: Record<string, Doc> = {
    '00-出身回憶.md': originDoc(),
    '01-第一章-千燈.md': chapter('第一章 · 千燈', QD.chapterOne, QD.ACT_LABELS, 'qd', qdExtra, QD.TRUTH, QD.ENDING_NAME, QD.OUTRO, QD.CLUES, QD.choiceIndex),
    '02-第二章-雁門雪.md': chapter('第二章 · 雁門雪', YM.chapterTwo, YM.YM_ACT_LABELS, 'ym', ymExtra, YM.TRUTH, YM_ENDING_NAME, YM.OUTRO, YM.CLUES, YM.yanmenChoiceIndex),
    '03-人物小故事.md': arcsDoc(),
  };
  for (const [n, name, evs] of EVENT_GROUPS) files[`事件-${n}-${name.replace(/[（）]/g, '')}.md`] = eventsDoc(name, evs);
  return files;
}

/** 讀一個檔嘅【編號】→ 文字 */
export function parseBlocks(text: string): Map<string, string> {
  const out = new Map<string, string>();
  let id: string | null = null; let buf: string[] = [];
  const flush = () => { if (id) out.set(id, buf.join('\n').replace(/\n+$/, '').trim()); };
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^【([^】]+)】(.*)$/);
    if (m) { flush(); id = m[1]; buf = [m[2]]; continue; }
    if (/^#|^> |^※ /.test(line)) { flush(); id = null; buf = []; continue; }
    if (id) buf.push(line);
  }
  flush();
  return out;
}

const outDir = 'production/story-export';
const args = process.argv.slice(2);
const files = buildAll();
if (args[0] === '--diff') {
  const dir = args[1] ?? outDir;
  const current = new Map<string, string>();
  for (const doc of Object.values(files)) for (const [k, v] of parseBlocks(doc.join('\n'))) current.set(k, v);
  let changed = 0;
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    for (const [k, v] of parseBlocks(readFileSync(join(dir, f), 'utf8'))) {
      const was = current.get(k);
      if (was === undefined) { console.log(`？未知編號 ${f} 【${k}】`); continue; }
      if (was !== v) { changed++; console.log(`\n＊ ${f} 【${k}】\n  原：${was.replace(/\n/g, '⏎')}\n  新：${v.replace(/\n/g, '⏎')}`); }
    }
  }
  console.log(`\n共 ${changed} 段有改動`);
} else {
  mkdirSync(outDir, { recursive: true });
  let n = 0;
  for (const [name, doc] of Object.entries(files)) { writeFileSync(join(outDir, name), doc.join('\n')); n += doc.filter((l) => l.startsWith('【')).length; }
  console.log(`${Object.keys(files).length} 個檔，${n} 段`);
}
