import type { PracticeActionId } from '@core/life/actions';

/** 四季試煉只計局內成績，不改修煉結算。 */
export const drills = {
  train_martial: { name:'飛葉摘星', hint:'外功 · 點紅葉', scene:'autumn', count:9, rule:'九片葉中只取紅葉，連摘九次。', pace:1000 },
  train_internal: { name:'氣沉丹田', hint:'內功 · 收氣', scene:'spring', count:5, rule:'墨珠進入朱紅段時，按「收氣」。越近正中越好。', pace:1800 },
  train_qinggong: { name:'梅花樁', hint:'身法 · 記步序', scene:'summer', count:3, rule:'記住樁上數字，隱去後由一開始依序踏樁。', pace:2400 },
  temper_body: { name:'金剛護體', hint:'淬體 · 格擋', scene:'winter', count:12, rule:'看最左邊的來招，按同側格擋。後面三招可預讀。', pace:750 },
} as const satisfies Partial<Record<PracticeActionId, {name:string; hint:string; scene:string; count:number; rule:string; pace:number}>>;
export type Drill = keyof typeof drills;
