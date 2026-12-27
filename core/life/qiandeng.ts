import { bestSparStage } from './rebirth';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { newbieActive, type CurrentGoal } from './goals';
import { newbieEquipmentDone } from './equipment';
import { startCombat } from './combat';
import { syncTitles } from './titles';
import { rememberNpc } from './npcCatalog';
import { QD_CHOICE_BONDS, QD_ENDING_BONDS } from '@data/redesign/qiandengBonds';
import { ENDING_CLUES, ENDING_NAME, ENDING_TITLE, type Ending } from '@data/redesign/qiandengEndings';
export { ENDING_NAME, ENDING_TITLE, type Ending };

export type Answer = '甲' | '乙';
export interface StoryPage {
  title: string;
  body: string;
  choice?: Record<Answer, [string, string]>;
  intro?: string;
}

export const chapterOne: StoryPage[] = [
  { title: '山河', intro: 'banners/banner-mountain-road', body: '大唐亡了十八年。\n中原換了幾姓皇帝，北邊的仗卻一直沒停過。\n這些年，有人往北投軍，有人往南逃難。還有人走著走著，便再也沒回來。' },
  { title: '千燈', intro: 'backdrops/backdrop-town-scroll', body: '江南群山深處，有座小鎮，名叫千燈。\n入鎮只有一條水路。最窄處，船上的人伸手便能摸著兩岸的岩壁。\n十八年前，一群逃難的百姓在此落腳，彼此有個約定。\n不問來處，不究舊事。' },
  { title: '人間', intro: 'banners/banner-market', body: '鎮子不大，從東頭走到西頭，一盞茶的工夫便夠了。\n誰家添了個孩子，誰家的雞下了雙黃蛋，往往不到吃飯時候，街坊便都知道了。\n今日，鎮上倒出了件新鮮事。' },
  { title: '五十兩銀子', body: '周家武館遭了賊。\n帳房裡的銀子沒少，架上的新刀也一柄沒動。偏偏柴房裡那把鏽得連柴都劈不開的舊刀，叫人偷了。\n周百川出了五十兩銀子尋刀。\n沈長庚一聽，當即熄了爐火，抄起帳簿便往武館趕。',
    choice: { 甲: ['跟去瞧瞧','「五十兩？」沈長庚將帳簿往桌上一拍。\n「周百川，你欠我那三兩七錢，打算甚麼時候還？」\n周百川朝你使了個眼色。「來得正好，陪我去院裡走走。」'], 乙: ['先去柴房看看','你蹲下身，在柴堆旁拾起一小截青色布條。\n「找著甚麼了？」\n回頭一看，周百川正倚在門邊，手裡還端著半碗茶。'] } },
  { title: '牆頭上的熟客', body: '周百川走到院裡，抬頭望了望那堵矮牆。\n「你在上頭坐了這麼多年，總該學會幾招了吧？」\n他招來一名弟子。「來，陪他過兩招。」\n那弟子瞧了你一眼，將袖子捲了起來。',
    choice: { 甲: ['上前抱拳','「架勢倒是有模有樣。」\n周百川搬了張凳子，坐下看戲。'], 乙: ['「點到即止？」','「放心，蘇大夫今日在家。」'] } },
  { title: '舊刀贈少年', body: '比試過後，周百川進屋翻找了一陣。\n「接著。」\n一柄精鋼刀連鞘落入你懷中。刀柄纏著舊布，刀鞘上還留著幾道劃痕。\n「往後出門，總得有件趁手的傢伙。」',
    choice: { 甲: ['鄭重道謝','「謝甚麼。哪日出了名，記得提一句周家武館便成。」'], 乙: ['「這柄值多少錢？」','「你敢拿去當了，明日便來替我掃院子。」'] } },
  { title: '爐火未熄', body: '沈長庚接過你手裡的刀，翻來覆去看了幾眼。\n「這刀我認得。十幾年前，周百川拿來修過一回。那時刀口崩了三處，刀柄上全是乾透的血。」\n他將刀還給你。「他可說過，是在哪兒弄傷的？」',
    choice: { 甲: ['「他從沒提過。」','「也是。他那張嘴，除了討酒喝，甚麼正經事也不肯說。」'], 乙: ['追問當年的事','沈長庚搖了搖頭。\n「替人修刀，哪有追著問人家砍過誰的道理。」'] } },
  { title: '一味回元丹', body: '百草堂裡瀰漫著一股苦澀的藥味。\n蘇問春見你進來，順手將一隻小瓷瓶推到桌邊。「回元丹，帶著吧。」\n她低頭翻了翻帳簿，忽然皺起眉頭。\n「奇怪，昨夜那人怎麼連名字也沒留下。」',
    choice: { 甲: ['詢問昨夜來客','「一個外地人，手臂受了傷。話不多，出手倒是闊綽。付了整整一錠銀子。」'], 乙: ['先收下丹藥','「每日兩顆，別一口氣全吃了。」\n她抬眼瞧你。「尤其別學周百川，拿來下酒。」'] } },
  { title: '針腳有異', body: '柳靜姝從針線籃裡取出一截青色布條。\n「昨日替武館送衣裳，在柴房門口撿的。周師傅平日連件新衣裳也捨不得買，哪來這麼好的蜀錦？」',
    choice: { 甲: ['請她辨認繡紋','「像是一隻雁……」\n她拿來紙筆，將殘缺的繡紋描了下來。'], 乙: ['問起外地行商','「上回帶這料子來的人說自己從河東來，口音卻像是北邊的。」\n「我還記得，他少了一根指頭。」'] } },
  { title: '柴房夜雨', body: '入夜後，雨下得緊了。\n你提著燈回到柴房，剛推開門，便聽見裡頭傳來一陣窸窣聲。\n一道人影從窗邊掠過。地上散著幾根柴枝，牆角那塊青磚，似乎被人動過。',
    choice: { 甲: ['追出窗外','那人身法極快，轉眼便消失在巷口。你低頭看去，雨水裡混著幾縷淡淡的血色。'], 乙: ['查看牆角青磚','青磚後藏著一隻油紙包。裡頭是一塊殘缺的腰牌，依稀可見兩個字。\n「雁門。」'] } },
  { title: '刀上無名', body: '周百川破天荒地沒喝酒。\n他將一冊薄薄的拳譜擱在桌上，封皮早已磨得看不清字。\n「山外的人，跟院裡這幾個小子不同。真動起手來，可沒人等你擺好架勢。」\n「拿回去，好生看看。」',
    choice: { 甲: ['接過拳譜','「看不懂便來問。若是看懂了，也來一趟。讓我瞧瞧你究竟懂了多少。」'], 乙: ['「您要趕我走？」','「你若肯留下來替我掃一輩子院子，我倒也沒甚麼意見。」'] } },
  { title: '山外來客', body: '渡口多了一條陌生的小船。\n船頭坐著個灰衣漢子，赤著雙腳，正慢悠悠地擰乾衣裳。\n見你走近，他抬起頭來。\n「小兄弟，勞駕問個路。斷水刀周百川，可是住在這兒？」',
    choice: { 甲: ['「您找他何事？」','「討債。」他笑了笑。\n「一筆欠了二十年的舊債。」'], 乙: ['「鎮上只有個教拳的。」','「教拳？」那人愣了片刻，忽然大笑起來。\n「好，好得很！他竟也有今日。」'] } },
  { title: '故人未死 · 重逢', body: '灰衣漢子踏進武館時，周百川正在掃地。\n兩人隔著半個院子，誰也沒有開口。\n良久，周百川將掃帚靠在牆邊。\n「你老了。」\n「你倒胖了不少。」' },
  { title: '故人未死 · 舊刀', body: '灰衣漢子解下背上的長條布包。裡頭正是那柄失竊的舊刀。\n「有人托我把它帶回來。」\n周百川臉上的笑意漸漸退去。\n「誰？」\n「你那位大師兄。」' },
  { title: '故人未死 · 雁門', body: '風過槐樹，落了一地枯葉。\n周百川伸手接刀，手指微微發顫。\n「不可能。」\n「二十年前，是我親手埋的他。」',
    choice: { 甲: ['留下聽個究竟','你把兩隻茶碗擱回桌上。周百川看了你一眼，將身旁的矮凳往外挪了挪。\n「坐吧。有些事，你也該知道了。」'], 乙: ['退出院子，替他守門','你輕輕帶上院門。門縫將合未合，裡頭傳來周百川的聲音。\n「多謝了。」'] } },
  { title: '雁門舊事', body: '「二十年前，我在雁門關當差，跟著師父守北邊的關口。」\n周百川替自己斟了碗茶，卻沒有喝。\n「那年冬天，關外逃來幾百個百姓，契丹的騎兵就在後頭追。上頭下了令，一個也不許放進來。」\n「大師兄霍長風，半夜把關門開了。」',
    choice: { 甲: ['「他做得對。」','「對不對，那時候沒人在乎。關門一開，他便成了通敵的叛徒。」\n周百川低頭看著茶碗。「師父命我去追他。」'], 乙: ['「後來呢？」','「後來，師父命我去追他。我在雁門山下追上了他。」\n他頓了頓。「那一刀，是我砍的。」'] } },
  { title: '試刀', body: '「我叫韓七，當年在雁門關替霍大哥牽馬。」\n灰衣漢子站起身，將舊刀往地上一插。\n「大哥托我問一句話：斷水刀，還斷不斷得了水？」\n周百川拿起掃帚，沒有去碰那柄刀。「我十八年沒拔過刀了。」\n「那便讓你這徒弟替你答。」話音未落，韓七已朝你攻來。',
    choice: { 甲: ['拔刀迎上','韓七側身避過，掌風擦著你的耳邊掠過。\n「好！周百川，你這徒弟倒有幾分膽色。」'], 乙: ['「我不是他徒弟。」','「不是徒弟，卻肯替他出頭？」韓七瞇起眼睛。\n「那更要試試了。」'] } },
  { title: '真相', body: '' },
  { title: '燈下', body: '千燈鎮一年一度的燈會到了。\n河上漂滿了燈，從東頭的渡口一直漂到西頭的石橋。\n周百川背著包袱站在渡口，手裡提著一盞舊燈。\n「我去雁門一趟。武館替我看著，院子記得掃。」\n他把舊刀遞到你手上。「這柄刀，往後歸你了。」\n「刀不值錢。可握著它的人，得值錢。」' },
];

/** 第十三幕結局：按前文拎到幾多條指向韓七嘅線索 */
export const CLUES: [number, Answer, string][] = [
  [0, '乙', '「柴房裡那截青色蜀錦，是從你衣襟上扯下來的。」'],
  [4, '甲', '「前夜到百草堂治傷、付了一整錠銀子的外地人，也是你。」'],
  [5, '乙', '「柳姑娘記得，賣蜀錦的行商少了一根指頭。」'],
  [6, '甲', '「雨夜從柴房逃走的那人，手臂上帶著傷。」'],
];
export const clueLines = (answers: string) => CLUES.filter(([i, a]) => answers[i] === a).map(c => c[2]);
export function chapterEnding(answers: string): Ending {
  const n = clueLines(answers).length;
  return n >= ENDING_CLUES.sharp ? 'sharp' : n >= ENDING_CLUES.half ? 'half' : 'dark';
}
/** 讀完第一章贈嘅紀念刀（數值同精鋼刀一樣，只係紀念） */
export const CHAPTER_ONE_BLADE = 'qiandeng-old-blade';

export const TRUTH: Record<Ending, { body: string; choice: Record<Answer, [string, string]> }> = {
  sharp: {
    body: '韓七收了手，捂著袖口退開兩步。\n你把這些日子查到的事，一樁一樁說了出來。\n{clues}\n韓七沉默良久，終於點了點頭。\n「刀是我偷的。霍大哥確實沒死，可他病得厲害，躺在雁門的破廟裡，連床也下不了。」\n「我得先弄清楚，周百川還是不是當年那個人。」',
    choice: { 甲: ['「你本可以直說。」','「直說？他當年砍過大哥一刀。我怎知他不會再砍第二刀？」\n周百川沒有辯解，只是把那柄舊刀拔了起來。'], 乙: ['「霍長風想要甚麼？」','「他想在死前回一趟雁門關，把當年沒說完的話說完。」\n周百川握著茶碗的手，停了很久。'] },
  },
  half: {
    body: '韓七收了手，捂著袖口退開兩步。\n你把查到的事說了出來。\n{clues}\n韓七笑了笑，沒認也沒否認。\n「刀是我拿的，這點我不瞞你。至於其他的，等周百川想清楚了，自然會明白。」\n當夜，他留下一封信，划著小船走了。',
    choice: { 甲: ['追到渡口','河面霧大，只剩一圈圈漾開的水紋。\n你回頭時，周百川已站在身後，手裡捏著那封信。'], 乙: ['把信交給周百川','周百川讀完信，在燈下坐了一整夜。\n天亮時，你聽見他在院裡磨刀。'] },
  },
  dark: {
    body: '韓七收了手，捂著袖口退開兩步。\n「好刀法。」他只說了這一句。\n他在武館住了一夜。天還沒亮，便留下一封信，划著小船走了。\n你在渡口拾到一截青色布條，跟柳靜姝針線籃裡那截一模一樣。\n原來，柴房裡的舊刀，是他偷的。',
    choice: { 甲: ['去追他','船早已不見蹤影。\n你攥著布條回到武館，周百川正對著那封信出神。'], 乙: ['拿信給周百川','周百川讀完信，把它湊到燈上燒了。\n「他說得對。這筆債，是該還了。」'] },
  },
};
export const OUTRO: Record<Ending, string> = {
  sharp: '韓七坐在船頭等他，朝你揚了揚那隻缺指的手。',
  half: '他沒說要去多久，你也沒問。',
  dark: '直到小船轉過山腳，你才想起，還沒問過他會不會回來。',
};

export function storyText(page: number, answers: string) {
  let text = chapterOne[page].body;
  if (page === 8 && answers[0] === '乙') text = '柳靜姝接過你在柴房拾來的布條，對著窗外的光看了許久。\n「這是蜀錦。上回有個行商帶來半匹，開價足足二十兩。」\n她將布條翻了過來。「咦，這裡還繡著東西。」';
  if (page === 11 && answers[5] === '乙') text += '\n他伸手去取船頭的酒壺。右手只有四根指頭。';
  if (page === 11 && answers[6] === '甲') text += '\n那袖口滲出的血色，跟雨巷裡的一樣。';
  if (page === 14 && answers[6] === '乙') text += '\n你隔著衣衫，握住了那塊殘破的腰牌。';
  if (page === 15 && answers[9] === '乙') text = '門縫裡的話聲斷斷續續。過了一陣，周百川推開院門，招手叫你進去。\n「既然守了門，也該知道你守的是甚麼。」\n' + text;
  if (page === 17) {
    const lines = clueLines(answers);
    text = TRUTH[chapterEnding(answers)].body.replace('{clues}', lines.join('\n')).replace('\n\n', '\n');
  }
  if (page === 18) text += '\n' + OUTRO[chapterEnding(answers)];
  return text;
}

/** 該幕嘅甲乙（第十三幕按結局變） */
export function sceneChoice(page: number, answers: string) {
  return page === 17 ? TRUTH[chapterEnding(answers)].choice : chapterOne[page]?.choice;
}

export function storyProgress(state: LifeGameState) {
  const f = state.character.flags;
  const page = Math.min(chapterOne.length, Math.max(0, Math.floor(Number(f.qd_page) || 0)));
  const answers = typeof f.qd_choices === 'string' ? f.qd_choices : '';
  const action = page === 16 && answers.length > choiceIndex(16) && !f.qd_duel_won ? 'duel'
    : !newbieActive(state) ? null : page === 4 && !f.newbie_trial_won ? 'trial'
    : page === 5 && !newbieEquipmentDone(state.character) ? 'equip' : null;
  return { page, answers, action } as const;
}

// 第十幕的選擇在最後一幅插畫。保留原選項，回看不再結算。
export const choiceIndex = (page: number) => page >= 14 ? page - 5 : page - 3;
export function advanceStory(state: LifeGameState, expected: number, answer?: Answer) {
  const { page, answers, action } = storyProgress(state);
  const scene = chapterOne[page];
  if (!scene || expected !== page || state.phase !== 'playing' || !state.character.alive || state.pendingCombat) return;
  if (answer) {
    if (!sceneChoice(page, answers)?.[answer] || answers.length !== choiceIndex(page)) return;
    state.character.flags.qd_choices = answers + answer;
    // 主線甲乙記入千燈鎮人物情誼（只改好感，唔加屬性）
    for (const b of QD_CHOICE_BONDS[page]?.[answer] ?? []) rememberNpc(state, b.npc, b.memory, b.delta);
  } else if (!sceneChoice(page, answers) || (!action && answers[choiceIndex(page)])) {
    state.character.flags.qd_page = page + 1;
    if (page === chapterOne.length - 1) finishChapterOne(state);
  }
}

/** 讀完第一章：記低結局、贈紀念刀。稱號由 titles.ts 按 qd_ending 判定。 */
export function finishChapterOne(state: LifeGameState) {
  const c = state.character;
  if (c.flags.qd_ending) return;
  c.flags.qd_ending = chapterEnding(String(c.flags.qd_choices ?? ''));
  for (const b of QD_ENDING_BONDS[c.flags.qd_ending as Ending]) rememberNpc(state, b.npc, b.memory, b.delta);
  c.gear ??= [];
  if (!c.gear.includes(CHAPTER_ONE_BLADE)) c.gear.push(CHAPTER_ONE_BLADE);
  syncTitles(state);
}

// 用實際遊玩進度隔開每幕。收起、重入鎮居或讀檔都唔會即刻再彈。
export function chapterDue(state: LifeGameState) {
  const { page, action } = storyProgress(state);
  const { flags, stats, alive } = state.character;
  if (page < 3 || page >= chapterOne.length || action || !alive || state.phase !== 'playing'
    || state.pending || state.pendingCombat || state.pendingGearCompare) return false;
  if (flags.qd_next_month === undefined) return Boolean(flags.qd_origin) && stats.monthsLived >= 1;
  return stats.monthsLived >= Number(flags.qd_next_month)
    || Number(flags.spar_stage ?? 1) >= Number(flags.qd_next_stage);
}

export function scheduleChapter(state: LifeGameState) {
  const { flags, stats } = state.character;
  flags.qd_next_month = stats.monthsLived + 2;
  const current = Number(flags.spar_stage ?? 1);
  const page = storyProgress(state).page;
  // 讀到愈後，演武的間距愈短。收起同一幕後唔會即刻再開。
  const target = [1,1,1,6,8,10,13,16,19,22,25,28,31,32,34,37,40,41,42][page] ?? current+5;
  flags.qd_next_stage = Math.min(current+5,Math.max(current+1,target));
}

/** 第十二幕〈試刀〉：同韓七過招。只供舊檔已過四十關、尚未試刀時補回。 */
export const QD_DUEL_EVENT = 'qd_duel';
export function startChapterDuel(state: LifeGameState): string[] {
  if (bestSparStage(state.character) <= 40 || storyProgress(state).action !== 'duel' || state.pendingCombat || state.phase !== 'playing' || !state.character.alive) return [];
  return startCombat(state, { source: 'event', title: '試刀', foeName: '韓七', foePower: 'normal', rewardOnWin: {}, rewardOnLose: {}, eventId: QD_DUEL_EVENT });
}

/** 每幕標籤（序三頁＋十三幕＋終幕） */
export const ACT_LABELS = ['序 · 一','序 · 二','序 · 三','第一幕','第二幕','第三幕','第四幕','第五幕','第六幕','第七幕','第八幕','第九幕','第十幕 · 一','第十幕 · 二','第十幕 · 三','第十一幕','第十二幕','第十三幕','終幕'];
const ACT_NO = (page: number) => page < 12 ? page - 2 : page < 15 ? 10 : page - 4;
const ACTS = ACT_NO(chapterOne.length - 1);

/**
 * 任務欄嘅主線目標：第一章未讀完就跟主線行。
 * 新手試煉、換裝由 goals.ts 先處理；呢度唔管突破。
 */
export function storyGoal(state: LifeGameState): CurrentGoal | null {
  const { page, action } = storyProgress(state);
  if (page >= chapterOne.length || action === 'trial' || action === 'equip') return null;
  const kicker = `主線 · 第一章 ${Math.max(0, Math.min(ACTS, ACT_NO(page) - 1))}／${ACTS}`;
  const label = ACT_LABELS[page] ?? '';
  const title = chapterOne[page]?.title ?? '';
  if (action === 'duel' && bestSparStage(state.character) <= 40) {
    const stage = Number(state.character.flags.spar_stage ?? 1);
    return { id:'qd_trial_gate', kicker, title:'試刀 · 演武台第四十關', detail:'清過渡口的追兵，回武館接韓七一刀。', progress:{cur:stage-1,max:40} };
  }
  if (action === 'duel') return { id: 'qd_duel', kicker, title: '第十二幕：接下韓七的試刀', detail: '韓七要替霍長風試一試斷水刀。輸了也可以再來。', action: 'duel', actionLabel: '應戰' };
  if (page >= 3 && answersPending(state)) return { id: 'qd_read', kicker, title: `續讀${label}〈${title}〉`, detail: '這一幕還沒讀完。', action: 'story', actionLabel: '續讀' };
  if (chapterDue(state)) return { id: 'qd_due', kicker, title: `${label}〈${title}〉可以讀了`, detail: '點左邊卷軸或「續讀」，千燈鎮又有新事。', action: 'story', actionLabel: '續讀' };
  const f = state.character.flags;
  const lived = state.character.stats.monthsLived;
  if (f.qd_next_month === undefined) {
    return { id: 'qd_wait', kicker, title: page < 3 ? '過一個月，展開第一章' : `過一個月，展開${label}`, detail: '點「過一月」推進日子，主線會自動展開。', progress: { cur: Math.min(1, lived), max: 1 } };
  }
  const months = Math.max(0, Number(f.qd_next_month) - lived);
  const stages = Math.max(0, Number(f.qd_next_stage) - Number(f.spar_stage ?? 1));
  return {
    id: 'qd_wait', kicker,
    title: `下一幕：${label}〈${title}〉`,
    detail: `再過 ${months} 個月，或演武台再闖 ${stages} 關，即可續讀。`,
    progress: { cur: 2 - Math.min(2, months), max: 2 },
  };
}

/** 已經揀咗甲乙但未翻頁（或冇揀） */
function answersPending(state: LifeGameState) {
  const { page, answers } = storyProgress(state);
  const choice = sceneChoice(page, answers);
  return Boolean(choice && answers.length > choiceIndex(page));
}
