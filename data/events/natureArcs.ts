import type { GameEvent } from '@interfaces/lifeEngine';

/**
 * 依心性（俠／惡／狂）解鎖的一次性劇情線：心性夠深時才會撞見，
 * 各自導向不同稱號與江湖風評，唔係淨係揀邊間門派入得（正邪值深化）。
 */
export const NATURE_ARC_EVENTS: GameEvent[] = [
  {
    id: 'nature_arc_xia_relief',
    title: '劫富濟貧',
    body: '城西有人拔了田界的石樁。苦主把一張契紙摺給你看。「這份是抄的，正本都在莊院裡。」',
    tags: ['nature_arc', 'xia'],
    requirements: { minAge: 20, minNature: { xia: 55 }, once: true },
    choices: [
      {
        id: 'raid',
        text: '夜探莊院取回田契',
        mechanicsText: '夜探莊院，奪回契據',
        outcomes: [
          {
            chance: 0.8,
            effects: [
              { type: 'reputation', amount: 30 },
              { type: 'money', amount: 40 },
              { type: 'flag', key: 'nature_arc_xia_hero', value: true },
              { type: 'narrate', text: '你從莊院取出契匣。田主各自認領，隔日天未亮便有人把石樁立了回去。' },
            ],
          },
          {
            chance: 0.2,
            effects: [
              { type: 'health', amount: -14 },
              { type: 'reputation', amount: 30 },
              { type: 'flag', key: 'nature_arc_xia_hero', value: true },
              { type: 'narrate', text: '護院追到後牆，你肩頭挨了一下才翻出去。村口那戶人等到天亮，把沾血的田契接了過去。' },
            ],
          },
        ],
      },
      {
        id: 'expose',
        text: '帶證據到縣衙告發',
        mechanicsText: '搜集罪證，告官究辦',
        outcomes: [
          {
            chance: 0.7,
            effects: [
              { type: 'reputation', amount: 20 },
              { type: 'flag', key: 'nature_arc_xia_hero', value: true },
              { type: 'narrate', text: '縣官叫人對過印記，當堂摘了惡霸的頂戴。你走出衙門時，有幾戶人還抱着狀紙等你。' },
            ],
          },
          {
            chance: 0.3,
            effects: [
              { type: 'reputation', amount: 10 },
              { type: 'money', amount: -10 },
              { type: 'flag', key: 'nature_arc_xia_hero', value: true },
              { type: 'narrate', text: '縣官只判罰銀。你自付狀紙的錢，把判詞照樣抄在莊門外頭，讓來往的人看。' },
            ],
          },
        ],
      },
      {
        id: 'ignore',
        text: '把抄契退回去',
        mechanicsText: '各人自掃門前雪',
        outcomes: [
          {
            chance: 0.5,
            effects: [
              { type: 'attr', delta: { danShi: -1 } },
              { type: 'narrate', text: '你退回抄契。那農人沒攔，只沿着新拔起的石樁挨個去找人說話。' },
            ],
          },
          {
            chance: 0.5,
            effects: [
              { type: 'narrate', text: '你轉出泥路。苦主把抄契重新摺好，塞回一隻快磨穿的布袋。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'nature_arc_e_underworld',
    title: '黑道拉攏',
    body: '黑棍幫的人把印泥放上桌。「東市那幾間鋪的錢，每月初一送。你在這紙上按個印，月底過來分。」',
    tags: ['nature_arc', 'e'],
    requirements: { minAge: 20, minNature: { e: 45 }, once: true },
    choices: [
      {
        id: 'join',
        text: '按印加入黑棍幫',
        mechanicsText: '按下指印，入夥黑棍幫',
        outcomes: [
          {
            chance: 0.75,
            effects: [
              { type: 'money', amount: 80 },
              { type: 'martial', amount: 3 },
              { type: 'reputation', amount: -20 },
              { type: 'flag', key: 'nature_arc_e_underworld', value: true },
              { type: 'narrate', text: '你按下指印。幫眾把銀袋、帳簿同時推來，帳上已添了你的名字。' },
            ],
          },
          {
            chance: 0.25,
            effects: [
              { type: 'money', amount: 50 },
              { type: 'health', amount: -10 },
              { type: 'reputation', amount: -25 },
              { type: 'flag', key: 'nature_arc_e_underworld', value: true },
              { type: 'narrate', text: '分銀那晚，仇家踢開門便打。你捱了幾拳，幫眾散去以前仍給你留下一份。' },
            ],
          },
        ],
      },
      {
        id: 'extort',
        text: '撇開黑棍幫，自己收錢',
        mechanicsText: '甩開幫規，獨吞這條財路',
        outcomes: [
          {
            chance: 0.6,
            effects: [
              { type: 'money', amount: 50 },
              { type: 'reputation', amount: -15 },
              { type: 'flag', key: 'nature_arc_e_lone', value: true },
              { type: 'narrate', text: '你趕在黑棍幫之前收走鋪錢。老闆手上留了你的收條，有人正逐戶去討那張紙。' },
            ],
          },
          {
            chance: 0.4,
            effects: [
              { type: 'health', amount: -20 },
              { type: 'money', amount: 20 },
              { type: 'reputation', amount: -15 },
              { type: 'flag', key: 'nature_arc_e_lone', value: true },
              { type: 'narrate', text: '你攥着收回的錢走出東市，讓黑棍幫的人擋了半條巷。拳頭捱了，錢還有一部分在身上。' },
            ],
          },
        ],
      },
      {
        id: 'refuse',
        text: '當面撕掉投名狀',
        mechanicsText: '撕毀投名狀，拒不同流',
        outcomes: [
          {
            chance: 0.6,
            effects: [
              { type: 'reputation', amount: 8 },
              { type: 'narrate', text: '你撕了投名狀。幫眾夾起印泥，臨走還把桌上的紙屑掃到你面前。' },
            ],
          },
          {
            chance: 0.4,
            effects: [
              { type: 'health', amount: -8 },
              { type: 'reputation', amount: 8 },
              { type: 'narrate', text: '你撕了投名狀。離開茶棚時有人從背後使棍，回頭只見幫眾腰上的銅牌。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'nature_arc_kuang_challenge',
    title: '踢館連環',
    body: '頭三家武館都沒了回帖。這日有人把第四張帖子插進門縫，背面只寫着一個時辰。',
    tags: ['nature_arc', 'kuang'],
    requirements: { minAge: 18, minNature: { kuang: 55 }, once: true },
    choices: [
      {
        id: 'push_on',
        text: '照帖去踢第四家館',
        mechanicsText: '再踢一家，踢到再無人敢應戰',
        outcomes: [
          {
            chance: 0.65,
            effects: [
              { type: 'martial', amount: 6 },
              { type: 'reputation', amount: 15 },
              { type: 'flag', key: 'nature_arc_kuang_done', value: true },
              { type: 'narrate', text: '第四家館主認輸，把帖子從門上摘了。旁觀的人管你叫瘋魔，先前三家也再沒回帖。' },
            ],
          },
          {
            chance: 0.35,
            effects: [
              { type: 'health', amount: -18 },
              { type: 'martial', amount: 4 },
              { type: 'reputation', amount: 15 },
              { type: 'flag', key: 'nature_arc_kuang_done', value: true },
              { type: 'narrate', text: '你破了第四家館主最後一式，自己胸口也挨了一下。出門時，外頭已有人拿你那三場來比。' },
            ],
          },
        ],
      },
      {
        id: 'brag',
        text: '到酒肆講三場戰績',
        mechanicsText: '見好就收，四處誇口這段戰績',
        outcomes: [
          {
            chance: 0.6,
            effects: [
              { type: 'reputation', amount: 10 },
              { type: 'flag', key: 'nature_arc_kuang_done', value: true },
              { type: 'narrate', text: '你在酒肆把三場打完，那說書人借去了第一張戰帖，隔天便拿來壓醒木。' },
            ],
          },
          {
            chance: 0.4,
            effects: [
              { type: 'reputation', amount: 10 },
              { type: 'attr', delta: { meiLi: -2 } },
              { type: 'flag', key: 'nature_arc_kuang_done', value: true },
              { type: 'narrate', text: '你講到第三場，席上有人拿筷子比出對方原來那招。幾桌都聽過你的名，沒幾個再肯替你接話。' },
            ],
          },
        ],
      },
      {
        id: 'cool_down',
        text: '收帖，暫停踢館',
        mechanicsText: '收手歇一歇，免得樹敵太多',
        outcomes: [
          {
            chance: 0.5,
            effects: [
              { type: 'attr', delta: { danShi: 1 } },
              { type: 'narrate', text: '你把四張帖子一併束起來。那日還是照常去練拳，練完從第四家館門前走過。' },
            ],
          },
          {
            chance: 0.5,
            effects: [
              { type: 'narrate', text: '你沒有赴約。帖子拿進拿出幾回，到了夜裡還讓你擱在桌上。' },
            ],
          },
        ],
      },
    ],
  },
];
