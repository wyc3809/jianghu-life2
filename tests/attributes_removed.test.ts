import { describe, expect, it } from 'vitest';
import { createNewLife, migrateLifeState } from '../core/life/gameState';
import { buildPlayerFighter } from '../core/life/combat';
import { sparHeroStats } from '../core/life/sparDuel';
import { buildContestantFighter } from '../core/life/duelSim';
import { snapshotContestantFromLife } from '../core/life/huashan';
import { lifeGameStateSchema } from '../interfaces/lifeEngine';
import { fullCatalog } from '../core/life/eventEngine';
import { AFTERMATH_THREADS } from '../data/story/aftermath';
import { LEGACY_ATTRIBUTES } from '../data/redesign/baseStats';

const fresh = () => createNewLife({ seed: 9, skipCoach: true });

describe('移除五項屬性（2027-01-02）', () => {
  it('test_old_save_values_no_longer_affect_combat', () => {
    const plain = migrateLifeState(fresh());
    const old = fresh();
    old.character.attributes = { genGu: 100, wuXing: 100, fuYuan: 100, meiLi: 100, danShi: 100 };
    old.character.flags.attr_part_genGu = 0.5;
    old.lifeLog.unshift('根骨 50 · 悟性 51 · 福緣 52 · 魅力 53 · 膽識 54');
    const m = migrateLifeState(lifeGameStateSchema.parse(old) as typeof old);
    expect(m.character.attributes).toEqual(LEGACY_ATTRIBUTES);
    expect(m.character.flags.attr_part_genGu).toBeUndefined();
    expect(m.lifeLog.join('')).not.toContain('根骨');
    expect(buildPlayerFighter(m)).toEqual(buildPlayerFighter(plain));
    expect(sparHeroStats(m)).toEqual(sparHeroStats(plain));
  });

  it('test_no_event_or_story_mentions_attributes', () => {
    const blob = JSON.stringify(fullCatalog());
    expect(blob).not.toMatch(/"type":"attr"|minAttrs|maxAttrs/);
    expect(JSON.stringify(AFTERMATH_THREADS)).not.toContain('"attr"');
  });

  it('test_new_snapshot_matches_server_that_still_reads_fixed_attributes', () => {
    const snap = snapshotContestantFromLife(fresh());
    expect(snap.attributes).toBeUndefined();
    const onOldServer = buildContestantFighter({ ...snap, attributes: { ...LEGACY_ATTRIBUTES } });
    expect(buildContestantFighter(snap)).toEqual(onOldServer);
    const oldReplay = buildContestantFighter({ ...snap, attributes: { ...LEGACY_ATTRIBUTES, danShi: 40 } });
    expect(oldReplay.evasion).toBeLessThan(onOldServer.evasion);
  });
});
