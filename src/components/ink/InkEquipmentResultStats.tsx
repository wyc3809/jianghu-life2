import type { Ref } from 'react';
import type { EquipmentResult } from '../../ui/personEquipment';
import './equipment-result.css';

export function InkEquipmentStatLines({ lines }: { lines: readonly string[] }) {
  if (!lines.length) return null;
  return <ul className="ink-forge-lines" role="list" aria-label="裝備屬性">
    {lines.map((line, index) => <li key={`${index}-${line}`}>{line}</li>)}
  </ul>;
}

export function InkEquipmentResultStats({ result, scoreRef }: { result: EquipmentResult; scoreRef?: Ref<HTMLElement> }) {
  const { power, delta, slotLabel } = result;
  return <div className="ink-equipment-result-stats">
    <InkEquipmentStatLines lines={result.lines} />
    <p className="ink-forge-score">裝備評分 <strong ref={scoreRef}>{power.toLocaleString('zh-Hant')}</strong>
      <span className={delta !== null && delta < 0 ? 'is-down' : 'is-up'}>
        {delta === null ? `${slotLabel}欄空置` : `較現有${delta >= 0 ? '＋' : '－'}${Math.abs(delta).toLocaleString('zh-Hant')}`}
      </span>
    </p>
  </div>;
}
