/**
 * 門派徽（2026-12-25 玩家定：先用現有印章，正式徽章交 Codex，見 production/prompts/門派徽章-prompt.md）。
 * Codex 交圖後放 public/ink/art/sects/emblem-<門派id>.webp（256×256），再將 SECT_EMBLEM_READY 改 true。
 */
export const SECT_EMBLEM_READY = false;
/** 暫用印章（public/ink/art/seals/seal-<字>.webp） */
export const SECT_EMBLEM_SEAL: Readonly<Record<string, string>> = {
  sect_qingyun: 'jian', sect_tiandao: 'po', sect_emei: 'yue', sect_shaolin: 'ding', sect_wudang: 'yuan',
  sect_tangmen: 'ming', sect_mojiao: 'zhan', sect_huashan: 'zhao', sect_taohua: 'yu', sect_wugen: 'can',
};

/** 門派徽圖片路徑（相對 public/ink） */
export function sectEmblemPath(sectId: string): string {
  return SECT_EMBLEM_READY ? `art/sects/emblem-${sectId}.webp` : `art/seals/seal-${SECT_EMBLEM_SEAL[sectId] ?? 'zong'}.webp`;
}
