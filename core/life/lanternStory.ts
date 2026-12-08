import type { EventChoice, GameEffect, GameEvent, LifeGameState } from '@interfaces/lifeEngine';
import { supportMartialSlots } from './martialLoadout';

const ROUTE = 'lantern_story_route';
const DONE = 'lantern_story_done';
const DEFER = 'lantern_story_defer_until';

function choice(id: string, text: string, result: string, ...effects: GameEffect[]): EventChoice {
  return { id, text, outcomes: [{ effects: [{ type: 'narrate', text: result }, ...effects] }] };
}

function route(value: string): GameEffect {
  return { type: 'flag', key: ROUTE, value };
}

const end: GameEffect = { type: 'flag', key: DONE, value: true };
const followSilently = choice('follow_silently', '踏簷跟到渡口', '你借瓦脊藏住身形，先一步看見守倉的人正撬門。你認出送藥人走的是右邊小徑，便在石階上留了記號。', route('watch_end'));

const lanternStory: GameEvent[] = [
  {
    id: 'lantern_story_open', title: '客棧熄燈 · 上',
    body: '千燈鎮入了夜，唯獨客棧後門一盞燈不亮。掌櫃掀起燈罩給你看，裡頭留了半張藥方。「燈不是壞了。連著三晚，都有人替我吹熄。你得閒，替我留個心眼。」',
    choices: [
      choice('watch_door', '入夜守後門', '更鼓一響，青布短衣的人吹熄燈火，把藥包藏進空桶。你記下桶上三道刻痕，約好下次來看看是誰取藥。', route('watch')),
      choice('ask_neighbors', '白日問街坊', '賣粥婆婆認得藥方上的字。那是老船夫梁伯寫的，他每月趕墟才回鎮。她叫你下回到石橋邊等他。', route('river')),
    ],
  },
  {
    id: 'lantern_story_watch', title: '客棧熄燈 · 下弦夜',
    body: '桶上的刻痕還在，桶底卻多了一張催債帖。送藥人提桶往渡口去，守倉的刀客踩過積水。屋簷窄得只容半腳，腳步稍響便會驚動兩人。',
    choices: [
      { ...choice('stop_guard', '現身攔下刀客', '你在石階攔住了刀客。', route('watch_end')), combat: true },
      choice('leave_signal', '在石階留下暗記', '你用碎瓦排出半張藥方上的記號。送藥人隔著門縫瞥見，回手指向河邊的第三間木屋。', route('watch_end')),
    ],
  },
  {
    id: 'lantern_story_river', title: '客棧熄燈 · 石橋見',
    body: '梁伯從橋底搖船回來。半年前河面漲水，岸邊幾戶人家欠了倉租。掌櫃借熄燈作暗號，讓他好把藥送過去。今晚收租人封了平日上岸的木梯。',
    choices: [
      choice('row_side_channel', '跟梁伯划入支流', '你捲起袖口，替梁伯撐過淺灘。木屋裡有人放下梯子，接過藥包時說，欠租的名冊還藏在倉門下。', route('river_end')),
      choice('copy_ledger', '上岸查倉租簿', '你在空倉翻到一式兩份的租單。新單多出一筆渡船錢，舊單卻蓋了已繳印。梁伯認得兩張單上的指印，約你等趕墟時一併拿出來。', route('ledger_end')),
    ],
  },
  {
    id: 'lantern_story_watch_end', title: '客棧熄燈 · 第三間木屋',
    body: '木屋門邊堆着空藥罐。送藥的少年打開門，原來他母親病後跟鎮上借了米；收債人如今連藥資也要搬走。客棧掌櫃帶來一本舊帳，願意出面作證。',
    choices: [
      choice('keep_lamp', '請掌櫃掛回燈火', '掌櫃把賬本攤在桌上。街坊輪流作證，追回多收的米錢。從這一夜起，後門的燈再亮着，誰家缺藥都可以去敲門。', end, { type: 'reputation', amount: 2 }),
      choice('shield_family', '把木屋的事留在此處', '你替掌櫃把藥包分給鄰里，將木屋的門牌從帳上揭下。少年收起了空藥罐，留你喝一碗難得溫熱的茶。', end),
    ],
  },
  {
    id: 'lantern_story_river_end', title: '客棧熄燈 · 渡口收帳',
    body: '趕墟那天，梁伯拿着倉門底下找回的名冊來了。被封的木梯旁圍滿街坊，原來好幾戶已付過渡錢，還叫人再收了一回。',
    choices: [
      choice('open_ledger', '當眾逐筆對帳', '你同梁伯一戶一戶對回名冊。欠下的那幾筆重新立據，多出的銀子當場退還。掌櫃領着孩子們把渡口的木梯裝回原位。', end, { type: 'reputation', amount: 2 }),
      choice('take_receipts', '帶租單去見碼頭管事', '管事認出收租的私印，收回了木梯的鎖匙。梁伯在石橋邊等你，往後河上再傳來船槳聲，街坊都知道藥船又來了。', end),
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
      body: '梁伯把兩張租單放在石橋上，請當年按指印的魚販來認。兩張單只差一行小字，卻夠讓碼頭的人收了雙份船錢。管事正在對岸點貨。',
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
  return '你先記下這件事，待下次趕墟再去打聽。';
}
