import { useUpgradeHints } from './InkPowerPreview';
import { bestSparStage } from '@core/life/rebirth';
import { rankTitleProof } from '../../ui/rankOneProof';
import { tapTarget } from '../../ui/tapTarget';
import { hpScale, hpView, scaleHpText } from '@core/life/hpView';
import { buildLifeSummary } from '@core/life/summary';
import { InkWorldBossPanel } from './InkWorldBossPanel';
import { GEAR_SLOTS } from '@data/equipment/catalog';
import { InkSaveStatus } from './InkSaveStatus';
import { InkModal } from './InkModal';
import { usePrefersReducedMotion } from '../../hooks/useStillMode';
import { useRatingGain } from '../../hooks/useRatingGain';
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { useLifeStore } from '../../store/lifeStore';
import { resolvePendingEvent } from '@core/life/eventEngine';
import { pillsLeft } from '@core/life/recoveryPill';
import './fatigue.css';
import { hasEnoughActionPoints } from '@core/life/actionPoints';
import { meetsRequirements } from '@core/life/requirements';
import {
  playInkSeal,
  playInkWin,
  playInkLose,
  playInkPageFlip,
  playInkBlade,
} from '../../audio/inkAudio';
import { InkMailbox, useMailbox } from './InkMailbox';
import { InkSettingsPanel } from './InkSettingsPanel';
import { InkLeaderboardPanel } from './InkLeaderboardPanel';
import { inkGlint, inkHop, inkPageIn, inkRevealChars, inkSurfaceIn } from '../../ui/inkMotion';
import { InkIcon } from './InkIcon';
import { AppearanceBadge } from './InkAppearance';
import { type InkIconKey } from '../../ui/inkIcons';
import { cloudConfigured } from '../../cloud/cloud';
import { bestOwnedGear } from '@core/life/equipment';
import type { OnlineSnapshot } from '@interfaces/online';
import { lifeScore } from '@core/life/leaderboardScore';
import { InkGearCompareModal } from './InkGearCompareModal';
import { titleTierColorClass, topTitle } from '@core/life/titles';
import { practiceBlockReason } from '@core/life/actions';
import { practiceUsedToday } from '@core/life/practiceQuota';
import { canAttemptBreakthrough, currentCultivationTier } from '@core/life/cultivation';
import { combatRating } from '@core/life/combatRating';
import { InkCultivationHud } from './InkCultivationHud';
import { InkBrushBar } from './InkBrush';
import { InkOfflineGainModal } from './InkOfflineGainModal';
import { useCultivationTicker } from '../../hooks/useCultivationTicker';
import {
  isLearnSkillDeltaLine,
  isLearnSkillStoryLine,
  isRankUpStoryLine,
  LEARN_SKILL_MARKER,
  RANK_UP_MARKER,
} from '@core/life/playerText';
import { coachCopy, nextCoachStep } from '@core/life/tutorial';
import { useOnceCoach } from '../../ui/useOnceCoach';
import { track } from '../../telemetry/events';
import { InkAmbientFx } from './InkAmbientFx';
import { seasonToInk, placeToInk, isInkNight } from './sceneVariants';
import { InkScrollBackdrop, InkSealStamp, InkStaticSeal, InkAiWashLayer } from './InkDecor';
import { inkArtUrl } from '../../ui/inkAssets';
import { InkHuashanPanel } from './InkHuashanPanel';
import { InkJianghuSectPanel } from './InkJianghuSectPanel';
import { InkPersonPanel, type PersonView } from './InkPersonPanel';
import { InkEventPanel } from './InkEventPanel';
import { InkFoeDisposition } from './InkFoeDisposition';
import { InkEventBattle, InkResultCard } from './InkEventBattle';
import { InkNewbieGuide, useDailyGuide } from './InkNewbieGuide';
import { useFirstWeek } from './FirstWeek';
import { InkAccountTasks } from './InkAccountTasks';
import { InkHomeGoals } from './InkHomeGoals';
import { InkIdleHarvest } from './InkIdleHarvest';
import { InkHomeQuick, type QuickTarget } from './InkHomeQuick';
import { InkGachaPanel } from './InkGachaPanel';
import { InkJianghuHub, type JianghuView } from './InkFeatureMenu';
import { InkEncounterCard, InkEncounterModal } from './InkEncounter';
import { newbieActive } from '@core/life/goals';
import { NEWBIE_TRIAL } from '@data/redesign/newbie';
import { InkBreakthroughModal } from './InkBreakthroughModal';
import { InkMomentFx } from './InkMomentFx';
import { InkPracticePanel, type PracticeView } from './InkPracticePanel';
import { InkSparStage } from './InkSparStage';
import { choicePickKey, pickSwipeChoices, swipeSides } from '@core/life/choicePick';
import { LifeDebugPanel } from '../LifeDebugPanel';
import { useAncestryStore } from '../../store/ancestryStore';
import { InkAchievementToast } from './InkAchievementToast';
import { flyInkDots } from '../../ui/hudFlyer';
import { splitFeedback, visibleResultDeltas, type ResultNotice } from '../../ui/resultFormat';

/** 經過超過幾多字就先摺起（約四行） */
const RESULT_STORY_CLAMP_CHARS = 72;
/** 長文自動捲動：開頭停一陣再開始，每秒捲幾多 px（測試參數） */
const RESULT_STORY_SCROLL_DELAY_MS = 1200;
const RESULT_STORY_SCROLL_PX_PER_SEC = 16;

/** 底部導航 icon（第 18 項：統一 icon） */
const TAB_ICONS: Record<'home' | 'person' | 'jianghu' | 'practice', InkIconKey> = {
  home: 'house',
  person: 'hat',
  jianghu: 'banner',
  practice: 'censer',
};
import { useRollingNumber } from '../../hooks/useRollingNumber';
import { HighlightFxLazy, canUseWebGL, prefetchHighlight } from '../../fx/highlight';
import { createVisualLoop, scheduleVisualPreload, watchVisualActivity } from '../../ui/visualActivity';
import { breakthroughHighlight, momentHighlight } from '../../fx/highlight/fromGame';
import { useBgmScene } from '../../audio/bgm';
import { InkNewsScroll } from './InkNewsScroll';
import { receiveNews } from '../../online/newsFeed';
import { SECT_WAR_OPEN } from '@data/redesign/launchFlags';

type Props = {
  state: LifeGameState;
};

const InkOnlinePanel = import.meta.env.VITE_ONLINE_PUBLIC === '1' || (import.meta.env.DEV && import.meta.env.VITE_ONLINE_PROTOTYPE === '1')
  ? lazy(() => import('./InkOnlinePanel')) : null;

const InkSectWar = InkOnlinePanel ? lazy(() => import('./InkSectWar')) : null;

export function InkPlayScreen({ state }: Props) {
  const checkTitles = useLifeStore(s => s.checkTitles);
  const titleLife = useRef<number | null>(null);
  useBgmScene('home');
  const choose = useLifeStore((s) => s.choose);
  const dismissEvent = useLifeStore((s) => s.dismissEvent);
  const dismissCoach = useLifeStore((s) => s.dismissCoach);
  const resumeCoach = useLifeStore((s) => s.resumeCoach);
  const advanceMonth = useLifeStore((s) => s.advanceMonth);
  const practice = useLifeStore((s) => s.practice);
  const combatAuto = useLifeStore((s) => s.combatAuto);
  const combatAutoCommit = useLifeStore((s) => s.combatAutoCommit);
  const combatReplay = useLifeStore((s) => s.combatReplay);
  const combatResolveFoe = useLifeStore((s) => s.combatResolveFoe);
  const resolveGearCompare = useLifeStore((s) => s.resolveGearCompare);
  const clearResult = useLifeStore((s) => s.clearResult);
  const lastResult = useLifeStore((s) => s.lastResult);
  const debugOpen = useLifeStore((s) => s.debugOpen);
  const setTab = useLifeStore((s) => s.setTab);
  const huashanClaim = useLifeStore((s) => s.huashanClaim);
  const huashanSijue = useLifeStore((s) => s.huashanSijue);
  const foundSect = useLifeStore((s) => s.foundSect);
  const recruitDisciple = useLifeStore((s) => s.recruitDisciple);
  const teachDisciple = useLifeStore((s) => s.teachDisciple);
  const equipOwned = useLifeStore((s) => s.equipOwned);
  const prepareNewbieEquipment = useLifeStore((s) => s.prepareNewbieEquipment);
  const sealText = useLifeStore((s) => s.sealText);
  const flashLines = useLifeStore((s) => s.flashLines);
  // 短提示浮喺畫面上，幾秒後自己收（撳一下亦可收）
  useEffect(() => {
    if (!flashLines.length) return;
    const shown = flashLines;
    const t = window.setTimeout(() => { if (useLifeStore.getState().flashLines === shown) useLifeStore.setState({ flashLines: [] }); }, 5000);
    return () => window.clearTimeout(t);
  }, [flashLines]);
  const clearSeal = useLifeStore((s) => s.clearSeal);
  const tickCultivation = useLifeStore((s) => s.tickCultivation);
  const attemptBreakthrough = useLifeStore((s) => s.attemptBreakthrough);
  const startNewbieTrial = useLifeStore((s) => s.startNewbieTrial);
  const trialButton = useRef<HTMLButtonElement>(null);
  const startChapterDuel = useLifeStore((s) => s.startChapterDuel);
  const harvestIdle = useLifeStore((s) => s.harvestIdle);
  const setMartialSlotAction = useLifeStore((s) => s.setMartialSlot);
  const breakthroughResult = useLifeStore((s) => s.breakthroughResult);
  const clearBreakthroughResult = useLifeStore((s) => s.clearBreakthroughResult);
  const ackMoment = useLifeStore((s) => s.ackMoment);
  const offlineGain = useLifeStore((s) => s.offlineGain);
  const milestoneToast = useAncestryStore((s) => s.milestoneToast);
  const checkMilestones = useAncestryStore((s) => s.checkMilestones);
  const clearMilestoneToast = useAncestryStore((s) => s.clearMilestoneToast);
  const jadeToast = useAncestryStore((s) => s.jadeToast);
  const freeJade = useAncestryStore(s=>s.meta.jade?.free??0);
  const clearJadeToast = useAncestryStore((s) => s.clearJadeToast);
  const encounterOpen = useAncestryStore((s) => s.encounterOpen);
  const encounterTick = useAncestryStore((s) => s.encounterTick);
  const learnManual = useAncestryStore((s) => s.learnManual);
  // 入場、回前景及遊玩期間共用存檔中同一次抽籤。
  useEffect(() => {
    const arrive = () => { if (!document.hidden) encounterTick(Date.now(), true); };
    arrive();
    document.addEventListener('visibilitychange', arrive);
    const timer = window.setInterval(() => { if (!document.hidden) encounterTick(Date.now()); }, 20_000);
    return () => {
      document.removeEventListener('visibilitychange', arrive);
      window.clearInterval(timer);
    };
  }, [encounterTick]);
  useEffect(() => {
    if (!document.hidden) encounterTick(Date.now());
  }, [state, encounterTick]);
  useEffect(() => {
    if (!jadeToast) return;
    const t = window.setTimeout(clearJadeToast, 4200);
    return () => window.clearTimeout(t);
  }, [jadeToast, clearJadeToast]);
  // 帳戶結算：同步普通玉石與秘笈收藏；家族里程碑已暫停。
  useEffect(() => {
    checkMilestones();
  }, [state, checkMilestones]);
  useEffect(() => {
    if (!milestoneToast.length) return;
    const t = window.setTimeout(clearMilestoneToast, 1400 * milestoneToast.length + 3200);
    return () => window.clearTimeout(t);
  }, [milestoneToast, clearMilestoneToast]);
  useEffect(() => {
    if (state.phase !== 'playing' || state.pendingCombat || combatReplay) return;
    checkTitles(titleLife.current === state.seed);
    titleLife.current = state.seed;
  }, [state, combatReplay, checkTitles]);
  const earnedTitleIds = state.character.flags.titles;
  const equippedTitleIds = state.character.flags.equipped_titles;
  useEffect(() => {
    if (import.meta.env.VITE_ONLINE_PUBLIC !== '1') return;
    void import('../../cloud/online').then(({queueOnlineTitleSync}) => queueOnlineTitleSync());
  }, [earnedTitleIds, equippedTitleIds]);
  const clearOfflineGain = useLifeStore((s) => s.clearOfflineGain);
  useEffect(() => {
    if(import.meta.env.VITE_ONLINE_PUBLIC !== '1') return;
    let stopped=false;
    const collect=async()=>{
      try {
        const {worldJoined,publicOnlineRequest}=await import('../../cloud/online');
        if(!worldJoined()||stopped)return;
        const response=await publicOnlineRequest('world',{},false);
        if(response.ok&&!stopped){const snapshot=await response.json() as OnlineSnapshot;useLifeStore.getState().receiveRankTitles(rankTitleProof(snapshot));useAncestryStore.getState().checkMilestones();useAncestryStore.getState().receiveOnlineJade(`public:${snapshot.me.id}`,snapshot.me.jadeEarnedTotal??0,snapshot.me.paidJadeGrantTotal??0);receiveNews(snapshot);}
      }catch{ /* 下次回到前景或開江湖時重試。 */ }
    };
    const visible=()=>{if(document.visibilityState==='visible')void collect();};
    // 江湖快報：前景時每 90 秒補讀一次
    const poll=window.setInterval(()=>{if(document.visibilityState==='visible')void collect();},90_000);
    void collect();document.addEventListener('visibilitychange',visible);
    return()=>{stopped=true;window.clearInterval(poll);document.removeEventListener('visibilitychange',visible);};
  }, []);
  const [practiceView, setPracticeView] = useState<PracticeView>('main');
  const [personPreset,setPersonPreset]=useState<'normal'|'duel'>('normal');
  const [personView, setPersonView] = useState<PersonView>('main');
  const [onlineFocused,setOnlineFocused]=useState(false);
  const [onlineFromHome,setOnlineFromHome]=useState(false);
  const [jianghuView, setJianghuView] = useState<JianghuView>('main');
  const playBodyRef = useRef<HTMLDivElement>(null);
  const jianghuRef = useRef<HTMLDivElement>(null);
  const [requestedArt, setRequestedArt] = useState<string | null>(null);
  const openNewbieEquipment = () => {
    prepareNewbieEquipment();
    setPersonPreset('normal'); setRequestedArt(null); setPersonView('main'); setTab('person');
  };
  const mail = useMailbox();
  const week = useFirstWeek();
  const [mailOpen,setMailOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);
  const resultTitleRef = useRef<HTMLHeadingElement | null>(null);
  const flipRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const reduceMotion = usePrefersReducedMotion();
  const [monthTurning, setMonthTurning] = useState(false);
  const [choicesReady, setChoicesReady] = useState(false);
  /** 結果匣：先經過，點擊後再揭消長 */
  const prevYearMonth = useRef<string | null>(null);

  useEffect(() => {
    if (!sealText) return;
    if (sealText === '月') playInkPageFlip();
    else if (sealText === '勝' || sealText === '武' || sealText === '晉' || sealText === '宗' || sealText === '收' || sealText === '教') playInkWin();
    else if (sealText === '敗' || sealText === '終') playInkLose();
    else if (sealText === '戰') playInkBlade();
    else playInkSeal();
    // 保險：正常由 InkSealStamp onAnimationEnd 清；呢度只係後備，要長過 --motion-ritual（1.2s）
    const t = window.setTimeout(() => clearSeal(), 1300);
    return () => window.clearTimeout(t);
  }, [sealText, clearSeal]);

  // 清走舊版自選設定。
  useEffect(() => {
    delete document.documentElement.dataset.inkMotion;
    try {
      localStorage.removeItem('ink_text_scale');
      localStorage.removeItem('ink_reduce_motion');
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const ym = `${state.year}-${state.month ?? 1}`;
    if (prevYearMonth.current === null) {
      prevYearMonth.current = ym;
      return;
    }
    if (prevYearMonth.current === ym) return;
    prevYearMonth.current = ym;
    if (reduceMotion) { setMonthTurning(false); return; }
    setMonthTurning(true);
    // 同 CSS 翻頁動畫（--motion-slow 0.7s）對齊，略長少少等佢播完
    const t = window.setTimeout(() => setMonthTurning(false), 760);
    return () => window.clearTimeout(t);
  }, [state.year, state.month, reduceMotion]);

  useEffect(() => {
    if ((state.tab ?? 'home') !== 'practice') setPracticeView('main');
    if ((state.tab ?? 'home') !== 'person') setPersonView('main');
    if ((state.tab ?? 'home') !== 'jianghu') setJianghuView('main');
  }, [state.tab]);

  useLayoutEffect(() => {
    if (state.tab !== 'jianghu') return;
    jianghuRef.current?.closest('.ink-play-body, .scroll-shell')?.scrollTo({ top: 0 });
  }, [state.tab, jianghuView]);

  const c = state.character;
  useCultivationTicker(state.phase === 'playing' && c.alive, tickCultivation);
  const month = state.month ?? 1;
  const pendingEvent = resolvePendingEvent(state);
  const [restOpen, setRestOpen] = useState(false);
  const takePill = useLifeStore(s => s.takePill);
  const remaining = pillsLeft(state, Date.now());
  const [deferred, setDeferred] = useState<string | null>(null);
  const eventKey = state.pending ? choicePickKey(state.seed, state.pending.eventId, state.pending.year, state.pending.month) : null;
  const pausedEvent = Boolean(pendingEvent && eventKey !== null && deferred === eventKey);
  useEffect(() => { if (!eventKey) setDeferred(null); }, [eventKey]);
  const hpPct = Math.max(0, Math.min(100, (c.health / Math.max(1, c.maxHealth)) * 100));
  const qiPct = Math.max(0, Math.min(100, ((c.qi ?? 0) / Math.max(1, c.maxQi ?? 1)) * 100));
  const fatigue = Math.max(0, Math.min(100, Math.round(100 - (c.actionPoints ?? 0))));
  const tab = state.tab ?? 'home';
  const useNightWash = isInkNight({
    title: pendingEvent?.title,
    body: pendingEvent?.body,
    tags: pendingEvent?.tags,
    pendingKind: state.pending?.kind,
    omen: state.pending?.kind === 'special',
  });
  const combat = state.pendingCombat ?? null;
  const hasResult = Boolean(lastResult) && state.phase === 'playing' && !combat;
  const resultLearnMoments = hasResult ? lastResult?.learnBeforeText : undefined;
  const resultLearnMoment = resultLearnMoments?.find(moment => state.moments?.includes(moment));
  const showResult = hasResult && !resultLearnMoment;
  // 首領同普通戰都直接進入自動戰鬥（2026-11-29 取消生死戰確認）。
  // 閉關所得未收就唔開戰，免得對陣頁被蓋住（2026-12-20）
  const autoReady = Boolean(combat) && state.phase === 'playing' && combat?.phase === 'player' && offlineGain === null;
  useEffect(() => {
    if (autoReady && !combatReplay) combatAuto();
  }, [autoReady, combatReplay, combat?.id, combat?.turn, combatAuto]);

  const busy = Boolean(state.pending) || Boolean(combat) || hasResult || !c.alive;
  const onHomeTab = tab === 'home';
  const enoughActionPoints = hasEnoughActionPoints(state);
  const canAdvanceMonthGlobal =
    state.phase === 'playing' && !state.pending && !combat && c.alive && !hasResult && enoughActionPoints;
  /** 有待決事件時進入專注版面，避免選項被頂欄／年譜擠出可視區 */
  const eventFocus =
    state.phase === 'playing' && !pausedEvent && Boolean(pendingEvent) && !hasResult && !combat;
  const onJianghuMap = tab === 'jianghu' && jianghuView === 'main' && !combat && !eventFocus;
  const onGachaPage = tab === 'jianghu' && jianghuView === 'gacha' && !combat && !eventFocus;
  const onPersonPage = tab === 'person' && !combat && !eventFocus;
  const onLivePage=tab==='jianghu'&&jianghuView==='online'&&onlineFocused&&!combat&&!eventFocus;
  /** 華山論劍／開宗立派：同秘笈閣一樣獨立全畫面（2026-11-16 美術檢視 S6） */
  const onFeaturePage = tab === 'jianghu' && (jianghuView === 'huashan' || jianghuView === 'sect' || jianghuView === 'sectWar' || jianghuView === 'worldBoss') && !combat && !eventFocus;
  const onFullPage = onJianghuMap || onGachaPage || onPersonPage || onLivePage || onFeaturePage;
  /** 交手中隱藏全局氣血條，避免與戰鬥血條重複 */
  // 有重傷／傷殘：名字旁朱砂點（撳入人物欄）
  const worstInjury = (c.injuries ?? []).reduce<'heavy' | 'crippled' | null>(
    (w, x) => (x.tier === 'crippled' ? 'crippled' : x.tier === 'heavy' && w !== 'crippled' ? 'heavy' : w),
    null,
  );
  const woundLabel = worstInjury === 'crippled' ? '傷殘' : worstInjury === 'heavy' ? '重傷' : null;
  // 本次事件習得先播，其他待播演出等結果匣關閉。
  const headMoment = resultLearnMoment ?? state.moments?.[0];
  const momentKey = headMoment ? `${resultLearnMoment ? resultLearnMoments?.indexOf(resultLearnMoment) : 'queue'}:${JSON.stringify(headMoment)}` : '';
  const finishMoment = useCallback(() => {
    if (headMoment) ackMoment(headMoment);
  }, [ackMoment, headMoment]);
  const momentFx = useMemo(
    () => (headMoment && canUseWebGL() ? momentHighlight(state, headMoment) : null),
    // 只喺換咗時刻先重算（播放中遊戲狀態變都唔好重設演出）
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [momentKey],
  );
  const breakthroughFx = useMemo(
    () => (breakthroughResult ? breakthroughHighlight(state, breakthroughResult, freeJade) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [breakthroughResult],
  );
  useEffect(() => {
    if (state.phase !== 'playing' || !canUseWebGL()) return;
    return scheduleVisualPreload(() => prefetchHighlight(onGachaPage ? 'codex' : onPersonPage ? 'token' : 'chest'));
  }, [state.phase, onGachaPage, onPersonPage]);

  // 銀兩增加時墨點飛入，數字沿用同一套介面字體。
  const moneyChipRef = useRef<HTMLSpanElement>(null);
  const moneyNow = Math.round(c.money ?? 0);
  const prevMoney = useRef(moneyNow);
  const moneyDelay = useRef(0);
  useEffect(() => {
    const dm = moneyNow - prevMoney.current;
    prevMoney.current = moneyNow;
    moneyDelay.current = 0;
    if (combat || dm <= 0) return;
    moneyDelay.current = flyInkDots(moneyChipRef.current, Math.ceil(dm / 10), 'gold') * 0.8;
    inkGlint(moneyChipRef.current, moneyDelay.current);
  }, [moneyNow, combat]);
  const moneyShown = useRollingNumber(moneyNow, { delayRef: moneyDelay });

  const paidJade = useAncestryStore(s => s.meta.jade?.paidTest ?? 0);
  const jadeText = freeJade.toLocaleString('zh-Hant');
  const feicuiText = paidJade.toLocaleString('zh-Hant');
  const setEncounterOpen = useAncestryStore((s) => s.setEncounterOpen);
  const claimEncounter = useAncestryStore((s) => s.claimEncounter);
  /** 主頁捷徑直接開指定內容頁，唔再捲向舊長頁區塊。 */
  const goTo = (t: 'jianghu' | 'person') => setTab(t);
  const openGachaTab = () => { setJianghuView('gacha'); goTo('jianghu'); };
  const openQuick = (q: QuickTarget) => {
    if (q !== 'encounter' && useLifeStore.getState().flashLines.length) useLifeStore.setState({ flashLines: [] });
    if (q === 'gacha') openGachaTab();
    else if (q === 'huashan') { setJianghuView('huashan'); goTo('jianghu'); }
    else if (q === 'skills') {
      goTo('person');
      setPersonView('skills');
    } else if (q === 'live') {setOnlineFromHome(true);setOnlineFocused(true);setJianghuView('online');goTo('jianghu');}
    else if (q === 'encounter') {
      const e = useAncestryStore.getState().meta.encounter;
      if (e?.offer) setEncounterOpen(true);
      else if (e?.active) {
        if (!claimEncounter()) document.querySelector('.ink-enc-strip')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } else {
        // 冇奇遇時唔好靜雞雞冇反應（2026-11-16 連動檢視）；提示幾秒後自己收，唔好跟去其他頁
        const hint = '此刻尚無奇遇。遊戲開啟期間，奇遇會不定時出現。';
        useLifeStore.setState({ flashLines: [hint] });
        window.setTimeout(() => {
          const now = useLifeStore.getState().flashLines;
          if (now.length === 1 && now[0] === hint) useLifeStore.setState({ flashLines: [] });
        }, 3500);
      }
    }
  };


  // 結果彈窗：故事同系統訊息分開；長文自動慢慢捲落去（玩家要求 2026-10-09，取代「展開全文」）
  const resultStoryRef = useRef<HTMLDivElement | null>(null);
  // 結算字句嘅氣血數字用顯示倍率（2026-12-20）
  const hpShowScale = hpScale(c);
  const resultStory = useMemo(() => {
    const paras: { text: string; learn: boolean }[] = [];
    const notices = new Map<string, ResultNotice>();
    for (const raw of scaleHpText(lastResult?.feedback ?? '', hpShowScale).split(/\n\n+/)) {
      const learn = isLearnSkillStoryLine(raw) || isRankUpStoryLine(raw);
      const split = splitFeedback(raw.replace(LEARN_SKILL_MARKER, '').replace(RANK_UP_MARKER, ''));
      for (const notice of split.notices) notices.set(`${notice.label}:${notice.text}`, notice);
      for (const text of split.story) paras.push({ text, learn });
    }
    const chars = paras.reduce((n, p) => n + p.text.length, 0);
    return { paras, notices: [...notices.values()], long: chars > RESULT_STORY_CLAMP_CHARS };
  }, [lastResult, hpShowScale]);
  useEffect(() => {
    const el = resultStoryRef.current;
    if (!el || !resultStory.long) return;
    el.scrollTop = 0;
    if (reduceMotion) return;
    let pos = 0;
    let stopped = false;
    let ready = false;
    let active = false;
    const loop = createVisualLoop((_now, dt) => {
      pos += dt * RESULT_STORY_SCROLL_PX_PER_SEC;
      el.scrollTop = pos;
      if (pos >= el.scrollHeight - el.clientHeight) loop.setActive(false);
    });
    const stop = () => {
      stopped = true;
      loop.setActive(false);
    };
    // 玩家自己掂／捲就交返畀佢
    el.addEventListener('pointerdown', stop);
    el.addEventListener('wheel', stop, { passive: true });
    el.addEventListener('touchstart', stop, { passive: true });
    el.addEventListener('keydown', stop);
    const unwatch = watchVisualActivity(value => {
      active = value;
      loop.setActive(active && ready && !stopped);
    }, { element: el, covered: true });
    const start = window.setTimeout(() => {
      ready = true;
      loop.setActive(active && !stopped);
    }, RESULT_STORY_SCROLL_DELAY_MS);
    return () => {
      window.clearTimeout(start);
      unwatch(); loop.dispose();
      el.removeEventListener('pointerdown', stop);
      el.removeEventListener('wheel', stop);
      el.removeEventListener('touchstart', stop);
      el.removeEventListener('keydown', stop);
    };
  }, [showResult, lastResult, resultStory.long, reduceMotion]);
  // 成就改做頂部動畫；其餘（威望、稱號）留喺結果頁做細籤
  const achievementNames = useMemo(
    () => resultStory.notices.filter((n) => n.label === '成就').map((n) => n.text),
    [resultStory],
  );
  const resultNotices = useMemo(() => resultStory.notices.filter((n) => n.label !== '成就'), [resultStory]);
  const resultDeltas = useMemo(() => visibleResultDeltas((lastResult?.deltas ?? []).map((d) => scaleHpText(d, hpShowScale)), resultStory.notices), [lastResult, resultStory, hpShowScale]);

  const showVitalsBars = !combat && !eventFocus && (tab === 'home' || tab === 'person');
  const resultKind = lastResult?.title === '修煉' ? 'practice' : 'month';

  useEffect(() => {
    if (eventFocus && tab !== 'home') setTab('home');
  }, [eventFocus, tab, setTab]);

  useEffect(() => {
    // 選項必須即時可點：唔好再用 opacity:0 + pointer-events:none 閘住，
    // 否則玩家會以為「點不到選項」。動畫只做視覺，唔擋互動。
    if (!eventFocus || !pendingEvent) {
      setChoicesReady(false);
      return;
    }
    setChoicesReady(true);
  }, [eventFocus, pendingEvent?.id]);

  useEffect(() => {
    // 交手時強制離開分卷內容，避免人物／修煉面板疊在戰鬥上
    if (combat && (tab === 'person' || tab === 'practice' || tab === 'jianghu')) {
      setTab('home');
    }
  }, [combat, tab, setTab]);

  // 事件二選一：合資格選項多過兩個就按存檔種子＋年月抽兩個（見 core/life/choicePick.ts）
  // 左右：主動向右滑、退避向左（swipeSides）
  const eligibleChoices = swipeSides(pickSwipeChoices(
    pendingEvent?.choices.filter((ch) => meetsRequirements(state, ch.requirements)) ?? [],
    choicePickKey(state.seed, state.pending?.eventId ?? '', state.pending?.year ?? state.year, state.pending?.month),
  ));
  const encounterBlocked = Boolean(restOpen || offlineGain || state.pendingGearCompare || combatReplay || hasResult || headMoment || breakthroughResult || combat || eventFocus);
  const guideBlocked = pausedEvent || encounterBlocked || encounterOpen;
  const coachStep = nextCoachStep(c.flags);
  const coach = coachCopy(coachStep);
  const showCoach =
    onHomeTab &&
    !combat &&
    !eventFocus &&
    state.phase === 'playing' &&
    !guideBlocked && Boolean(coach) &&
    !c.flags.coach_done &&
    !newbieActive(state);
  const showOnceCoach = useOnceCoach(state, showCoach && coachStep !== 'done' ? `legacy_${coachStep}` : null);

  const inkSeason = seasonToInk(month);
  const inkPlace = placeToInk(c.location);

  const leadTitle = topTitle(state);
  const rating = combatRating(state);
  const account = useAncestryStore(s => s.meta);
  const upgrades = useUpgradeHints(state, account, 'normal');
  const ratingGain = useRatingGain(
    `${state.seed}:${c.flags.legacy_generation ?? 1}:${c.name}`,
    rating,
    state.phase === 'playing' && c.alive && !onFullPage && !combat && !combatReplay
      && !hasResult && !headMoment && !breakthroughResult && !state.pendingGearCompare && !sealText
      && jadeToast === 0 && milestoneToast.length === 0,
  );
  const hasTask = onHomeTab && state.phase === 'playing' && c.alive && !combat && !eventFocus;

  const dailyGuide = useDailyGuide(state.seed, hasTask, guideBlocked || newbieActive(state) || showOnceCoach);
  const [dailyTasks,setDailyTasks] = useState(false);

  // Portal 固定欄用實際高度預留位置；字體／安全區改變都唔遮住主頁。
  useLayoutEffect(() => {
    const root = document.documentElement;
    const nav = navRef.current;
    const task = hasTask ? document.querySelector('.ink-task-dock') : null;
    const measure = () => {
      root.style.setProperty('--ink-dock-height', `${nav?.getBoundingClientRect().height ?? 0}px`);
      root.style.setProperty('--ink-task-height', `${task?.getBoundingClientRect().height ?? 0}px`);
    };
    const observer = new ResizeObserver(measure);
    if (nav) observer.observe(nav);
    if (task) observer.observe(task);
    measure();
    return () => {
      observer.disconnect();
      root.style.removeProperty('--ink-dock-height');
      root.style.removeProperty('--ink-task-height');
    };
  }, [hasTask, combat, eventFocus, onFullPage]);
  const sceneBits = [
    'scroll-shell',
    'scroll-shell--play',
    'ink-enter',
    `ink-scene--${inkSeason}`,
    `ink-scene--${inkPlace}`,
    useNightWash ? 'ink-scene--night' : '',
    state.pending?.kind === 'special' ? 'ink-scene--omen' : '',
    combat ? 'scroll-shell--combat' : '',
    eventFocus ? 'scroll-shell--event' : '',
    /* 底部分卷導航顯示時：預留空間（條件同下方 <nav className="ink-tabs"> 一致） */
    !combat && !eventFocus && !onFullPage ? 'scroll-shell--has-tabs' : '',
    onHomeTab && !combat && !eventFocus ? 'scroll-shell--home' : '',
    onJianghuMap ? 'scroll-shell--jianghu-map' : '',
    onGachaPage ? 'scroll-shell--gacha' : '',
    onFeaturePage ? 'scroll-shell--feature' : '',
    onPersonPage ? 'scroll-shell--person' : '',
    onLivePage ? 'scroll-shell--live' : '',
    onPersonPage && personView !== 'main' ? 'scroll-shell--tap-detail' : '',
    hasTask ? 'scroll-shell--has-task' : '',
    monthTurning ? 'ink-month-turn' : '',
  ]
    .filter(Boolean)
    .join(' ');

  // ───── anime.js 動效 ─────
  // 結果彈窗：標題逐字落筆
  const resultKey = showResult && lastResult ? `${lastResult.title}|${lastResult.feedback.slice(0, 24)}` : '';
  useEffect(() => {
    if (!resultKey) return;
    return inkRevealChars(resultTitleRef.current, { delay: 120, step: 60 }) ?? undefined;
  }, [resultKey]);
  // 過月：鎮居提示區紙張翻入
  const monthKey = `${state.year}-${month}`;
  const firstMonth = useRef(true);
  useEffect(() => {
    if (firstMonth.current) {
      firstMonth.current = false;
      return;
    }
    inkPageIn(flipRef.current);
  }, [monthKey]);
  const jianghuEntry = jianghuView !== 'main' && !(jianghuView === 'online' && onlineFromHome)
    ? jianghuView : undefined;
  // 只跟導覽變化揭頁；江湖插圖各自播，唔疊加通用揭頁。
  useLayoutEffect(() => {
    if (tab === 'home' || combat || eventFocus || (tab === 'jianghu' && jianghuEntry)) return;
    const selector = tab === 'person' ? '.ink-person-overview,.ink-attrs'
      : tab === 'practice' ? '.ink-practice' : '.ink-jianghu-map,.ink-jianghu-detail,.ink-online';
    return inkSurfaceIn(playBodyRef.current?.querySelector<HTMLElement>(selector) ?? null);
  }, [tab, personView, practiceView, jianghuView, jianghuEntry, Boolean(combat), eventFocus]);
  // 導航：切 tab 時新 tab 圖示跳一跳
  useEffect(() => {
    inkHop(navRef.current?.querySelector('.ink-tab--active .ink-tab-icon'));
  }, [tab]);

  return (
    <div
      className={sceneBits}
    >
      {useNightWash && (
        <InkAiWashLayer
          className="ink-ai-wash ink-ai-wash--play"
          src={inkArtUrl('art/theme/daylight-landscape.webp')}
        />
      )}
      <InkScrollBackdrop
        variant="play"
        quiet={Boolean(combat)}
        season={inkSeason}
        place={inkPlace}
        omen={Boolean(state.pending?.kind === 'special')}
        night={useNightWash}
      />
      {/* 邊緣墨韻與點按回饋分開，人物全屏亦保留細墨點。 */}
      <InkAmbientFx mode="ink" paused={Boolean(combat) || onFullPage} />
      {sealText && <InkSealStamp text={sealText} onDone={clearSeal} />}


      {milestoneToast.length > 0 && <InkAchievementToast key={milestoneToast.join('|')} names={milestoneToast} seal="里程碑" />}

      {jadeToast > 0 && milestoneToast.length === 0 && (
        <InkAchievementToast key={`jade-${jadeToast}`} names={[`玉石＋${jadeToast}`]} seal="玉石" />
      )}


      {encounterOpen && !encounterBlocked && <InkEncounterModal onLearn={learnManual} />}

      {offlineGain !== null && (
        <InkOfflineGainModal gain={offlineGain} onClose={clearOfflineGain} />
      )}

      {!onFullPage && <header className="ink-status ink-status--bare-top ink-hud">
        <div className="ink-hud-top">
          <button
            type="button"
            className="ink-hud-avatar ink-hud-avatar--badge"
            aria-label="人物"
            onClick={() => {
              setTab('person');
              setPersonView('main');
            }}
          >
            <AppearanceBadge character={c} size={60} className="ink-hud-person-badge" centerFace />
          </button>
          <div className="ink-identity">
            <h2 className="ink-name">
              {c.name}
              {woundLabel && !combat && (
                <button
                  type="button"
                  className="ink-name-wound"
                  aria-label={`身有${woundLabel}，查看傷勢`}
                  title={woundLabel}
                  onClick={() => {
                    setTab('person');
                    setPersonView('main');
                  }}
                />
              )}
              {leadTitle && (
                <span className={`ink-name-title ${titleTierColorClass(leadTitle.tier)}`}
                  {...tapTarget(() => { setTab('person'); setPersonView('titles'); }, `稱號 ${leadTitle.label}，查看稱號`)}>
                  {leadTitle.label}
                </span>
              )}
            </h2>
            <div className="ink-hud-rating" {...tapTarget(() => { setTab('person'); setPersonView('combat'); }, `${currentCultivationTier(state).name}，戰力 ${rating.toLocaleString('zh-Hant')}，查看戰力詳解`)}>
              <span className="ink-hud-rating-label">{onHomeTab && <b className="ink-home-realm">{currentCultivationTier(state).name} · </b>}戰力</span>
              <strong className="ink-hud-rating-value">{rating.toLocaleString('zh-Hant')}</strong>
              <span className="ink-hud-rating-status" role="status" aria-atomic="true">
                {ratingGain && (
                  <span key={ratingGain.id} className="ink-hud-rating-gain">
                    <span className="ink-visually-hidden">戰力增加</span>
                    ＋{ratingGain.amount.toLocaleString('zh-Hant')}
                  </span>
                )}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="ink-icon-btn ink-hud-settings"
            data-mail={mail.count || undefined}
            onClick={() => setSettingsOpen(true)}
            title="設定"
            aria-label="開啟設定"
            aria-haspopup="dialog"
            aria-expanded={settingsOpen}
          >
            <InkIcon name="fan" size={26} />
          </button>
          <div className="ink-hud-wallet" aria-label="錢袋">
            <span ref={moneyChipRef} className="ink-money-chip ink-glint" aria-label={`銀兩 ${moneyNow.toLocaleString('zh-Hant')}`}>
              <InkIcon name="silver" size={26} className="ink-wallet-icon" />
              <span className="ink-wallet-name">銀兩</span>
              <span className="ink-wallet-value">{moneyShown.toLocaleString('zh-Hant')}</span>
            </span>
            <button
              type="button"
              className="ink-jade-chip"
              aria-label={`玉石 ${jadeText}，去秘笈閣`}
              onClick={openGachaTab}
            >
              <InkIcon name="jade" size={26} className="ink-wallet-icon" />
              <span className="ink-wallet-name">玉石</span>
              <span className="ink-wallet-value">{jadeText}</span>
            </button>
            {/* 2026-12-27 玩家定：付費玉石改名翡翠，同玉石分開顯示 */}
            <button
              type="button"
              className="ink-jade-chip ink-feicui-chip"
              aria-label={`翡翠 ${feicuiText}，去秘笈閣`}
              onClick={openGachaTab}
            >
              <InkIcon name="jade-paid" size={26} className="ink-wallet-icon" />
              <span className="ink-wallet-name">翡翠</span>
              <span className="ink-wallet-value">{feicuiText}</span>
            </button>
          </div>
        </div>
        {/* 交手期間（打緊同分勝負後）收起頂欄數值，免同戰鬥框重疊（2026-11-28 玩家要求） */}
        {!combat && <div className="ink-hud-bars">
          <div className={`ink-hud-meters${showVitalsBars ? '' : ' ink-hud-meters--compact'}`} aria-label="角色數值">
            {([
              { id: 'health', label: '氣血', icon: 'blood', value: hpView(c.health, c), max: hpView(c.maxHealth, c), pct: hpPct, tone: 'cinnabar' },
              { id: 'qi', label: '內力', icon: 'qi', value: hpView(c.qi ?? 0, c), max: hpView(c.maxQi ?? 0, c), pct: qiPct, tone: 'ink' },
              { id: 'fatigue', label: '疲勞度', icon: 'tea', value: fatigue, max: 100, pct: fatigue, tone: 'gold' },
            ] as const).filter((_, i) => showVitalsBars || i === 2).map((meter) => (
              <div className="ink-meter" key={meter.id}>
                {meter.id === 'fatigue' && <button type="button" className="ink-pill-trigger"
                  aria-label={`疲勞度 ${fatigue}，回元丹今日餘 ${remaining} 顆`} onClick={() => setRestOpen(true)} />}
                <div className="ink-vitals-label">
                  <span><InkIcon name={meter.icon} size={16} />{meter.label}{meter.id === 'fatigue' && <b className="ink-pill-plus" aria-hidden>＋</b>}</span>
                </div>
                <div className="ink-meter-bar" role="meter" aria-label={meter.label}
                  aria-valuemin={0} aria-valuemax={meter.max} aria-valuenow={meter.value}>
                  <InkBrushBar pct={meter.pct} tone={meter.tone} />
                </div>
                <span className="ink-hud-meter-value">{meter.value}/{meter.max}</span>
              </div>
            ))}
          </div>
        </div>}
      </header>}
      <InkSaveStatus />

      {boardOpen && <InkLeaderboardPanel onClose={() => setBoardOpen(false)} />}

      {mailOpen && <InkMailbox mail={mail} close={()=>setMailOpen(false)} />}
      <InkSettingsPanel
        mailCount={mail.count}
        onMail={()=>{setSettingsOpen(false);setMailOpen(true);}}
        onReviewGuide={newbieActive(state) || nextCoachStep({ ...c.flags, coach_done: false }) !== 'done'
          ? () => { resumeCoach(); setSettingsOpen(false); setTab('home'); } : undefined}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onAudioChange={(m) => {
          track('audio_mute_toggle', { muted: !m.sfxOn && !m.musicOn });
        }}
      />

      <div className="ink-play-body" ref={playBodyRef}>

      {/* 待決事件：專注版面，選項固定在可視區底部 */}
      {restOpen && <InkModal className="ink-modal" aria-label="回元丹" onDismiss={() => setRestOpen(false)}>
        <section className="ink-modal-card ink-rest-card">
          <h2>回元丹</h2>
          <p>疲勞度 {fatigue}／100　·　今日餘 {remaining} 顆</p>
          <p>服一顆，消盡疲勞。每日兩顆。</p>
          <div className="ink-ap-rest"><div>
            <button type="button" onClick={() => setRestOpen(false)}>收起</button>
            <button type="button" disabled={!remaining || !fatigue} onClick={() => { takePill(); setRestOpen(false); }}>
              {!fatigue ? '氣力充沛' : !remaining ? '今日已用盡' : '服下回元丹'}
            </button>
          </div></div>
        </section>
      </InkModal>}
      {eventFocus && pendingEvent && (
        <InkEventPanel
          key={`${pendingEvent.id}-${state.year}-${month}`}
          state={state}
          pendingEvent={pendingEvent}
          onHome={() => { setDeferred(eventKey); setTab('home'); }}
          onPill={takePill}
          choicesReady={choicesReady}
          eligibleChoices={eligibleChoices}
          onChoose={choose}
          onDismiss={(label?: string) => dismissEvent(label)}
        />
      )}

      {/* 鎮居首屏：翻頁優先於儀表與年譜（無待決事件時） */}
      {/* 演武台常駐（事件／交手時只係收埋）：過月唔再重新載入，關數、血量、敵陣接住打 */}
      {onHomeTab && (
        <div className="ink-home-focus" style={combat || eventFocus ? { display: 'none' } : undefined}>
          {/* 演武台直接用地圖 banner 嘅鎮景長卷做背景，地點題字浮喺動畫入面，唔再分開兩張圖 */}
          <div className="ink-home-scene">
            <InkSparStage key={String(c.flags.legacy_generation ?? 1)} trialButton={trialButton}
              eventDeferred={pausedEvent}
              reduceMotion={reduceMotion}
              season={inkSeason}
              background="town"
              overlay={state.phase === 'playing' && c.alive && <InkIdleHarvest
                state={state} busy={Boolean(combat)} onHarvest={() => {
                  const got = harvestIdle();
                  if (got > 0) playInkWin();
                }}
              />}
              homePlace={c.location || '千燈鎮'}
            />
            {/* 四季／地面位圖由演武Canvas繪製，全屏首領戰亦保持同一畫面。 */}
          </div>

          {hasTask && (
            <InkHomeGoals
              week={week} section="task" guideBlocked={guideBlocked || showOnceCoach || dailyGuide.open || dailyTasks || Boolean(sealText)}
              state={state}
              busy={Boolean(combat)}
              onHarvest={() => {
                const got = harvestIdle();
                if (got > 0) playInkWin();
              }}
              onAction={(a) => {
                if (a === 'trial') startNewbieTrial();
                else if (a === 'duel') {
                  if (bestSparStage(c) > 40) startChapterDuel();
                  else trialButton.current?.click();
                }
                else if (a === 'equip') openNewbieEquipment();
                else if (a === 'breakthrough') attemptBreakthrough();
              }}
            />
          )}

          {state.phase === 'playing' && c.alive && <InkHomeQuick artUpgrade={upgrades.arts.size > 0} state={state} onlineAvailable={Boolean(InkOnlinePanel)} onOpen={openQuick} />}
          {/* 江湖快報：只喺主畫面、冇事件卡／交手時出 */}
          {state.phase === 'playing' && <InkNewsScroll paused={!onHomeTab || eventFocus || Boolean(combat) || Boolean(state.pending)} />}

          {state.phase === 'playing' && c.alive && <InkEncounterCard />}

          {/* 翻頁效果只套喺下面嘅提示，唔影響演武台 */}
          <div ref={flipRef}>
          {showOnceCoach && coach && (
            <InkNewbieGuide home key={coachStep} scene="ready" title={coach.title} onDismiss={dismissCoach}>{coach.body}</InkNewbieGuide>
          )}
          {dailyGuide.open && <InkNewbieGuide home scene="daily" title="今日江湖" onClose={dailyGuide.close} onDismiss={dailyGuide.mute}
            action={<button type="button" onClick={() => {checkMilestones(); setDailyTasks(true);}}>查看日常</button>}>
            鎮上又貼了新榜。今日可選三件差事，辦妥後到「日常」領取玉石。
          </InkNewbieGuide>}
          {dailyTasks && <InkAccountTasks week={week} state={state} onClose={() => setDailyTasks(false)}/>}

          {/* 短提示用 portal 掛喺 body：唔喺翻頁層入面佔位，唔推郁演武台同入口 */}
          {flashLines.length > 0 && state.phase === 'playing' && !hasResult && createPortal(
            <section className="ink-flash" aria-live="polite" role="status" onClick={() => useLifeStore.setState({ flashLines: [] })}>
              {flashLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </section>,
            document.body,
          )}
          </div>
        </div>
      )}

      {tab === 'jianghu' && !combat && !eventFocus && <div className="ink-jianghu-view" ref={jianghuRef} data-jianghu-entry={jianghuEntry}>
        {jianghuView === 'main' ? <InkJianghuHub online={Boolean(InkOnlinePanel)} onOpen={view=>{if(view==='board'){setBoardOpen(true);return;}setOnlineFromHome(false);setJianghuView(view);}} onBack={() => setTab('home')} />
          : jianghuView === 'online' && InkOnlinePanel ? <Suspense fallback={<p role="status">正在翻開江湖名冊……</p>}>
            <InkOnlinePanel key={onlineFromHome?'home-live':'map-online'} initialView="live" homeEntry={onlineFromHome} onOpenBoard={() => setBoardOpen(true)} onFocusChange={setOnlineFocused} onBack={() => onlineFromHome?setTab('home'):setJianghuView('main')} onPrepare={()=>{setPersonPreset('duel');setRequestedArt(null);setTab('person');setPersonView('skills');}} />
          </Suspense> : jianghuView === 'sectWar' && InkSectWar ? <Suspense fallback={<p role="status">正在翻開會武名冊……</p>}>
            <InkSectWar onBack={() => setJianghuView('sect')} onPrepare={() => {
              setPersonPreset('duel'); setRequestedArt(null); setTab('person'); setPersonView('skills');
            }} />
          </Suspense> : <div className={`ink-jianghu-detail${onGachaPage ? ' ink-jianghu-detail--gacha' : ''}`}>
            <button type="button" className={`ink-jianghu-back${onGachaPage ? ' ink-codex-back' : ''}`} onClick={() => setJianghuView('main')}>返回江湖</button>
            {jianghuView === 'gacha' && <InkGachaPanel state={state} onEquipRequest={id => {
              setPersonPreset('normal');setRequestedArt(id); setTab('person'); setPersonView('skills');
            }} />}
            {jianghuView === 'huashan' && <InkHuashanPanel state={state} onClaim={huashanClaim} onSijue={huashanSijue} />}
            {jianghuView === 'worldBoss' && <InkWorldBossPanel state={state} />}
            {jianghuView === 'sect' && <InkJianghuSectPanel state={state} busy={busy} onPractice={practice}
              onFound={foundSect} onRecruit={recruitDisciple} onTeach={teachDisciple}
              onWar={InkSectWar && SECT_WAR_OPEN ? () => setJianghuView('sectWar') : undefined} />}
          </div>}
      </div>}

      {tab === 'person' && !combat && !eventFocus && (
        <InkPersonPanel
          state={state}
          view={personView}
          onView={setPersonView}
          onOpenBoard={() => setBoardOpen(true)}
          busy={busy}
          onEquip={(id,preset) => {equipOwned(id,preset);if(useLifeStore.getState().lastResult?.title==='整裝')clearResult();}}
          onBack={() => setTab('home')}
          initialPreset={personPreset}
          requestedArt={requestedArt}
          onRequestHandled={() => setRequestedArt(null)}
          onSetMartialSlot={setMartialSlotAction}
          onEquipBest={(preset) => {
            if (preset === 'normal') { practice('equip_best'); return; }
            for (const slot of GEAR_SLOTS) {
              const best = bestOwnedGear(state.character, slot);
              if(best)equipOwned(best.id, 'duel');
            }
          }}
          onBreakthrough={attemptBreakthrough}
        />
      )}

      {tab === 'practice' && !combat && !eventFocus && (
        <InkPracticePanel
          state={state}
          view={practiceView}
          onView={setPracticeView}
          busy={busy}
          onPractice={practice}
        />
      )}

      {/* 全部交手自動（玩家決定 2026-10-07）：逐招演出，打完要處置敵人先出原本嘅處置畫面 */}
      {combatReplay && (
        <InkEventBattle key={combat?.id ?? 'auto'} state={state} replay={combatReplay.replay} onDone={combatAutoCommit} reduceMotion={reduceMotion} />
      )}

      {combat && state.phase === 'playing' && combat.phase === 'resolve' && (
        <InkFoeDisposition state={state} combat={combat} onResolve={combatResolveFoe} />
      )}

      {breakthroughResult && (
        <InkBreakthroughModal result={breakthroughResult} stats={breakthroughFx?.rewards[0]?.stats}
          onClose={clearBreakthroughResult} />
      )}

      {/* 習得演出先於本次結果；寶箱仍先於換裝詢問。 */}
      {headMoment &&
        state.phase === 'playing' &&
        !combat &&
        (!hasResult || resultLearnMoment) &&
        !sealText &&
        !breakthroughResult &&
        (resultLearnMoment || !state.pendingGearCompare || headMoment.kind === 'loot') &&
        (momentFx ? (
          <Suspense fallback={resultLearnMoment ? <InkMomentFx key={momentKey} moment={headMoment} onDone={finishMoment} sectId={state.character.sectId} /> : null}>
            <HighlightFxLazy key={momentKey} config={momentFx} onDone={finishMoment} />
          </Suspense>
        ) : (
          <InkMomentFx key={momentKey} moment={headMoment} onDone={finishMoment} sectId={state.character.sectId} />
        ))}

      {/* 統一結果卡（2026-12-20 玩家定案）：事件、修煉、交手同一張卡，變化即刻出，底部「收下」 */}
      {showResult && lastResult && (
        <>
          <InkAchievementToast key={lastResult.feedback} names={achievementNames} />
          <InkResultCard
            title={lastResult.title}
            battle={lastResult.battle}
            seal={
              isRankUpStoryLine(lastResult.feedback) ? '晉'
                : resultKind === 'practice' ? '修'
                  : lastResult.title === '整裝' ? '裝'
                    : resultDeltas.some(isLearnSkillDeltaLine) ? '武' : '定'
            }
            deltas={resultDeltas}
            onClose={clearResult}
            story={<>
              {lastResult.choiceText && <p className="ink-result-choice">{lastResult.choiceText}</p>}
              {resultStory.paras.map((para, i) => (
                <p key={`${i}-${para.text.slice(0, 12)}`} className={`ink-event-body${para.learn ? ' ink-event-body--learn-skill' : ''}`}>{para.text}</p>
              ))}
              {resultNotices.length > 0 && (
                <ul className="ink-result-notices" aria-label="江湖記事">
                  {resultNotices.map((n, i) => (
                    <li key={`${n.label}-${n.text}-${i}`} className="ink-result-notice"><b>{n.label}</b>{n.text}</li>
                  ))}
                </ul>
              )}
            </>}
          />
        </>
      )}

      {!combat && !eventFocus && !hasResult && state.pendingGearCompare && headMoment?.kind !== 'loot' && (
        <InkGearCompareModal
          state={state}
          onEquip={() => resolveGearCompare('equip')}
          onKeep={() => resolveGearCompare('keep')}
          onCompare={newbieActive(state) && c.flags.newbie_trial_won && state.pendingGearCompare.gearId === NEWBIE_TRIAL.rewardGearId
            ? () => { resolveGearCompare('keep'); openNewbieEquipment(); } : undefined}
        />
      )}

      {state.phase === 'summary' && (
        <section className="ink-panel ink-epitaph">
          <h3>一生總結</h3>
          <pre className="ink-epitaph-text">{buildLifeSummary(state)}</pre>
          <InkStaticSeal text="終" className="ink-seal-static--end" />

          {cloudConfigured() && (
            <button type="button" className="ink-btn ink-btn--quiet" onClick={() => setBoardOpen(true)}>
              江湖榜 · 一生總結 {lifeScore(state).toLocaleString('zh-Hant')} 分
            </button>
          )}
          <button type="button" className="ink-btn ink-btn--primary" onClick={() => setSettingsOpen(true)}>
            設定 · 帳戶與存檔
          </button>

        </section>
      )}


      </div>

      {!combat && !eventFocus && !onFullPage && createPortal(
        <nav className="ink-tabs ink-bottom-dock" aria-label="分卷" ref={navRef}>
          {(
            [
              ['home', '鎮居'],
              ['person', '人物'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              data-power-up={id === 'person' && (upgrades.gear.size > 0 || upgrades.arts.size > 0 || canAttemptBreakthrough(state)) || undefined}
              type="button"
              className={tab === id ? 'ink-tab ink-tab--active' : 'ink-tab'}
              aria-label={label}
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => {
                setTab(id);
              }}
            >
              <InkIcon name={TAB_ICONS[id]} size={62} label={label} className="ink-tab-icon" />
            </button>
          ))}
          <InkCultivationHud
            state={state}
            onXpTap={() => { setTab('person'); setPersonView('cultivation'); }}
            disabled={!canAdvanceMonthGlobal}
            exhausted={!enoughActionPoints}
            onResume={pausedEvent ? () => { setTab('home'); setDeferred(null); } : undefined}
            onRest={!busy ? () => setRestOpen(true) : undefined}
            onAdvance={() => {
              advanceMonth();
              setTab('home');
            }}
            onBreakthrough={() => {
              attemptBreakthrough();
              setTab('home');
            }}
          />
          {(
            [
              ['jianghu', '江湖'],
              ['practice', '修煉'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              data-power-up={id === 'practice' && practiceUsedToday(state, 'training') === 0 && !practiceBlockReason(state,'train_martial') || undefined}
              type="button"
              className={tab === id ? 'ink-tab ink-tab--active' : 'ink-tab'}
              aria-label={label}
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => {
                if (id === 'jianghu') setJianghuView('main');
                setTab(id);
              }}
            >
              <InkIcon name={TAB_ICONS[id]} size={62} label={label} className="ink-tab-icon" />
            </button>
          ))}
        </nav>,
        document.body,
      )}

      {debugOpen && <LifeDebugPanel state={state} />}
    </div>
  );
}
