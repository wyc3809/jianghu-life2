/**
 * 高頻／模板敘事覆蓋：key = `${eventId}::${choiceId}`
 * 結算時替換空洞「就「…」一事」模板，不改原 catalog 檔案 bulk。
 */
export const NARRATE_OVERRIDES: Record<string, string> = {
  'life_birth::cry': '你一哭，門外的人總算敢進來了。穩婆把你交到爹手上：「托住頭。嗓門這麼大，倒省我費心。」',
  'life_birth::quiet': '屋裡換了盞燈，你還睜着眼。穩婆把燈挪遠些，叫來看你的人都輕一點。',
  'childhood_play::stick': '你照說書人講的站法揮了幾下，把木劍磕掉一小截。天黑回家吃飯，端碗時才發覺手腕發酸。',
  'childhood_play::book': '你在棚邊聽完漏講的半回。說書人講到刺客錯認門牌，朝你一指：「這一段得記牢，下回可要問你。」',
  'family_poverty::help': '你在米行扛了一日米袋，掌櫃把工錢當面數清。回家路上，你買了半袋雜糧。',
  'family_poverty::complain': '你一句話頂了回去，順手把碗摔了。娘沒回嘴，提着空竹筒去鄰家借米。',
  'find_coin::keep': '你把那枚銅錢連紅線一起收好。賣菜人從你身邊走過，又低頭找了一趟。',
  'find_coin::return': '你追上賣菜人，把紅線繫着的銅錢還他。他捏住線頭笑了：「我家孩子用來練穿線的，丟了要問我的。」',
  'master_wanderer::learn': '道人讓你先把氣吐盡，再照他的數法練了三回。末了，他從袖裡抽出半卷吐納譜：「數亂了，就翻回頭看。」',
  'master_wanderer::ignore': '你把水碗還給茶棚，起身告辭。道人擰住葫蘆塞，慢慢往鎮外走。',
  'sect_recruit::join': '門中人把你的名寫在末行，腰牌交給你收着。「明早別趕着吃，過了山腰才有地方歇。」',
  'sect_recruit::decline': '你把腰牌推回去。門中人點了點頭，將本來替你留的名額劃去。',
  'sect_training::hard': '你把歪掉的那一式又打了幾遍，終於能收肘站穩。教習接過木樁，你才發覺手指還在抖。',
  'sect_training::rest': '你坐在院邊喘勻了氣。旁邊的師姐打完一式，退回來讓你看她收肘的地方。',
  'learn_sword::study': '你把殘頁上的圈點一一對過，照着修正出劍的角度。再練幾次，劍鋒便不往外飄了。',
  'learn_sword::sell': '書商把殘頁夾回書裡，當面點了銀兩給你。「你可想好，一出攤我就另找買主。」',
  'love_meet::talk': '你請對方替河燈點火，兩人一邊尋那盞燈漂到了哪裡，一邊沿橋欄走。臨走，你們約好下回在橋頭碰面。',
  'love_meet::shy': '你接回未點的河燈，隨人群走過橋。到另一頭回望時，方才那人已讓位給等着放燈的孩子。',
  'love_confess::yes': '你把那句話說完。對方把沒吃完的紙袋折好，走近一步：「下回有話，早點跟我說。」',
  'love_confess::wait': '你指着橋下問水位，把原先想說的話岔開了。分手時對方站了片刻，見你沒叫住，才往回走。',
  'duel_street::fight': '三招過後，對手退到豆腐攤前，先把劍收了。「我腳下沒站住。改日再請教。」',
  'duel_street::flee': '你往人群後讓，把街心留給對手。剛挪走攤子的賣豆腐人嘆了一聲，又把豆腐抬了回來。',
  'bandit_raid::defend': '你在城門前擋了一陣，兩輛車都推進了鎮。趕車人留下一包謝錢，又找了塊乾布給你裹傷。',
  'bandit_raid::hide': '你伏在牆外的草叢裡，等到馬蹄聲過了才起身。城門邊翻倒了一隻車簍，沒人顧得上撿。',
  'wealth_trade::invest': '你付了船訂，掌櫃在貨單上補了你的名字。布運到對岸售清，他按先前說好的份額把銀兩送來。',
  'wealth_trade::pass': '你謝絕入股，只替掌櫃把貨單誦給不識字的船家聽。船將離岸，掌櫃塞來一點茶錢。',
  'plague::aid': '你抬了幾趟水，又替藥童把粥分到病人門前。收鍋後腿直發軟，最後一桶水是街坊替你抬回去的。',
  'plague::flee_city': '你付錢搭了輛出鎮的車，在郊外找間空房住下。夜裡終於睡得踏實，隔日才有力氣添水煮飯。',
  'martial_tournament::enter': '最後一場，你在對方收招前挑開了兵刃。管事將頭名的賞銀交給你，又回身在榜首補上姓名。',
  'martial_tournament::watch': '你坐完三場比試，照着一位落敗弟子的步子，在地上劃出鞋印。原來他退的那一步，早把自己逼到了臺邊。',
  'inner_power::breakthrough': '第七日，你照着混元心法運完一遍，收功時氣息也沒有散。師兄開門一看，才把壺裡剩下的水添滿。',
  'betray_sect::explain': '你按時日把經過說了一遍。掌門問了兩次消息是從哪來的，最後把你和師兄都喊回桌前：「再把這一段對一遍。」',
  'betray_sect::leave': '你把腰牌留在原來坐的凳面上，從正門下山。守門弟子認出那塊牌，這回沒有照例叫你師兄。',
  'elder_task::accept': '收信人當面拆封，讀完便取紙寫了回帖。你連夜送回山門，長老摸了摸兩處印痕，才給你發腳錢。',
  'elder_task::refuse': '你說身上不舒服，這一趟走不了。長老問了聲可要叫大夫，收回信，轉手交給了門邊候着的弟子。',
  'rival_challenge::duel': '你按帖赴約。兩人打到最後一合，對方先鬆了手，拾起帖子說：「這回算你的。」',
  'treasure_map::dig': '鏟刃碰到一隻小鐵匣。你挖鬆四邊再提，匣子完整出了土，裡頭用油紙包着銀兩。',
  'wine_poet::recite': '你念了自己添上的末句。角落那人點了點前頭兩個字：「把這兩個換掉，這一回就通了。」說罷叫夥計開壇。',
  'wine_poet::drink': '你沒接詩，只替那人斟滿一碗。散席前你付了酒錢，伏在桌上，到夥計收碗才醒。',
  'assassin::fight': '你貼牆避開頭一刀，回身把來人打倒。他袖裡還有一小包銀兩，落地時散了出來。',
  'assassin::escape': '你扶着窗框翻進臨街的屋子，肩頭在窗扣擦破了一道。等趕到人多的地方，追來的腳步已聽不見。',
  'parent_ill::care': '你付了藥錢，回去把涼掉的那帖重煎一遍。天快亮時，病人總算自己端得起碗。',
  'parent_ill::doctor': '大夫診過脈，當面寫清每帖怎樣煎。你結了診金，鄰居在門外接過藥包，說灶火還沒熄。',
  'war_draft::serve': '你隨隊出了鎮，學會在馬蹄逼近時把隊形站住。回來點名那日，你胳膊的傷還得請人換布。',
  'war_draft::bribe': '你把銀兩塞進差役袖裡，名冊果然略過了你。排在後頭的鄰人看得清楚，上路時沒有跟你道別。',
  'inn_brawl::join': '你擋開推來的桌子，接了幾拳，肩膀也撞上櫃面。小二等兩邊都喘定了，才過來問碎碗算誰的。',
  'inn_brawl::mediate': '你叫兩桌各留一人，把旁邊的朋友先勸回座上。小二抄下破了幾隻碗，兩人這才肯一起把賬付了。',
  'secret_manual::read': '你依末頁的手勢翻掌，把前面不明白的兩式接了起來。再走一遍，終於能照着殘譜打出那一掌。',
  'gamble::play': '骰盅揭開，莊家看清點數，朝你推過一疊銅錢。「你清點，我還得開下一局。」',
  'gamble::quit': '你把沒押出去的錢數齊，收回荷包。莊家見你起身，順手把凳位讓給了下一個客人。',
  'rescue_child::save': '你拉着孩子的後領游到岸邊，幾雙手一齊把他接了上去。有人拿了條布巾給你，這才看見你手臂劃破了一道。',
  'herb_gather::go': '你翻過葉背，認準紫線才割了幾莖。藥鋪按分量付了銀兩，又留一帖讓你回家擦擦磨破的手。',
  'sect_promotion::trial': '你收腳站穩，長老這才在簽上添了個「可」字。管冊的師姐接過簽，把你填進了內門那頁。',
  'love_rival::confront': '你攔住對方，一起把信封上的落款對清楚。來人說完自己的那段，將未拆的信交還給你。',
  'love_rival::trust': '你把想問的那句收住，讓人帶着信先走。到橋另一頭，對方回身朝你點了一下頭。',
  'monk_alms::give': '你往缽裡放了幾枚銅錢。和尚數出其中一枚，叫來避雨的小孩：「拿去買熱餅，記得分你妹一半。」',
  'monk_alms::listen': '你在長凳上坐到雨小。和尚講到一半停下來，把缽挪給旁人騰地方：「後半段，下回遇見再講。」',
  'blacksmith::buy': '你付了銀兩，把新劍提到門外試了兩下。鐵匠見你握得太靠前，出來替你把手往後挪了些。',
  'blacksmith::apprentice': '你交了工料錢，替鐵匠拉了一下午風箱。他叫你只看鐵色：「到這個紅，才輪到你下錘。」',
  'court_summon::serve_court': '你在名冊寫上姓名。差役領你見過管事，回頭把一個裝着俸錢的封包交給你：「明早別走正門，從側廊報到。」',
  'court_summon::decline_court': '你把文書親手交回。差役查過印角，當面劃去了候錄簿上的名字，客氣地送你出門。',
  'jianghu_rumor::investigate': '你沿着那茶客的話查去，找到幾個被藏起來的物件。失主來領時塞給你幾兩銀子，又指給你看他們逃走用的是哪條巷。',
  'jianghu_rumor::ignore_rumor': '你付了茶錢便走。隔壁桌才換了一撥客，傳聞已從橋頭搬到了碼頭。',
  'poison_test::taste': '你抿過一口，等藥味散了才將感覺逐樣講給管藥的人。他把你說的記到方子底下，這才讓人把餘藥撤走。',
  'poison_test::send': '你把藥碗推到弟子面前。旁邊幾人都看見了，散了之後，輪值煎藥那一欄沒人肯簽。',
  'wedding::gift': '你把賀禮交到禮簿那桌。主人認出你的名字，親手把你領到空位，先給你添了一杯酒。',
  'wedding::perform': '你走到院裡打了一套拳，收勢時刻意給追看的孩子留了地方。主人在席上等你，叫人把那份熱菜端了回來。',
  'night_assault::practice': '你把那一式拆開重練，劍尖到最後總算不往旁邊偏。收劍回屋，虎口已磨破了一小塊。',
  'caravan_guard::guard': '你跟着車走過岔口，一直押到收貨的院門。鏢主逐箱驗過封條，照約把腳錢當面數給你。',
  'lost_in_forest::calm': '你沿水聲慢慢下坡，再也沒遇到那根倒木。到溪邊，沿岸石上有人踩過一道窄路。',
  'lost_in_forest::panic': '你撥開灌木硬闖了幾步，讓刺條劃破了臉。腳下又是那根倒木，你這才停下來。',
  'sect_library::steal_read': '你抽出那卷，趁樓下還在添油抄了半頁。聽見有人踩上樓梯，你把卷按原方向塞了回去。',
  'sect_library::proper': '你把要借的卷名寫進簿。值守翻出書，將燈往你這頭挪了一點：「你抄完這頁，我再送回去。」',
  'old_age_reflect::write': '你從一條忘了名字的山路寫起，又補了沿途能借宿的幾處屋檐。有人借讀，你便在卷尾替他畫了一個岔口。',
  'old_age_reflect::teach': '你到院裡替孩子們把腳一隻隻擺正。有個練了幾趟總算沒晃，你把他叫過來，讓他去教旁邊那個。',
  'fatal_illness::fight': '外地買來的藥喝了幾帖，這回能坐起來吃飯了。大夫來複診，先叫家人把熬了一早上的米湯端上。',
  'fatal_illness::accept': '你請家人把四處替你問藥的人都勸回去，搬了把椅子坐到窗邊。有人送來一碗粥，你叫他也坐下吃點。',
  'final_duel::all_in': '你上臺與那人打了最後一場。對方收兵下去時，管事拿走了名牌，你還站在原地把那口氣喘勻。',
  'final_duel::retire': '你在堂下洗完手，把刀鞘交給替你收兵器的人。約戰的等了一會兒，自己取下了你的名牌。',
  'inheritance::pass': '你在規矩末行填上照管家事的人，叫全家傳着看了一遍。長輩撥了撥印紙：「印蓋下去，原件就由你收好。」',
  'random_fortune::pay': '你付了錢，把銅錢拋在卦紙上。先生沒急着開口，先問你那件事打算哪天去做，再叫你等到路乾了才動身。',
  'kidnap_plot::rescue': '你摸進柴房割開麻繩，把人從牆頭送出去。有人接住了他，你隨後跳下來，落地時扯得肋下生疼。',
  'peaceful_year::rest': '你把鬆掉的幾塊磚補回去，才把醬缸挪到太陽下。晚上點着燈，把話本剩下的半回看完了。',
  'accident_fall::lucky': '你抓住藤蔓，踩着石縫往上挪。回到坡頂時手還攥着一片藤葉，你坐了半晌才鬆開。',
  'meet_hermit::kowtow': '老人沿石階走了一回，叫你只看他落腳的位置。「別趕。先把後腳提起來。」你又跟他走了一遭。',
  'meet_hermit::miss': '你站了一會兒，還是向老人辭行。他收起茶碗，指了指回程那條不積泥的路。',
};


export function overrideKey(eventId: string, choiceId: string): string {
  return `${eventId}::${choiceId}`;
}

export function lookupNarrateOverride(eventId: string, choiceId: string): string | undefined {
  return NARRATE_OVERRIDES[overrideKey(eventId, choiceId)];
}

/** 套用覆蓋到效果列表中的第一條 narrate */
export function applyNarrateOverrideToEffects(
  eventId: string,
  choiceId: string,
  effects: import('@interfaces/lifeEngine').GameEffect[],
): import('@interfaces/lifeEngine').GameEffect[] {
  const text = lookupNarrateOverride(eventId, choiceId);
  if (!text) return effects;
  let replaced = false;
  return effects.map((eff) => {
    if (!replaced && eff.type === 'narrate') {
      replaced = true;
      return { ...eff, text };
    }
    return eff;
  });
}

export function isTemplateNarrate(text: string): boolean {
  const s = String(text ?? '');
  // 拆開寫，避免審計掃到本檔原始碼誤報
  const inkTail = '這段經過像一頁' + '墨跡';
  return (s.includes('就「') && s.includes('一事，你選擇「')) || s.includes(inkTail);
}
