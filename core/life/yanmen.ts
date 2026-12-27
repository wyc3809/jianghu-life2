/**
 * 主線第二章〈雁門雪〉（2026-12-22 玩家確認，稿見 design/narrative/chapter-two-draft.md）。
 * 結構同第一章（core/life/qiandeng.ts）：序三頁＋十三幕（第十幕三頁）＋終幕。
 * 旗標：ym_page、ym_choices、ym_ending、ym_duel_won、ym_next_month、ym_next_stage。
 * 謎底：二十年前下令閉關、誣霍長風通敵者，係監軍杜衡（今雁門判官）。
 */
import { bestSparStage } from './rebirth';
import type { LifeGameState } from '@interfaces/lifeEngine';
import type { CurrentGoal } from './goals';
import { startCombat } from './combat';
import { syncTitles } from './titles';
import { rememberNpc } from './npcCatalog';
import { QD_NPC } from '@data/redesign/qiandengBonds';
import type { Answer, StoryPage } from './qiandeng';
import type { Ending } from '@data/redesign/qiandengEndings';

import { YM_ENDING_NAME, YM_ENDING_TITLE, type YanmenEnding } from '@data/redesign/yanmenEndings';
export { YM_ENDING_NAME, YM_ENDING_TITLE, type YanmenEnding };
/** 讀完第二章贈嘅紀念護腕（只係紀念） */
export const CHAPTER_TWO_KEEPSAKE = 'yanmen-wristguard';
/** 劇情戰要演武台過咗呢關先開 */
export const YM_DUEL_STAGE = 100;
export const YM_DUEL_EVENT = 'ym_duel';

export interface YanmenPage extends StoryPage {
  /** 未有專屬插畫時借用嘅現有圖（public/ink/ai/…） */
  fallback: string;
}

export const chapterTwo: YanmenPage[] = [
  { title: '槐葉', fallback: 'banners/banner-courtyard', body: '周百川走後，槐葉落了一回，又綠了一回。\n武館照舊開門。你每日清早掃院，傍晚教幾個小娃娃紮馬步。\n沈長庚說，北邊又打起來了，這回連雁門關外的驛路也斷了。\n周百川一封信也沒寄回來過。' },
  { title: '來信', fallback: 'banners/banner-lonely-boat', body: '' },
  { title: '辭鎮', fallback: 'backdrops/backdrop-town-scroll', body: '你要走的事，不到晌午，全鎮都知道了。\n沈長庚替舊刀換了新的刀鞘。「鞘是新的，刀還是那柄。別在外頭丟了千燈的臉。」\n蘇問春塞給你一隻布包，裡頭的藥瓶擠得叮噹響。\n柳靜姝甚麼也沒說，只在你的護腕上繡了一隻雁。' },
  { title: '山門借宿', fallback: 'banners/banner-sect-gate', body: '天黑前，你趕到一座半塌的山寺。\n寺門上的匾裂成兩半，門後卻有燈火，還有人在念經。\n一個頭陀攔在門口，上下打量你的刀。\n「施主從南邊來？這條路，近來只有往北送死的人走。」',
    choice: { 甲: ['說要借宿一夜', '「借宿可以。刀，得留在門外。」\n你解下刀，他的眼神才鬆了些。'], 乙: ['問他北邊出了甚麼事', '「判官府在關前查人。凡是二十年前在雁門當過差的，都抓。」\n他頓了頓。「施主不像當過差的。」'] } },
  { title: '經卷下的名冊', fallback: 'backdrops/backdrop-night-mountains', body: '半夜，你被一陣翻箱聲吵醒。\n經堂裡，兩個黑衣人正撬開供桌下的木箱。箱裡沒有經卷，只有一疊受潮的名冊。\n其中一人低聲道：「判官說了，見一個名字，燒一個。」',
    choice: { 甲: ['出手奪下名冊', '黑衣人奪窗而逃。\n你搶下的半冊名冊上，有一行字被硃筆圈過：「雁門關守卒　周百川」。'], 乙: ['跟著他們出寺', '你遠遠跟到山腳。\n兩人把一隻銅牌交給接應的騎手，牌上刻著一個「杜」字。'] } },
  { title: '黑風口', fallback: 'backdrops/backdrop-night-mountains', body: '過了山寺，是黑風口。\n寨子早就破了，只剩幾面燒焦的旗子。一個瘸腿的老寨主坐在路邊，替過路人看馬。\n「往雁門？」他咧嘴一笑。\n「十年前，也有個姓霍的瘸子從這兒過，背著一個快餓死的娃娃。」',
    choice: { 甲: ['問那個娃娃後來如何', '「活了。是個丫頭。姓霍的把她托給往南的船家，說要送到一個不問來處的地方。」\n「然後他自己又折回去了。」'], 乙: ['問霍長風往哪兒去了', '「回北邊的蘆葦蕩。我勸他別回去。」\n「他說，關門是他開的，那些人他得管到底。」'] } },
  { title: '回雁驛失鏢', fallback: 'banners/banner-mountain-road', body: '回雁驛前停著三輛鏢車，車上的貨叫人劫了個乾淨。\n押鏢的趙鏢頭坐在台階上，一口一口地灌悶酒。\n「銀子沒丟，丟的是一箱舊紙。」他苦笑。\n「雇主是雁門判官府。紙丟了，我這顆腦袋也懸了。」',
    choice: { 甲: ['答應替他追回箱子', '你在驛後的林子裡找到被撬開的箱子。\n紙已燒了大半，剩下一角，蓋著雁門關的軍印。'], 乙: ['問那箱紙是甚麼', '「說是二十年前雁門關的軍冊。」他壓低聲音。\n「判官大人為甚麼要把舊軍冊從北邊運走？」'] } },
  { title: '驛牆上的字', fallback: 'banners/banner-sword-road', body: '驛站的土牆上，刻滿了過路人的名字。\n你在牆角找到一行舊字，刻得極深：「長風過此，欠百川一刀。」\n字下面，有人用新刀補了一行：「百川過此，還長風一命。」\n刻痕還是白的。',
    choice: { 甲: ['沿著刻痕找人', '驛卒說，三日前有個胖子在這兒刻字。\n刻完，就被幾個校尉帶走了。'], 乙: ['把兩行字拓下來', '你用炭灰拓下字跡。\n新刻的那行，最後一筆歪了，像是刻到一半被人拉開。'] } },
  { title: '沙河渡', fallback: 'banners/banner-lonely-boat', body: '',
    choice: { 甲: ['說出自己就是當年那人', '阿滿愣了很久，把船錢塞回你手裡。\n「霍叔叔若知道，會很高興的。」'], 乙: ['問她怎麼認得千燈', '「霍叔叔說過，千燈的人不問來處。他把我送去那兒，是要我活下去。」\n「後來，親戚把我接回了北邊。」'] } },
  { title: '渡口的校尉', fallback: 'banners/banner-bridge-mist', body: '船到河心，岸邊響起了馬蹄聲。\n四五個披甲的人勒馬停在渡口，為首的高聲喊：「判官府追刀校尉辦事，船上的人，靠岸！」\n阿滿握緊竹篙，看了你一眼。',
    choice: { 甲: ['叫她把船撐過去', '阿滿一篙點下，船斜斜地衝過急流。\n身後的箭落進水裡，一支釘在船舷上，箭桿刻著「段」字。'], 乙: ['跳上岸攔住他們', '你攔在渡口，校尉們拔刀圍上。\n打鬥間，你扯下一人的腰牌，背面刻著「判官府」三個字。'] } },
  { title: '青蘆澤', fallback: 'banners/banner-bamboo-practice', body: '蘆葦比人還高，水寨就藏在澤子深處。\n寨裡住的，全是二十年前從關外逃進來的百姓。\n一個白髮婆婆拉住你的袖子。\n「你們是來找霍恩公的？他就在後頭的草屋裡。」',
    choice: { 甲: ['先去見霍長風', '草屋裡的人瘦得只剩一把骨頭，卻還認得你手裡的刀。\n「這刀……百川給你了？好，好。」'], 乙: ['先問婆婆當年的事', '「那年冬天，關上的人朝我們放箭。是霍恩公開的門。」\n「後來，聽說他被人說成了叛徒。」'] } },
  { title: '霍長風', fallback: 'banners/banner-legacy-stele', body: '霍長風咳了一陣，才慢慢開口。\n「當年下令不許放人進關的，不是師父。是監軍杜衡。」\n「關外的百姓裡，有人見過他和契丹的使者喝酒。」\n「我開了關門，他便說我通敵。師父信了他，叫百川來追我。」',
    choice: { 甲: ['「周師傅知道嗎？」', '「他去雁門，就是要把這件事說清楚。」霍長風苦笑。\n「可杜衡如今是雁門判官。誰會信一個守卒的話？」'], 乙: ['「你為甚麼不早說？」', '「說了，關外那幾百個百姓就得一起死。」\n「杜衡要的不是我，是所有見過他的人。」'] } },
  { title: '分劍臺', fallback: 'banners/banner-sect-gate', body: '' },
  { title: '堂上', fallback: 'banners/banner-courtyard', body: '天亮後，分劍臺上擺起了公案。\n杜衡穿著一身官袍坐在上頭，鬢角全白了，說話卻還是溫溫和和的。\n周百川跪在臺下，臉上帶著傷。\n看見你時，他只輕輕搖了搖頭。' },
  { title: '開口', fallback: 'banners/banner-courtyard', body: '「周百川，二十年前你親手斬了叛賊霍長風。如今卻說他沒死，可有憑據？」\n臺下一片寂靜。',
    choice: { 甲: ['走上臺去', '你走到周百川身邊。\n杜衡瞇起眼睛：「哪裡來的野小子？」'], 乙: ['先藏在人群裡', '你壓低斗笠。\n杜衡身後站著一個戴鐵面的校尉，腰間掛著一柄長刀。'] } },
  { title: '證物', fallback: 'banners/banner-market', body: '你把一路上查到的東西，一件一件擺在臺上。\n杜衡的臉色，一點一點沉了下去。',
    choice: { 甲: ['請青蘆澤的百姓作證', '白髮婆婆被扶上臺，指著杜衡說不出話，只一直發抖。'], 乙: ['請霍長風親自上臺', '阿滿背著霍長風，一步一步走上分劍臺。\n臺下有老兵認出了他，當場跪了下來。'] } },
  { title: '鐵面', fallback: 'banners/banner-sword-road', body: '「拿下！」杜衡一拍公案。\n戴鐵面的校尉拔刀而出。\n「追刀校尉段無咎。周百川的刀，我追了二十年。」\n「今日，換你來接。」',
    choice: { 甲: ['拔刀迎上', '段無咎的刀又長又沉，第一刀便劈裂了你腳下的石板。\n「好，有點周百川當年的樣子。」'], 乙: ['「我只想帶人回家。」', '段無咎冷笑。\n「那就先過我這一關。」'] } },
  { title: '雁門雪', fallback: 'backdrops/backdrop-result-mist', body: '' },
  { title: '雪後', fallback: 'backdrops/backdrop-title-night', body: '雁門下了今年第一場雪。\n周百川把霍長風葬在關前的山坡上，墳前插著那柄舊刀的刀鞘。\n「走吧。」他拍了拍你的肩。\n「千燈的燈會，還趕得上。」' },
];

/** 序二〈來信〉按第一章結局 */
export const LETTER: Record<Ending, string> = {
  sharp: '渡口來了條運鹽的船。船家遞給你一卷油紙，說是一個缺指的客人托他捎的。\n裡頭是一張雁門的路引，和韓七歪歪斜斜的幾行字。\n「霍大哥撐不過今冬。周百川進了雁門城，就再沒出來。」',
  half: '你把韓七當日留下的信又翻了出來。燈下細看，信尾還有一行極淡的字，先前竟沒留意。\n「若過了中秋，他還沒回來，到雁門找我。」\n中秋，已經過了兩個月。',
  dark: '船夫老鄭說，這幾日有兩個北地口音的人，在渡口打聽武館的事。\n柳靜姝替你補衣裳時，從周百川留下的舊包袱裡摸出一張折得極小的圖。\n圖上畫著一道關，關前寫了兩個字：雁門。',
};
/** 第十幕一〈分劍臺〉韓七一句（按第一章結局） */
export const HAN_GREET: Record<Ending, string> = { sharp: '「路引沒白給你。」', half: '「你到底還是來了。」', dark: '「是你？周百川那個掃院子的？」' };

/** 第十三幕結局：指向杜衡嘅線索（答案序號、揀咗邊個、講出嚟嘅一句） */
export const CLUES: [number, Answer, string][] = [
  [1, '乙', '「山寺裡燒名冊的人，交出去的銅牌上刻著一個『杜』字。」'],
  [3, '甲', '「回雁驛燒剩的軍冊，蓋著雁門關的軍印。判官府為甚麼要燒它？」'],
  [6, '乙', '「追殺我們的校尉，腰牌背面刻著『判官府』。」'],
  [8, '甲', '「霍長風親口說了：當年下令閉關的，是監軍杜衡。」'],
];
export const YM_ENDING_CLUES = { clear: 3, half: 1 } as const;
export const yanmenClueLines = (answers: string) => CLUES.filter(([i, a]) => answers[i] === a).map((c) => c[2]);
export function yanmenEnding(answers: string): YanmenEnding {
  const n = yanmenClueLines(answers).length;
  return n >= YM_ENDING_CLUES.clear ? 'clear' : n >= YM_ENDING_CLUES.half ? 'half' : 'buried';
}

export const TRUTH: Record<YanmenEnding, { body: string; choice: Record<Answer, [string, string]> }> = {
  clear: {
    body: '段無咎的刀落在地上。\n你把一路查到的事，一樁一樁說了出來。\n{clues}\n臺下的老兵、驛卒、青蘆澤的百姓，一個接一個站了起來。\n杜衡被摘了官帽，押下臺去。',
    choice: { 甲: ['扶周百川起身', '周百川站起來，拍了拍膝上的土。\n「二十年了。」他看著霍長風，「師兄，我來還你一命。」'], 乙: ['把舊刀交還周百川', '周百川沒有接。\n「刀給了你，就是你的。」他轉身走向霍長風。「我欠的，我自己還。」'] },
  },
  half: {
    body: '段無咎的刀落在地上。\n你把查到的事說了出來。\n{clues}\n杜衡被押走前，回頭笑了一下。\n「沒有軍冊，誰能定我的罪？」\n當夜，判官府起了一場大火。',
    choice: { 甲: ['衝進火場搶軍冊', '你只搶出半頁焦紙，上頭的字已經看不清了。\n周百川拉住你。「夠了。人活著，比紙要緊。」'], 乙: ['先護住霍長風', '大火燒了一整夜。\n天亮時，周百川被放了出來，站在你和霍長風身邊，一句話也沒說。'] },
  },
  buried: {
    body: '段無咎收刀入鞘，退回杜衡身後。\n臺下沒有一個人肯站出來。\n杜衡揮了揮手，把周百川「交還」給你。\n「一個掃院子的，一個老糊塗，回江南去吧。」\n當晚，霍長風斷了氣。臨終前，他在你掌心寫了一個字。',
    choice: { 甲: ['握緊那個字', '你攥緊拳頭，指甲陷進了肉裡。\n周百川按住你的肩。「記住就好。這筆帳，不急在今日。」'], 乙: ['問周百川那是誰', '周百川看著你的掌心，很久才開口。\n「杜。」他說，「雁門判官，杜衡。」'] },
  },
};
export const OUTRO: Record<YanmenEnding, string> = {
  clear: '韓七牽著馬跟在後頭，說要去千燈討一碗沈長庚的酒。',
  half: '阿滿撐船送你們過河，說等開春，她也要去千燈看看。',
  buried: '你回頭望了一眼雁門關。那個字，你記住了。',
};

export function yanmenText(page: number, answers: string, state?: LifeGameState) {
  const f = state?.character.flags ?? {};
  const ending1 = (f.qd_ending ?? 'dark') as Ending;
  if (page === 1) return LETTER[ending1] ?? LETTER.dark;
  if (page === 8) {
    const shared = String(f.qd_origin ?? '')[0] !== '乙';
    return `沙河水急，渡口只剩一條船。\n撐船的是個十來歲的姑娘，叫阿滿，手腳比大人還利落。\n她看見你護腕上的雁紋，手裡的竹篙停了一停。\n「千燈來的？${shared ? '我小時候在千燈的渡口，有人分過我一個饅頭。' : '我小時候在千燈住過三個月，那家人的飯桌，給我添過一雙筷子。'}」`;
  }
  if (page === 12) return `雁門城外，有座廢棄的校場，叫分劍臺。\n韓七在臺下等你。\n${HAN_GREET[ending1] ?? HAN_GREET.dark}\n「周百川明日午時，要在分劍臺受審。罪名是私通叛賊。」`;
  if (page === 17) {
    const lines = yanmenClueLines(answers);
    return TRUTH[yanmenEnding(answers)].body.replace('{clues}', lines.join('\n')).replace('\n\n', '\n');
  }
  let text = chapterTwo[page]?.body ?? '';
  if (page === 13 && answers[4] === '乙') text += '\n你袖裡那張拓下的字，忽然沉了幾分。';
  if (page === 18) text += '\n' + OUTRO[yanmenEnding(answers)];
  return text;
}

export function yanmenChoice(page: number, answers: string) {
  return page === 17 ? TRUTH[yanmenEnding(answers)].choice : chapterTwo[page]?.choice;
}

/** 同第一章一樣：第十幕嘅選擇喺第三頁 */
export const yanmenChoiceIndex = (page: number) => page >= 14 ? page - 5 : page - 3;

export function yanmenOpen(state: LifeGameState) {
  return Boolean(state.character.flags.qd_ending);
}

export function yanmenProgress(state: LifeGameState) {
  const f = state.character.flags;
  const page = Math.min(chapterTwo.length, Math.max(0, Math.floor(Number(f.ym_page) || 0)));
  const answers = typeof f.ym_choices === 'string' ? f.ym_choices : '';
  const action = page === 16 && answers.length > yanmenChoiceIndex(16) && !f.ym_duel_won ? 'duel' as const : null;
  return { page, answers, action } as const;
}

export function advanceYanmen(state: LifeGameState, expected: number, answer?: Answer) {
  if (!yanmenOpen(state)) return;
  const { page, answers, action } = yanmenProgress(state);
  const scene = chapterTwo[page];
  if (!scene || expected !== page || state.phase !== 'playing' || !state.character.alive || state.pendingCombat) return;
  if (answer) {
    if (!yanmenChoice(page, answers)?.[answer] || answers.length !== yanmenChoiceIndex(page)) return;
    state.character.flags.ym_choices = answers + answer;
    for (const b of YM_CHOICE_BONDS[page]?.[answer] ?? []) rememberNpc(state, b.npc, b.memory, b.delta);
  } else if (!yanmenChoice(page, answers) || (!action && answers[yanmenChoiceIndex(page)])) {
    state.character.flags.ym_page = page + 1;
    if (page === chapterTwo.length - 1) finishChapterTwo(state);
  }
}

type Bond = { npc: string; delta: number; memory: string };
/** 主線甲乙記入人物情誼（只改好感） */
const YM_CHOICE_BONDS: Record<number, Partial<Record<Answer, Bond[]>>> = {
  7: { 甲: [{ npc: QD_NPC.zhou, delta: 4, memory: '沿著驛牆的刻痕找他' }], 乙: [{ npc: QD_NPC.zhou, delta: 3, memory: '拓下驛牆上的兩行字' }] },
  14: { 甲: [{ npc: QD_NPC.zhou, delta: 8, memory: '在分劍臺上站到他身邊' }], 乙: [{ npc: QD_NPC.zhou, delta: 3, memory: '藏在人群裡看清了鐵面校尉' }] },
  16: { 甲: [{ npc: QD_NPC.han, delta: 6, memory: '在分劍臺拔刀接下段無咎' }], 乙: [{ npc: QD_NPC.zhou, delta: 5, memory: '說只想帶他回家' }] },
};
const YM_ENDING_BONDS: Record<YanmenEnding, Bond[]> = {
  clear: [{ npc: QD_NPC.zhou, delta: 10, memory: '在雁門替霍長風洗清了冤屈' }, { npc: QD_NPC.han, delta: 8, memory: '看著杜衡被摘了官帽' }],
  half: [{ npc: QD_NPC.zhou, delta: 6, memory: '把他從判官府的火裡接了出來' }],
  buried: [{ npc: QD_NPC.zhou, delta: 4, memory: '一起把霍長風葬在雁門關前' }],
};

/** 讀完第二章：記低結局、贈紀念護腕 */
export function finishChapterTwo(state: LifeGameState) {
  const c = state.character;
  if (c.flags.ym_ending) return;
  const ending = yanmenEnding(String(c.flags.ym_choices ?? ''));
  c.flags.ym_ending = ending;
  for (const b of YM_ENDING_BONDS[ending]) rememberNpc(state, b.npc, b.memory, b.delta);
  c.gear ??= [];
  if (!c.gear.includes(CHAPTER_TWO_KEEPSAKE)) c.gear.push(CHAPTER_TWO_KEEPSAKE);
  syncTitles(state);
}

/** 用過月或演武關數隔開每幕（第 41–100 關）；開咗唔會即刻再彈 */
export function yanmenDue(state: LifeGameState) {
  if (!yanmenOpen(state)) return false;
  const { page, action } = yanmenProgress(state);
  const { flags, stats, alive } = state.character;
  if (page >= chapterTwo.length || action || !alive || state.phase !== 'playing'
    || state.pending || state.pendingCombat || state.pendingGearCompare) return false;
  if (flags.ym_next_month === undefined) return true;
  return stats.monthsLived >= Number(flags.ym_next_month)
    || Number(flags.spar_stage ?? 1) >= Number(flags.ym_next_stage);
}

/** 每頁演武目標關數（讀到愈後愈接近第一百關） */
const STAGE_TARGET = [41, 41, 41, 45, 50, 55, 62, 68, 72, 78, 82, 88, 92, 94, 96, 98, 101, 101, 101];
export function scheduleYanmen(state: LifeGameState) {
  const { flags, stats } = state.character;
  flags.ym_next_month = stats.monthsLived + 2;
  const current = Number(flags.spar_stage ?? 1);
  const page = yanmenProgress(state).page;
  const target = STAGE_TARGET[page] ?? current + 5;
  flags.ym_next_stage = Math.min(current + 5, Math.max(current + 1, target));
}

/** 第十二幕〈鐵面〉：演武台過咗第一百關，同段無咎交手 */
export function startYanmenDuel(state: LifeGameState): string[] {
  if (bestSparStage(state.character) <= YM_DUEL_STAGE || yanmenProgress(state).action !== 'duel'
    || state.pendingCombat || state.phase !== 'playing' || !state.character.alive) return [];
  return startCombat(state, { source: 'event', title: '鐵面', foeName: '段無咎', foePower: 'boss', rewardOnWin: {}, rewardOnLose: {}, eventId: YM_DUEL_EVENT });
}

export const YM_ACT_LABELS = ['序 · 一', '序 · 二', '序 · 三', '第一幕', '第二幕', '第三幕', '第四幕', '第五幕', '第六幕', '第七幕', '第八幕', '第九幕', '第十幕 · 一', '第十幕 · 二', '第十幕 · 三', '第十一幕', '第十二幕', '第十三幕', '終幕'];
const ACT_NO = (page: number) => page < 12 ? page - 2 : page < 15 ? 10 : page - 4;
const ACTS = ACT_NO(chapterTwo.length - 1);

function pendingAnswer(state: LifeGameState) {
  const { page, answers } = yanmenProgress(state);
  return Boolean(yanmenChoice(page, answers) && answers.length > yanmenChoiceIndex(page));
}

/** 任務欄主線目標：第一章讀完、第二章未讀完 */
export function yanmenGoal(state: LifeGameState): CurrentGoal | null {
  if (!yanmenOpen(state)) return null;
  const { page, action } = yanmenProgress(state);
  if (page >= chapterTwo.length) return null;
  const kicker = `主線 · 第二章 ${Math.max(0, Math.min(ACTS, ACT_NO(page) - 1))}／${ACTS}`;
  const label = YM_ACT_LABELS[page] ?? '';
  const title = chapterTwo[page]?.title ?? '';
  const stage = Number(state.character.flags.spar_stage ?? 1);
  if (action === 'duel' && bestSparStage(state.character) <= YM_DUEL_STAGE) {
    return { id: 'ym_trial_gate', kicker, title: '鐵面 · 演武台第一百關', detail: '闖過分劍臺，才接得住段無咎的長刀。', progress: { cur: stage - 1, max: YM_DUEL_STAGE } };
  }
  if (action === 'duel') return { id: 'ym_duel', kicker, title: '第十二幕：接下段無咎的長刀', detail: '追刀校尉段無咎攔在分劍臺上。輸了也可以再來。', action: 'duel', actionLabel: '應戰' };
  if (page >= 3 && pendingAnswer(state)) return { id: 'ym_read', kicker, title: `續讀${label}〈${title}〉`, detail: '這一幕還沒讀完。', action: 'story', actionLabel: '續讀' };
  if (yanmenDue(state)) return { id: 'ym_due', kicker, title: `${label}〈${title}〉可以讀了`, detail: '點左邊卷軸或「續讀」，雁門路上又有新事。', action: 'story', actionLabel: '續讀' };
  const f = state.character.flags;
  const months = Math.max(0, Number(f.ym_next_month) - state.character.stats.monthsLived);
  const stages = Math.max(0, Number(f.ym_next_stage) - stage);
  return { id: 'ym_wait', kicker, title: `下一幕：${label}〈${title}〉`, detail: `再過 ${months} 個月，或演武台再闖 ${stages} 關，即可續讀。`, progress: { cur: 2 - Math.min(2, months), max: 2 } };
}
