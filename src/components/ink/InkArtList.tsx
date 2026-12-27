import type { ReactNode } from 'react';
import type { AncestryMeta } from '@interfaces/ancestry';
import { getSkillDef, skillKindLabel, skillLabel } from '@data/skills/catalog';
import { VOLUME_COUNT, hasVolumes } from '@data/skills/volumes';
import { collectionVolumes } from '@core/life/volumes';
import { artGrade } from '@data/redesign/grades';
import { artGist } from './InkArtTraits';
import { InkGrade, gradeTextClass } from './InkGrade';

/** 武學類別印字：全寫外功／內功／輕功（玩家定，2026-12-26） */
export function kindSeal(id: string): string {
  const def = getSkillDef(id);
  return def ? skillKindLabel(def.kind) : '武學';
}

/** 收藏狀態：外功七粒菱形＋n/7；其他「已得／未得」 */
export function ArtOwnStatus({ id, meta }: { id: string; meta: AncestryMeta }) {
  if (!meta.manuals?.[id]) return <span className="ink-art-own is-none">未得</span>;
  if (!hasVolumes(id)) return <span className="ink-art-own is-got">已得</span>;
  const n = collectionVolumes(meta, id).length;
  return <span className="ink-art-own is-got" aria-label={`已得 ${n}／${VOLUME_COUNT}卷`}>
    <span className="ink-art-dots" aria-hidden>{Array.from({ length: VOLUME_COUNT }, (_, i) => <i key={i} data-on={i < n || undefined} />)}</span>
    <em>{n}/{VOLUME_COUNT}</em>
  </span>;
}

type RowProps = {
  id: string;
  meta: AncestryMeta;
  onClick: () => void;
  /** 右邊自訂（例如「設為心願」）；冇就顯示收藏狀態＋› */
  action?: ReactNode;
  selected?: boolean;
  /** 收藏頁：右邊顯示藏本階數 */
  extra?: ReactNode;
};

/**
 * 手遊式武學清單一行（2026-12-26 玩家定，唔用圖）：類別印｜名（品階色）＋品階印｜狀態｜›。
 * 用喺本派可得武學、心願祈福、秘笈收藏。
 */
export function InkArtRow({ id, meta, onClick, action, selected, extra }: RowProps) {
  const def = getSkillDef(id);
  const grade = artGrade(id);
  const owned = Boolean(meta.manuals?.[id]);
  return <li className="ink-art-row" data-owned={owned || undefined} data-selected={selected || undefined}>
    <button type="button" onClick={onClick} aria-label={`${skillLabel(id)}，${def ? skillKindLabel(def.kind) : '武學'}`}>
      <span className={`ink-art-kind ink-art-kind--${def?.kind ?? 'external'}`} aria-hidden>{kindSeal(id)}</span>
      <span className="ink-art-name"><b className={gradeTextClass(grade)}>{skillLabel(id)}</b><InkGrade grade={grade} /><small className="ink-art-gist">{artGist(id)}</small></span>
      <span className="ink-art-right">{extra ?? <ArtOwnStatus id={id} meta={meta} />}</span>
      {action ? null : <span className="ink-art-go" aria-hidden>›</span>}
    </button>
    {action}
  </li>;
}
