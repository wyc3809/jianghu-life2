import { playInkGrade } from '../../audio/inkAudio';
import { sparNextHint } from '@core/life/nearGoals';
import { FORGE_RARITIES, FORGE_RARITY_NAME } from '@data/redesign/forgeParams';
import { gearGrade, gradeRank, type Grade } from '@data/redesign/grades';
import { gradeTextClass } from './InkGrade';
import { SIGNATURES } from '@data/redesign/signatureParams';
import { playInkSeal } from '../../audio/inkAudio';
import { gateTriesLeft, isSparGate } from '@core/life/sparGate';
import { InkGateLoss, InkGateWin, type GateLoss, type GateWin } from './InkGateLoss';
import { sparVolumeTotal } from '../../spar/volumeTotal';
import { SCHOOL_SHORT } from '@core/life/schoolCounter';
import { inkArtUrl } from '../../ui/inkAssets';
import { sparEncounter, QD_AFTER_BATTLE, SNOW_APE_STAGE, SNOW_APE_READY } from '@data/foes/qiandengSpar';
import { arrivalArt } from '../../spar/bossArrival';
import { isGiantId } from '../../spar/giantBoss';
import { seasonalBackdrop } from '../../spar/presentation';
/**
 * 切磋演武台：主畫面千燈鎮之下嘅主動畫（長血條對打版）。
 * 每關＝幾個小兵＋一個長血條首領；俠客同敵人你一刀我一刀，彈傷害／暴擊／吸血數字，
 * 首領倒下過關掉銅錢（銀兩＋修為）；主角演武血條打光就同關重試、回滿血再戰（氣血同人物同步）。
 * 數值同關卡由 core/life/sparDuel.ts 話事；引擎淨係播動畫，血條係 DOM 浮層（墨筆血條）。
 * 每擊中一次仍經 store.sparStrike() 加修為，底部大圓圈嘅修為數字會自己滾動。
 *
 * 武器連動：讀裝備欄 equipment.weapon → getGearDef → weaponKind，
 * 對應 WEAPON_SPRITES 嘅貼圖；換裝備即換樣，冇裝備就空手。
 *
 * 換時裝：整一套新 SparSkin 傳入 skin prop（骨架座標要同默認一致）。
 * 換敵人：傳另一個 EnemyDef 池入 enemies prop（每款＝單圖＋腳底錨點＋眼位）。
 */

import { markSparSynced, sparSetHeroKeepingHp } from '@core/life/sparHeroSync';
import { hpBy, hpScale } from '@core/life/hpView';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { nextSparDpr } from '../../spar/quality';
import { createPortal } from 'react-dom';
import { highlightCoversPage } from '../../ui/highlightVisibility';
import { watchVisualActivity } from '../../ui/visualActivity';
import { SparStage, loadSparImages, loadSparImage, loadSparUiImages, type SparCombatHooks } from '../../spar/engine';
import { sparArtAt, sparArtOrder } from '../../spar/artCycle';
import { SPAR_CAMPAIGN_END, SPAR_SCENE_SPAN, SparDuel, formatSparNumber, sparHeroStats, sparRand, sparSavedProgress, sparSavedStage, type SparDuelSnapshot } from '@core/life/sparDuel';
import { sparPhase } from "@core/life/sparPhases";
import { InkBrushBar } from './InkBrush';
import { inkPopIn, inkRevealChars, inkShake, inkTweenVar } from '../../ui/inkMotion';
import {
  ENEMY_POOL,
  WEAPON_SPRITES,
  SPAR_BACKGROUNDS,
  SPAR_DEFAULT_BACKGROUND,
  rigForSect,
  type EnemyDef,
  type AnyWarriorRig,
} from '../../spar/rig';
import { getGearDef } from '@data/equipment/catalog';
import { FOE_TRAITS } from '@data/foes/traits';
import { useLifeStore } from '../../store/lifeStore';
import { appearanceOf, appearanceKey } from '@interfaces/appearance';
import { prepareAppearance } from '../../appearance/assets';
import { type SparSeason } from '../../spar/presentation';
import { InkUnifiedBattleFrame } from './InkUnifiedBattleFrame';
import { InkBattleEntrance } from './InkBattleEntrance';
import { InkBattleArts } from './InkBattleArts';
import { ownedVolumes } from '@core/life/volumes';
import { VOLUME_NUMERALS } from '@data/skills/volumes';
import { getSkillDef } from '@data/skills/catalog';
import { motionReduced } from '../../ui/inkMotion';
import { equippedMartialArts } from '@core/life/martialLoadout';
import { loadMartialAssets } from '../../fx/art/martialPoses';
import './spar-home.css';
import { InkBossArrival } from './InkBossArrival';

interface Props {
  eventDeferred?: boolean;
  season?: SparSeason;
  reduceMotion?: boolean;
  skin?: AnyWarriorRig;
  /** 出敵池：每次入場隨機抽一款 */
  enemies?: EnemyDef[];
  /** 場景背景 key（SPAR_BACKGROUNDS），日後可以按地點切換 */
  background?: string;
  /** 浮層內容，壓喺 canvas 之上 */
  overlay?: ReactNode;
  /** 鎮居場景的地名，其他場景用目前關卡地名。 */
  trialButton?: React.RefObject<HTMLButtonElement | null>;
  homePlace?: string;
}

const STAGE_HEIGHT = 218;
const COIN_SRC = `${import.meta.env.BASE_URL || '/'}ink/spar/fx-coin.webp`;
/** 演武對打實例快取：元件重新掛載唔會重開一場 */
const DUEL_CACHE = new Map<string, SparDuel>();
const fmt = formatSparNumber;

/** 演武數值嘅指紋：角色實力一變（升境、換兵器、武學進步）就重算主角數值 */
function useHeroStatsKey() {
  return useLifeStore((s) => {
    const c = s.state?.character;
    if (!c) return '';
    return [c.martial, c.health, c.maxHealth, c.cultivation?.tier ?? 0, JSON.stringify(c.attributes), c.skills.join(','), JSON.stringify(c.equippedArts), JSON.stringify(c.supportArts), JSON.stringify(c.volumes), JSON.stringify(c.manualStars), JSON.stringify(c.skillRanks), c.equipment.weapon, c.equipment.armor, c.equipment.accessory].join('|');
  });
}
const NO_CONDITIONS: { id: string; name: string; monthsLeft: number; severity: number }[] = [];

/**
 * 血條動效：扣血 → 條震一震、白色殘血延遲追落；回血或換敵人 → 殘血即刻對齊。
 * resetKey 一變（新敵人／新關）唔播扣血效果。
 */
function useBarMotion(
  innerRef: React.RefObject<HTMLDivElement | null>,
  ghostRef: React.RefObject<HTMLSpanElement | null>,
  pct: number,
  resetKey: string,
) {
  const prev = useRef<{ pct: number; key: string } | null>(null);
  useEffect(() => {
    const ghost = ghostRef.current?.querySelector<HTMLElement>('.ink-brush-bar');
    const last = prev.current;
    prev.current = { pct, key: resetKey };
    if (!ghost) return;
    if (!last || last.key !== resetKey || pct >= last.pct) {
      ghost.style.setProperty('--pct', pct.toFixed(2));
      return;
    }
    inkShake(innerRef.current, pct < last.pct - 8 ? 4 : 2.5, 300);
    inkTweenVar(ghost, '--pct', last.pct, pct, { delay: 260, duration: 520 });
  }, [pct, resetKey, innerRef, ghostRef]);
}

/**
 * 過關／重戰提示：「題目　獎勵甲　獎勵乙」（全形空格分段）。
 * 題目用書法字，獎勵名同數字分開，數字朱砂色（2026-11-29 玩家要求改成宣紙紙條，唔再黑底白字）。
 */
function ClearNoteText({ text }: { text: string }) {
  const [title, ...rest] = text.split('　');
  return (
    <>
      <b className="ink-spar-clear-title">{title}</b>
      {rest.map((part) => {
        const m = /^(.*?)\s*([+＋][\d,]+)$/.exec(part);
        return (
          <span key={part} className="ink-spar-clear-item">
            {m ? <>{m[1]}<em>{m[2]}</em></> : part}
          </span>
        );
      })}
    </>
  );
}

/** 關主亮名停留（毫秒） */
const GATE_NAME_MS = 1150;

export function InkSparStage({ eventDeferred = false, reduceMotion = false, skin, enemies = ENEMY_POOL, background = SPAR_DEFAULT_BACKGROUND, overlay, homePlace, trialButton, season = 'spring' }: Props) {
  const seasonRef = useRef(season);
  seasonRef.current = season;
  const [portalHost] = useState(() => document.createElement('div'));
  const [sceneHost] = useState(() => document.createElement('div'));
  const sceneSlotRef = useRef<HTMLDivElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const homeVisible = useLifeStore(s => (s.state?.tab ?? 'home') === 'home' && s.state?.phase === 'playing' && s.state.character.alive && (!s.state.pending || eventDeferred) && !s.state.pendingCombat && !s.lastResult && !s.combatReplay);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  /** 畫布解析度（2026-11-29 演武效能）：上限 2；慢機自動降到 1.5／1.25，順返再升 */
  const dprRef = useRef(Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1, 2));
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<SparStage | null>(null);
  const quietRef = useRef(reduceMotion);
  quietRef.current = reduceMotion;
  useEffect(() => { stageRef.current?.setQuiet(reduceMotion); }, [reduceMotion]);
  const [failed, setFailed] = useState(false);

  // 對打狀態（純邏輯）＋血條浮層
  const duelRef = useRef<SparDuel | null>(null);
  const [snap, setSnap] = useState<SparDuelSnapshot | null>(null);
  // 每次敗退或過關都會重建敵陣。只認今次遇到嘅首領，唔沿用上一場嘅點擊。
  const [challenged, setChallenged] = useState<SparDuelSnapshot['foe']>(null);
  const encounter = snap && sparEncounter(snap.stage);
  const boss = snap?.foe?.boss && encounter === 'challenge' && homeVisible && !failed ? snap.foe : null;
  const bossBattle = boss !== null && boss === challenged;
  const waitingBoss = boss && !bossBattle ? boss : null;
  const challengeHint = snap?.stage === 150 ? "傷後破甲追擊" : sparPhase(snap?.stage ?? 1).hint;
  const bossKey = bossBattle ? `${snap!.stage}:${snap!.foe!.name}` : '';
  const bossRef = useRef(bossBattle); bossRef.current = bossBattle;
  const bossKeyRef = useRef(bossKey); bossKeyRef.current = bossKey;
  const homeRef = useRef(homeVisible); homeRef.current = homeVisible;
  const resumeStageRef = useRef<(() => void) | null>(null);
  useEffect(() => { resumeStageRef.current?.(); }, [homeVisible]);
  const enteredKeyRef = useRef('');
  const [enteredKey, setEnteredKey] = useState('');
  const [backdropKey, setBackdropKey] = useState('');
  const [stageReady, setStageReady] = useState(false);
  const [fast, setFast] = useState(false);
  const speedRef = useRef(1);
  const skipRef = useRef(false);
  const [bossRound, setBossRound] = useState(0);
  const [activeArt, setActiveArt] = useState<string | null>(null);
  const [activeVolume, setActiveVolume] = useState<number>();
  const [callout, setCallout] = useState('首領之戰');
  const character = useLifeStore(s => s.state?.character);
  const displayedArt = activeArt ?? (character ? sparArtAt(character, 0) : null);
  const entering = bossBattle && enteredKey !== bossKey;
  const [clearNote, setClearNote] = useState<string | null>(null);
  const [clearExtra, setClearExtra] = useState<{ text: string; grade?: Grade } | null>(null);
  /** 關卡首領敗退：寫明仲欠咩 */
  const [gateLoss, setGateLoss] = useState<GateLoss | null>(null);
  const [gateWin, setGateWin] = useState<GateWin | null>(null);
  // 關主亮名：墨暈揭幕之後停一停，先開打
  const [naming, setNaming] = useState('');
  const namingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (namingTimer.current) clearTimeout(namingTimer.current); }, []);
  const gate = snap ? isSparGate(snap.stage) : false;
  const gateLeft = useLifeStore(s => s.state ? gateTriesLeft(s.state, Date.now()) : 0);
  const heroBarRef = useRef<HTMLDivElement | null>(null);
  const heroInnerRef = useRef<HTMLDivElement | null>(null);
  const heroGhostRef = useRef<HTMLSpanElement | null>(null);
  const foeInnerRef = useRef<HTMLDivElement | null>(null);
  const foeGhostRef = useRef<HTMLSpanElement | null>(null);
  const placeRef = useRef<HTMLDivElement | null>(null);
  const clearNoteRef = useRef<HTMLParagraphElement | null>(null);
  const leftRef = useRef<HTMLSpanElement | null>(null);
  const infoRef = useRef<HTMLDivElement | null>(null);
  const statsKey = useHeroStatsKey();
  const hpScaleNow = useLifeStore((s) => hpScale(s.state?.character));
  const hpScaleRef = useRef(hpScaleNow); hpScaleRef.current = hpScaleNow;
  // 場景跟關數走（每 10 關換）；未有對打資料就用外面傳入嘅背景
  const sceneBg = snap?.sceneBg ?? background;
  const [placeTitle, setPlaceTitle] = useState<{ place: string; n: number } | null>(null);
  const lastSceneRef = useRef<string | null>(null);

  if (!duelRef.current) {
    const st = useLifeStore.getState().state;
    if (st) {
      // 同一世共用一場演武：轉 tab／開事件再返嚟，血量同敵陣接住打
      const key = `${st.seed}:${String(st.character.flags.legacy_generation ?? 1)}:${st.character.name}`;
      let duel = DUEL_CACHE.get(key);
      if (!duel) {
        duel = new SparDuel(sparHeroStats(st), sparSavedStage(st), sparRand(st.seed, sparSavedStage(st)), undefined, !!st.character.flags.qd_duel_won);
        // 重開遊戲：由上次嘅敵人同血量接住打，唔重置（2026-12-20）
        duel.restoreProgress(sparSavedProgress(st));
        DUEL_CACHE.clear();
        DUEL_CACHE.set(key, duel);
      }
      sparSetHeroKeepingHp(duel, st);
      duelRef.current = duel;
      // 截圖／測試用：DEV 先有
      if (import.meta.env.DEV) (window as unknown as { __sparDuel?: SparDuel }).__sparDuel = duel;
    }
  }

  // 角色實力變咗：按比例保留血量換新數值
  useEffect(() => {
    const st = useLifeStore.getState().state;
    const duel = duelRef.current;
    if (!st || !duel) return;
    sparSetHeroKeepingHp(duel, st);
    duel.rounds.updateLoadout(st.character);
    setSnap(duel.snapshot());
  }, [statsKey]);

  // 門派服裝：冇特別指定 skin 就按角色門派著衫（無門派＝默認浪人裝）
  const sectId = useLifeStore((s) => s.state?.character.sectId ?? null);
  const rig = skin ?? rigForSect(sectId);

  // 而家佩戴緊嘅武器種類（冇裝備 → null 空手）
  const weaponKind = useLifeStore((s) => {
    const id = s.state?.character.equipment.weapon;
    if (!id) return null;
    return getGearDef(id)?.weaponKind ?? null;
  });
  const martialIdsKey = useLifeStore(s => s.state ? equippedMartialArts(s.state.character).join('|') : '');
  const appearanceFingerprint = useLifeStore(s=>appearanceKey(appearanceOf(s.state?.character??{})));

  // 身上狀態（流血不止之類）——顯示喺演武台左上角浮層
  const conditions = useLifeStore((s) => s.state?.character.conditions ?? NO_CONDITIONS);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;

    let stage: SparStage | null = null;
    let raf = 0;
    let last = 0;
    let running = false;
    let visible = true;
    let cancelled = false;

    const sparStrike = useLifeStore.getState().sparStrike;
    const duel = duelRef.current;
    const sync = () => {
      if (duel) {
        useLifeStore.getState().sparSyncHealth(duel.heroHp, duel.progress());
        markSparSynced(duel, useLifeStore.getState().state?.character.health);
        setSnap(duel.snapshot());
      }
    };
    let noteTimer: ReturnType<typeof setTimeout> | null = null;
    // 今關超時（演武時限）：敗退字眼改寫「時限已到」
    let timedOut = false;
    /** 敵人 0 血就換人；過咗關就入賬、出提示。回傳係咪過關 */
    const settleDeadFoe = (): boolean => {
      if (!duel) return false;
      const fallen = duel.foe?.name ?? '';
      const r = duel.ensureLiveFoe();
      if (!r) return false;
      sync();
      if (!r.stageCleared) return false;
      const clue = r.clearedStage === 40 && useLifeStore.getState().state?.character.flags.qd_duel_won ? undefined : QD_AFTER_BATTLE[r.clearedStage];
      const reward = useLifeStore.getState().sparStageClear(r.clearedStage);
      const cleared = r.clearedStage === SPAR_CAMPAIGN_END ? '演武主線通關' : `第 ${r.clearedStage} 關 過關`;
      if (isSparGate(r.clearedStage)) setGateWin({ stage: r.clearedStage, name: fallen, ...reward });
      setClearNote(clue ?? `${cleared}　銀兩 +${reward.silver.toLocaleString('zh-Hant')}　修為 +${Math.round(reward.xp).toLocaleString('zh-Hant')}`);
      if (noteTimer) clearTimeout(noteTimer);
      noteTimer = setTimeout(() => setClearNote(null), clue ? 4300 : 2400);
      const gate = isSparGate(r.clearedStage);
      const rarity = reward.table && !gate ? FORGE_RARITIES.find(x => reward.table!.includes(FORGE_RARITY_NAME[x])) : undefined;
      const hint = clue || gate ? null : sparNextHint(r.clearedStage + 1);
      setClearExtra(rarity ? { text: `得${FORGE_RARITY_NAME[rarity]}鍛造台`, grade: gearGrade(rarity) } : hint ? { text: hint } : null);
      return true;
    };
    const combat: SparCombatHooks | undefined = duel
      ? {
          heroStrike: () => {
            settleDeadFoe();
            const move = duel.rounds.activeMove;
            if (!move || !duel.rounds.commitHeroMove()) return { dmg: 0, crit: false, heal: 0, killed: false };
            const r = duel.heroStrike(move.power, move.move, move.artId);
            if(r.killed)useLifeStore.getState().sparFoeDefeated([...duel.usedArtIds]);
            sync();
            // 回血同反震打落自己身上嘅數，用氣血顯示倍率（hpView）
            const hs = hpScaleRef.current;
            if (r.signature) setCallout(`合勢 · ${SIGNATURES[r.signature.school].name}`);
            return { ...r, ...(r.signature ? { signature: { ...r.signature, heal: hpBy(r.signature.heal, hs) } } : {}), volumeTotal: sparVolumeTotal(duel.rounds, move, r.dmg, r.killed), heal: hpBy(r.heal, hs), reflect: r.reflect ? hpBy(r.reflect, hs) : r.reflect };
          },
          foeStrike: () => {
            if (duel.foeHp <= 0) return { dmg: 0, heroDown: false, fx: [] };
            if (!duel.rounds.commitFoeMove()) return { dmg: 0, heroDown: false, fx: [] };
            const r = duel.foeStrike();
            if(r.foeKilled)useLifeStore.getState().sparFoeDefeated([...duel.usedArtIds]);
            // 敵人照常結算還擊；主角出招未收勢時唔蓋走招名／卷數高亮。
            if (r.heroDown || !stage?.heroAttackActive) {
              setActiveVolume(undefined);
              if (duel.foe?.boss) setCallout(`${duel.foe.name} · 還擊`);
            }
            sync();
            return { ...r, dmg: hpBy(r.dmg, hpScaleRef.current) };
          },
          nextFoe: () => {
            // 重新載入時可能接住一個已死嘅敵人：先結算換人，先決定出邊個
            settleDeadFoe();
            const f = duel.foe;
            const guardScale = f?.id === "qd_snow_ape" ? 1.10 : !f?.boss || duel.stage > 40 || duel.stage % 10 === 0 ? undefined : sparEncounter(duel.stage) === 'lieutenant' ? 1.28 : 1;
            return { guardScale, boss: f?.boss ?? false, look: f?.look, tier: f?.tier, trait: f?.trait, accent: f?.accent, attackTempo: f?.attackTempo };
          },
          heroMayAttack: () => { if(duel.rounds.phase!=='hero'||stage?.foeAttackActive)return false; if(duel.skipStunnedHero()){setCallout('穴道受制');sync();return false;}return true; },
          foeMayAttack: () => {
            if (duel.rounds.phase !== 'foe' || stage?.heroAttackActive) return false;
            const hp = duel.foeHp;
            if (!duel.skipStunnedFoe()) return true;
            if (duel.foeHp < hp) stage?.showFoeStatus('bleed');
            duel.rounds.commitFoeMove();
            if (duel.foeHp <= 0) {
              useLifeStore.getState().sparFoeDefeated([...duel.usedArtIds]);
              stage?.foeFellFromStatus();
            } else {
              stage?.showFoeStatus('stagger');
              if (!duel.foe?.boss) setCallout('對手穴道受制');
            }
            sync();
            return false;
          },
          // 一回合完整使出已學卷次，再輪到敵人。
          nextArt: () => {
            const st = useLifeStore.getState().state;
            const move = st ? duel.rounds.beginMove(st.character) : null;
            if (duel.foe?.boss) setBossRound(duel.rounds.round);
            const art = move?.artId ?? null;
            setActiveArt(art);
            setActiveVolume(move?.volume);
            if (duel.foe?.boss) setCallout(move?.volume && move.moveName
              ? `卷${VOLUME_NUMERALS[move.volume - 1]} · ${move.moveName}`
              : art ? getSkillDef(art)?.name ?? '出招' : '基本攻擊');
            return art ? { id: art, volume: move?.volume } : null;
          },
          foeCharging: () => duel.foeCharging,
          foeEnraged: () => duel.foeEnraged,
          foeHpRatio: () => duel.foeHp / Math.max(1, duel.foe?.maxHp ?? 1),
          foeLow: () => { if (duel.foe) setCallout(`${duel.foe.name}站不穩了`); },
          foeDefeated: () => ({ coins: settleDeadFoe() ? 6 : 0 }),
          stageTime: (dt: number) => {
            if (!duel.addStageTime(dt)) return false;
            timedOut = true;
            return true;
          },
          heroRecovered: () => {
            const reason = timedOut ? '時限已到' : '演武敗退';
            timedOut = false;
            const lostTo = duel.foe;
            if (lostTo?.boss && isSparGate(duel.stage)) {
              const hpLeft = duel.foeHp / Math.max(1, lostTo.maxHp);
              setGateLoss({ stage: duel.stage, name: lostTo.name, hpLeft, best: useLifeStore.getState().sparGateLost(duel.stage, hpLeft) });
            }
            duel.retreat();
            useLifeStore.getState().sparSetStage(duel.stage);
            setClearNote(`${reason}　第 ${duel.stage} 關重新挑戰`);
            if (noteTimer) clearTimeout(noteTimer);
            noteTimer = setTimeout(() => setClearNote(null), 2000);
            sync();
          },
        }
      : undefined;

    /** 主角血條跟住頭頂行（直接改 style，唔觸發 React 重繪） */
    const placeHeroBar = () => {
      const bar = heroBarRef.current;
      if (!stage) return;
      if (bossRef.current || !bar) { stage.setHeroBar(0, 0, 0, 0); return; }
      const { heroX, heroHeadY } = stage.getAnchors();
      const safeTop = (infoRef.current?.offsetTop ?? 0) + (infoRef.current?.offsetHeight ?? 0) + 10;
      const left = Math.max(6, heroX + 18 - bar.offsetWidth);
      const top = Math.max(safeTop, heroHeadY - 12);
      stage.setHeroBar(left, top, bar.offsetWidth, bar.offsetHeight);
      bar.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
    };

    // 自動解析度：每秒睇一次平均每幀時間
    let perfSum = 0, perfN = 0, perfGood = 0;
    const maxDpr = Math.min(window.devicePixelRatio || 1, 2);
    const tuneQuality = (dt: number) => {
      if (!(dt > 0) || dt > 0.25) return; // 切頁或者背景返嚟嘅長間隔唔計
      perfSum += dt; perfN++;
      if (perfSum < 1) return;
      const avg = perfSum / perfN;
      perfSum = 0; perfN = 0;
      const next = nextSparDpr(dprRef.current, avg, perfGood, maxDpr);
      perfGood = avg < 0.0175 ? perfGood + 1 : 0;
      if (next !== dprRef.current && stage) {
        dprRef.current = next;
        perfGood = 0;
        const rect = wrap.getBoundingClientRect();
        stage.resize(rect.width, rect.height || STAGE_HEIGHT, next);
      }
    };

    const frame = (now: number) => {
      if (!stage) return;
      const dt = last ? (now - last) / 1000 : 0;
      last = now;
      tuneQuality(dt);
      if (!homeRef.current) {
        stopLoop();
        return;
      }
      const liveKey = duel?.foe?.boss && sparEncounter(duel.stage) === 'challenge' ? `${duel.stage}:${duel.foe.name}` : '';
      // 同一即時對戰等揭幕先繼續；其他頁面／事件期間唔喺背後派演武獎勵。
      if (homeRef.current && (!liveKey || (bossRef.current && enteredKeyRef.current === liveKey))) {
        if (liveKey) {
          let budget = skipRef.current ? 12 : Math.min(.15, dt) * speedRef.current;
          while (budget > 1e-9) {
            const step = Math.min(1 / 60, budget);
            stage.update(step); budget -= step;
            // 跳過只加速同一引擎；過關／敗退即停，唔打埋下一關。
            if (!duel?.foe?.boss || `${duel.stage}:${duel.foe.name}` !== liveKey) break;
          }
        } else stage.update(dt);
      }
      if (!highlightCoversPage() && drawVisible) {
        stage.render();
        placeHeroBar();
      }
      if (running) raf = requestAnimationFrame(frame);
    };

    const startLoop = () => {
      if (running || !stage || !visible || !homeRef.current || document.hidden) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stopLoop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    resumeStageRef.current = () => { if (homeRef.current) startLoop(); else stopLoop(); };
    // 彈窗只停背後繪圖；演武真時計與入帳繼續沿用原規則。
    let drawVisible = true;
    const unwatchDraw = watchVisualActivity(active => { drawVisible = active; }, { covered: true, dialogs: true });
    const unwatchActivity = watchVisualActivity(active => { if (active) startLoop(); else stopLoop(); });

    loadSparImages(rig, enemies)
      .then(async (images) => {
        images.ui = await loadSparUiImages();
        images.coin = await loadSparImage(COIN_SRC).catch(() => null);
        const character = useLifeStore.getState().state?.character;
        const arts = character ? equippedMartialArts(character) : [];
        if(images.wardrobe)await prepareAppearance(images.wardrobe,appearanceOf(character??{}),arts,character?.equipment.weapon?getGearDef(character.equipment.weapon)?.weaponKind??'fist':'fist');
        const martialAssets = await loadMartialAssets(arts,{silhouette:images.actorStyle==='silhouette',actor:images.actorStyle==='silhouette'||!images.wardrobe});
        if (cancelled) return;
        stage = new SparStage({
          canvas,
          uiFontFamily: getComputedStyle(canvas).fontFamily,
          images,
          rig,
          enemies,
          onStrike: () => sparStrike(),
          combat,
        });
        stage.setMartialAssets(martialAssets, arts.filter(id => getSkillDef(id)?.kind !== 'external'));
        stage.setCharacterAppearance(appearanceOf(useLifeStore.getState().state?.character??{}));
        sync();
        stageRef.current = stage;
        setStageReady(true);
        if (import.meta.env.DEV) (window as unknown as { __sparStage?: SparStage }).__sparStage = stage;
        stage.setSeason(seasonRef.current);
        const rect = wrap.getBoundingClientRect();
        stage.resize(rect.width, rect.height || STAGE_HEIGHT, dprRef.current);
        // 掛上開局嗰刻嘅武器
        const kind = (() => {
          const st = useLifeStore.getState().state;
          const id = st?.character.equipment.weapon;
          return id ? getGearDef(id)?.weaponKind ?? null : null;
        })();
        const def = kind ? WEAPON_SPRITES[kind] : null;
        if (def) {
          loadSparImage(def.src)
            .then((img) => { if (!cancelled) stage?.setWeapon(def, img); })
            .catch(() => { /* 武器圖載唔到就空手，唔影響動畫 */ });
        }
        // 場景背景
        const bgDef = SPAR_BACKGROUNDS[duel ? duel.snapshot().sceneBg : background];
        lastSceneRef.current = duel ? duel.snapshot().sceneBg : background;
        stage.setAmbience(lastSceneRef.current);
        if (bgDef) {
          loadSparImage(bgDef.src)
            .then((img) => { if (!cancelled) { stage?.setBackground(img, bgDef.opacity ?? 1); if (quietRef.current) stage?.render(); } })
            .catch(() => { /* 背景載唔到就用淨色舞台 */ });
        }
        // 先擺好右邊望左敵人；減少動態仍播慢速行過去（唔再凍格，否則好似壞咗）
        stage.setQuiet(quietRef.current);
        stage.settleIntro();
        startLoop();
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    const ro = new ResizeObserver(() => {
      if (!stage) return;
      const rect = wrap.getBoundingClientRect();
      stage.resize(rect.width, rect.height || STAGE_HEIGHT, dprRef.current);
      if (quietRef.current) stage.render();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) startLoop();
      else stopLoop();
    });
    io.observe(wrap);

    return () => {
      cancelled = true;
      stage?.releaseMartialAssets();
      if (noteTimer) clearTimeout(noteTimer);
      stageRef.current = null;
      if (import.meta.env.DEV) {
        const qa = window as unknown as { __sparStage?: SparStage };
        if (qa.__sparStage === stage) delete qa.__sparStage;
      }
      stopLoop();
      resumeStageRef.current = null; unwatchActivity(); unwatchDraw();
      ro.disconnect();
      io.disconnect();
    };
  }, [rig, enemies]);

  // 換裝備 → 換武器貼圖
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let cancelled = false;
    const ids = martialIdsKey.split('|').filter(Boolean);
    void loadMartialAssets(ids,{silhouette:stage.usesSilhouetteActors}).then(assets => {
      if (!cancelled) stage.setMartialAssets(assets, ids.filter(id => getSkillDef(id)?.kind !== 'external'));
    });
    return () => { cancelled = true; };
  }, [martialIdsKey, stageReady]);

  // 換裝備 → 換武器貼圖
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const def = weaponKind ? WEAPON_SPRITES[weaponKind] : null;
    if (!def) {
      stage.setWeapon(null, null);
      return;
    }
    let cancelled = false;
    loadSparImage(def.src)
      .then((img) => { if (!cancelled) stage.setWeapon(def, img); })
      .catch(() => { /* 載唔到保持現狀 */ });
    return () => { cancelled = true; };
  }, [weaponKind]);

  // 造型只換繪圖資料，不重設演武、敵陣、氣血或派獎。
  useEffect(()=>{stageRef.current?.setCharacterAppearance(appearanceOf(useLifeStore.getState().state?.character??{}));},[appearanceFingerprint,stageReady]);

  const snowGrove = SNOW_APE_READY && snap?.stage === SNOW_APE_STAGE;
  useEffect(() => {
    const stage = stageRef.current;
    if (!stageReady || !stage || !snowGrove) return;
    let active = true;
    void loadSparImage(inkArtUrl("art/battle-preview/snow-grove.webp"))
      .then(image => { if (active) stage.setSnowGrove(image); })
      .catch(() => { /* 讀圖失敗時保留四季背景 */ });
    return () => { active = false; stage.setSnowGrove(null); };
  }, [snowGrove, stageReady]);

  // 換季只切美術，唔重建Canvas／敵陣。
  useEffect(() => { stageRef.current?.setSeason(season); }, [season]);

  // 換場景 → 背景墨暈淡入淡出＋地名題字＋俠客由左行入
  useEffect(() => {
    const prev = lastSceneRef.current;
    lastSceneRef.current = sceneBg;
    const stage = stageRef.current;
    if (!stage) return;
    const bgDef = SPAR_BACKGROUNDS[sceneBg];
    let cancelled = false;
    stage.setAmbience(sceneBg);
    if (prev !== null && prev !== sceneBg) {
      stage.enterScene();
      if (snap) setPlaceTitle((t) => ({ place: snap.place, n: (t?.n ?? 0) + 1 }));
    }
    if (!bgDef) {
      stage.setBackground(null);
      return;
    }
    loadSparImage(bgDef.src)
      .then((img) => { if (!cancelled) stage.setBackground(img, bgDef.opacity ?? 1); })
      .catch(() => { /* 保持現狀 */ });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneBg]);

  // 題字顯示兩秒半後收起
  useEffect(() => {
    if (!placeTitle) return;
    const t = setTimeout(() => setPlaceTitle(null), 2600);
    return () => clearTimeout(t);
  }, [placeTitle]);

  // ───── anime.js 浮層動效 ─────
  const heroPct = snap ? (snap.heroHp / Math.max(1, snap.heroMaxHp)) * 100 : 0;
  // 氣血顯示倍率：同攻擊一樣按境界放大（2026-12-20），勝負唔變
  const heroHpShown = snap ? hpBy(snap.heroHp, hpScaleNow) : 0;
  const heroMaxShown = snap ? hpBy(snap.heroMaxHp, hpScaleNow) : 0;
  const foePct = snap?.foe ? (snap.foeHp / Math.max(1, snap.foe.maxHp)) * 100 : 0;
  const stageLabel = snap && (snap.stage <= SPAR_CAMPAIGN_END
    ? `第${snap.stage}／${SPAR_CAMPAIGN_END}關`
    : `延伸第 ${snap.stage} 關`);
  const foeKey = snap?.foe ? `${snap.stage}|${snap.minionsLeft}|${snap.foe.name}` : '';
  useBarMotion(heroInnerRef, heroGhostRef, heroPct, String(snap?.stage ?? ''));
  useBarMotion(foeInnerRef, foeGhostRef, foePct, foeKey);

  // 換景題字：地名逐字、其餘落筆出場
  useEffect(() => {
    const el = placeRef.current;
    if (!placeTitle || !el) return;
    const undo = inkRevealChars(el.querySelector('strong'), { delay: 260, step: 140 });
    inkPopIn(el.querySelectorAll('small, span, em'), { step: 120 });
    return undo ?? undefined;
  }, [placeTitle]);

  // 過關提示、餘敵數字
  // 跌鍛造台或進度提示：返到主畫面先出同計時；跌台按品階響聲（關主嘅寫喺結算卡）
  const [uncovered, setUncovered] = useState(false);
  useEffect(() => watchVisualActivity(setUncovered, { covered: true, dialogs: true }), []);
  const extraShown = Boolean(clearExtra) && !bossBattle && !waitingBoss && uncovered;
  useEffect(() => {
    if (!extraShown || !clearExtra) return;
    if (clearExtra.grade) playInkGrade(gradeRank(clearExtra.grade) as 0 | 1 | 2 | 3);
    const t = setTimeout(() => setClearExtra(null), clearExtra.grade ? 3400 : 2400);
    return () => clearTimeout(t);
  }, [extraShown, clearExtra]);
  useEffect(() => {
    if (clearNote && !placeTitle) inkPopIn(clearNoteRef.current, { y: 8 });
  }, [clearNote, placeTitle]);
  const remaining = snap ? snap.minionsLeft + 1 : null;
  const previousRemaining = useRef<number | null>(null);
  useEffect(() => {
    const previous = previousRemaining.current;
    previousRemaining.current = remaining;
    if (previous === null || remaining === null || remaining >= previous || reduceMotion || motionReduced()) return;
    const hop = leftRef.current?.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }],
      { duration: 230, easing: 'ease-out' },
    );
    return () => hop?.cancel();
  }, [remaining, reduceMotion]);

  useLayoutEffect(() => {
    portalHost.className = bossBattle ? 'ink-spar-boss-screen ink-spar-boss-screen--unified' : 'ink-spar-inline-host';
    if (bossBattle) {
      // 真正嘅dialog同標籤由共用框架提供。
    } else {
      portalHost.removeAttribute('role');
      portalHost.removeAttribute('aria-modal');
      portalHost.removeAttribute('aria-label');
    }
    (bossBattle ? document.body : slotRef.current)?.appendChild(portalHost);
    const shell = slotRef.current?.closest('.scroll-shell');
    const wasInert = shell?.hasAttribute('inert');
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (bossBattle) {
      shell?.setAttribute('inert', '');
      portalHost.tabIndex = -1;
      portalHost.focus({ preventScroll: true });
    }
    return () => {
      if (bossBattle && !wasInert) shell?.removeAttribute('inert');
      if (bossBattle && previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
      portalHost.remove();
    };
  }, [bossBattle, portalHost]);

  useLayoutEffect(() => {
    sceneHost.className = 'ink-spar-scene-host';
    sceneSlotRef.current?.appendChild(sceneHost);
    const stage = stageRef.current;
    if (stage) {
      stage.setPresentation(bossBattle ? 'battle' : waitingBoss ? 'challenge' : 'stage');
      const rect = wrapRef.current?.getBoundingClientRect();
      if (rect) stage.resize(rect.width, rect.height || STAGE_HEIGHT, dprRef.current);
      stage.render();
    }
    if (!bossBattle) { enteredKeyRef.current = ''; setEnteredKey(''); }
    setFast(false); speedRef.current = 1; skipRef.current = false;
    setBossRound(0); setCallout('首領之戰');
    if (!bossBattle || !stage) return;
    let cancelled = false;
    void loadSparImage(seasonalBackdrop(season)).catch(() => null).then(image => {
      if (cancelled) return;
      stage.setPresentation('battle', image); stage.render(); setBackdropKey(bossKey);
    });
    return () => { cancelled = true; };
  }, [bossKey, bossBattle, waitingBoss, stageReady, season, sceneHost]);

  // 等候玩家時預載該首領一張圖集。失敗仍可用既有逐格剪影完成戰鬥。
  const giantTimedOut = useRef(false);
  const [readyGiant, setReadyGiant] = useState<string | null>(null);
  const giantId = boss ? arrivalArt(boss, false) : null;
  const finale = !!snap && snap.stage % SPAR_SCENE_SPAN === 0;
  useLayoutEffect(() => {
    const stage = stageRef.current;
    setReadyGiant(null);
    if (!stage || !giantId || !isGiantId(giantId)) return;
    let cancelled = false;
    const base = (import.meta.env.BASE_URL || '/') + 'ink/spar/';
    giantTimedOut.current = false;
    void Promise.all([
      loadSparImage(base + 'giant/' + giantId + '.webp'),
      giantId === 'road_boss' ? loadSparImage(base + 'arrival/road_storm.webp').catch(() => undefined) : undefined,
    ]).then(([sheet,rest]) => {
      if (cancelled || giantTimedOut.current) return;
      stage.setGiantBoss({ id:giantId, sheet, rest, finale });
      stage.render();
    }).catch(() => { /* 沿用原有戰鬥動作 */ }).finally(() => {
      if (!cancelled) setReadyGiant(giantId);
    });
    return () => {
      cancelled = true;
      stage.setGiantBoss(null);
    };
  }, [giantId, finale, stageReady]);

  // 撳挑戰後最多等 1.5 秒，超時沿用舊動作至這場完結，避免打到一半轉身形。
  useLayoutEffect(() => {
    if (!bossBattle || !giantId || readyGiant === giantId) return;
    const timer = window.setTimeout(() => {
      giantTimedOut.current = true;
      setReadyGiant(giantId);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [bossBattle, giantId, readyGiant]);

  if (failed) return null; // 素材載入唔到就靜靜哋隱藏，唔好阻住遊戲

  return (
    <div ref={slotRef} className="ink-spar-slot">
      {gateLoss && homeVisible && <InkGateLoss loss={gateLoss} onClose={() => setGateLoss(null)} />}
      {gateWin && homeVisible && <InkGateWin win={gateWin} onClose={() => setGateWin(null)} />}
      {createPortal(<>
      {bossBattle && snap?.foe ? <InkUnifiedBattleFrame
        trait={snap.foe.trait ? <span title={FOE_TRAITS[snap.foe.trait].blurb} aria-label={`${FOE_TRAITS[snap.foe.trait].name}：${FOE_TRAITS[snap.foe.trait].blurb}`}>
          {FOE_TRAITS[snap.foe.trait].glyph} · {FOE_TRAITS[snap.foe.trait].name}{snap.foeCharging ? ' · 蓄力' : ''}{snap.foeEnraged ? ' · 狂怒' : ''}
        </span> : undefined}
        title={`演武台 · ${stageLabel} · ${snap.place}`} round={Math.max(1, bossRound)} fast={fast}
        hero={{ name: character?.name ?? '俠客', hp: heroHpShown, maxHp: heroMaxShown }}
        foe={{ name: snap.foe.name, hp: snap.foeHp, maxHp: snap.foe.maxHp }} boss
        onSpeed={() => { const next = !fast; setFast(next); speedRef.current = next ? 2 : 1; }}
        onSkip={() => { skipRef.current = true; }} entering={entering}
        entrance={entering ? <InkBattleEntrance key={bossKey} ready={stageReady && backdropKey === bossKey && (!giantId || !isGiantId(giantId) || readyGiant === giantId)}
          reduceMotion={reduceMotion || motionReduced()} onEntered={() => {
            const enter = () => { if (bossKeyRef.current === bossKey) { enteredKeyRef.current = bossKey; setEnteredKey(bossKey); } };
            if (!gate || reduceMotion || motionReduced()) { enter(); return; }
            setNaming(bossKey);
            playInkSeal();
            namingTimer.current = setTimeout(() => { setNaming(''); enter(); }, GATE_NAME_MS);
          }} /> : undefined}
        scene={<>
          <div className="ink-unified-canvas-host" ref={sceneSlotRef} />
          {naming === bossKey && <div className="ink-gate-name" aria-hidden="true"><small>第 {snap.stage} 關</small><b>{snap.foe.name}</b></div>}
          {snap.foe.weakness && <p className="ink-spar-boss-clue">{snap.foe.weakness.clue}</p>}
        </>}
        callout={naming === bossKey ? undefined : <span>{callout}</span>}
        skills={<InkBattleArts artId={displayedArt ?? undefined} volumes={character && displayedArt ? ownedVolumes(character, displayedArt) : []}
          activeVolume={activeVolume} signature={snap.signature}
          rotation={character ? sparArtOrder(character).map(id => ({ id, vols: ownedVolumes(character, id) })) : []} />}
      /> : <div className="ink-spar-inline-slot" ref={sceneSlotRef} />}
      {createPortal(<div className={bossBattle ? 'ink-spar-battle-canvas' : 'ink-spar-stage'} ref={wrapRef} aria-label="切磋演武">
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
      {!bossBattle && overlay}
      {snap?.foe?.boss && encounter === 'lieutenant' && !reduceMotion && !motionReduced() &&
        <div className="qd-lieutenant" key={foeKey} aria-hidden="true">
          <img src={snap.foe.id === "qd_snow_ape" ? inkArtUrl("art/jianghu/boss-snow-ape.webp") : enemies[snap.foe.look]?.part.src} alt="" />
          <b>{snap.foe.name}</b>
        </div>}
      {waitingBoss && <InkBossArrival key={foeKey} foe={waitingBoss}
        still={reduceMotion || motionReduced()} fallback={enemies[waitingBoss.look]?.part.src} />}
      {waitingBoss && <button ref={waitingBoss.id === "hanqi" ? trialButton : undefined} type="button" className="ink-spar-challenge"
        disabled={gate && gateLeft <= 0}
        aria-label={`挑戰首領：${waitingBoss.name}${gate ? gateLeft > 0 ? `，今日尚餘 ${gateLeft} 次` : '，今日挑戰次數已盡' : challengeHint ? "，" + challengeHint : ""}`}
        onClick={() => {
          const duel = duelRef.current;
          if (!homeRef.current || !duel?.startBossChallenge(waitingBoss)) return;
          if (!useLifeStore.getState().sparGateStart(duel.stage)) return;
          useLifeStore.getState().sparSyncHealth(duel.heroHp, duel.progress());
          setSnap(duel.snapshot());
          setChallenged(waitingBoss);
        }}>
        {gate && gateLeft <= 0 ? '今日已盡' : waitingBoss.id === "hanqi" ? "接下試刀" : gate ? '挑戰關主' : "挑戰首領"}
        {gate ? <small>{gateLeft > 0 ? `今日尚餘 ${gateLeft} 次` : '養精蓄銳，明日再來'}</small> : challengeHint && <small>{challengeHint}</small>}
      </button>}
      {!bossBattle && <div className={waitingBoss ? "ink-spar-info arrival-info" : "ink-spar-info"} ref={infoRef} data-ape={snap?.foe?.id === "qd_snow_ape" || undefined} data-still={reduceMotion || undefined}>
        <p className="ink-spar-caption">{snap && (snap.stage > SPAR_SCENE_SPAN || snap.stage === SNOW_APE_STAGE) ? snap.place : homePlace ?? snap?.place ?? '千燈鎮'}</p>
        {snap && <div className="ink-spar-info-right">
          <div className="ink-spar-hud">
            <span className="ink-spar-hud-stage">{stageLabel}</span>
            <span className="ink-spar-hud-theme">{snap.theme}</span>
            <span className="ink-spar-hud-left">餘敵 <strong ref={leftRef}>{remaining}</strong></span>
          </div>
          {snap.foe && <div className="ink-spar-enemy-info" aria-label="敵人資料">
            <span key={foeKey} className={`ink-spar-enemy-name${snap.foe.tier === 'elite' ? ' is-elite' : ''}`}>
              {waitingBoss ? <small>首領</small> : snap.foe.boss && encounter === 'lieutenant' ? <small>副將</small> : snap.foe.tier === 'elite' && <small>精英</small>}{snap.foe.name}{snap.foe.school && <small className="ink-spar-enemy-school">{SCHOOL_SHORT[snap.foe.school]}</small>}
            </span>
            <div className="ink-spar-bar ink-spar-bar--foe" role="meter" aria-label={`${snap.foe.name}氣血`}
              aria-valuemin={0} aria-valuemax={snap.foe.maxHp} aria-valuenow={Math.max(0, snap.foeHp)}>
              <div className="ink-spar-bar-inner" ref={foeInnerRef}>
                <span className="ink-spar-bar-ghost" ref={foeGhostRef}>
                  <InkBrushBar pct={100} tone="ink" />
                </span>
                <InkBrushBar pct={foePct} tone="cinnabar" className="ink-spar-bar-main" />
              </div>
              <span className="ink-spar-enemy-hp" aria-hidden>{fmt(snap.foeHp)}</span>
            </div>
            {snap.foe?.trait && (
              <span
                className={`ink-spar-trait${snap.foeCharging ? ' is-charging' : ''}${snap.foeEnraged ? ' is-enraged' : ''}`}
                style={{ ['--trait' as string]: `rgb(${FOE_TRAITS[snap.foe.trait].rgb})` }}
                title={FOE_TRAITS[snap.foe.trait].blurb}
              >
                <i>{FOE_TRAITS[snap.foe.trait].glyph}</i>
                {FOE_TRAITS[snap.foe.trait].name}
                {snap.foe.tier === 'elite' ? '·弱' : ''}
              </span>
            )}
          </div>}
        </div>}
        {conditions.length > 0 && <div className="ink-spar-conditions" aria-label="狀態">
          {conditions.map(cond => <span key={cond.id} className="ink-spar-condition-chip">{cond.name}·{cond.monthsLeft}月</span>)}
        </div>}
      </div>}
      {!bossBattle && !waitingBoss && snap && (
        <>
          <div className="ink-spar-bar ink-spar-bar--hero" ref={heroBarRef} aria-label={`演武氣血 ${heroHpShown}/${heroMaxShown}`}>
            <div className="ink-spar-bar-inner" ref={heroInnerRef}>
              {/* 殘血：扣血後白影慢慢追落 */}
              <span className="ink-spar-bar-ghost" ref={heroGhostRef}>
                <InkBrushBar pct={100} tone="ink" />
              </span>
              <InkBrushBar pct={heroPct} tone="jade" className="ink-spar-bar-main" />
              <span className="ink-spar-bar-num">{fmt(heroHpShown)}/{fmt(heroMaxShown)}</span>
            </div>
          </div>
          {/* 跨場景過關：獎勵併入題字卡，唔好兩個提示疊埋 */}
          {clearNote && !placeTitle && (
            <p className="ink-spar-clear-note" ref={clearNoteRef}>
              <ClearNoteText text={clearNote} />
            </p>
          )}
          {extraShown && clearExtra && <p className={`ink-spar-clear-extra${clearExtra.grade ? ` is-drop ${gradeTextClass(clearExtra.grade)}` : ''}`} role="status">{clearExtra.text}</p>}
          {placeTitle && (
            <div className="ink-spar-place" key={placeTitle.n} aria-live="polite" ref={placeRef}>
              {clearNote && <small className="ink-spar-clear-note ink-spar-clear-note--inline"><ClearNoteText text={clearNote} /></small>}
              <span>入</span>
              <strong>{placeTitle.place}</strong>
              <em>{snap.theme}</em>
            </div>
          )}
        </>
      )}

    </div>, sceneHost)}
    </>, portalHost)}
    </div>
  );
}
