import { useLayoutEffect, useRef, type Ref } from 'react';
import { inkIconUrl, type InkIconKey } from '../../ui/inkIcons';
import { inkEquipmentRowsIn } from '../../ui/inkMotion';
import type { EquipmentResult } from '../../ui/personEquipment';
import { InkBadge } from './InkBadge';
import './equipment-result.css';

const STAT_MARKS: Readonly<Record<string, { icon: InkIconKey; tone: 'red' | 'jade' | 'brown' }>> = {
  攻擊: { icon: 'swords', tone: 'red' },
  防禦: { icon: 'tablet', tone: 'brown' },
  氣血: { icon: 'blood', tone: 'red' },
  內力: { icon: 'qi', tone: 'jade' },
  武學: { icon: 'scroll', tone: 'jade' },
  命中: { icon: 'swords', tone: 'brown' },
  閃避: { icon: 'fan', tone: 'jade' },
  反震: { icon: 'tablet', tone: 'brown' },
  破甲: { icon: 'tablet', tone: 'brown' },
  吸血: { icon: 'blood', tone: 'red' },
  流血: { icon: 'blood', tone: 'red' },
};

export function InkEquipmentStatLines({ lines, animate = false }: { lines: readonly string[]; animate?: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  const hasLines = lines.length > 0;
  useLayoutEffect(() => {
    if (animate && hasLines) return inkEquipmentRowsIn(list.current);
  }, [animate, hasLines]);

  if (!hasLines) return null;
  return <ul ref={list} className="ink-equipment-stat-lines" role="list" aria-label="裝備屬性">
    {lines.map((line, index) => {
      // 舊鍛造存檔保存完整字串；只拆出順序及數值，兼容原有絕技文案。
      const stat = /^(.+?)([＋+－-]\d+(?:\.\d+)?%?)$/u.exec(line);
      const label = stat?.[1] ?? '';
      const mark = STAT_MARKS[label];
      return mark && stat ? (
        <li key={`${index}-${line}`} className="ink-equipment-stat-row" data-tone={mark.tone}>
          <span className="ink-equipment-stat-stamp" data-stat-stamp>
            <InkBadge tone={mark.tone} src={inkIconUrl(mark.icon, 32)} size={32} />
          </span>
          <span className="ink-equipment-stat-label" data-stat-label={label}>{label}</span>
          <strong className="ink-equipment-stat-value ink-stat-number" data-stat-value>{stat[2]}</strong>
        </li>
      ) : (
        <li key={`${index}-${line}`} className="ink-equipment-stat-note" data-stat-label>{line}</li>
      );
    })}
  </ul>;
}

export function InkEquipmentResultStats({ result, scoreRef, revealed = true }: {
  result: EquipmentResult;
  scoreRef?: Ref<HTMLElement>;
  revealed?: boolean;
}) {
  const { power, delta, slotLabel } = result;
  return <div className="ink-equipment-result-stats" data-revealed={revealed}>
    <InkEquipmentStatLines lines={result.lines} animate={revealed} />
    <p className="ink-forge-score">裝備評分 <strong ref={scoreRef}>{power.toLocaleString('zh-Hant')}</strong>
      <span className={delta === null ? undefined : 'ink-stat-change'} data-direction={delta === null ? undefined : delta < 0 ? 'down' : 'up'}>
        {delta === null ? `${slotLabel}欄空置` : `較現有${delta >= 0 ? '＋' : '－'}${Math.abs(delta).toLocaleString('zh-Hant')}`}
      </span>
    </p>
  </div>;
}
