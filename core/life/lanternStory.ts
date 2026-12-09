import type { EventChoice, GameEffect, GameEvent, LifeGameState } from '@interfaces/lifeEngine';
import { supportMartialSlots } from './martialLoadout';

const ROUTE = 'lantern_story_route';
const DONE = 'lantern_story_done';
const DEFER = 'lantern_story_defer_until';

function choice(id: string, label: string | [text: string, mechanicsText: string], result: string, ...effects: GameEffect[]): EventChoice {
  const [text, mechanicsText] = typeof label === 'string' ? [label] : label;
  return { id, text, mechanicsText, outcomes: [{ effects: [{ type: 'narrate', text: result }, ...effects] }] };
}

function route(value: string): GameEffect {
  return { type: 'flag', key: ROUTE, value };
}

const end: GameEffect = { type: 'flag', key: DONE, value: true };
const followSilently = choice('follow_silently', '踏簷跟到渡口', '你從瓦脊跟到渡口。刀客正拿刀鞘撬倉門，沒看見提桶的人拐進右邊的小徑。你數到第三間木屋，才下地在石階劃了一道。', route('watch_end'));

const lanternStory: GameEvent[] = [
  {
    id: 'lantern_story_open', title: '客棧熄燈 · 上',
    body: '掌櫃從後門的燈罩裡抽出半張藥方，紙角沾了油。\n\n「我每晚都添油。你得閒替我看一眼，怎麼一打二更，這盞燈就滅了？」',
    choices: [
      choice('watch_door', '入夜守後門', '二更剛過，有人伸手摘下燈罩，吹了燈，把一包藥擱進門邊的空桶。桶沿有三道刀痕。你等到客棧落閂，藥還在桶裡。', route('watch')),
      choice('ask_neighbors', '白日問街坊', '賣粥婆婆把藥方轉過來，指着末尾那一筆。「梁伯寫的。他寫個『兩』字，總少一點。下回趕墟，你去石橋等，賣魚的收攤前他一定到。」', route('river')),
    ],
  },
  {
    id: 'lantern_story_watch', title: '客棧熄燈 · 下弦夜',
    body: '你認出桶沿那三道刀痕。撥開桶裡的藥包，底下還壓着一張催債帖。\n\n你剛退到巷口，上回那人就提了桶往渡口去。石階下有人橫刀等着。走石牆旁那截窄瓦簷，還能跟上。',
    choices: [
      { ...choice('stop_guard', ['下階攔刀客', '現身攔下刀客'], '你踏下石階。刀客把刀鞘往地上一擱，讓提桶的人先走。', route('watch_end')), combat: true },
      choice('leave_signal', ['用碎瓦留暗號', '在石階留下暗記'], '你照藥方背面的記號擺了兩片碎瓦。提桶的人回頭看見，朝河邊第三間木屋抬了抬下巴。', route('watch_end')),
    ],
  },
  {
    id: 'lantern_story_river', title: '客棧熄燈 · 石橋見',
    body: '梁伯用船槳抵住橋墩，把藥包往船心挪了挪。\n\n「客棧一熄燈，我就來取藥。漲水那陣，他們借倉房住，租帳一直沒清。你瞧，收租的把木梯鎖了，今晚得由淺灘上岸。」',
    choices: [
      choice('row_side_channel', ['繞淺灘送藥', '跟梁伯划入支流'], '淺灘水低，你下船推了幾步。木屋裡伸出一隻手接藥。「你們若去查租，掀開倉門底下那塊活板。名冊還在。」', route('river_end')),
      choice('copy_ledger', ['上岸查租單', '上岸查倉租簿'], '你翻出同一戶的兩張租單。舊單蓋着「已繳」，新單底下多了一行船錢。梁伯看一眼指印便道：「這是賣魚的老周。下回趕墟，我帶他來認。」', route('ledger_end')),
    ],
  },
  {
    id: 'lantern_story_watch_end', title: '客棧熄燈 · 第三間木屋',
    body: '少年把你讓進木屋，腳邊擱着兩個空藥罐。\n\n「我娘那時借的是米。昨天他們來，連抓藥的錢也算進去了。」\n\n掌櫃翻開帶來的舊帳。「借幾斗，哪天還，我記得。要問就來問我。」',
    choices: [
      choice('keep_lamp', ['請掌櫃出面對帳', '請掌櫃掛回燈火'], '掌櫃攤開帳本，街坊逐戶認了數。多收的米錢退回來那晚，他把後門的燈掛了回去，還挪出一張板凳給等藥的人坐。', end, { type: 'reputation', amount: 2 }),
      choice('shield_family', ['替少年瞞下住處', '把木屋的事留在此處'], '你幫掌櫃把藥分好，揭去那頁抄帳上的門牌。少年把藥端進裡屋，回來替你倒了碗茶。門外有人經過，他等腳步走遠才開口道謝。', end),
    ],
  },
  {
    id: 'lantern_story_river_end', title: '客棧熄燈 · 渡口收帳',
    body: '木梯還鎖着。梁伯帶來倉門下那本名冊，靠在欄杆上一戶戶翻。\n\n「船錢我收過一回，這兒有指印。你們後來又交給了誰？」橋頭幾個人把各自的收據攤開。',
    choices: [
      choice('open_ledger', '當眾逐筆對帳', '你和梁伯當眾對清兩邊的帳。欠租的另立字據，多收的銀子退回各戶。人散到一半，掌櫃帶孩子們抬來木梯，梁伯在下面接住。', end, { type: 'reputation', amount: 2 }),
      choice('take_receipts', '帶租單去見碼頭管事', '管事認出租單上的私印，當面收回鑰匙。第二日，渡口的木梯放回去了。梁伯第一趟船只載了兩包藥。', end),
    ],
  },
];

export const LANTERN_STORY_EVENTS = lanternStory.map(event => ({ ...event, tags: ['town_lantern'] }));

/** 有身法修習經驗時，第二幕的安全選項改為沿屋簷跟蹤。 */
export function adaptLanternStory(state: LifeGameState, event: GameEvent): GameEvent {
  const c = state.character;
  if (event.id === 'lantern_story_river_end' && c.flags[ROUTE] === 'ledger_end') {
    return {
      ...event,
      body: '老周放下魚簍，伸拇指對着租單比了比。「這兩個都是我的。第一趟我付了，第二回他說要補，我又掏了一次。」\n\n梁伯把兩張單壓在石欄上。對岸管事正挨船點貨。',
    };
  }
  if (event.id !== 'lantern_story_watch') return event;
  const skill = supportMartialSlots(c).qinggong;
  if (!skill || ((c.skillRanks?.[skill] ?? 0) < 1 && Number(c.flags.footwork_practice_actions ?? 0) < 3)) return event;
  return { ...event, choices: [event.choices[0]!, followSilently] };
}

/** 按已有抉擇排下一幕；同一世只完成一遍。 */
export function nextLanternStoryId(state: LifeGameState): string | null {
  const flags = state.character.flags;
  const month = state.character.stats.monthsLived;
  if (flags[DONE] || month < 3 || month < Number(flags[DEFER] ?? 0)) return null;
  if (flags.newbie_active && !flags.newbie_done && !flags.coach_done) return null;
  switch (flags[ROUTE]) {
    case 'watch': return 'lantern_story_watch';
    case 'river': return 'lantern_story_river';
    case 'watch_end': return 'lantern_story_watch_end';
    case 'ledger_end':
    case 'river_end': return 'lantern_story_river_end';
    default: return 'lantern_story_open';
  }
}

/** 暫緩時留一個月空檔，已選的路線仍然記住。 */
export function deferLanternStory(state: LifeGameState): string {
  state.character.flags[DEFER] = state.character.stats.monthsLived + 2;
  return '你把這事記下。等下回趕墟，再來問個明白。';
}
