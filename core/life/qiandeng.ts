import type { LifeGameState } from '@interfaces/lifeEngine';
import { newbieActive } from './goals';
import { newbieEquipmentDone } from './equipment';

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
];

export function storyText(page: number, answers: string) {
  let text = chapterOne[page].body;
  if (page === 8 && answers[0] === '乙') text = '柳靜姝接過你在柴房拾來的布條，對著窗外的光看了許久。\n「這是蜀錦。上回有個行商帶來半匹，開價足足二十兩。」\n她將布條翻了過來。「咦，這裡還繡著東西。」';
  if (page === 11 && answers[5] === '乙') text += '\n他伸手去取船頭的酒壺。右手只有四根指頭。';
  if (page === 11 && answers[6] === '甲') text += '\n那袖口滲出的血色，跟雨巷裡的一樣。';
  if (page === 14 && answers[6] === '乙') text += '\n你隔著衣衫，握住了那塊殘破的腰牌。';
  return text;
}

export function storyProgress(state: LifeGameState) {
  const f = state.character.flags;
  const page = Math.min(chapterOne.length, Math.max(0, Math.floor(Number(f.qd_page) || 0)));
  const answers = typeof f.qd_choices === 'string' ? f.qd_choices : '';
  const action = !newbieActive(state) ? null : page === 4 && !f.newbie_trial_won ? 'trial'
    : page === 5 && !newbieEquipmentDone(state.character) ? 'equip' : null;
  return { page, answers, action } as const;
}

// 第十幕的選擇在最後一幅插畫。保留原選項，回看不再結算。
export const choiceIndex = (page: number) => page === 14 ? 9 : page - 3;
export function advanceStory(state: LifeGameState, expected: number, answer?: Answer) {
  const { page, answers, action } = storyProgress(state);
  const scene = chapterOne[page];
  if (!scene || expected !== page || state.phase !== 'playing' || !state.character.alive || state.pendingCombat) return;
  if (answer) {
    if (!scene.choice?.[answer] || answers.length !== choiceIndex(page)) return;
    state.character.flags.qd_choices = answers + answer;
  } else if (!scene.choice || (!action && answers[choiceIndex(page)])) {
    state.character.flags.qd_page = page + 1;
  }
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
  flags.qd_next_stage = Number(flags.spar_stage ?? 1) + 5;
}
