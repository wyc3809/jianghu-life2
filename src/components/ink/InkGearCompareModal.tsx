import { GearPowerPreview } from './InkPowerPreview';
import { gearShine } from '../../ui/gearShine';
import { InkPopupDetails } from './InkPopupDetails';
import { gearShownLine, hpScale } from '@core/life/hpView';
import { InkModal } from './InkModal';
import { createPortal } from 'react-dom';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { getGearDef, rarityLabel, RARITY_COLOR_CLASS } from '@data/equipment/catalog';
import { displayGearName } from '@data/equipment/affixes';
import { forgeEquipmentLines } from '@core/life/forge';
import { equipmentArtUrl, equipmentResult } from '../../ui/personEquipment';
import { InkEquipmentResultStats, InkEquipmentStatLines } from './InkEquipmentResultStats';

type Props = {
  state: LifeGameState;
  onEquip: () => void;
  onKeep: () => void;
  onCompare?: () => void;
};

export function InkGearCompareModal({ state, onEquip, onKeep, onCompare }: Props) {
  const def = getGearDef(state.pendingGearCompare?.gearId ?? '');
  if (!def) return null;

  const c = state.character;
  const equippedDef = getGearDef(c.equipment?.[def.slot] ?? '');
  const result = equipmentResult(c, def);

  return createPortal(
    <InkModal className="ink-modal" aria-label="獲得新裝備" onDismiss={onKeep}>
      <div className="ink-modal-card ink-gear-compare-card">
        <header className="ink-settings-head">
          <h3>獲得新裝備</h3>
        </header>

        <div className="ink-gear-compare-body">
          <div className="ink-forge-result">
            <p className={`ink-forge-rarity ${RARITY_COLOR_CLASS[def.rarity]}`}>{rarityLabel[def.rarity]} · {result.slotLabel}</p>
            <h3 className={RARITY_COLOR_CLASS[def.rarity]}>{displayGearName(def)}</h3>
            <img key={def.id} className="ink-forge-result-icon" ref={gearShine} data-gear-shine={def.rarity} src={equipmentArtUrl(def)} alt="" width={96} height={96} />
            <GearPowerPreview state={state} id={def.id} />
        <InkEquipmentResultStats result={result} />
          </div>
          {equippedDef && <InkPopupDetails className="ink-gear-compare-current" title="現有裝備" label={<>現有裝備 · {displayGearName(equippedDef)}</>}>
            <InkEquipmentStatLines lines={forgeEquipmentLines(equippedDef).map((l) => gearShownLine(l, hpScale(state.character)))} />
          </InkPopupDetails>}
        </div>

        <div className="ink-cta-stack">
          <button type="button" className="ink-btn ink-btn--primary" onClick={onCompare ?? onEquip}>
            {onCompare ? '前往人物換裝' : '換上'}
          </button>
          <button type="button" className="ink-btn ink-btn--ghost" onClick={onKeep}>
            先收好
          </button>
        </div>
      </div>
    </InkModal>,
    document.body,
  );
}
