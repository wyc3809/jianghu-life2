import type { GameEvent } from '@interfaces/lifeEngine';
import { withRiskAndThree } from '@core/life/choiceEnrich';

/**
 * 金庸書卷 tropes（可辨識橋段，文言手寫敘事）
 * special → 奇遇池；其餘 → 翻頁日常池
 */
const RAW: GameEvent[] = [
  {
    id: 'jy_snake_blood',
    title: '蛇谷飲血',
    body: '石上盤着一條蛇，頸下有道新傷。老人拿碗接了血。「這血走經脈。喝多了，毒也走經脈。」',
    tags: ['special', 'martial', 'secret', 'jinyong'],
    weight: 7,
    requirements: { minAge: 16, once: true, minAttrs: { genGu: 35 } },
    choices: [
      {
        id: 'drink',
        text: '咬牙飲下蛇血',
        outcomes: [
          {
            effects: [
              { type: 'maxQi', amount: 28 },
              { type: 'qi', amount: 40 },
              { type: 'martial', amount: 10 },
              { type: 'attr', delta: { genGu: 3 } },
              { type: 'health', amount: -18 },
              { type: 'condition', id: 'poison' },
              { type: 'flag', key: 'jy_snake_blood', value: true },
              {
                type: 'narrate',
                text: '你接過碗，一口喝完。胃裡先絞起來，接着兩臂發熱。老人把你按回石上，叫你趁這時運氣。',
              },
            ],
          },
        ],
      },
      {
        id: 'dab',
        text: '只以蛇血擦傷口',
        outcomes: [
          {
            effects: [
              { type: 'maxQi', amount: 10 },
              { type: 'martial', amount: 4 },
              { type: 'health', amount: -6 },
              {
                type: 'narrate',
                text: '你用布角沾血，點在舊傷上。皮肉一緊，傷口收住了，四周卻腫了起來。',
              },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '怕毒入骨，退去',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你把那碗蛇血推回去。老人也沒再勸，端着它沿石徑往谷裡走。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_cliff_cave',
    title: '絕壁殘譜',
    body: '落石封了來路。你摸着崖縫往裡走，摸到一排拳腳圖。盡頭坐着一副白骨，膝上還放着墨石。',
    tags: ['special', 'martial', 'secret', 'jinyong'],
    weight: 6,
    requirements: { minAge: 15, once: true },
    choices: [
      {
        id: 'study',
        text: '借洞中餘糧苦摹',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'jy_cliff_fist', name: '絕壁殘拳' },
              { type: 'martial', amount: 14 },
              { type: 'maxHealth', amount: 12 },
              { type: 'attr', delta: { wuXing: 2 } },
              { type: 'flag', key: 'jy_cliff_cave', value: true },
              {
                type: 'narrate',
                text: '你照石圖練了幾天。最後一式須把後腳橫過來，在窄縫裡才有地方轉身。',
              },
            ],
          },
        ],
      },
      {
        id: 'rubbing',
        text: '匆匆拓印便走',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 5 },
              { type: 'money', amount: 8 },
              {
                type: 'narrate',
                text: '你拓了半幅拳圖，循藤摸上崖。鎮上刻碑人看過拓紙，出了八兩借去摹一份。',
              },
            ],
          },
        ],
      },
      {
        id: 'flee',
        text: '怕有機關，急退',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: -8 },
              {
                type: 'narrate',
                text: '你忙着退回崖口，膝頭擦過石尖。到了平路，才敢停下裹傷。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_cold_pool',
    title: '寒潭吐納',
    body: '潭邊有張石床，四角結霜。一個採藥人從那兒下來，甩着手說：「我坐過一晚。別把靴子也泡了。」',
    tags: ['special', 'martial', 'secret', 'jinyong'],
    weight: 6,
    requirements: { minAge: 17, once: true, minAttrs: { wuXing: 30 } },
    choices: [
      {
        id: 'soak',
        text: '入潭運功七七四十九日',
        outcomes: [
          {
            effects: [
              { type: 'maxQi', amount: 22 },
              { type: 'qi', amount: 35 },
              { type: 'martial', amount: 8 },
              { type: 'attr', delta: { genGu: 2, wuXing: 1 } },
              { type: 'health', amount: -10 },
              { type: 'flag', key: 'jy_cold_pool', value: true },
              {
                type: 'narrate',
                text: '你每天入潭，到指節能在水下伸直才上岸。四十九日過去，氣息沉下來，兩膝卻隔幾步就要歇一歇。',
              },
            ],
          },
        ],
      },
      {
        id: 'short',
        text: '只坐石床一晝夜',
        outcomes: [
          {
            effects: [
              { type: 'maxQi', amount: 8 },
              { type: 'qi', amount: 15 },
              { type: 'martial', amount: 3 },
              {
                type: 'narrate',
                text: '石床冷得翻不了身。你索性坐到天亮，起身時胸口的悶熱已經退了。',
              },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '怕寒傷身，離去',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你探了探水，指節立刻發僵。採藥人正收繩，你便跟他一同下山。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_ancient_tomb',
    title: '古墓寒玉',
    body: '墓道有風，寒玉床四周一點灰也沒留住。床腳的石匣掀開一角，露出一冊薄書。',
    tags: ['special', 'martial', 'secret', 'jinyong'],
    weight: 5,
    requirements: { minAge: 18, once: true, maxNature: { e: 60 } },
    choices: [
      {
        id: 'read',
        text: '臥寒玉讀冊',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'jy_tomb_step', name: '墓中步' },
              { type: 'martial', amount: 12 },
              { type: 'maxQi', amount: 16 },
              { type: 'attr', delta: { danShi: 2 } },
              { type: 'flag', key: 'jy_ancient_tomb', value: true },
              {
                type: 'narrate',
                text: '冊裡只畫落腳處。你躺在床上背熟，落地繞石匣一圈，竟能避開滿地碎瓦。',
              },
            ],
          },
        ],
      },
      {
        id: 'take_box',
        text: '只取石匣便走',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: 40 },
              { type: 'martial', amount: 3 },
              {
                type: 'narrate',
                text: '匣裡有半卷圖譜和一枚舊玉。玉鋪收了玉，你把還能看懂的那幾頁留下。',
              },
            ],
          },
        ],
      },
      {
        id: 'seal',
        text: '原樣封回',
        outcomes: [
          {
            effects: [
              { type: 'nature', delta: { xia: 1 } },
              {
                type: 'narrate',
                text: '你把冊子壓回匣底，推好石蓋。墓道漏風，出去前你又把鬆了的門石塞緊。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_nine_yin_scraps',
    title: '玄陰殘頁',
    body: '有人把帛書藏在香灰底下。殘頁倒着摺，翻過來才看見「玄陰」兩字。',
    tags: ['special', 'martial', 'secret', 'jinyong'],
    weight: 5,
    requirements: { minAge: 18, once: true, minAttrs: { wuXing: 45 } },
    choices: [
      {
        id: 'decipher',
        text: '顛倒讀之，硬練',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'jy_xuan_yin', name: '玄陰殘式' },
              { type: 'martial', amount: 16 },
              { type: 'maxQi', amount: 18 },
              { type: 'health', amount: -14 },
              { type: 'condition', id: 'internal' },
              { type: 'flag', key: 'jy_nine_yin', value: true },
              {
                type: 'narrate',
                text: '你循倒寫的路數行氣，手指一寸寸冷下去。練到第二頁，已能聚住那股寒氣，胸口卻泛起痛來。',
              },
            ],
          },
        ],
      },
      {
        id: 'sell',
        text: '賣給識貨人',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: 70 },
              { type: 'reputation', amount: -2 },
              {
                type: 'narrate',
                text: '書商一摸帛就開價。到晚飯時他已把書攤在櫃上，逢人便說是你帶進鎮的。',
              },
            ],
          },
        ],
      },
      {
        id: 'burn',
        text: '怕惹禍，付之一炬',
        outcomes: [
          {
            effects: [
              { type: 'nature', delta: { xia: 1 } },
              {
                type: 'narrate',
                text: '你借廟前那點火燒了殘頁。帛捲到最後，還認得出一個「陰」字。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_nine_yang',
    title: '純陽殘息',
    body: '老僧背靠石壁，袍角都乾了。旁邊的溫泉日夜冒氣，壁上尚有他指寫的「純陽」兩字。',
    tags: ['special', 'martial', 'secret', 'jinyong'],
    weight: 5,
    requirements: { minAge: 18, once: true, minNature: { xia: 8 }, maxNature: { e: 45 } },
    choices: [
      {
        id: 'breathe',
        text: '依壁吐納',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'jy_chun_yang', name: '純陽殘息' },
              { type: 'maxQi', amount: 24 },
              { type: 'maxHealth', amount: 18 },
              { type: 'martial', amount: 11 },
              { type: 'health', amount: 10 },
              { type: 'flag', key: 'jy_nine_yang', value: true },
              {
                type: 'narrate',
                text: '你背抵石壁吐納。第一遍只暖了胸口，到第四遍，早年跌傷的肩也能轉動了。',
              },
            ],
          },
        ],
      },
      {
        id: 'bury',
        text: '先葬老僧，再學',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 6 },
              { type: 'maxQi', amount: 10 },
              { type: 'nature', delta: { xia: 2 } },
              { type: 'reputation', amount: 3 },
              {
                type: 'narrate',
                text: '你撿石替老僧起了個墳。採蕨人見你忙到傍晚，留下兩捆柴，讓你在泉邊多坐一會。',
              },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '不敢貪功，退去',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你把老僧的袍角拉平，照原路上山。泉汽太濃，走到坡頂才看清鞋上沾的泥。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_toad_pool',
    title: '蟾池奇功',
    body: '池沿的石碑已經歪了，上刻「以毒攻毒」。水底露出半面鐵牌，幾隻蟾蹲在碑腳。',
    tags: ['special', 'martial', 'secret', 'jinyong'],
    weight: 4,
    requirements: { minAge: 17, once: true, minNature: { xie: 5 } },
    choices: [
      {
        id: 'train',
        text: '按碑文硬練蛤蟆式',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'jy_toad_art', name: '蟾池功' },
              { type: 'martial', amount: 13 },
              { type: 'maxQi', amount: 12 },
              { type: 'attr', delta: { genGu: 2 } },
              { type: 'nature', delta: { xie: 2, kuang: 1 } },
              { type: 'condition', id: 'poison' },
              { type: 'flag', key: 'jy_toad', value: true },
              {
                type: 'narrate',
                text: '你伏到與蟾齊高，照碑文鼓息。掌外緣漸能發勁，嘴角到夜裡還是麻的。',
              },
            ],
          },
        ],
      },
      {
        id: 'take_plate',
        text: '只撈鐵牌',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: 25 },
              { type: 'martial', amount: 2 },
              {
                type: 'narrate',
                text: '你用枝條挑起鐵牌。刮掉鏽才見背面的穴道圖，城裡的大夫出銀把它買去。',
              },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '嫌惡，遠離',
        outcomes: [
          {
            effects: [
              { type: 'nature', delta: { xia: 1 } },
              {
                type: 'narrate',
                text: '池沿沒有乾石可踩。你沿著碑背走了一圈，從原來那條小路退回去。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_jade_bee',
    title: '玉蜂漿',
    body: '山坳的蜂巢白得扎眼。老人拿布裹好手，剜出一塊蜜給你看：「跌傷了，吃一點便夠。」',
    tags: ['special', 'martial', 'jinyong'],
    weight: 5,
    requirements: { minAge: 14, once: true },
    choices: [
      {
        id: 'eat',
        text: '取蜜服下',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: 25 },
              { type: 'maxHealth', amount: 10 },
              { type: 'qi', amount: 20 },
              { type: 'martial', amount: 4 },
              { type: 'flag', key: 'jy_jade_bee', value: true },
              {
                type: 'narrate',
                text: '你含了半口蜜。舊疤先癢，等那股熱退了，手肘能屈得比早上更深。',
              },
            ],
          },
        ],
      },
      {
        id: 'salve',
        text: '煉成傷藥',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: 30 },
              { type: 'reputation', amount: 2 },
              { type: 'health', amount: 8 },
              {
                type: 'narrate',
                text: '你熬成一小鍋膏。跌打師傅付了銀，刮回一勺到瓷盒裡，教你薄薄抹在傷處。',
              },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '怕蜂群，不取',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '蜂群追到樹邊。你伏低身讓牠們過去，才找路回到山腳。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_beggar_chicken',
    title: '叫化贈雞',
    body: '橋底有人敲裂雞上的泥殼。老乞丐掰下一隻腿：「給你。吃完把胳膊抬起來，我看你怎麼用力。」',
    tags: ['ordinary', 'martial', 'jinyong', 'story'],
    weight: 14,
    requirements: { minAge: 12, maxAge: 55 },
    choices: [
      {
        id: 'eat_learn',
        text: '吃雞並請教',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: 12 },
              { type: 'martial', amount: 6 },
              { type: 'attr', delta: { wuXing: 1 } },
              { type: 'nature', delta: { xia: 1 } },
              { type: 'flag', key: 'met_beggar_chef', value: true },
              {
                type: 'narrate',
                text: '他一手啃雞，一手推你肘尖。「肩放下來，再推。」第二次他果然被你推開了半步。',
              },
            ],
          },
        ],
      },
      {
        id: 'share',
        text: '分酒與他對酌',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -6 },
              { type: 'reputation', amount: 2 },
              { type: 'martial', amount: 2 },
              { type: 'nature', delta: { xia: 2 } },
              {
                type: 'narrate',
                text: '你買了一壺酒。老人喝得慢，拿兩隻碗比了比空門，臨走把好洗的那隻留給你。',
              },
            ],
          },
        ],
      },
      {
        id: 'refuse',
        text: '疑是圈套，走開',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你擺擺手離開。老人把雞腿放回荷葉上，拿到橋頭去餵等在那裡的黃狗。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_temple_eavesdrop',
    title: '破廟偷拳',
    body: '你在破廟供桌下避雨，忽聽門軸響。進來的兩人脫了濕鞋，赤腳在磚地上拆掌。',
    tags: ['ordinary', 'martial', 'jinyong'],
    weight: 12,
    requirements: { minAge: 13, maxAge: 50 },
    choices: [
      {
        id: 'watch',
        text: '屏息偷學',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 7 },
              { type: 'attr', delta: { wuXing: 2, danShi: 1 } },
              { type: 'flag', key: 'jy_eavesdrop', value: true },
              {
                type: 'narrate',
                text: '你抬起桌布一角，看他們換過幾次步。人走後，你照濕腳印走了一遍。',
              },
            ],
          },
        ],
      },
      {
        id: 'cough',
        text: '忍不住出聲',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: -15 },
              { type: 'money', amount: -20 },
              { type: 'reputation', amount: -3 },
              {
                type: 'narrate',
                text: '你咳出一聲，桌布立刻被掀開。兩人把你拖到門外，還拿走了鞋旁的錢袋。',
              },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '趁早溜走',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 1 },
              {
                type: 'narrate',
                text: '你從後窗下去，踩着簷下乾磚繞過去。這才看清他們進廟時把鞋留在何處。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_lake_sword',
    title: '湖底沉劍',
    body: '湖水退到柳根以下。離岸幾丈處露出一段劍柄，舊布劍穗還纏在上頭。',
    tags: ['ordinary', 'martial', 'gear', 'jinyong'],
    weight: 10,
    requirements: { minAge: 16, once: true },
    choices: [
      {
        id: 'dive',
        text: '潛水拔劍',
        outcomes: [
          {
            effects: [
              { type: 'grantGear', gearId: 'old-sword' },
              { type: 'martial', amount: 5 },
              { type: 'health', amount: -8 },
              { type: 'flag', key: 'jy_lake_sword', value: true },
              {
                type: 'narrate',
                text: '劍身卡在泥裡。你用腳蹬了兩次才拔出來，小腿在湖石上刮了一道。',
              },
            ],
          },
        ],
      },
      {
        id: 'mark',
        text: '做記號，改日再取',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 1 },
              {
                type: 'narrate',
                text: '你在柳幹刻線，留着辨水位。下回來看，水已漲過刻線，劍柄也找不着了。',
              },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '怕是凶物，不取',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你用一根長枝量了量水深。枝頭一下就沒了，你收好行囊回到官道。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_desert_map',
    title: '大漠殘圖',
    body: '駱駝走過的沙坡上落了半張羊皮圖。圖沒畫盡，井旁倒有一個歪歪的刀形記號。',
    tags: ['ordinary', 'jinyong', 'adventure'],
    weight: 11,
    requirements: { minAge: 18 },
    choices: [
      {
        id: 'follow',
        text: '按圖西行數日',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: 45 },
              { type: 'martial', amount: 4 },
              { type: 'health', amount: -12 },
              { type: 'attr', delta: { fuYuan: 1 } },
              {
                type: 'narrate',
                text: '照圖向西走了幾日，你從枯井壁裡摳出一箱銀。水先喝完，最後那段路只能走走停停。',
              },
            ],
          },
        ],
      },
      {
        id: 'sell_map',
        text: '賣給西域商胡',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: 28 },
              {
                type: 'narrate',
                text: '商人用指甲刮了刮井旁的記號，當場數銀買圖，還叫徒弟多裝了兩袋水。',
              },
            ],
          },
        ],
      },
      {
        id: 'discard',
        text: '撕碎棄於風',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你撕了羊皮，把畫井的那角掰碎。回頭時，馱隊已翻過前邊的沙坡。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_rival_letter',
    title: '挑戰帖到',
    body: '斷箭釘着一封戰書。字條約你三日後到林外，末尾另寫一行：「敗者留一指。」',
    tags: ['ordinary', 'combat', 'jinyong', 'road'],
    weight: 12,
    requirements: { minAge: 16, minMartial: 12 },
    choices: [
      {
        id: 'accept',
        combatIntro: '那人把斷箭擱在兩塊石頭之間，刀一拔，先指你右手。',
        text: '應戰',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 5 },
              { type: 'reputation', amount: 4 },
              { type: 'health', amount: -16 },
              { type: 'nature', delta: { kuang: 1 } },
              {
                type: 'narrate',
                text: '你在林外贏了，袖底也多了道傷。對手把割破的袖子一扯，自己先退出林去。',
              },
            ],
          },
        ],
      },
      {
        id: 'delay',
        text: '回帖改期',
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: -1 },
              { type: 'martial', amount: 2 },
              {
                type: 'narrate',
                text: '你在回帖寫了「病體未癒」，請那人再等半月。他肯等，鎮上卻先傳開了。這幾天你在院裡多打了幾趟樁。',
              },
            ],
          },
        ],
      },
      {
        id: 'ignore',
        text: '當作無見物',
        combat: false,
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: -4 },
              {
                type: 'narrate',
                text: '你把戰書留在桌上。第三天入夜，茶棚已有人把林外空着的兩塊石頭說給全桌聽。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_wedding_escape',
    title: '花轎劫緣',
    body: '花轎在山道上停了一次。轎裡有人把手伸出簾外，壓着聲說：「別叫他們把我抬過那個坡。」',
    tags: ['ordinary', 'romance', 'jinyong', 'story'],
    weight: 10,
    requirements: { minAge: 16, maxAge: 45 },
    choices: [
      {
        id: 'save',
        text: '截轎相救',
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 6 },
              { type: 'nature', delta: { xia: 3 } },
              { type: 'health', amount: -12 },
              { type: 'money', amount: -10 },
              { type: 'flag', key: 'jy_wedding_save', value: true },
              {
                type: 'narrate',
                text: '你斬斷轎槓，引人鑽竹林，手背被追來的刀刮了一道。對方拿玉佩抵過路錢，又低聲說了西湖。',
              },
            ],
          },
        ],
      },
      {
        id: 'watch',
        text: '袖手旁觀',
        outcomes: [
          {
            effects: [
              { type: 'nature', delta: { xie: 1 } },
              {
                type: 'narrate',
                text: '你往路邊讓開。轎夫重新抬穩轎子，簾外那隻手沒再伸出來。',
              },
            ],
          },
        ],
      },
      {
        id: 'report',
        text: '通報官差',
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 2 },
              { type: 'world', delta: { order: 2 } },
              {
                type: 'narrate',
                text: '官差跟你趕到坡上，轎已過去。他蹲下量了量鞋印，叫人去前頭關口問。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_drunken_fist',
    title: '醉漢傳拳',
    body: '酒肆一名醉客提着酒壺在人縫裡晃，壺嘴一次也沒撞到桌角。店小二趁倒酒說：「他以前開拳館。」',
    tags: ['ordinary', 'martial', 'jinyong'],
    weight: 13,
    requirements: { minAge: 15, maxAge: 60 },
    choices: [
      {
        id: 'toast',
        text: '敬酒求教',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -12 },
              { type: 'learnSkill', skillId: 'jy_drunk_step', name: '醉步殘影' },
              { type: 'martial', amount: 8 },
              { type: 'attr', delta: { danShi: 2 } },
              {
                type: 'narrate',
                text: '他叫你跟着換腿。你先撞翻一張凳，到第三趟才端住碗。小二把倒酒和修凳的錢一起記給你。',
              },
            ],
          },
        ],
      },
      {
        id: 'carry',
        text: '扶他回去',
        outcomes: [
          {
            effects: [
              { type: 'nature', delta: { xia: 2 } },
              { type: 'reputation', amount: 2 },
              { type: 'martial', amount: 2 },
              {
                type: 'narrate',
                text: '你扶他到巷口。他看你一路用肩扛人，拆下包拳譜的油紙，反手畫了個肘形給你。',
              },
            ],
          },
        ],
      },
      {
        id: 'mock',
        text: '嘲笑走開',
        outcomes: [
          {
            effects: [
              { type: 'nature', delta: { e: 1 } },
              {
                type: 'narrate',
                text: '你笑出聲。醉客向旁一步，你手裡的碗已到了他掌上。「拿穩了再開口。」',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_snow_herb',
    title: '雪山靈藥',
    body: '雪線下有一株葉背白花花的草。牧人挖開旁邊的雪給你看：「根是紅的。熬湯有用，喝着可疼。」',
    tags: ['ordinary', 'jinyong', 'martial'],
    weight: 11,
    requirements: { minAge: 16 },
    choices: [
      {
        id: 'brew',
        text: '熬湯服下',
        outcomes: [
          {
            effects: [
              { type: 'maxHealth', amount: 14 },
              { type: 'health', amount: 20 },
              { type: 'maxQi', amount: 8 },
              { type: 'martial', amount: 3 },
              {
                type: 'narrate',
                text: '湯苦得你含不住第二口。喝完足足疼了小半個時辰，後來連握不緊的兩指也能屈伸了。',
              },
            ],
          },
        ],
      },
      {
        id: 'sell_herb',
        text: '帶回鎮上售賣',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: 55 },
              {
                type: 'narrate',
                text: '藥鋪掌櫃掰了一截根驗色，稱好了銀，另拿濕布裹住草葉，免得枯了。',
              },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '原株留下',
        outcomes: [
          {
            effects: [
              { type: 'nature', delta: { xia: 1 } },
              {
                type: 'narrate',
                text: '你把露在外面的根重新掩好。牧人正牽羊過來，你請他別把羊趕到這一片。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_poison_finger',
    title: '指上劇毒',
    body: '袖口中了毒針，指頭已見青。蘇問春攤開針囊：「我有重藥。若不肯試，這截指頭便留不得。」',
    tags: ['ordinary', 'jinyong', 'risk'],
    weight: 9,
    requirements: { minAge: 16, once: true },
    choices: [
      {
        id: 'counter',
        text: '以毒攻毒硬抗',
        outcomes: [
          {
            effects: [
              { type: 'maxQi', amount: 10 },
              { type: 'martial', amount: 5 },
              { type: 'health', amount: -22 },
              { type: 'condition', id: 'poison' },
              { type: 'flag', key: 'jy_poison_finger', value: true },
              {
                type: 'narrate',
                text: '你喝了大夫的重藥。燒退後指皮發黑，還能彎；大夫叫你再坐一會，別急着去碰兵器。',
              },
            ],
          },
        ],
      },
      {
        id: 'cut',
        text: '咬牙切斷指尖',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: -30 },
              { type: 'martial', amount: -2 },
              { type: 'attr', delta: { danShi: -1 } },
              { type: 'nature', delta: { kuang: 1 } },
              {
                type: 'narrate',
                text: '大夫把斷指包進布裡。你用剩下的指頭扣住劍柄，試了幾回，劍尖仍有些抖。',
              },
            ],
          },
        ],
      },
      {
        id: 'delay',
        text: '先尋解藥',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -35 },
              { type: 'health', amount: -8 },
              { type: 'reputation', amount: 1 },
              {
                type: 'narrate',
                text: '你跑到第三家醫館才買到對症的藥。指尖青色停住了，大夫把煎剩的藥渣留下查驗。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_blind_zither',
    title: '盲者鼓琴',
    body: '千燈渡口的琴師彈到半曲，按住一根弦。「你走路每三步便重一下。等船還早，坐下聽。」',
    tags: ['ordinary', 'martial', 'jinyong', 'story'],
    weight: 12,
    requirements: { minAge: 14 },
    choices: [
      {
        id: 'listen',
        text: '坐下聽完整曲',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 5 },
              { type: 'attr', delta: { wuXing: 2, meiLi: 1 } },
              { type: 'qi', amount: 12 },
              {
                type: 'narrate',
                text: '你照他撥弦的輕重換氣。曲終重新走過木板，第三步總算沒有踏響。',
              },
            ],
          },
        ],
      },
      {
        id: 'pay',
        text: '擲銀請他點撥',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -15 },
              { type: 'martial', amount: 8 },
              { type: 'learnSkill', skillId: 'jy_zither_breath', name: '弦息法' },
              {
                type: 'narrate',
                text: '琴師收了銀，拿琴桿點你肩井。「弦一鬆，你也鬆。」你跟過三遍，才把弦息記牢。',
              },
            ],
          },
        ],
      },
      {
        id: 'pass',
        text: '趕路不停',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你趕上船。船離岸時，琴師已接回方才停下的那一段。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_manual_burn',
    title: '火中搶譜',
    body: '藏書樓起火，門楣已落了一邊。從門縫看去，靠牆那冊拳譜還有半邊沒燒焦。',
    tags: ['ordinary', 'martial', 'jinyong', 'risk'],
    weight: 9,
    requirements: { minAge: 15, once: true },
    choices: [
      {
        id: 'rush',
        text: '衝入搶譜',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'jy_ash_manual', name: '灰中拳' },
              { type: 'martial', amount: 10 },
              { type: 'health', amount: -20 },
              { type: 'condition', id: 'scar' },
              { type: 'nature', delta: { kuang: 2 } },
              { type: 'flag', key: 'jy_manual_burn', value: true },
              {
                type: 'narrate',
                text: '你把焦譜裹進外衣，貼着樓梯退下來。到街上才咳出血，譜上還勉強認得幾式。',
              },
            ],
          },
        ],
      },
      {
        id: 'bucket',
        text: '先救火再尋',
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 5 },
              { type: 'nature', delta: { xia: 2 } },
              { type: 'martial', amount: 2 },
              { type: 'health', amount: -6 },
              {
                type: 'narrate',
                text: '你接了街坊的水桶往上潑。樓沒保住，火卻沒過隔牆；隔壁住戶替你包了燙傷。',
              },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '遠觀不介入',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你退到街對面。樓梯塌下來時，門縫裡已看不到那本拳譜。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_lonely_sword_tomb',
    title: '劍塚試鋒',
    body: '劍塚中央有一柄亮刃，周圍的全生了鏽。碑上寫着：「以武會友，取劍先問招。」',
    tags: ['ordinary', 'martial', 'gear', 'jinyong'],
    weight: 8,
    requirements: { minAge: 17, minMartial: 20, once: true },
    choices: [
      {
        id: 'draw',
        text: '依禮拔劍比試幻影',
        outcomes: [
          {
            effects: [
              { type: 'grantGear', gearId: 'iron-blade' },
              { type: 'martial', amount: 7 },
              { type: 'reputation', amount: 3 },
              { type: 'health', amount: -10 },
              {
                type: 'narrate',
                text: '你照碑文先行禮。拔劍時有影子迫來三招，最後一下擦傷了手，等你站穩才散。',
              },
            ],
          },
        ],
      },
      {
        id: 'bow',
        text: '只祭拜不取',
        outcomes: [
          {
            effects: [
              { type: 'nature', delta: { xia: 2 } },
              { type: 'martial', amount: 3 },
              { type: 'qi', amount: 10 },
              {
                type: 'narrate',
                text: '你焚香行禮。轉身前照碑旁那副足印走了一遍，才明白第一步為何要退。',
              },
            ],
          },
        ],
      },
      {
        id: 'steal',
        text: '強行拔走',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: -25 },
              { type: 'condition', id: 'internal' },
              { type: 'nature', delta: { e: 2 } },
              { type: 'reputation', amount: -5 },
              {
                type: 'narrate',
                text: '你抓了劍就拔，一股力從腕上倒衝。劍跌回石縫時，你連站直都得扶碑。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_peach_island',
    title: '桃花塢謎',
    body: '島上有人留了一盤殘棋，棋缽裡放着木籤：「解了可宿。摘桃請走另一頭。」',
    tags: ['ordinary', 'jinyong', 'story'],
    weight: 10,
    requirements: { minAge: 16, minAttrs: { wuXing: 35 }, once: true },
    choices: [
      {
        id: 'solve',
        text: '推演殘局',
        outcomes: [
          {
            effects: [
              { type: 'attr', delta: { wuXing: 3 } },
              { type: 'martial', amount: 4 },
              { type: 'qi', amount: 15 },
              { type: 'flag', key: 'jy_peach', value: true },
              {
                type: 'narrate',
                text: '你把白子落在盤角。小屋的門很快打開，主人問你為甚麼肯捨中間那幾子。',
              },
            ],
          },
        ],
      },
      {
        id: 'eat_peach',
        text: '只吃桃便走',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: 10 },
              { type: 'money', amount: 5 },
              {
                type: 'narrate',
                text: '你在桃樹下吃了兩個。看園人塞來幾枚銅錢，請你順手把空籃帶給對岸的船家。',
              },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '怕有陷阱，離去',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你替石桌收好散落的棋子，原盤沒動。下坡時，船家已把船靠回岸邊。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_drowned_revive',
    title: '落水回陽',
    body: '橋板一斷，你跌進河裡。再能喘氣時，背上按着一隻手。「把水吐出來。還聽得見我嗎？」',
    tags: ['ordinary', 'martial', 'jinyong'],
    weight: 8,
    requirements: { minAge: 12, once: true },
    choices: [
      {
        id: 'cling',
        text: '咬牙承接內力',
        outcomes: [
          {
            effects: [
              { type: 'maxQi', amount: 15 },
              { type: 'qi', amount: 30 },
              { type: 'martial', amount: 6 },
              { type: 'health', amount: 15 },
              { type: 'flag', key: 'jy_revive', value: true },
              {
                type: 'narrate',
                text: '你吸着那股真氣，把肺裡的水咳出來。醒透了，那人已走，只剩一頂濕斗笠。',
              },
            ],
          },
        ],
      },
      {
        id: 'ask',
        text: '醒來追問姓名',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 2 },
              { type: 'nature', delta: { xia: 1 } },
              {
                type: 'narrate',
                text: '你追問姓名。對方說日後再見，過碎石灘時一腳也沒踩滑，那步法你倒看清了。',
              },
            ],
          },
        ],
      },
      {
        id: 'refuse_qi',
        text: '懼內力衝突，拒絕',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: -10 },
              {
                type: 'narrate',
                text: '你搖頭，那人撤掌，改按你胸腹排水。水吐得慢，起來時肋下還疼。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_black_wind_ambush',
    title: '黑風雙影',
    body: '林口兩人橫着走過來，一人提刀，一人拈針。「乾糧放下。耳朵想留，手便別摸腰。」',
    tags: ['ordinary', 'combat', 'road', 'jinyong'],
    weight: 11,
    requirements: { minAge: 15, maxAge: 65 },
    choices: [
      {
        id: 'fight',
        combatIntro: '高個先把刀橫過來。矮的留在他右手邊，針尖從袖口伸出。',
        text: '硬拚突圍',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 4 },
              { type: 'reputation', amount: 2 },
              { type: 'health', amount: -18 },
              { type: 'money', amount: 15 },
              {
                type: 'narrate',
                text: '你架開長刀，腿上卻中了針。兩人退走時掉了一包銀，你挑開布巾看了一眼才收起來。',
              },
            ],
          },
        ],
      },
      {
        id: 'bribe',
        text: '丟銀買路',
        combat: false,
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -25 },
              { type: 'health', amount: 2 },
              {
                type: 'narrate',
                text: '銀錠一落，拈針的人先彎腰。提刀的替他讓開一步，剛好夠你過去。',
              },
            ],
          },
        ],
      },
      {
        id: 'trick',
        text: '拋煙迷眼逃脫',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -5 },
              { type: 'attr', delta: { danShi: 1 } },
              { type: 'nature', delta: { xie: 1 } },
              {
                type: 'narrate',
                text: '你把石灰袋往兩人中間一摔。等他們擦得開眼睛，你已鑽過林外的矮籬。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'jy_ice_fire_remnant',
    title: '冰火島餘燼',
    body: '海商用兩隻碗在桌上指島的位置。「這邊的岩能烘魚，那邊的洞裡結冰。你若出得起船錢，我可帶你去。」',
    tags: ['special', 'martial', 'secret', 'jinyong'],
    weight: 4,
    requirements: { minAge: 20, once: true, minMoney: 30 },
    choices: [
      {
        id: 'voyage',
        text: '出資隨船尋島',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -40 },
              { type: 'maxQi', amount: 20 },
              { type: 'maxHealth', amount: 10 },
              { type: 'martial', amount: 9 },
              { type: 'health', amount: -14 },
              { type: 'learnSkill', skillId: 'jy_ice_fire', name: '冰火二重' },
              { type: 'flag', key: 'jy_ice_fire', value: true },
              {
                type: 'narrate',
                text: '你在熱岩和冰洞之間走了幾趟，手背先燙起泡，入洞又凍得握不攏。等兩股氣能接上，海商已來催船。',
              },
            ],
          },
        ],
      },
      {
        id: 'hear',
        text: '只聽故事長見識',
        outcomes: [
          {
            effects: [
              { type: 'attr', delta: { wuXing: 1 } },
              { type: 'money', amount: -3 },
              {
                type: 'narrate',
                text: '你買海商一壺酒，聽他把靠岸的方位講完。別的客人都散了，他還在桌上比潮線。',
              },
            ],
          },
        ],
      },
      {
        id: 'refuse',
        text: '笑為妄言',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你笑着收起錢袋。海商把兩隻碗疊了，叫店家再添一雙筷子。',
              },
            ],
          },
        ],
      },
    ],
  },
];

export const JINYONG_TROPE_EVENTS: GameEvent[] = RAW.map((ev) =>
  withRiskAndThree(
    ev,
    () => [
      { type: 'health', amount: -14 },
      { type: 'money', amount: -8 },
    ],
    0.14,
  ),
);

export const JINYONG_SPECIAL_EVENTS = JINYONG_TROPE_EVENTS.filter((e) =>
  (e.tags ?? []).includes('special'),
);

export const JINYONG_ORDINARY_EVENTS = JINYONG_TROPE_EVENTS.filter(
  (e) => !(e.tags ?? []).includes('special'),
);

export const JINYONG_TROPE_COUNT = JINYONG_TROPE_EVENTS.length;
