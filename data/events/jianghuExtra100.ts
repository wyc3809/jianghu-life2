import type { GameEvent } from '@interfaces/lifeEngine';
import { withRiskAndThree } from '@core/life/choiceEnrich';

/**
 * 江湖百事：100 則日常／遊歷向事件（原創文案；題材參考話本、名著氛圍與武俠網遊奇遇類型，如黑店、鏢局、擂台、殘譜、經脈走火等，不使用受保護專名）。
 * 搭配 recentEvents 50 月冷卻，降低短線重複。
 */
const RAW: GameEvent[] = [
  {
    id: "jx_black_inn",
    title: "夜宿黑店",
    body: "掌櫃舀了一碗酒，卻把自己那碗挪遠。兩個夥計在後院卸門板，一人還順手摸了摸牆根的木棍。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "night"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "端酒細聞",
        mechanicsText: "上前查看",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "酒氣底下有股藥味。你拿肚痛推了酒，走到後院，本地趕腳的聽你指了兩道門，撿起包袱便跟。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "留在門外",
        mechanicsText: "門外守夜",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 4
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你在門外尋了個背風的位置。屋裡算盤打到四更，天亮前你靠着行囊睡了一會兒。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "另覓客棧",
        mechanicsText: "另尋住處",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -5
              },
              {
                type: "health",
                amount: 6
              },
              {
                type: "narrate",
                text: "你把房錢留在桌角，從矮牆翻出去。前頭一戶樵家開門，肯借你半張草席。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_escort_cart",
    title: "鏢車過鎮",
    body: "鏢頭過千燈鎮口便放慢了車。賣靴的人隔着攤子問：「今趟還是走松林？第三箱這麼沉，要加一個車伕吧？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "escort"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "不收銀護一程",
        mechanicsText: "義務護鏢",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你跟車走到松林，草窩裡探出一匹馬。你端起兵器往前趕了幾步，林裡的馬跟着往後退。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "談妥銀兩再護鏢",
        mechanicsText: "收點護路費",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 15
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "narrate",
                text: "鏢頭拿出一半作定錢，剩下一半到了驛亭才付。你抬起車輪讓他拔出嵌在裡頭的石片，他把尾數湊成了整銀。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "在茶棚看車過",
        mechanicsText: "只看熱鬧",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你坐着等茶續水。方才賣靴的人來打聽車程，茶博士只答了半句：「貨在第三箱，後天才到。」"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_bandit_toll",
    title: "剪徑索銀",
    body: "山口攔了根大木頭。靠木頭坐着的人拿刀背敲了敲空碗：「過一個人，留一份。背上的東西不用放下。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "bandit"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "給銀買路",
        mechanicsText: "丟銀過關",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -12
              },
              {
                type: "health",
                amount: 2
              },
              {
                type: "narrate",
                text: "你把銀子放在碗裡。那人用靴尖把木頭推開一道縫，你一路走到山下才鬆了手。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        combatIntro: '山匪把收銀的碗踢到樹後，提刀堵住剩下的一截路。',
        text: "拔刀過山口",
        mechanicsText: "硬闖則過",
        combat: true,
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: -10
              },
              {
                type: "martial",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  kuang: 2
                }
              },
              {
                type: "narrate",
                text: "你從木頭旁闖過。一把刀劃開衣袖，血到山下才止住。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "退到岔路繞山",
        mechanicsText: "繞山小徑",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你沿原路返到岔口，找見砍柴人走的小徑。翻過山脊時天已黑了，前頭再沒人攔路。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_bridge_duel",
    title: "橋頭約戰",
    body: "千燈鎮的石橋中央插着把竹劍，橋那頭的人腳下還擱了一把。「你要過橋，就把這把拔起來。我在這邊等。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "duel"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        combatIntro: '你拔起橋心那把竹劍。對岸的人往前一步，劍尖指到你腳前。',
        text: "拔竹劍應戰",
        mechanicsText: "應戰比試",
        combat: true,
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "竹劍敲出三聲脆響。他那把跌進橋下，便攀着欄杆問你的姓名，說過兩天還想再試。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "拱手借過",
        mechanicsText: "以禮化解",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你說要趕在關門前進鎮，今日不試劍。他把竹劍拔起，轉過身讓出橋面。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "另找下游渡口",
        mechanicsText: "繞道而行",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你跟挑菜人走了下游的木橋。鞋底多沾了一層泥，進鎮的門還開着。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_ruin_temple",
    title: "破廟夜雨",
    body: "廟門倒了半扇。雨水沿着泥菩薩斷掉的胳膊滴進供碟，牆角一團黑影沒動，只露出半角碎布。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "night"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "照亮牆角",
        mechanicsText: "上前查看",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "火摺子一亮，孩子往破麻袋裡縮了一下。你把乾糧掰開給他，等他自己伸手來接。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "守在簷下",
        mechanicsText: "門外守夜",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 4
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你挪根木樑擋住風，在廟前等到發白。牆角只剩幾個隆起的破麻袋，裡頭塞的是稻草。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "去前頭借宿",
        mechanicsText: "另尋住處",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -5
              },
              {
                type: "health",
                amount: 6
              },
              {
                type: "narrate",
                text: "你把濕衣裹緊，摸到前頭一座有人燒火的土窯。看窯的把自己的板凳往裡搬了搬。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_poison_mist",
    title: "谷口毒霧",
    body: "谷口的霧停在膝蓋高，有股放壞了的草藥味。霧裡立着半面碑，過路的人都在外頭等。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "poison"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "屏息穿谷",
        mechanicsText: "屏息快過",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: -4
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你屏住氣，一路走到對坡才敢喘。回頭看去，碑上露出半個「藏」字，下面埋在泥裡。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "濕布掩口進谷",
        mechanicsText: "製作面罩",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -3
              },
              {
                type: "health",
                amount: 2
              },
              {
                type: "narrate",
                text: "你拿浸過水的布掩住口鼻，沿着石壁摸到斷碑前，把看得清的三行字抄了下來。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "攔住後來的人",
        mechanicsText: "勸人勿入",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你把商旅攔在谷口，指給他們看霧壓在哪一段。領頭的收起嚮鈴，喊後車往另一條路走。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_lost_manual",
    title: "殘譜飄落",
    body: "風把一張黃紙吹到腳背上。紙上畫了幾雙鞋，每一雙同前一雙隔着半個身位，邊上還繫着草繩。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "manual"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "照紙練步法",
        mechanicsText: "收下研讀",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 4
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你拿石頭壓住四角，照鞋印挪了幾趟。最後那一下轉身省出半步，倒能讓過迎面的一擊。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "張貼尋紙主人",
        mechanicsText: "張貼尋主",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "money",
                amount: 8
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你把尋主紙條貼到茶棚。來人先說出草繩打了幾個結，才接過殘頁，給了謝銀，又教你最後半步。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "把紙留在原處",
        mechanicsText: "置之不理",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你拿石頭壓住紙角，順手把草繩露在外頭。真有人循路找來，一眼就能認得。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_arena_challenge",
    title: "擂台叫陣",
    body: "擂台邊放着一盤銀子。管鼓的人擦去上一個對手滴在板上的血，問還有誰想領走這盤錢。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "arena"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "上擂台領教",
        mechanicsText: "上台應戰",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "money",
                amount: 12
              },
              {
                type: "health",
                amount: -8
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你挨了一記肩撞，抬手將對方送到擂台邊。管鼓的敲了一聲，把銀盤移到你這邊。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "站台下看步法",
        mechanicsText: "在下觀摩",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "台上那人每回吸氣都先抬右膝。你看了兩趟，等他露出空門時已猜得着下一拳。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "請擂台點到為止",
        mechanicsText: "勸止血腥",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "有人在台下笑你多事。管鼓的看了看板上的血，還是把兩人叫到跟前，重說了一遍規矩。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_tea_master",
    title: "茶棚說劍",
    body: "茶博士把茶壺擱在桌正中：「昨晚這是碼頭，那隻碗當劍客，你們瞧他怎麼繞過貨堆。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "rumor"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "坐下聽到散場",
        mechanicsText: "仔細聽完",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 3
                }
              },
              {
                type: "narrate",
                text: "散場前有人說漏了碼頭的號數。你把那人姓甚麼、貨堆在第幾根樁旁，一一記住。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "添碟花生再問",
        mechanicsText: "出錢請詳",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -6
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "world",
                delta: {
                  rumors: 4
                }
              },
              {
                type: "narrate",
                text: "你推了一碟花生過去。茶博士捏起一粒，等鄰桌散了才說：「昨晚持劍的，先前在這兒賒過茶。」"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "問他碼頭幾時落閘",
        mechanicsText: "揭穿誇大",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你問那劍客怎麼進的碼頭，茶博士卻把落閘時辰說早了一更。常去卸貨的幾個客人笑出了聲。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_ferry_ghost",
    title: "渡口怪談",
    body: "老船工說對岸夜夜亮起兩點綠火，隔一炷香便換一處。年輕船伕撿起一片船篙上的漆：「怕是誰家的鬼還得撐船。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "ferry"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "僱船去看綠火",
        mechanicsText: "僱船夜探",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -8
              },
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你靠岸才看清那是挖土人掛在鏟柄上的燈。驚動他們後動了手，幾人逃走，把散銀留在土堆旁。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "等天亮再渡河",
        mechanicsText: "白日再渡",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 3
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "白天的渡船坐滿挑菜人。到對岸時你遠遠望了一眼，岸上的兩處草都被踩平了。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "記下船工所見",
        mechanicsText: "記錄傳聞",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你抄下燈亮的時辰和落腳處。有人問起，你便指着冊頁念給他聽，兩個打算夜行的乾脆等早船。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_herb_cliff",
    title: "絕壁採藥",
    body: "藥農把空藥簍放到石下，抬手指向峭壁：「那簇靈芝值二十兩。採得下來，咱們一人一半。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "herb"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "攀上石壁採芝",
        mechanicsText: "攀崖一試",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 16
              },
              {
                type: "health",
                amount: -10
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  danShi: 2
                }
              },
              {
                type: "narrate",
                text: "你用肘抵住石縫，把靈芝擱進簍裡。藥農挑出約定的那半份銀，另拿布給你裹了破皮的手肘。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "在崖底拉繩",
        mechanicsText: "在下接應",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 8
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "你把繩繞過一塊大石，把末端握在手裡。藥農踩空了一次，全靠這頭沒鬆才站回去。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "勸他收繩等風停",
        mechanicsText: "勸他勿貪",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "山風把空藥簍吹翻了兩回。你勸他改日再來，他把繩盤好，記下哪條路能從背坡上去。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_qin_pavilion",
    title: "亭中撫琴",
    body: "湖亭的琴聲突然斷了。撫琴的人按住左手，拾起掉在凳腳邊的斷弦：「還差最後這一段。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "art"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "遞上備用琴弦",
        mechanicsText: "出手相助",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你從行囊翻出一根合用的弦。他把兩頭扣緊，調了兩次音便接着彈完，第一個重音還落在原處。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "問他前一段指法",
        mechanicsText: "請教門道",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "money",
                amount: -4
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你問前一段怎樣滑過去。他把你手指往旁邊移了一寸，挑一根沒斷的弦重新示範。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "遠處聽他彈完",
        mechanicsText: "默默旁觀",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你在亭外停了一會兒。他換過弦，把末段重彈了一遍，你聽完才過橋。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_go_match",
    title: "棋亭殘局",
    body: "棋亭的石桌寫着「解者請茶三碗」。一個老者拿白子在掌中轉了幾回，茶博士已把水燒第二遍。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "art"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "替老者指一手棋",
        mechanicsText: "出手相助",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你把棋子放到角上。老者順着走了兩手，便請茶博士多添一個空碗，好把三碗茶分着喝。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "問擺棋人怎樣解",
        mechanicsText: "請教門道",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "money",
                amount: -4
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你繞着死角算了半天。擺局的人替你提起一枚黑子：「且想想它若已經不在呢？」"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "站旁邊看人拆局",
        mechanicsText: "默默旁觀",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你沒碰棋盤。有人起身時袖口掃翻兩枚棋，你幫忙放回原處，等他接着算。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_calligraphy_wall",
    title: "粉牆題字",
    body: "客棧剛刷白的牆上多出一行大字，末尾寫着「可有人補下聯」。掌櫃提着半桶白漿在旁等。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "art"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "借墨補一句",
        mechanicsText: "出手相助",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你借硯臺添上下聯。看客讀出聲來，掌櫃把白漿放回牆腳，說等客少了再補刷旁邊。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "請教怎樣收筆",
        mechanicsText: "請教門道",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "money",
                amount: -4
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你問題字人末筆如何從牆上提走。他拿筷子蘸水，在桌面演了兩趟給你看。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "看完題字便走",
        mechanicsText: "默默旁觀",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你看了片刻，等下聯的人還在磨墨，掌櫃則忙着把看熱鬧的人從門口請開。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_painting_scroll",
    title: "舊畫藏機",
    body: "舊畫攤上有一幅山水，峰線間連了三個點，落在地形上像兩個隘口和一眼井。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "treasure"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "買畫照路線去找",
        mechanicsText: "跟線探索",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 14
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你按三個點去找，在井背後掀開一塊薄石。底下是幾塊散銀，還有一把劍，劍鍔已鏽在鞘上。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "把山水畫轉賣",
        mechanicsText: "賣掉線索",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 20
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "牙行的人先用手指沿峰線抄了一遍，才秤銀買畫。你離開時，他正叫夥計去租一頭騾。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "描下記號交人公議",
        mechanicsText: "公開於眾",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你把峰線的三處記號描出來交給鄉老。他張貼前拿筆補了兩句，提醒有興趣的人結伴去找。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_beggar_hint",
    title: "丐者密語",
    body: "瘸腿漢子把你的衣角拉低了些：「西巷平日不卸貨。今晚要來的那幾個，箱蓋都得留條縫。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "street"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "去西巷接應",
        mechanicsText: "仗義介入",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "health",
                amount: -4
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你在西巷等到貨箱落地，才看見縫裡伸出一隻小手。逃難的孩子出來後，你領他們從茶攤後門走。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "先打聽接頭人",
        mechanicsText: "智慧周旋",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 6
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你去問西巷附近的腳伕誰來接貨。他拿炭條寫下一個名字，叫你往後有事先到米攤問這人。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "照原路走",
        mechanicsText: "冷眼走過",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你把衣角從他手中抽回，沿原路走了。後頭再有路人過來，他已把話又低低說了一遍。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_thief_chase",
    title: "竊賊飛簷",
    body: "有人踩瓦跑過，掉下一個包裹，布結正好滾到你腳旁。後面追的人一邊喘，一邊喊那是他家的。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "chase"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "攔住屋脊上的人",
        mechanicsText: "攔截竊賊",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "money",
                amount: 10
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你抄近路截住那人，把包裹交還。失主解開結確認裡頭的銀飾，給了一點謝銀。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "拾走包裹",
        mechanicsText: "撿起包裹",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 8
              },
              {
                type: "reputation",
                amount: -1
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "narrate",
                text: "你俯身拾起包，拐進人多的橫巷。等叫聲離遠，才看見布裡裹着幾件銀飾。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "指給官差看去向",
        mechanicsText: "指路官差",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "world",
                delta: {
                  order: 2
                }
              },
              {
                type: "narrate",
                text: "你把屋脊盡頭的木梯指給官差。兩人從梯下分頭堵路，你把腳邊的包留在原處。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_medical_debt",
    title: "醫館討債",
    body: "病人在醫館門口攥着張藥單，郎中隔着門檻催錢：「這帖用的是好藥。你只聞藥香，哪曉得藥價？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "clinic"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "替病人墊藥錢",
        mechanicsText: "代付藥金",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -12
              },
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你把藥錢放在櫃上。郎中低頭數了數，抽出薄薄幾枚推回來，叫病人明早照常來換藥。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "核對藥方和分量",
        mechanicsText: "查驗藥方",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你借藥單逐味核了分量，又讓郎中把剩下的藥倒出來看。他把價目抹去一行，病人也把聲音放低了。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "讓兩人自己談",
        mechanicsText: "不介入",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "narrate",
                text: "你把擋着門的凳子移開，繼續趕路。病人還拿着那張藥單，郎中已答應坐下再談。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_drunk_swordsman",
    title: "醉漢舞劍",
    body: "醉漢把酒壺橫握在胸前，喊左式右式。壺嘴擦着過路人的帽頂，小二忙把門邊幾張凳子收走。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "tavern"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "制住他的手",
        mechanicsText: "制住醉漢",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 2
              },
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "你按住醉漢的手腕，把壺接下來。掌櫃拿了一壺新的推到你的座位前，說這壺坐着喝。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "陪他坐下喝酒",
        mechanicsText: "陪他喝完",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -4
              },
              {
                type: "health",
                amount: -3
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你把凳子推給他。他罵了一夜舊仇，天快亮才提到那人如今在哪間馬房歇腳。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "請巡夜人扶走",
        mechanicsText: "報官了事",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "world",
                delta: {
                  order: 2
                }
              },
              {
                type: "narrate",
                text: "巡夜人一人扶一邊，把醉漢架出酒肆。小二把壺蓋從桌底撿回來，試了試還能不能蓋上。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_wedding_crash",
    title: "喜事橫刀",
    body: "迎親隊在千燈鎮的巷口停住，兩人拉一根紅繩橫在前頭。「過這道繩要給彩錢，這條巷的老規矩。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "street"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "請攔路人撤繩",
        mechanicsText: "仗義介入",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "health",
                amount: -4
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你請他們找一位見過這規矩的街坊。開門探頭的人越來越多，兩人便收了繩。送親的追上來塞給你一個紅封。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "講定彩錢放轎過去",
        mechanicsText: "智慧周旋",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 6
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你和兩邊談妥一個數，攔路的接了便放下紅繩。送親人另外給一點跑腿錢，回頭趕緊叫鼓手吹起來。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "讓迎親人自己講",
        mechanicsText: "冷眼走過",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你往路邊讓出抬轎的地方。前頭兩邊還在講，一名鼓手便把樂器放到腳邊歇手。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_wanted_poster",
    title: "海捕文書",
    body: "城門新貼了張海捕畫像。五官倒有幾分像你，畫上的人卻把帽繩系在左邊，門吏正盯着進出的人看。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "court"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "去門吏那裡驗明身分",
        mechanicsText: "自證清白",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "money",
                amount: -5
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你說出住處和來路，又花了點打點銀。門吏去翻簿子，回來把你的行囊推還給你。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "戴斗笠混出城",
        mechanicsText: "改頭換貌",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -8
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你在街尾買了頂寬檐斗笠，跟在一隊賣菜人身後。過了城門，才把帽檐往上掀。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "循畫像查真兇",
        mechanicsText: "追查真兇",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你問過幾家賣這種帽子的攤子，幾乎被人引進死巷。脫身後，總算有個店夥肯說出真兇的名號。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_spy_letter",
    title: "密信錯投",
    body: "信鴿落在窗臺，腳環卡了一封信。封口壓着門派暗記，外面寫的是隔兩座巷的人家。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "sect"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "原封交給收信人",
        mechanicsText: "交還密件",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你循門牌找到那戶，把密件連同腳環送回。對方驗過封口，才問日後到哪裡能還你這份人情。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "先拆信看內容",
        mechanicsText: "拆讀再決",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 3
                }
              },
              {
                type: "narrate",
                text: "你挑開封口讀了一遍，再把紙折回原樣。把封泥按回去時才發現，有個角擠得比原先寬。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "把信投進爐火",
        mechanicsText: "燒掉了斷",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你把信投入火裡，等寫着門牌的紙角一併燒掉，才把窗臺讓還給鴿子。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_fire_ward",
    title: "巷中失火",
    body: "千燈鎮後巷失火，一個婆婆忙把孩子推過來。井邊還有三隻滿桶，傳水的人卻只站得過兩家門面。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "town"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "接桶滅火",
        mechanicsText: "挺身幫忙",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你到斷開的地方接桶，一路傳到瓦下。清早去沖掉滿手煙灰，已有街坊把水盆端到你面前。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "分人傳水和帶路",
        mechanicsText: "組織眾人",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 2
                }
              },
              {
                type: "narrate",
                text: "你讓一撥人在井邊排桶，另一撥把屋裡的人帶出巷。前頭的桶沒再空過，火也沒越過最後一家。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "在巷外看火路",
        mechanicsText: "遠觀記錄",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你留在巷口，記住哪邊屋簷最先過火。等裡頭的人抬水出來，你把路讓開。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_kidnap_ransom",
    title: "綁票紙條",
    body: "窗縫裡塞着一張紙，上頭寫三日之內拿五十兩來換孩子。最後一個字描了幾次，墨還黏指。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "crime"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "拿紙條報官",
        mechanicsText: "報官揭露",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 3
                }
              },
              {
                type: "narrate",
                text: "你把紙條交到衙門。值夜的官差捻了捻紙邊，問塞信的人站在哪一側窗下，再去找巡街的人。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "照紙條去約定地點",
        mechanicsText: "私下解決",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 16
              },
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -8
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你沿紙條上的路找到空屋，動手時受了點刀傷。孩子跟着你從窗後溜出去，桌上的散銀也被你一道帶走。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "丟掉紙條",
        mechanicsText: "假裝沒看見",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "world",
                delta: {
                  danger: 1
                }
              },
              {
                type: "narrate",
                text: "你把紙揉碎丟進溝裡。等水把那幾行字泡散了，才關窗回屋。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_tomb_lantern",
    title: "荒塚青燈",
    body: "亂葬崗有盞青燈懸得很低。燈底有兩道新鏟痕，旁邊擱着一雙把泥踩到鞋幫的布鞋。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "tomb"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "上前喝止挖墳的人",
        mechanicsText: "近前喝止",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你叫了一聲，挖土人丟下鏟子便跑。你拾起鏟，把鬆土推回穴裡，再將青燈移開。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "跟他走出荒塚",
        mechanicsText: "暗中跟隨",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 12
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你跟到那人換鞋的地方才現身。他摸銀來堵你的嘴，你收了銀，讓他把布鞋一起帶走。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "繞開墳地",
        mechanicsText: "遠離是非",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 3
              },
              {
                type: "narrate",
                text: "你繞到坡後，走到看不見青燈才回大路。背後還響過兩下鏟子碰石頭的聲音。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_lake_ice",
    title: "湖面薄冰",
    body: "孩子滑到湖心，伸手扶冰卻又跌了一跤。離岸最近的一條裂紋正慢慢往外伸。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "rescue"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "伏低爬去救孩子",
        mechanicsText: "奮力施救",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 4
              },
              {
                type: "health",
                amount: -8
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你伏低身子爬到孩子身邊，讓他趴在你背上。到了湖邊，他一家人邊哭邊把你們從冰上拉起來。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "喊岸上的人拿繩",
        mechanicsText: "呼叫眾人",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你叫人拿繩，大夥從岸上把繩結拋過去。孩子抱住後，三個人一同用力把他拉回來。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "先找一塊長木板",
        mechanicsText: "量力而行",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你從小船旁搬來一塊長板，擱在岸上試了試，夠不夠搭到裂紋前頭。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_meridian_block",
    title: "經脈滯澀",
    body: "一口氣走到胸前便堵住了，你連換兩次坐姿也沒鬆開。一起練功的人把窗推開：「先歇一歇。我知道個大夫。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "cultivation"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "停功請大夫",
        mechanicsText: "停功就醫",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -10
              },
              {
                type: "health",
                amount: 12
              },
              {
                type: "qi",
                amount: 15
              },
              {
                type: "maxQi",
                amount: 3
              },
              {
                type: "narrate",
                text: "大夫把完脈，教你一口氣分幾次吐。診金比你預想多，好歹回去坐下時胸口已不再堵。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "硬闖這一竅",
        mechanicsText: "硬衝破關",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "health",
                amount: -12
              },
              {
                type: "maxQi",
                amount: 8
              },
              {
                type: "nature",
                delta: {
                  kuang: 2
                }
              },
              {
                type: "narrate",
                text: "你咬牙把這一竅闖開了。起身時眼前一白，扶着窗等了半天，隔幾日臉上才有血色。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "收起外功慢慢調息",
        mechanicsText: "溫養靜待",
        outcomes: [
          {
            effects: [
              {
                type: "qi",
                amount: 10
              },
              {
                type: "health",
                amount: 6
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你把兵器掛回牆上，幾天只做吐納。到第四次坐下，先前堵住的位置才慢慢鬆開。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_qi_deviation",
    title: "走火徵兆",
    body: "打坐才半刻，耳鳴蓋過了院裡落掃帚的聲音。起身去關窗時眼前一花，舊傷也跟着抽了一下。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "cultivation"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "停功找郎中",
        mechanicsText: "停功就醫",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -10
              },
              {
                type: "health",
                amount: 12
              },
              {
                type: "qi",
                amount: 15
              },
              {
                type: "maxQi",
                amount: 3
              },
              {
                type: "narrate",
                text: "郎中讓你把方才的運功次序說一遍，再配了幾味藥。藥錢不輕，隔夜再坐時總算沒聽見耳鳴。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "逆着氣機闖過去",
        mechanicsText: "硬衝破關",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "health",
                amount: -12
              },
              {
                type: "maxQi",
                amount: 8
              },
              {
                type: "nature",
                delta: {
                  kuang: 2
                }
              },
              {
                type: "narrate",
                text: "你忍住眩暈把氣引過去，原來走不通的地方鬆了。盤腿過了那一關，接下來幾日仍靠扶着桌角起身。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "只練短段吐納",
        mechanicsText: "溫養靜待",
        outcomes: [
          {
            effects: [
              {
                type: "qi",
                amount: 10
              },
              {
                type: "health",
                amount: 6
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你把一整輪拆作幾段，中間停下揉鬆舊傷。進境慢，耳鳴倒沒有再來。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_lightness_race",
    title: "屋脊競速",
    body: "幾個少年在屋脊上賽跑，一塊瓦片滑進粥鍋旁。屋主在下面喊：「你們挑沒人住的屋頂比，成不成？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "qinggong"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "上屋脊比兩趟",
        mechanicsText: "加入比試",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -3
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你跟着跑過兩段屋脊，到了尾端改踩梁背。落地時方才叫得最大聲的少年先問你那一步怎麼借力。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "請少年下屋頂",
        mechanicsText: "喝止危險",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你扶住屋邊的梯子，喊他們下來再商量。帶頭的人把瓦片拾起來還給屋主，餘下幾個也跟着散去。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "在巷裡看落腳",
        mechanicsText: "在下偷師",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你站在巷口看了一輪，記住他們在哪根樑上點了一下，才敢跳過兩家之間的空隙。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_hidden_weapon",
    title: "暗器無聲",
    body: "你身旁茶客的杯沿崩了一點瓷。一根細針擦過耳側，釘進柱心，茶棚後面那張凳子剛空出來。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "ambush"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "對空座後方還手",
        mechanicsText: "立刻反擊",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "health",
                amount: -7
              },
              {
                type: "money",
                amount: 5
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你朝凳後還了一擊，對方從棚後竄走。牆根留着他碰掉的散銀，還有一片刻了記號的薄木牌。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "把茶客推開",
        mechanicsText: "護住弱者",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你先把身邊的茶客推到矮桌後，自己留在柱旁，等第二下從原來兩人站的地方掠過。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "走後門脫身",
        mechanicsText: "低調撤離",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "world",
                delta: {
                  danger: 1
                }
              },
              {
                type: "narrate",
                text: "你繞過爐邊從後門出去。跨到對街後回頭望，先前那根細針還留在柱上。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_broken_blade",
    title: "斷刃求修",
    body: "刀客拿布包着兩截刀刃，擱上沈長庚的鐵砧：「刀把是家裡留下的。刃可以換，這個能留麼？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "gear"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "出銀補刀",
        mechanicsText: "出資修復",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -15
              },
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "你給了鐵匠工錢，讓他保住原來的刀把。刀客收刀後借來一根鐵條，示範人家壓住你刀尖時如何拆招。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "拿閒置物交換心得",
        mechanicsText: "以物易物",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你把用不上的東西交到他手裡。他借來鐵條，指給你看交手時刀根得留多大空隙。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "指出斷口毛病",
        mechanicsText: "只給指點",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你請他看刀身上那排細鏽，折口正斷在最深的一處。他把兩截刀重新用布裹起來，沒再請鐵匠開火。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_sword_polish",
    title: "磨劍聽雨",
    body: "廊下有人沿一塊磨石推劍。滴水快流到劍尖時，他又把劍轉了半分，一道刃紋沿着石邊亮起來。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "sword"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "奉茶請教用劍",
        mechanicsText: "請教劍意",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "money",
                amount: -6
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你把茶遞過去。他沒拿劍給你，只指着雨滴落下的位置：「你要刺哪裡，眼先到那裡。」"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "借廊下空處過招",
        mechanicsText: "默契對練",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -4
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你們在柱間過了幾回。最後一下劍尖都停得很近，對方把腳挪開半步，請你再試一次。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "聽完磨劍便走",
        mechanicsText: "不打擾",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 3
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你等他用布擦乾劍身才離開。出廊時雨還沒停，石上的水卻已順着凹痕流盡。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_palm_demo",
    title: "掌法賣藝",
    body: "賣藝人打裂一根木樁，把露出木心的斷樁轉給大家看。有人丟銅板，還喊他再打一根。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "palm"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "投錢看收掌",
        mechanicsText: "丟錢叫好",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -3
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你把銅板丟進布帽。賣藝人收下後留你在樁旁，慢慢做了一次如何在碰到木心時收掌。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "上前切磋",
        mechanicsText: "上台過招",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你讓過第一掌，第二下以掌緣撥開。兩人的手停在胸前寸許位置，各自抱拳退開。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "低聲指出空門",
        mechanicsText: "指出破綻",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你趁他撿銅板時說了一句，收掌前左肘露得太久。他把布帽遞給身旁的人，請你照剛才那一下試試。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_staff_monk",
    title: "行腳僧杖",
    body: "拄杖的僧人在岔路口停下，杖環磕到路石，響了一聲。「往山寺走，今日還過得了溪麼？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "monk"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "細說過溪的路",
        mechanicsText: "坦誠相告",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你把水深處和踏腳石都說清楚。僧人謝過，從腕上褪下一串念珠：「若遇夜路，摸一粒算一步。」"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "問他的師承",
        mechanicsText: "試探來歷",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你借指路打聽是哪間寺院的師父。他笑着把杖提起來，倒問你遇見討路錢的人會先摸錢袋還是刀。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "指過方向便走",
        mechanicsText: "保持距離",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "narrate",
                text: "你指出往山寺那條路，沒停下多談。身後杖環響過三聲，才分成兩路。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_whip_merchant",
    title: "鞭商叫賣",
    body: "賣鞭人一甩手，鞭梢把隔兩步的蒼蠅趕走，油燈沒歪。「客官若想試，先把袖口扎緊。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "whip"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "買條軟鞭",
        mechanicsText: "買下一條",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -18
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "narrate",
                text: "你把銀遞給他，挑了一條握柄合手的軟鞭。試了兩下才知道，收鞭得比出鞭早一步。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "付費看他示範",
        mechanicsText: "請他示範",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -4
              },
              {
                type: "martial",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你付了銀，請他把轉腕那一下放慢。鞭梢第二次捲住木樁，你才看清他拇指幾時鬆。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "婉拒鞭商",
        mechanicsText: "婉拒離開",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你搖了頭，從圈外走開。他收鞭之前又提醒看客，待會兒想買的自己捲好袖。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_bow_hunter",
    title: "獵戶借箭",
    body: "獵戶隔溪抖一抖空箭筒：「借我三枝，回來還你六枝。再耽擱，前頭的鹿要進密林了。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "bow"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "借他三枝箭",
        mechanicsText: "借箭相助",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你用布繫好三枝箭擲過去。獵戶黃昏回來，照數歸還，還用葉子包了一塊風乾的肉。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "跟獵戶一起圍獵",
        mechanicsText: "一起圍獵",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 10
              },
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "narrate",
                text: "你同他繞到林背，等獵物從草叢裡躍出才放箭。回程兩人各分一份，他還替你修了一枝歪翎。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "留箭自用",
        mechanicsText: "不肯借",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你掂了掂自己的箭筒，照實說箭也不多。他把空筒掛回肩頭，沿溪往上跟腳印去了。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_spear_drill",
    title: "校場槍陣",
    body: "校場衙役才一轉陣，前排槍尾便撞上後排膝蓋。教頭喊再來，喊到嗓子裡帶着沙聲。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "spear"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "指出槍陣站位",
        mechanicsText: "指點隊形",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你等教頭喊停，才指出後排往旁邊挪半步便碰不着。教頭下場試了一回，回頭叫人再泡一盞茶。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "借槍下場同練",
        mechanicsText: "下場同練",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "health",
                amount: -4
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你拿了桿長槍排到隊尾。走完三輪，腳下間距終於拿得準，換手時也沒再滑。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "在場邊看一輪",
        mechanicsText: "只看不動",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你站在校場外看完，記住頭兩排怎樣錯開。教頭吹散場哨，你便沿牆根走了。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_gamble_dice",
    title: "賭坊骨骰",
    body: "賭客把新落地的骨骰往燈下一照：「這面有補過的縫。你說沒灌鉛，拿把刀剖開給大家看。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "gamble"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "按住拔刀的人",
        mechanicsText: "喝止衝突",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你把即將出鞘的刀按回去，叫人拿小刀來查骰。兩邊隔開了半張桌，先爭誰的銀子算押了。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "趁人爭執拿銀",
        mechanicsText: "趁亂撈錢",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 18
              },
              {
                type: "reputation",
                amount: -2
              },
              {
                type: "nature",
                delta: {
                  e: 1
                }
              },
              {
                type: "narrate",
                text: "幾個人忙着搶那枚骰子，你從桌邊摸走一袋銀。走到街上後手一直搭在袋口，生怕顛得出聲。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "叫官差來查賭坊",
        mechanicsText: "報官查封",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "world",
                delta: {
                  order: 3
                }
              },
              {
                type: "narrate",
                text: "官差到了先把桌上的骰子和帳抄好，叫掌櫃暫且落閂。裡面的人一個個從側門出來。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_loan_shark",
    title: "印子錢局",
    body: "錢莊後門，一個欠錢的人把當票的角捏軟了。「本錢我還了兩回，你先照這張票算給我聽。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "economy"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "替欠戶墊付",
        mechanicsText: "仗義疏財",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -14
              },
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你把差的銀子放上稱盤，叫錢莊先銷這一頁。欠戶從門口起身後，拿了銷帳的收條才肯走。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "跟錢莊商量寬限",
        mechanicsText: "居間調停",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "money",
                amount: 6
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你把雙方留下的帳對過一遍。錢莊答應把後半筆挪到下月，欠戶買了張新紙叫他寫明白。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "聽清數目後離開",
        mechanicsText: "做壁上觀",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  economy: 1,
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你聽見帳房算了三遍利錢，第三遍才說清還差多少。欠戶又把當票拿了出來，你從後巷過了去。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_famine_rice",
    title: "米倉開閘",
    body: "米倉開到第二扇門，袋數已不夠排在末尾的人。官差提着拴門的鏈子，有人正把手伸進米包堆。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "economy"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "分銀給領不到米的人",
        mechanicsText: "仗義疏財",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -14
              },
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你把幾份銀子交給排在隊尾的人。一家四口的婦人分出一半托鄰居去市集，自己還在原地等領米。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "請官差按戶點米",
        mechanicsText: "居間調停",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "money",
                amount: 6
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你請官差照戶數點米，另找兩個人把袋子抬到門外。堆袋旁的人抽回手，排去隊尾報自己家裡幾口。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "留在人群外",
        mechanicsText: "做壁上觀",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  economy: 1,
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你站在門外寬一點的地方，讓領米的人能抬着袋子出來。門裡還在喊各戶的名字。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_flood_bridge",
    title: "洪水斷橋",
    body: "橋中央沖掉三塊木板，兩岸都有人喊着要過河。船家舉起三根指頭：「米袋和人頭，都照這個數算。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "disaster"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "墊錢請船家減價",
        mechanicsText: "出資擺渡",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -10
              },
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你和船家談好一趟的總價，把少的銀子補上。他把原本攔在船頭的空桶搬走，又多讓兩人上船。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "搭繩索和過河板",
        mechanicsText: "搭索開路",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "你叫人把繩繞過結實的橋柱，架上兩塊寬板。第一個人過去後在對岸拉緊繩，接着替後面的人接行囊。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "往高處等水退",
        mechanicsText: "等待水退",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 4
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你把行囊搬到高地，隔一陣便看橋腳露出多少。夕陽向西時，原先沒頂的第三級橋墩又露出來了。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_snow_shelter",
    title: "風雪寄宿",
    body: "莊院的門閂到底沒抬起來。門房在裡頭說柴房可以睡，可只有一捆乾草，漏風那面自己想法子擋。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "travel"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "分乾草和乾糧",
        mechanicsText: "共享資源",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "health",
                amount: 4
              },
              {
                type: "money",
                amount: -4
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你把乾草搬到同來的旅人腳邊，乾糧也各掰一塊。到半夜有人換你守門，讓你裹衣睡了兩個時辰。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "先佔背風的一角",
        mechanicsText: "強佔有利位",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 6
              },
              {
                type: "reputation",
                amount: -2
              },
              {
                type: "nature",
                delta: {
                  e: 1
                }
              },
              {
                type: "narrate",
                text: "你拿包袱壓住柴房最裡頭的乾草。有人來借一點，你沒挪包，後半夜聽他們在牆那頭一個個打噴嚏。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "另找避風處",
        mechanicsText: "另尋出路",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "health",
                amount: -3
              },
              {
                type: "attr",
                delta: {
                  danShi: 2
                }
              },
              {
                type: "narrate",
                text: "你請柴房的人關好門，自己摸到近處一條岩縫。鬆雪推開後底下是乾石，總算能背風坐到天亮。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_heat_stroke",
    title: "酷暑中暑",
    body: "官道曬到發白，一個步行的人晃了兩下，坐倒在路旁。他拿起水囊才發現已經空了。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "travel"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "分水給那人",
        mechanicsText: "共享資源",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "health",
                amount: 4
              },
              {
                type: "money",
                amount: -4
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你把水囊遞給他，一人啜幾口慢慢喝。起身後你們走走停停，總算一同步到下一棵大樹。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "先到樹蔭下歇息",
        mechanicsText: "強佔有利位",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 6
              },
              {
                type: "reputation",
                amount: -2
              },
              {
                type: "nature",
                delta: {
                  e: 1
                }
              },
              {
                type: "narrate",
                text: "你在樹下解開衣領，隔着一段路看那人扶住膝蓋。歇了半晌，他自己站起身走了幾步。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "去前頭茶棚求助",
        mechanicsText: "另尋出路",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "health",
                amount: -3
              },
              {
                type: "attr",
                delta: {
                  danShi: 2
                }
              },
              {
                type: "narrate",
                text: "你快走到前頭的茶棚，請茶博士提一壺水，把路上倒在那一段的人指給他。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_ghost_market",
    title: "鬼市燈籠",
    body: "荒市的舊牌樓一到子時便掛滿燈籠。攤主用布巾遮臉，沿街擺着舊鎖、斷釵和成對的空鳥籠。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "night"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "去燈籠下看攤",
        mechanicsText: "上前查看",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "你俯身看燈下的一把鐵鎖。攤主布巾滑了一角，露出一張普通人的臉，鬢角還沾着白天卸貨的灰。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "在市外等到天亮",
        mechanicsText: "門外守夜",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 4
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你站在舊牌樓外看了半宿。雞叫第一遍，燈籠便一盞盞熄了。再抬頭時，那條街又剩下一座舊牌樓。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "從市外繞路回去",
        mechanicsText: "另尋住處",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -5
              },
              {
                type: "health",
                amount: 6
              },
              {
                type: "narrate",
                text: "你繞過牌樓，遠遠還看見燈籠一盞盞掛上。出了巷尾，只剩自己手上的燈照路。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_mask_ball",
    title: "面具夜宴",
    body: "富戶送給來客每人一副面具，叫人散席前別摘。酒席上有人低低問「貨在哪一桌」，酒壺便轉了個方向。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "night"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "端酒靠近問話的人",
        mechanicsText: "上前查看",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "你挪到那桌旁，只聽見半句「貨」。對方看了看你杯裡還有多少酒，便把餘下的話咽了回去。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "在廊下記出入",
        mechanicsText: "門外守夜",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 4
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你留在廊下看誰先離席。有個人走過兩次，每回邁進門檻都先用左腳尖點一下。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "藉更衣離席",
        mechanicsText: "另尋住處",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -5
              },
              {
                type: "health",
                amount: 6
              },
              {
                type: "narrate",
                text: "你向帶路的說得去換衣，走出偏門便遣他回去。面具留在石獅旁，沒再進那道門。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_rival_letter",
    title: "戰書到門",
    body: "戰書用一枚短釘釘在門板上。對方約三日後林中一見，末尾特地添了一行「輸了就留下兵器」。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "duel"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        combatIntro: '對手把戰書釘回樹幹，空出雙手拔刀。',
        text: "帶兵器赴約",
        mechanicsText: "應戰比試",
        combat: true,
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你到林中照約過了三招，對方的兵刃先掉下去。他自行拾回來，將戰書從樹上拔下帶走。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "回信勸他撤約",
        mechanicsText: "以禮化解",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你託人回信，讓對方把那樁恩怨是哪一日、在哪一處先寫明。回來的人沒帶第二封信，只帶回原來的戰書。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "收起戰書不去",
        mechanicsText: "繞道而行",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你把那枚釘拔出來，撕下紙角，再把整封信收走。三日後選了一條離林子遠些的路出門。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_friend_debt",
    title: "故人欠銀",
    body: "舊識在街角等你，袖裡掏出一張關口催票。「還差十兩。發了工錢就雙倍還你，你先看這張票。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "friend"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "借足十兩",
        mechanicsText: "伸手相助",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -10
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你把銀秤給他，叫他先過關，第二份等有餘錢再算。他把催票重新折過，走前又說了一遍哪日領工錢。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "先借一半",
        mechanicsText: "有條件幫忙",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -4
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "narrate",
                text: "你拿出一半，跟他說日後有事要請他搭把手。他把兩樁事都寫在同一張紙上，才收起借銀。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "直言手頭周轉不開",
        mechanicsText: "拒絕",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你照實回絕了。舊識把催票折好，問了一句誰在街尾做短工，便轉到下個路口。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_master_scold",
    title: "前輩訓斥",
    body: "路邊老人用杖頭點了一下你肩上。「肩收下去，肘放平。你這樣提手，人家隔三步就看出要打哪裡。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "master"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "停下請老人指點",
        mechanicsText: "低頭請教",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 4
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你依說把肩放下，請他再看一次。他原本已走出兩步，又回來用杖頭把你的肘往內點了半寸。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "請他當場過招",
        mechanicsText: "不服反駁",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 2
              },
              {
                type: "reputation",
                amount: -1
              },
              {
                type: "nature",
                delta: {
                  kuang: 2
                }
              },
              {
                type: "narrate",
                text: "你問他敢不敢試試，老人便把杖靠上牆。過了幾下，你終於明白他剛才為甚麼先看肩。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "應一聲繼續趕路",
        mechanicsText: "敷衍走開",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "narrate",
                text: "你向老人道過謝，繼續走自己的路。等轉過街角，才把一直聳着的右肩放下一點。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_child_apprentice",
    title: "童子拜師",
    body: "孩子把三塊糖放在你掌上：「我娘分兩天給的。你都拿去，教我一招好不好？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "kind"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "還糖，再送一塊乾糧",
        mechanicsText: "溫柔以待",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "money",
                amount: -3
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你把糖推回去，掰一塊乾糧給他。他把糖一塊塊收入紙裡，留下最小那塊，說等娘來了再吃。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "教他站穩再出手",
        mechanicsText: "教導一招",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "你把他的前腳挪開半尺，叫他先站住，再試着把人推開。孩子連做三次，最後一次自己把腳站對了。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "陪他練到家人來接",
        mechanicsText: "保持界線",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你教他把手收好，陪到天黑有人來叫他回家。他問明日還來不來，你只叮囑他把今天那一步練熟。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_widow_well",
    title: "井邊哭聲",
    body: "婦人在井邊守着半桶水，問你山裡的路怎麼走。「我丈夫上去兩日了。他穿的是我補過膝蓋的那條褲。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "quest"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "拿衣物特徵入山打聽",
        mechanicsText: "答應找人",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你問清補布的顏色和上山的時辰，拿了根火把。進山前先去問沿路最後一家燒炭人的住處。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "留她幾兩家用",
        mechanicsText: "給安家銀",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -12
              },
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你把幾兩銀壓在井欄邊，叫她先給家裡置點柴米。她收下後，仍守着那半桶水等天亮。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "陪她去衙門報走失",
        mechanicsText: "請官差處理",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "world",
                delta: {
                  order: 2
                }
              },
              {
                type: "narrate",
                text: "你陪她到衙門，把入山時辰和褲上補丁報給值夜的人。差役另取一張紙，請她把常走的山路畫下來。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_map_half",
    title: "半張藏圖",
    body: "酒客伏在桌上，袖口滑出半張羊皮。你拾起來，上頭寫着「北洞」，字旁有三道短線。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "treasure"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "循圖去北洞",
        mechanicsText: "跟線探索",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 14
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你在洞口找到羊皮上的三道鑿痕。裡頭幾把舊兵器鏽成一塊，牆縫倒掉出些銀角。爬回洞口時，你讓碎石擦破了小腿。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "把圖賣給古物商",
        mechanicsText: "賣掉線索",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 20
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "古物商逐一摸過羊皮上的鑿痕，在桌上排了一溜碎銀。「另一半我去問。你要是先找到，還來這裡。」"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "把圖交給鎮上公議",
        mechanicsText: "公開於眾",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你把圖攤在公議桌上。有人提議去北洞，你請他先找跑山路的樵夫認清地勢。主持公議的人把找圖的經過也記下了。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_jade_drop",
    title: "落玉無主",
    body: "菜車擦過一個行人，玉佩落地，一腳踩進爛泥。那人剛伸手，推車的便喊：「勞駕，輪子還得往前挪！」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "street"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "撥開車輪拾玉",
        mechanicsText: "仗義介入",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "health",
                amount: -4
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你抵住車桿，把玉佩從輪子底下摳了出來。掌心被石子劃開一道，那人拿自己的手帕裹住你的手。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "替兩人議賠",
        mechanicsText: "智慧周旋",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 6
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你用清水洗去泥，叫兩人看清玉邊新磕的缺口。車夫肯賠磨玉錢，失主另塞了些碎銀謝你。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "讓開菜車",
        mechanicsText: "冷眼走過",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你側身讓菜車過去。到街口還聽見後面在問：「誰剛才看見玉是怎麼掉的？」"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_poison_wine",
    title: "賀酒有異",
    body: "席上有人替你斟滿賀酒。別人的酒清，你這一碗在燭下卻發暗。端近鼻尖，有股嗆味。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "poison"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "屏息把酒飲下",
        mechanicsText: "屏息快過",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: -4
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你一口飲盡，將空碗扣在桌上。回房漱了幾回口，到了後半夜，舌尖還是麻的。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "藉故離席",
        mechanicsText: "製作面罩",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -3
              },
              {
                type: "health",
                amount: 2
              },
              {
                type: "narrate",
                text: "你讓伙計另備熱茶，從後門繞出酒樓。聽說有人接了你那一碗，才抿一口，便扶着桌沿蹲了下去。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "提醒同席放下酒杯",
        mechanicsText: "勸人勿入",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你抽開燭台，請同桌的人一起看碗裡的顏色。席上再沒人碰酒，店家把那一壺原樣留了起來。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_antidote_trade",
    title: "解藥交換",
    body: "山路上有個旅人扶着樹喘氣，手裡拿一把短刃。「藥呢？身上若有藥，拿這把刀換。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "poison"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "送他隨身的藥",
        mechanicsText: "屏息快過",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: -4
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你把藥遞給旅人，將他的短刃推了回去。他起身時腿一軟，你去扶他，手肘撞在樹幹上。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "問清傷勢請人來看",
        mechanicsText: "製作面罩",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -3
              },
              {
                type: "health",
                amount: 2
              },
              {
                type: "narrate",
                text: "你問了他受傷的地方，出銀請路旁挑擔的去找郎中。旅人靠着樹坐穩，你也在路邊歇了片刻。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "指路去醫館",
        mechanicsText: "勸人勿入",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你指給旅人看鎮口白布招幌，請經過的板車捎他去醫館。他把刀收回鞘裡，扶着車板上了車。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_sect_patrol",
    title: "師門巡邏",
    body: "巡街弟子把兩家店的後門都敲了一遍。你在水缸邊拾到一封折過的信，封口印着他們正在問的記號。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "sect"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "把信交給巡街弟子",
        mechanicsText: "交還密件",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "領隊接過信，先摸了摸封口上的印，才招手叫同門回來。「哪個水缸？你領我認一認。」"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "先拆信看暗號",
        mechanicsText: "拆讀再決",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 3
                }
              },
              {
                type: "narrate",
                text: "信裡只寫了街名和敲門的次數。你把那幾個字記住，仍把信送到領隊手裡。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "當場燒掉密信",
        mechanicsText: "燒掉了斷",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你將信塞進煮茶的灶膛。等巡街弟子借火時，灶裡只剩一塊焦黑的封蠟。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_book_steal",
    title: "護書驚變",
    body: "書僮轉過街角，木匣撞到柱上，扣子彈開了。後頭追來兩個黑衣人。書僮抱着匣子不撒手：「先生還在書肆等我。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "sect"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "護書匣回書肆",
        mechanicsText: "交還密件",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你領書僮抄窄巷回到書肆。先生接過匣子，照卷尾的小印逐頁點過，這才把店門關上。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "趁亂翻看匣中書",
        mechanicsText: "拆讀再決",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 3
                }
              },
              {
                type: "narrate",
                text: "你扶住木匣，飛快翻了幾頁。書上每隔數行便有個小圈，回去後你還記得其中兩行。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "把書卷投進爐裡",
        mechanicsText: "燒掉了斷",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你將書卷推進爐膛。追到爐邊的人用火鉗挑了一下，夾出一團碎灰，轉身走了。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_court_spy",
    title: "朝廷眼線",
    body: "茶客把碗挪了兩回，始終照着你坐的方向。這回他抬手招伙計，袖口露出半塊公門腰牌。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "court"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "去向茶客報明來歷",
        mechanicsText: "自證清白",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "money",
                amount: -5
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你搬凳坐到他面前，把姓名和來路說明。茶客問完最後一家腳店，記在紙上，讓你結了茶帳先走。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "換粗衣混入腳夫中",
        mechanicsText: "改頭換貌",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -8
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你在隔壁布攤買件粗褂，換下外袍，跟着扛貨的人出了後門。茶客抬眼時，桌角只剩你那隻空碗。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "悄悄跟住便衣官差",
        mechanicsText: "追查真兇",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "他穿過兩條街，進了一間平日上鎖的糧鋪。你攀上矮牆時擦破了膝頭，聽見裡面有人稱他「差頭」。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_prison_break",
    title: "夜半劫牢",
    body: "牢房外還有燈。有人從牆根招手，腳邊擱着一包工具。「鎖一開就給銀。你守門，還是親手來？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "crime"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "把劫牢的事報官",
        mechanicsText: "報官揭露",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 3
                }
              },
              {
                type: "narrate",
                text: "你到值房說清他們聚在哪段牆下。差役把前門的燈留着，帶人從另一頭包了過去。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "拿銀子幫忙撬牢",
        mechanicsText: "私下解決",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 16
              },
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -8
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "鎖才鬆開，獄卒的刀就從門隙劈來。你挨了一刀，仍接過約好的銀子，循來路翻出了牆。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "沿城牆走開",
        mechanicsText: "假裝沒看見",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "world",
                delta: {
                  danger: 1
                }
              },
              {
                type: "narrate",
                text: "你沒應那聲招呼，沿城牆走遠了。轉過拐角，牢門那邊還有人在低聲數更次。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_execute_ground",
    title: "法場圍觀",
    body: "刀斧手把磨石擺上凳。押在木柵裡的人高聲喊冤，人群最前頭有婦人搖着一紙口供。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "court"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "上前向監斬官陳情",
        mechanicsText: "自證清白",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "money",
                amount: -5
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你替那婦人念出紙上的日子，花銀請代筆抄陳情狀。監斬官讓人收下，招刀斧手等他看完。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "遮起面孔退到外圍",
        mechanicsText: "改頭換貌",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -8
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你向布攤買了條長巾遮面，擠到人群最後。再回頭時，有幾個剛才站在柵前的人正被差役盤問。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "找旁證問清案情",
        mechanicsText: "追查真兇",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你挨個問目擊的人。散場時被人撞倒，膝頭擦破，手上多了一個證人的姓名。他說那天親眼見過另一輛馬車。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_orphan_food",
    title: "粥棚孤兒",
    body: "粥棚前一個大孩子奪走木勺，小孩抱着空碗哭。掌勺的老婆婆低頭找抹布，稀粥沿着桌腳往下滴。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "kind"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "再添一碗粥給小孩",
        mechanicsText: "溫柔以待",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "money",
                amount: -3
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你給粥棚添了些米錢，把一碗新粥端到小孩面前。大孩子伸手，你輕拍他手背，叫他回去排隊。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "教小孩怎樣護碗",
        mechanicsText: "教導一招",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "你教小孩把碗收到肘彎裡，用另一隻手扶穩。再有人伸手時，他移開一步，這回一滴也沒灑。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "等孩子排好再走",
        mechanicsText: "保持界線",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你留在桌邊等他們分完粥。老婆婆把兩把勺分開掛，讓大孩子替後來的人端空碗。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_actor_troupe",
    title: "戲班邀角",
    body: "戲台側面有人用竹竿挑起幕布。班主見你轉身避開竿頭，拍了一下大腿：「後場缺個使槍的。敢不敢同我上台走一趟？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "art"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "上台客串一場",
        mechanicsText: "出手相助",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你照着後台約好的拍子走了幾招。台下一聲「再來」，班主在幕後竪起三根手指，催你多打一輪。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "向班主討教架勢",
        mechanicsText: "請教門道",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "money",
                amount: -4
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你付了學藝錢。班主拿竹竿點你膝前：「亮相時這條腿先定住。再給我走一遍。」"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "留在後台看戲",
        mechanicsText: "默默旁觀",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你把戲衣還給班主，借了張小凳看他換場。等鑼鼓收聲，你已能數出那套槍法有幾回停頓。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_storyteller",
    title: "書場評話",
    body: "說書人剛講到英雄斷臂，後排便有一隻茶碗砸在地上。「他折的是左臂。你怎麼講成右的？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "town"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "替說書人接下這段",
        mechanicsText: "挺身幫忙",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你提起後文那次左手遞刀，台上的人立刻接着往下講。你替他撿碎碗時劃破指頭，伙計給了你一條舊布。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "請幾位熟客勸開",
        mechanicsText: "組織眾人",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 2
                }
              },
              {
                type: "narrate",
                text: "你請靠台的客人勸住摔碗那位，自己去扶回說書人的椅子。椅腳落穩，滿場人又都坐下。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "在角落聽完爭執",
        mechanicsText: "遠觀記錄",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你沒離開凳子。那人堅稱斷臂前另有一場交手，還比了兩下換刀的手勢，你在膝頭悄悄學了一次。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_fortune_teller",
    title: "卦攤半真",
    body: "卦攤先生攔在你前頭，指指你衣袖上的破口。「三日內少走夜路。這一卦的錢，擱桌角就成。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "mystic"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "聽勸改走白天",
        mechanicsText: "認真對待",
        outcomes: [
          {
            effects: [
              {
                type: "qi",
                amount: 8
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 2
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你把入夜前要辦的事提早，回房便坐下調息。過了三天，卦攤先生見你走過，還記得那道破口。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "看他怎麼套話",
        mechanicsText: "理性拆解",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你在旁聽了幾卦，發現他先看鞋底的泥，再拿路口的事試探。與人交手時，這種看腳下的法子也用得上。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "笑一笑繼續趕路",
        mechanicsText: "一笑置之",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 3
              },
              {
                type: "narrate",
                text: "你抱拳告辭，找了家還開着的茶棚歇腳。等茶喝完，路面那些踩不清的坑已看得見了。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_night_watch",
    title: "打更人驚",
    body: "千燈鎮的打更人跑到街心，把鑼敲得一聲蓋一聲。「北巷那扇矮門！有人翻進去了！」他連梆子都掉了。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "town"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "隨更夫趕去北巷",
        mechanicsText: "挺身幫忙",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你拾了梆子追上去，在矮門前伸手擋了一下。賊人從牆頭跳走，你的手背讓木刺刮破。翌日更夫來取梆子，順手帶了藥。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "叫街坊守住巷口",
        mechanicsText: "組織眾人",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 2
                }
              },
              {
                type: "narrate",
                text: "你拍醒兩邊住戶，請他們各提一盞燈，分守巷頭巷尾。牆上的人見兩頭都亮了，丟下包袱便走。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "留在街口察看",
        mechanicsText: "遠觀記錄",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你在街口記住翻牆那人的落腳處。更夫回來拾梆子時，你告訴他哪段牆扣得住瓦。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_dog_bite",
    title: "惡犬攔路",
    body: "千燈鎮一戶宅門裡傳出一聲鐵響。狗拖着半截鏈子撲向路人，主人追到門檻邊，手上連根繩也沒有。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "street"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "擋在路人前面",
        mechanicsText: "仗義介入",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "health",
                amount: -4
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你側跨一步，把路人推到店門裡。狗撲空落地時抓破了你的腿，主人這才趕到，用衣帶纏住鏈頭。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "喝退狗再叫主人牽走",
        mechanicsText: "智慧周旋",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 6
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "狗聽你喝了一聲，止步認人。你叫主人從背後牽住牠，他另給你一把碎銀，託你順路找鐵匠補鏈。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "暫避到旁巷",
        mechanicsText: "冷眼走過",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你讓進旁巷，看見狗主人拿舊繩來牽。回到大路時，街坊還圍着那截斷鏈。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_horse_bolt",
    title: "驚馬狂奔",
    body: "千燈鎮的市集上，空車撞翻菜筐，驚馬拖着車直衝下一排菜攤。菜販倒在路中央，腳還卡在攤腳下面。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "rescue"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "搶上前拉住馬韁",
        mechanicsText: "奮力施救",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 4
              },
              {
                type: "health",
                amount: -8
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你抓住馬韁被拖了幾步，直到馬扭頭才鬆腳站穩。菜販爬起來說的第一句是：「你小腿還在流血。」"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "喊街坊分頭攔馬",
        mechanicsText: "呼叫眾人",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你叫前頭的人讓道，又喊車夫從兩側包上去。馬停住那刻，菜販已讓人從攤腳下拖了出來。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "先拉開身旁的人",
        mechanicsText: "量力而行",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你把倚着菜架的人拽進屋簷下。車輪從面前擦過，擦掉半邊木牌，巷口總算沒人再被撞倒。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_well_poison",
    title: "井水異味",
    body: "千燈鎮的挑水人試了一口井水，轉身吐進溝裡。已有兩家人捂着肚子來問。井繩上結着一層青黑漬。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "town"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "挨戶去提醒停用井水",
        mechanicsText: "挺身幫忙",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你翻過兩家柵欄去敲門，腳在石地上扭了一下。等你回來，井邊那排已打滿的水桶全倒乾了。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "叫街坊封井並請郎中",
        mechanicsText: "組織眾人",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 2
                }
              },
              {
                type: "narrate",
                text: "你請一人去叫郎中，叫兩人找木板蓋井。等幾戶人再來打水，井口已綁好了繩。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "站在井欄外看人進出",
        mechanicsText: "遠觀記錄",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你留在井欄外，發現第一個換繩的人趁人多便走了。你記下那人的腳步和他來的巷口。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_grave_robber",
    title: "盜墓人影",
    body: "荒墳旁插着一盞矮燈。挖土的人每鏟兩下便停一次，側耳聽山下有沒有人走近。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "tomb"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "近前喝止掘墳人",
        mechanicsText: "近前喝止",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你出聲喝止，那人把鏟子橫掃過來，擦傷你的手腕就逃。你拾起那把鏟，把新土填回墳腳。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "跟掘墳人去鎮口",
        mechanicsText: "暗中跟隨",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 12
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你循着土印跟到鎮口。那人認出你看見了墳地，掏出幾塊銀角，只叫你別提他住哪條巷。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "繞過墳地",
        mechanicsText: "遠離是非",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 3
              },
              {
                type: "narrate",
                text: "你沿山脊另找了一條路。走到坡底，荒墳旁那盞燈仍沒滅。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_mirror_mist",
    title: "鏡湖晨霧",
    body: "湖上看不見對岸，只聽得兩下交掌聲。有人說「這招換左手」，另一人鞋底卻已踩進水裡。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "duel"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "入霧試兩路掌法",
        mechanicsText: "應戰比試",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你下到水邊同兩人搭手，換掌慢了一拍，肩頭挨了一記。回岸後再試那一下，總算接得準了。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "先問清兩人來意",
        mechanicsText: "以禮化解",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你隔着霧報名。兩人各退半步，說是借湖岸較技，請你稍等，容他們先讓出棧道。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "沿湖從別處過",
        mechanicsText: "繞道而行",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你離開棧道，走了較遠的乾路。霧散時回頭，先前傳來掌聲那段木板有一頭已沉下水。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_sandstorm_camp",
    title: "沙暴扎營",
    body: "沙吹到眼前，天色一寸寸轉黃。商旅擠向一塊背風大石，有人搖着水壺說：「就剩底下這一點。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "travel"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "出錢分水共避風沙",
        mechanicsText: "共享資源",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "health",
                amount: 4
              },
              {
                type: "money",
                amount: -4
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你補了水錢，讓牽駱駝的先喝，再把壺遞給後頭的孩子。夜裡幾家人擠着坐，倒沒一個走散。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "搶先靠入石壁最裡頭",
        mechanicsText: "強佔有利位",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 6
              },
              {
                type: "reputation",
                amount: -2
              },
              {
                type: "nature",
                delta: {
                  e: 1
                }
              },
              {
                type: "narrate",
                text: "你搶到背風的位置，裹着毯子睡了一會。天亮見人分乾糧給外頭的人，籃子到了你這裡便收了回去。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "自去低地躲避",
        mechanicsText: "另尋出路",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "health",
                amount: -3
              },
              {
                type: "attr",
                delta: {
                  danShi: 2
                }
              },
              {
                type: "narrate",
                text: "你找到一處淺凹地，趴低身子熬過風頭。起身時臉上讓沙礫刮破，卻摸清了迎風走該怎麼下腳。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_reed_ambush",
    title: "蘆葦伏兵",
    body: "船離碼頭還差兩丈，一支箭釘在舷板。蘆葦裡有人喊：「包裹留船頭。艄公，把槳擱下！」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "ambush"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "擋箭逼退伏兵",
        mechanicsText: "立刻反擊",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "health",
                amount: -7
              },
              {
                type: "money",
                amount: 5
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你掀起舷邊木板擋箭，胳膊仍讓一支箭擦破。伏兵撤時落下一小袋銀錢，艄公從船頭勾了上來。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "讓婦孺伏到船底",
        mechanicsText: "護住弱者",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你把孩子按低，自己背朝蘆葦蹲着。第一輪箭過後，婦人去拾斷槳，你才發現肩上中了一道。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "手勢叫艄公掉頭",
        mechanicsText: "低調撤離",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "world",
                delta: {
                  danger: 1
                }
              },
              {
                type: "narrate",
                text: "你用手勢讓艄公倒划。船出了蘆葦口，那邊還有人爭誰先去找另一條船。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_silk_deal",
    title: "絲路交易",
    body: "胡商把玉扳指放上秤盤，眼睛卻望着你的短刃。「這刀我想要。扳指加銀怎麼換，咱們照這桿秤算。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "trade"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "照實議價驗扳指",
        mechanicsText: "公平交易",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -8
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你比過成色，給了驗玉同交易的銀錢。胡商順手提起你的刀，告訴你邊地怎樣磨短刃的刃口。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "談回差價再問行情",
        mechanicsText: "討價還價",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 10
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "world",
                delta: {
                  economy: 1
                }
              },
              {
                type: "narrate",
                text: "你請他拿另外兩枚扳指一併過秤，談回些差銀。胡商收秤時說，下個集日絲車要改從西門入城。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "把短刃收好離開",
        mechanicsText: "拒絕離開",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你把短刃按進鞘裡。胡商也不挽留，轉頭拿同一枚扳指問賣皮貨的人。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_fake_monk",
    title: "假僧化緣",
    body: "化緣人把缽挨到客人桌邊，開口要十兩。你看見他額頭幾點戒疤發紅，旁邊還黏了藥膏。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "street"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "當眾問他哪間寺來的",
        mechanicsText: "仗義介入",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "health",
                amount: -4
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "narrate",
                text: "你問他寺名與住持法號。那人拿缽碰了你的手肘，竟把缽丟在門口跑了。幾個拿了錢袋的人這才把銀子收回。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "順着話問出同夥",
        mechanicsText: "智慧周旋",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 6
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你故意說要去鎮口取銀，他脫口說那裡有人等。失主在旁聽得分明，認出是前日騙他的那夥人，另拿些碎銀謝你。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "不入席搭話",
        mechanicsText: "冷眼走過",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你從人群外走過去。巷口有人在問同一個化緣人，也說他一開口便要十兩。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_true_hero",
    title: "俠義兩難",
    body: "千燈鎮的石階下，老人連人帶盆跌倒，銅盆一路滾到街心。同一刻，有輛沒人牽的車往一個孩子身後衝去。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "xia"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "先把孩子拉離車道",
        mechanicsText: "救更危者",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你撲到路中拖住孩子，手臂讓車輪擦過。回頭時老人已讓人扶起，仍坐着捂住腳踝。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "先扶起石階下的老人",
        mechanicsText: "救眼前人",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你用肩撐住老人，把盆踢回牆邊。車子在遠處撞停了，街坊都在往那頭跑。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "喊車販救人再扶老人",
        mechanicsText: "設法兩全",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -6
              },
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你喊對街賣菜的先去拉孩子，自己扶住老人。等兩人都坐穩，你出了銀錢，叫人駕車送他們去醫館。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_evil_offer",
    title: "邪功誘餌",
    body: "蒙面人扯出一角黑色拳譜。「練七日，石臼也能一掌劈開。最後那路你若下得去手，這頁便送你。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "evil"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "當面撕了黑譜",
        mechanicsText: "撕毀黑譜",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 3,
                  e: -2
                }
              },
              {
                type: "narrate",
                text: "你撕開那頁，讓他看清碎紙從指縫掉下去。他收回遞譜的手，沒再勸一句。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "把拳譜藏起來練",
        mechanicsText: "收下暗練",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 5
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "nature",
                delta: {
                  e: 3,
                  xia: -2
                }
              },
              {
                type: "narrate",
                text: "你把拳譜藏進靴筒，照末行的字練了幾晚。出掌確實重了，收功時卻要扶牆等胸口那陣痛過去。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "佯作有意探問聚處",
        mechanicsText: "假裝答應",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xie: 2
                }
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你問第七天去哪裡請他驗掌。他沒報姓名，只說城北廢磨坊每到三更會卸下門板。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_kuang_feast",
    title: "狂生夜宴",
    body: "酒樓二層有人拍裂了桌角，指着三疊粗碗笑道：「坐。三十碗還能自己下樓，我敬你是條漢子。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "kuang"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "陪他喝到最後一碗",
        mechanicsText: "喝就喝到底",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: -8
              },
              {
                type: "martial",
                amount: 2
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  kuang: 3
                }
              },
              {
                type: "narrate",
                text: "最後一碗見底，你把碗推回去，扶着樓梯一格格走下去。隔日店家還在數你的碗，你喉頭仍火辣辣的。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "倒一碗茶陪坐",
        mechanicsText: "以茶代酒",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你讓伙計把茶壺提來。「你喝你的，我陪一碗熱茶。」先笑你的人喝空了酒，末了也拿自己的碗來討茶。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "掀桌起身離席",
        mechanicsText: "掀桌離席",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: -1
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  kuang: 2
                }
              },
              {
                type: "narrate",
                text: "你一抬手翻了桌，幾隻碗沿樓板滾到樓梯口。下樓時，伙計已將你那張椅子收走。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_xie_whisper",
    title: "邪道耳語",
    body: "暗巷裡有人按住你衣袖，低聲說：「今晚看藥鋪後門。抬進去的竹簍，會自己動。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "xie"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "去後門看個究竟",
        mechanicsText: "跟線查清",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 3
                }
              },
              {
                type: "narrate",
                text: "你伏在後門對面的牆上。兩個夥計抬過一隻竹簍，簍裡的人用指節敲了三下，街口的車夫應聲拉過車。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "把消息賣給出價的人",
        mechanicsText: "賣給人",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 14
              },
              {
                type: "reputation",
                amount: -1
              },
              {
                type: "nature",
                delta: {
                  xie: 2
                }
              },
              {
                type: "narrate",
                text: "你把車來的時辰賣給一個出銀的人。那人拿了消息照例回去喝茶，送話的街坊卻當面問你收了多少。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "寫無名帖通知差役",
        mechanicsText: "匿名報官",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "world",
                delta: {
                  order: 2
                }
              },
              {
                type: "narrate",
                text: "你只寫後門、時辰和車的模樣，把紙塞進值房門縫。入夜路過藥鋪，兩個差役已等在巷口。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_xia_escort",
    title: "護送老人",
    body: "老人拿掃帚當拐杖，問你城南的墳地怎麼走。你剛答話，岔路那頭就有人喊救命。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "xia"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "先趕去岔路救人",
        mechanicsText: "救更危者",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你請迎面來的行人陪老人坐下，自己朝聲音跑去。你把那人從路溝拉出來，手臂讓斷枝劃了一道。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "陪老人走到墳地",
        mechanicsText: "救眼前人",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你留在老人身邊，替他提了掃帚。到墳前他才說，妻子最怕墳頭長藤，要你扶他起身一同拔掉。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "僱車送老人再查岔路",
        mechanicsText: "設法兩全",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -6
              },
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你付車錢，託熟識的車夫送老人到墳口，再循聲往岔路。回來時車夫就在原處等你，說掃帚已送回老人家。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_market_fraud",
    title: "假藥攤子",
    body: "攤販把一把丸藥倒在秤盤上：「續命丹。今天賣完就沒。」一位老婦在攤前數錢，連袋底的銅板都抖了出來。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "economy"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "出銀補回老婦的藥錢",
        mechanicsText: "仗義疏財",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -14
              },
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你把藥錢塞回老婦手裡，自己出銀補上。她摸着錢袋問了兩次是不是還有剩，才肯把袋口紮起來。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "當面向攤販討回銀錢",
        mechanicsText: "居間調停",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "money",
                amount: 6
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你請攤販把藥名寫在包紙上，老婦拿去向郎中核對。他一聽便退了錢，另賠你跑這一趟的銀子。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "在旁記下藥攤價錢",
        mechanicsText: "做壁上觀",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  economy: 1,
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你站在賣菜的後面，看攤販三回換價。過了街還有人往那頭去，問最後一包要幾兩。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_bridge_check",
    title: "官卡盤查",
    body: "橋頭只留一條道，差役逐個看路引。排在你後面的人把銀子塞進文書，捏着折角往前擠。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "court"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "照例呈上路引",
        mechanicsText: "自證清白",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "money",
                amount: -5
              },
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "narrate",
                text: "你遞了路引和例銀。差役對着文書念一遍地名，在邊上蓋章，抬手放你過橋。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "換行商衣服隨車過橋",
        mechanicsText: "改頭換貌",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -8
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你買了件行商的舊褂，替貨郎扶住車上兩筐土布。差役點完筐數，讓你跟車一道過橋。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "跟着塞銀的人查去處",
        mechanicsText: "追查真兇",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你沿橋下石坡跟了上去，腳滑擦掉一塊皮。那人一過橋，便把路引交給茶棚裡等他的人，匆匆走了。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_river_pack",
    title: "河上浮物",
    body: "千燈鎮河邊的柳根掛住一件濕包裹，布下頂出硬角。有人拿竹竿來挑，裡頭露出半截磨白的刀鞘。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "mystery"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "守住包裹等人來查",
        mechanicsText: "保全現場",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "world",
                delta: {
                  order: 2
                }
              },
              {
                type: "narrate",
                text: "你請人把竹竿放下，連同打結的樣子記在紙上。里正到時，包裹還卡在那段柳根。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "自己拆開看看",
        mechanicsText: "私下搜證",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 8
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 3
                }
              },
              {
                type: "narrate",
                text: "你從布結裡抖出一封信和些碎銀。信封背後有個印，你在鎮上的幾把刀鞘都見過。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "離河回到大路",
        mechanicsText: "盡快離開",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 3
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你沿乾地繞回大道。身後那群人還在商量，一會兒來認包裹的人該先回答什麼。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_lantern_riddle",
    title: "燈謎高台",
    body: "元宵燈架只剩最頂那張謎紙。出題人把賞銀碼在燈下：「連猜三回不中，便讓下一位上來。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "festival"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "付錢猜幾道燈謎",
        mechanicsText: "參與湊趣",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -5
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "health",
                amount: 3
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你出了謎錢，猜到第二道時把前排逗笑了。出題人另外卸下一盞燈，叫你把燭芯扶直再提回去。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "上台猜最後一道",
        mechanicsText: "贏取彩頭",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 12
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你問出題人為何將謎紙倒掛，再站到台另一側看。說出答案那一刻，他把燈下的銀子推到你面前。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "站台下聽人解題",
        mechanicsText: "邊緣靜看",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 4
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你在外沿吃完一串山楂，聽人一遍遍念那幾個字。末了答中的孩子從台上回來，你替他拿了會兒燈。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_dragon_boat",
    title: "龍舟爭渡",
    body: "鼓已抬到河沿，一艘龍舟卻還綁在樁上。船頭大喊：「掌舵的腳出了事。誰懂得過彎？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "festival"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "搭一程槳",
        mechanicsText: "參與湊趣",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -5
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "health",
                amount: 3
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你合錢補了一支短槳，坐在最後跟鼓聲划。龍舟靠岸，船頭的人跳上岸回頭喊，叫你明年還坐這個位。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "接舵去爭頭名",
        mechanicsText: "贏取彩頭",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 12
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你守住內彎，等別船的浪頭過去才把舵壓到底。船頭先撞紅繩，報名處依約取錢分給你。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "上岸看龍舟過彎",
        mechanicsText: "邊緣靜看",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 4
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你走到橋墩上看船過彎，發覺打得最響那艘，每到轉彎反倒少打一聲鼓。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_midautumn",
    title: "中秋無月",
    body: "酒樓掛起了中秋燈，連屋簷外也見不到月亮。角桌那人桌上放着兩隻杯，酒壺已空了。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "festival"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "叫壺酒陪角桌客人",
        mechanicsText: "參與湊趣",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -5
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "health",
                amount: 3
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你另叫一壺，在他桌邊坐下。他把多出的杯子洗淨推給你，慢慢說起去年陪他看月的人。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "入席行酒令贏彩頭",
        mechanicsText: "贏取彩頭",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 12
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你接過上一人漏掉的字，把整句補齊。店家從梁上摘下紅紙包，當眾數了彩銀給你。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "在外頭坐一會",
        mechanicsText: "邊緣靜看",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 4
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你搬凳到簷下。桌上的酒未動，倒聽見隔壁有個孩子背熟了整句酒令。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_newyear_debt",
    title: "年關逼債",
    body: "灶台上一口冷鍋，債主堵在門前伸手要帳。裡頭的孩子哭得抽氣，還攥着一張畫了灶神的紙。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "economy"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "替這家人先墊欠銀",
        mechanicsText: "仗義疏財",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -14
              },
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你將銀子放在門檻，請債主當面劃去舊帳。門前的人散後，屋裡才點了火，孩子拿紙去貼灶。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "替兩戶議個還期",
        mechanicsText: "居間調停",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "money",
                amount: 6
              },
              {
                type: "attr",
                delta: {
                  meiLi: 2
                }
              },
              {
                type: "narrate",
                text: "你讓債主在桌上重新寫下還款日，替這家人把首期往後挪了半月。落筆後債主照當地規矩，付你一份中人錢。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "從街角繞開",
        mechanicsText: "做壁上觀",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  economy: 1,
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你循街角走開。過了兩戶還能聽見債主在門口念日子，和屋裡那句再給兩天。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_spring_outing",
    title: "踏青遇刺",
    body: "踏青的人沿草坡走，一枚暗器擦過你肩頭。坡上枝葉一搖，有個人踉蹌着往林裡鑽。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "ambush"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "還手逼暗處的人退開",
        mechanicsText: "立刻反擊",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "health",
                amount: -7
              },
              {
                type: "money",
                amount: 5
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你反手把暗器擲回草裡，肩上的傷口還在流血。那人逃時落了個小錢囊，旁邊還插着第二枚飛針。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "把同行的人拉到身後",
        mechanicsText: "護住弱者",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你把落在外頭的人拖回矮石旁，用自己肩背擋住來路。人都站穩後，同行者才看見你衣領上的血。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "領同行者先離開坡道",
        mechanicsText: "低調撤離",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "world",
                delta: {
                  danger: 1
                }
              },
              {
                type: "narrate",
                text: "你讓大家從矮石後下坡。等最後一人轉到大路，草叢裡再沒聽見腳步聲。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_autumn_hunt",
    title: "秋獵圍場",
    body: "獵場木柵開了一扇，小獸從缺口鑽進林子。富戶攥着箭問看場的人：「昨夜是誰放了閂？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "hunt"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "幫獵手從林邊合圍",
        mechanicsText: "協助圍捕",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 10
              },
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -5
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你沿腳印截住一隻獵物，混亂中被同來的人一箭擦傷。點過獵物後，他陪你去醫傷，主人照份分了賞銀。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "再嚇走柵邊的獵物",
        mechanicsText: "放走生靈",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你在欄杆上連敲幾下，獸群掉頭鑽進林裡。主人當場喝罵，押獸的人悄悄替你拉開了側門。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "留在旁邊看誰動過閂",
        mechanicsText: "只做見證",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  rumors: 2
                }
              },
              {
                type: "narrate",
                text: "你沿柵欄走了一遍，只有那扇門底下留有新繩痕。你記住昨晚誰去領過麻繩。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_winter_rite",
    title: "冬至祭祖",
    body: "冬至祠門一開，裡頭的供桌還靠在牆上。長老把手中的香分你一炷：「你熟禮數，替我們先奉上。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "ritual"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "照禮奉香",
        mechanicsText: "恭敬行事",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你將香插在爐中間，替身後的人讓出半步。長老這才敲下第一聲磬，門外等候的人魚貫進來。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "幫忙把供桌抬到堂前",
        mechanicsText: "出力扛事",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "health",
                amount: -3
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "你和守祠人將供桌抬過門檻，桌腳碰青磚時壓疼了肩。長老把供盤交到你手裡，請你放正中央。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "上一炷香到一旁靜立",
        mechanicsText: "默哀即可",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你奉了香，退到堂側讓人過去。等最後一個孩子也把手合好，你才從側門出去。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_ghost_fest",
    title: "中元河燈",
    body: "中元夜裡，河燈都順着水往下游去。只一盞兜回來，在石階邊輕碰你的鞋尖。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "mystic"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "扶燈送回水中央",
        mechanicsText: "認真對待",
        outcomes: [
          {
            effects: [
              {
                type: "qi",
                amount: 8
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 2
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你蹲下將燈托到流得快的地方，胸口一口氣也緩了下來。下游放燈的人看見它追上其餘那一排。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "沿石階看清水流",
        mechanicsText: "理性拆解",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  wuXing: 2
                }
              },
              {
                type: "narrate",
                text: "你趴在石階看了一會，才看清兩塊暗石把水兜回來。再有人在那裡放燈，你指給他看該從哪邊推。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "讓燈自行漂走",
        mechanicsText: "一笑置之",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 3
              },
              {
                type: "narrate",
                text: "你走到乾石上坐着。那盞燈碰了兩下岸，終於讓一股橫過來的水帶走。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_plague_mask",
    title: "瘟疫面紗",
    body: "郎中攤前分藥，旁邊一個商販也支起桌子，要價卻翻了一倍。抱孩子的人站在兩張桌子中間，兩頭問價。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "clinic"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "替沒錢的人付藥費",
        mechanicsText: "代付藥金",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -12
              },
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你把藥錢交到郎中桌上，請他依次分給後頭幾戶。收錢的把簿上零頭抹去，又添了一戶。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "請郎中驗兩家的藥",
        mechanicsText: "查驗藥方",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你請郎中將兩包藥同擱在一張紙上。商販摻進去的麵粉遇水黏成團，排隊的人紛紛換了地方。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "蒙住口鼻繞道走",
        mechanicsText: "不介入",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "narrate",
                text: "你繫好布巾從外巷過。回頭時，郎中已叫等候的人到空處站開。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_mine_collapse",
    title: "礦坑塌方",
    body: "礦道裡掉了一根橫木，塵還沒落盡就傳出拍石聲。礦主站在洞口伸臂攔人：「官差未到，誰也別下！」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "rescue"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "從塌口下去拖人",
        mechanicsText: "奮力施救",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 4
              },
              {
                type: "health",
                amount: -8
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 3
                }
              },
              {
                type: "narrate",
                text: "你貼着洞壁爬到橫木底下，一個個把困住的人拖回洞口。最後那人掙出來時，你的肩背讓礦石蹭出一片傷。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "叫礦工帶工具來挖",
        mechanicsText: "呼叫眾人",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你請井架旁的人去搬撬桿，讓熟坑道的礦工先指支樑的位置。最後一人剛爬出來，洞口便落下第二堆石。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "先守洞口等工具",
        mechanicsText: "量力而行",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你把好奇的人攔在塌口外，叫裡面能應聲的敲三下。官差帶來木料時，你把聲音從哪裡傳出的地方指給他看。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_actor_mask",
    title: "戲假情真",
    body: "夜戲散場，花旦卸了面具，原來是位舊識。她把一張欠單壓在妝台上：「租戲衣的明早來收。能不能借我周轉？」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "friend"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "拿銀替她付戲衣租",
        mechanicsText: "伸手相助",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -10
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你補上欠款，把收據在妝台上壓穩。戲班抬箱出門時，她把你送到街口，囑咐伙計下次留個好座。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "墊一半再談餘款",
        mechanicsText: "有條件幫忙",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -4
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "narrate",
                text: "你只墊了一半銀子，陪她向租行議分期。從後台走回去，她順手示範了一回戲裡閃身避槍的步法。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "把欠單送還告辭",
        mechanicsText: "拒絕",
        outcomes: [
          {
            effects: [
              {
                type: "attr",
                delta: {
                  danShi: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你把欠單推回妝台便告辭。轉到戲棚後門，還聽見她在問箱底那件舊衣能不能先頂一場。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_letter_home",
    title: "家書晚到",
    body: "信皮上的落款已過兩月。裡面一行還看得清：「母病，速歸。」其餘的字都沿摺痕洇開了。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "family"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "雇車連夜回家",
        mechanicsText: "立刻起程",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -10
              },
              {
                type: "health",
                amount: -2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你把包袱扔上雇來的車，催車夫趁天黑前出城。走到下一站，腰背被硬車板顛得發痛。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "託人接下手頭差事",
        mechanicsText: "先安頓事務",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -4
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你把未結的帳和鑰匙一併交出去，請熟人替你跑頭一趟。離鎮前，他從櫃上翻到家書入城的日期，抄在紙角給你。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "託信使先回問病情",
        mechanicsText: "回信探問",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -2
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你出腳錢，託信使去問母親如今能不能下床，並把住宿的店名寫給他。信使收了信，答應取到回話就來找你。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_rival_spare",
    title: "宿敵求饒",
    body: "昔日對手見你走近，把兵器橫擱在地，撩衣跪下。「我娘熬不到天亮。要打也求你等我送完藥。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "rival"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "收刃讓他先走",
        mechanicsText: "答應饒恕",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 3,
                  e: -2
                }
              },
              {
                type: "narrate",
                text: "你收住兵刃，替他拾起跌在地上的藥包。他接過去後跑了兩步，才想起回頭抱拳。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        combatIntro: '對手把兵刃撿回手上，退到下一步就會踏空的地方。',
        text: "仍要較個高低",
        mechanicsText: "打到認輸",
        combat: true,
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 3
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "nature",
                delta: {
                  kuang: 2
                }
              },
              {
                type: "narrate",
                text: "你側一步讓他拾起兵器。「把藥擱好。分出高低，你就可以走。」他將藥包放上牆頭，轉身握緊了刀。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "收下銀子再放人",
        mechanicsText: "要他代價",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 15
              },
              {
                type: "reputation",
                amount: -1
              },
              {
                type: "nature",
                delta: {
                  xie: 2
                }
              },
              {
                type: "narrate",
                text: "他把腰間錢袋放在石上，才從你身側走過。藥鋪夥計認得那錢袋，在門邊站着看了很久。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_master_funeral",
    title: "前輩喪禮",
    body: "前輩的棺木擱在堂中，一副抬槓還躺在地上。司儀點了一回人，只找到三個肯抬棺的。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "ritual"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "進靈堂行弔禮",
        mechanicsText: "恭敬行事",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你在靈前叩首，把長香放在磨薄了的爐沿下。守靈的人起身回禮，從桌底搬張凳子請你坐。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "補上抬棺的空位",
        mechanicsText: "出力扛事",
        outcomes: [
          {
            effects: [
              {
                type: "martial",
                amount: 1
              },
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "health",
                amount: -3
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "narrate",
                text: "你扶了第四個槓頭，肩窩被硬木磨破。到了坡上，司儀拿布裹住那段木頭，回程讓你走在前面。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "奉香後在堂側默哀",
        mechanicsText: "默哀即可",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 2
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "narrate",
                text: "你上一炷香，退到門柱旁。等哭聲稍歇，才把被風推合的門重新撐好。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_disciple_betray",
    title: "同門反目",
    body: "一個自稱同道的人把紙舉得很高：「這招你偷學的！」風一捲，紙飄到你腳前。圍觀的人都等你拾起來。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "sect"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "把紙放回桌上讓人評",
        mechanicsText: "交還密件",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你把紙平放桌上，請誣指的人當眾讀完。讀到落款，圍觀者已有人問他怎會認錯日期。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "先辨紙上的招式",
        mechanicsText: "拆讀再決",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 3
                }
              },
              {
                type: "narrate",
                text: "你先看招式旁的圈字，認出有人漏抄了一個起手。一個熟練這套的人湊過來，也看見那個漏處。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "燒了紙離開",
        mechanicsText: "燒掉了斷",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你把那紙在燭上點着，放到空碗裡等它燒盡。還有人要你回話，你把凳子推回桌下，出了門。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_inn_murder",
    title: "客棧命案",
    body: "夜半一聲叫喊，客棧廊上幾扇門先後開了。掌櫃堵着最裡那間：「別進去，地上有人！」說着便叫伙計去關大門。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "mystery"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "守住房門讓差役查",
        mechanicsText: "保全現場",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 1
                }
              },
              {
                type: "attr",
                delta: {
                  wuXing: 1
                }
              },
              {
                type: "world",
                delta: {
                  order: 2
                }
              },
              {
                type: "narrate",
                text: "你讓圍着的客人退到樓梯口，把想去扶倒椅的伙計也攔下來。差役到時，門裡的桌椅還是原來的位置。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "趁封門前進房查看",
        mechanicsText: "私下搜證",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 8
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 3
                }
              },
              {
                type: "narrate",
                text: "你從廊角進了房，在倒下的椅腳邊摸到一個錢袋。袋上刻的印與櫃前留名的人有關，你記下了姓。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "立即結帳出門",
        mechanicsText: "盡快離開",
        outcomes: [
          {
            effects: [
              {
                type: "health",
                amount: 3
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你在櫃上清完房錢。走出半條街，身後傳來插上門閂的一聲響。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_salt_smuggle",
    title: "私鹽過境",
    body: "貨車輪旁漏出一線白粉。押車的人忙用靴尖掩住，攔到你面前，把一包銀子往你袖裡送。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "crime"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "去報鹽務差役",
        mechanicsText: "報官揭露",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 2
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 3
                }
              },
              {
                type: "narrate",
                text: "你向鹽務差役指出漏貨的車和它往哪邊走。商隊在關前歇腳時，差役正好追了上來。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "收銀替車隊瞞住",
        mechanicsText: "私下解決",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 16
              },
              {
                type: "martial",
                amount: 2
              },
              {
                type: "health",
                amount: -8
              },
              {
                type: "nature",
                delta: {
                  kuang: 1
                }
              },
              {
                type: "narrate",
                text: "你收了銀子，幫他將破包往裡推。後頭同夥見你伸手，刀鞘打破了你的臂膀。押車人認出你，才喊他住手。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "照原路繼續趕路",
        mechanicsText: "假裝沒看見",
        outcomes: [
          {
            effects: [
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "world",
                delta: {
                  danger: 1
                }
              },
              {
                type: "narrate",
                text: "你從車旁擦身走過。車輪到了下一道石溝又顛一下，後頭還有人蹲着掃白粉。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_tea_horse",
    title: "茶馬互市",
    body: "茶馬市上，兩邊的人把譯者推到秤邊。一個拍茶磚，一個拽馬韁，譯者的本子掉進腳下的泥。",
    tags: [
      "ordinary",
      "jianghu_extra",
      "trade"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "請兩家重新核價",
        mechanicsText: "公平交易",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: -8
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "reputation",
                amount: 1
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "narrate",
                text: "你按秤砣重對了一遍茶磚，另付馬夫試走的腳錢。兩家認了數，讓譯者把成交價寫回本子。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "居中磨價再問市況",
        mechanicsText: "討價還價",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 10
              },
              {
                type: "attr",
                delta: {
                  meiLi: 1
                }
              },
              {
                type: "world",
                delta: {
                  economy: 1
                }
              },
              {
                type: "narrate",
                text: "你把兩邊的口價各問清一次，替他們談到能成交的數。店家付你撮合錢，還說下集哪路有新茶。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "讓開馬道離去",
        mechanicsText: "拒絕離開",
        outcomes: [
          {
            effects: [
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你將本子撿回給譯者，拱手退出去。那匹馬在泥上踏了兩下，仍沒有人牽走。"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "jx_pearl_dive",
    title: "寒潭摸蚌",
    body: "漁人把一片厚蚌殼擱在石面上：「寒潭底下就有。摸到的上來分。繩子得先繫緊，那水凍得不講理。」",
    tags: [
      "ordinary",
      "jianghu_extra",
      "treasure"
    ],
    weight: 11,
    requirements: {
      minAge: 14
    },
    choices: [
      {
        id: "a",
        text: "繫繩潛下寒潭",
        mechanicsText: "跟線探索",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 14
              },
              {
                type: "martial",
                amount: 1
              },
              {
                type: "health",
                amount: -6
              },
              {
                type: "attr",
                delta: {
                  fuYuan: 1
                }
              },
              {
                type: "narrate",
                text: "你在潭底摸得兩顆蚌和一截鏽劍，水冷得手指沒了知覺。上岸後漁人照約分銀，讓你先坐到火邊。"
              }
            ]
          }
        ]
      },
      {
        id: "b",
        text: "把潭底消息賣給旅人",
        mechanicsText: "賣掉線索",
        outcomes: [
          {
            effects: [
              {
                type: "money",
                amount: 20
              },
              {
                type: "nature",
                delta: {
                  xie: 1
                }
              },
              {
                type: "world",
                delta: {
                  rumors: 1
                }
              },
              {
                type: "narrate",
                text: "你將下水的石灘位置告訴出價的人，收下銀子。他去向漁人借繩，你留在灘上沒下水。"
              }
            ]
          }
        ]
      },
      {
        id: "c",
        text: "去告訴村人潭下有暗流",
        mechanicsText: "公開於眾",
        outcomes: [
          {
            effects: [
              {
                type: "reputation",
                amount: 3
              },
              {
                type: "nature",
                delta: {
                  xia: 2
                }
              },
              {
                type: "world",
                delta: {
                  order: 1
                }
              },
              {
                type: "narrate",
                text: "你把漁人說的石縫和水深告訴村人。有人拿根竹竿，到常下水那處另插了個記號。"
              }
            ]
          }
        ]
      }
    ]
  }
];

export const JIANGHU_EXTRA_EVENTS: GameEvent[] = RAW.map((ev) =>
  withRiskAndThree(
    ev,
    () => [
      { type: 'health', amount: -10 },
      { type: 'money', amount: -5 },
    ],
    0.15,
  ),
);
