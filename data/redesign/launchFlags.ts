/**
 * 上線前收起嘅功能（2026-12-20 玩家盤點後揀，見 production/qa/launch-audit-2026-12-20.md）。
 * 程式同資料保留；改 true 就重新開放入口。
 */
/** 門派會武：要兩派各十個真人代表先開得戰，人數夠先開 */
export const SECT_WAR_OPEN = false;
/** 幫會十城爭奪：要多幫先有意義；共修、公告、對話照開 */
export const GUILD_CITIES_OPEN = false;
/** 人物 › 武學「收藏」分頁：同秘笈閣「秘笈收藏」重複，收藏統一喺秘笈閣 */
export const PERSON_MARTIAL_LIBRARY_OPEN = false;
