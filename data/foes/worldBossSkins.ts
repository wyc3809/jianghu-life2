/** 世界首領每個輪換位嘅外觀；原首領 ID 同戰鬥資料繼續由各區圖鑑提供。 */
export const WORLD_BOSS_SKINS = {
  town_boss: { id: 'world_qilin', name: '雲角麒麟', title: '鎮山瑞靈' },
  road_boss: { id: 'world_white_tiger', name: '霜脊白虎', title: '西嶺嘯主' },
  bamboo_boss: { id: 'world_azure_dragon', name: '蒼淵青龍', title: '東澤龍君' },
  inn_boss: { id: 'world_vermilion_bird', name: '燼翎朱雀', title: '南天赤羽' },
  gate_boss: { id: 'world_black_tortoise', name: '沉岳玄武', title: '北岳玄靈' },
  peak_boss: { id: 'world_baize', name: '白澤山君', title: '萬壑守主' },
} as const;

export type WorldBossSkin = (typeof WORLD_BOSS_SKINS)[keyof typeof WORLD_BOSS_SKINS];

/** 從正式首領 ID 搵外觀，容許日後加入未有專屬圖嘅輪換位。 */
export function worldBossSkinForId(id: string): WorldBossSkin | undefined {
  return Object.hasOwn(WORLD_BOSS_SKINS, id) ? WORLD_BOSS_SKINS[id as keyof typeof WORLD_BOSS_SKINS] : undefined;
}

/** 重播按神獸顯示名搵返同一款已登記剪影。 */
export function worldBossSkinForName(name: string): WorldBossSkin | undefined {
  return Object.values(WORLD_BOSS_SKINS).find((skin) => skin.name === name);
}
