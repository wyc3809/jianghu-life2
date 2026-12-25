import { holdsTopFour, rankedCharacter, topFour } from './rankTitles';
import { onlineTitleLabels } from '../life/titles';
import { appearanceOf } from '../../interfaces/appearance';
import { duelPreset } from '../life/loadoutPresets';
import { z } from 'zod';
import type { OnlineBattle, OnlineSnapshot, OnlineWorld } from '@interfaces/online';
import { ONLINE_TEST } from '@data/redesign/onlineTestParams';
import { applyOnlineCommand, parseOnlineCommand, compatibleReceiptInput, OnlineError, selectOnlineOpponent, startOnlineBattle } from './commands';
import { createOnlineFixture } from './fixtures';
import { settleOnlineWorld } from './rules';
import type { LifeCharacter, LifeGameState } from '@interfaces/lifeEngine';
import { combatRating } from '../life/combatRating';
import { emptyWild, payWild } from './wild';
/** 恃強凌弱惡名：以稱號形式顯示喺名牌（2026-12-24 平衡檢視） */
const BULLY_TITLE = '恃強凌弱';
import { LIVE_ROOMS, LIVE_SAFE_ROOM, WILD_SHADOW, liveRoom } from '@data/redesign/liveRoomParams';
import { recentNews } from './news';
import { liveEnemy, seasonBoard, seasonTierIndex } from './season';
import { BanditError, banditView, ensureBandits, strikeBandit } from './bandit';
import { huashanView, joinHuashan, pickSijue, settleHuashan, sijueHolders } from './huashanWeekly';
import { SIJUE_KEYS, SIJUE_LABEL } from '@data/redesign/sijueParams';
const SIJUE_LABELS = new Set<string>(Object.values(SIJUE_LABEL));

export interface SharedWorld {
  revision: number;
  payload: { world: OnlineWorld; presence: Record<string, { user: string; until: number }> };
}
export interface WorldReceipt { user_id: string; request_id: string; input: string; result: unknown }
export interface SharedRepository {
  /** 從已驗證身份的遊戲存檔讀人物，唔接受挑戰請求夾帶戰力。 */
  profile?(user:string):Promise<LifeCharacter|null>;
  load(): Promise<SharedWorld>;
  receipt(user: string, request: string): Promise<WorldReceipt | null>;
  history(user: string): Promise<OnlineBattle[]>;
  confirmed(user: string): Promise<string[]>;
  /** 世界、戰報及收據喺同一Postgres交易CAS提交。 */
  save(state: SharedWorld, expected: number, battles: OnlineBattle[], receipt: WorldReceipt | null): Promise<boolean>;
}
const envelope = z.object({ action: z.enum(['register', 'world', 'heartbeat', 'leave', 'logout', 'challenge', 'claim', 'loadout', 'liveEnter', 'liveLeave', 'liveHeartbeat', 'wildClaim', 'red', 'attack', 'room', 'revenge', 'bandit', 'titles', 'huashan', 'huashanJoin', 'sijuePick']), clientId: z.uuid(), data: z.unknown().optional() }).strict();
const empty = z.object({}).strict();
const registration = z.object({ name: z.string().trim().min(1).max(12).regex(/^[\p{L}\p{N}·]+$/u) }).strict();

/** 舊版尚無人物頁雙配搭時，保留經合法欄位指令保存的對戰套。 */
function refreshedProfile(profile:LifeCharacter,prior:LifeCharacter|undefined):LifeCharacter {
  if(profile.flags.cloud_has_duel_preset===false&&prior?.flags.duel_loadout_saved){
    profile.combatLoadout=duelPreset({...profile,combatLoadout:prior.combatLoadout});
    profile.flags.duel_loadout_saved=true;
  }
  return profile;
}

/** 全部玩家共用一個非同步江湖；任何身份可入籍，唔需要開房或等對手在線。 */
export class SharedWorldService {
  constructor(private repo: SharedRepository, private now: () => number, private entropy: () => { seed: number; battleId: string }) {}
  /** 按可信身份取自己角色；CAS競爭重試，戰報／收據同時入帳。 */
  async execute(user: string, raw: unknown): Promise<unknown> {
    const input = envelope.parse(raw), data = input.data ?? {}, entropy = this.entropy();
    for (let attempt = 0; attempt < 10; attempt++) {
      const state = await this.repo.load(), expected = state.revision, now = this.now();
      const { world, presence } = state.payload;
      const dueBattle=world.battles.some(b=>b.settledAt===null&&b.endsAt<=now);
      settleOnlineWorld(world, now);
      ensureBandits(world, now);
      // 華山論劍：換週一次過抽籤（有變動就要保存）
      const drew = settleHuashan(world, now);
      if (input.action === 'register'||input.action === 'liveEnter') {
        const { name } = registration.parse(data);
        const profile=this.repo.profile ? await this.repo.profile(user) : undefined;
        if(this.repo.profile && !profile)throw new OnlineError(409,'請先建立並保存人物，再踏入江湖。');
        if (!world.players[user]) {
          const players = Object.values(world.players);
          if (players.length >= ONLINE_TEST.maxPublicPlayers) throw new OnlineError(429, '共用江湖人數已滿，請稍後再試。');
          const player = createOnlineFixture(now).players.river;
          player.id = user; player.rank = Math.max(0, ...players.map(p => p.rank)) + 1;
          player.topFourWon = false;
          player.character.name = name; player.character.martial = 80;
          player.character.maxHealth = player.character.health = 360;
          player.character.skillRanks = Object.fromEntries(player.character.skills.map(id => [id, 3]));
          world.players[user] = player;
        }
        if(profile && !world.players[user].busy)world.players[user].character=refreshedProfile(profile,world.players[user].character);
      }
      const me = world.players[user];
      if (!me) throw new OnlineError(404, '未有江湖身份，請先入籍。');
      if (input.action === 'huashanJoin') {
        empty.parse(data);
        const profile = this.repo.profile ? await this.repo.profile(user) : undefined;
        if (this.repo.profile && !profile) throw new OnlineError(409, '尚未取得已保存的對戰配搭，請稍後再試。');
        if (profile && !me.busy) me.character = refreshedProfile(profile, me.character);
        try { joinHuashan(world, user); } catch (e) { throw new OnlineError(409, (e as Error).message); }
      }
      if (input.action === 'huashan') empty.parse(data);
      if (input.action === 'sijuePick') {
        const { key } = z.object({ key: z.enum(SIJUE_KEYS) }).strict().parse(data);
        try { pickSijue(world, user, key, now); } catch (e) { throw new OnlineError(409, (e as Error).message); }
      }
      if (input.action === 'titles') {
        empty.parse(data);
        const profile = await this.repo.profile?.(user);
        if (!profile) throw new OnlineError(409, '未能讀取已保存的稱號。');
        for (const field of ['titles', 'equipped_titles'] as const) {
          if (typeof profile.flags[field] === 'string') me.character.flags[field] = profile.flags[field];
          else delete me.character.flags[field];
        }
      }
      if(!me.wild && (input.action==='liveEnter'||me.live?.joined)){
        me.wild=emptyWild();
        if(me.live)me.live.red=false;
      }
      if(input.action==='liveEnter')me.live={joined:true,red:me.live?.red??false,room:me.live?.room??LIVE_SAFE_ROOM};
      if(input.action==='liveLeave'){empty.parse(data);if(me.busy)throw new OnlineError(409,'交手結束後才可退出同遊。');me.live={joined:false,red:false};}
      if(input.action==='liveHeartbeat'&&!me.live?.joined)throw new OnlineError(409,'請先加入同遊江湖。');
      for (const [key, value] of Object.entries(presence)) if (value.until <= now) delete presence[key];
      const key = `${user}:${input.clientId}`;
      if (input.action === 'register' || input.action === 'liveEnter' || input.action === 'heartbeat' || input.action === 'liveHeartbeat') {
        if (input.action !== 'register'&&input.action!=='liveEnter') empty.parse(data);
        if (me.onlineUntil <= now) me.offlineAccruedMs = 0;
        if (!presence[key] && Object.values(presence).filter(p => p.user === user).length >= 10) throw new OnlineError(429, '請先關閉其他江湖分頁。');
        presence[key] = { user, until: now + (input.action==='liveEnter'||input.action==='liveHeartbeat'?15000:ONLINE_TEST.presenceLeaseMs) };
      } else if (input.action === 'leave' || input.action === 'logout') { empty.parse(data); delete presence[key]; }
      else if (input.action === 'world') empty.parse(data);
      for (const p of Object.values(world.players)) p.onlineUntil = Math.max(now, ...Object.values(presence).filter(v => v.user === p.id).map(v => v.until));
      // 離線自動回安全頻道（第 105 項）：野外只有在線先可以被挑戰
      for (const p of Object.values(world.players)) {
        if (!WILD_SHADOW && p.live?.joined && p.onlineUntil <= now && liveRoom(p.live.room).wild) p.live.room = LIVE_SAFE_ROOM;
      }
      // 名冊／收成預覽只投影目前時間；有到期戰鬥才走原子結算。
      // 收成只在claim／心跳等寫入指令真正保存，避免每次讀名冊競爭全服CAS。
      // 舊版戰報補認，在同一個交易保存。跌出前四即使有舊勝仗亦唔可佩戴。
      let history: OnlineBattle[] | undefined;
      let restored = false;
      const needsCrown = me.rank === 1 && !me.rankOneEarned;
      if (needsCrown || (topFour(me.rank) && me.topFourWon === undefined)) {
        history = await this.repo.history(user);
        if (needsCrown && history.some(b => b.settledAt != null && b.winner === user && b.after?.[user] === 1)) {
          me.rankOneEarned = true;
          restored = true;
        }
        if (me.topFourWon === undefined && holdsTopFour(me, history)) {
          me.topFourWon = true;
          restored = true;
        }
      }
      if(input.action==='huashan'&&!dueBattle&&!restored&&!drew)return huashanView(world,user,now);
      if(input.action==='world'&&!dueBattle&&!restored&&!drew){
        const [reports,confirmed]=await Promise.all([history ?? this.repo.history(user),this.repo.confirmed(user)]);
        return sharedSnapshot(world,user,now,reports,confirmed);
      }
      let result: unknown, receipt: WorldReceipt | null = null;
      if (input.action === 'challenge' || input.action === 'claim' || input.action === 'loadout'||input.action==='red'||input.action==='attack'||input.action==='room'||input.action==='revenge'||input.action==='bandit'||input.action==='wildClaim') {
        const command = input.action==='bandit'||input.action==='wildClaim'?z.object({requestId:z.string().uuid()}).strict().parse(data):input.action==='revenge'?z.object({requestId:z.string().uuid(),target:z.string().uuid()}).strict().parse(data):input.action==='room'?z.object({requestId:z.string().uuid(),room:z.enum(LIVE_ROOMS.map(r=>r.id) as [string,...string[]])}).strict().parse(data):input.action==='red'?z.object({requestId:z.string().uuid(),enabled:z.boolean()}).strict().parse(data):input.action==='attack'?z.object({requestId:z.string().uuid(),target:z.string().uuid()}).strict().parse(data):parseOnlineCommand(input.action, data), signature = JSON.stringify({ action: input.action, ...command });
        const old = await this.repo.receipt(user, command.requestId);
        if (old) {
          if (compatibleReceiptInput(old.input) !== signature) throw new OnlineError(409, '同一指令編號不可變更內容。');
          result = old.result;
        } else {
          if(input.action==='wildClaim'){
            if(!me.live?.joined||me.busy||!me.wild)throw new OnlineError(409,'請在交手結束後領取。');
            const {silver,xp,jade}=me.wild;
            if(!silver&&!xp&&!jade)throw new OnlineError(409,'尚未有可領取的收益。');
            result={silver,xp,jade};
            payWild(world,me,{silver,xp,jade},'野外所得');
            me.wild={...emptyWild(),offline:me.wild.offline};
          }else if(input.action==='bandit'){
            // 頻道山賊：同頻道共用一條血，每人五分鐘一擊
            if(me.busy)throw new OnlineError(409,'交手結束後才可出手。');
            try{result=strikeBandit(world,now,user,(entropy.seed>>>0)/2**32);}
            catch(e){if(e instanceof BanditError)throw new OnlineError(409,e.message);throw e;}
          }else if(input.action==='revenge'){
            // 復仇：仇敵名單 24 小時內一次；唔理頻道、在線同對方戰敗保護
            const target=z.object({target:z.string().uuid()}).parse(data).target,entry=liveEnemy(me,target,now),other=world.players[target];
            if(!entry||!other)throw new OnlineError(409,'仇敵名單已過期，或已經復仇。');
            if(me.busy||other.busy)throw new OnlineError(409,'其中一方仍在交戰，請稍後再試。');
            if(this.repo.profile){const [a,b]=await Promise.all([this.repo.profile(user),this.repo.profile(target)]);if(!a||!b)throw new OnlineError(409,'尚未取得雙方本世人物，請重新保存配搭。');me.character=refreshedProfile(a,me.character);other.character=refreshedProfile(b,other.character);}
            result=startOnlineBattle(world,now,user,target,entropy,true,true);
            entry.used=true;
          }else if(input.action==='room'){
            // 換頻道：要已加入同遊、唔喺交手中、境界夠
            const next=liveRoom(z.object({room:z.string()}).parse(data).room);
            if(!me.live?.joined)throw new OnlineError(409,'請先加入同遊江湖。');
            if(me.busy)throw new OnlineError(409,'交手結束後才可換頻道。');
            if((me.character.cultivation?.tier??0)<next.minTier)throw new OnlineError(409,`境界未到，未能前往${next.name}。`);
            if(!next.wild)me.live.red=false;
            me.live.room=next.id;result={ok:true,room:next.id};
          }else if(input.action==='red'){
            if(!me.live?.joined||me.busy)throw new OnlineError(409,'此刻無法更改開紅狀態。');
            if(!liveRoom(me.live.room).wild)throw new OnlineError(409,'請先前往野外。');
            me.live.red=z.object({enabled:z.boolean()}).parse(data).enabled;result={ok:true};
          }else if(input.action==='attack'){
            const target=z.object({target:z.string().uuid()}).parse(data).target;
            // 野外先可開紅（第 105 項）：雙方要身處同一個野外頻道
            const other=world.players[target];
            if(!me.live?.joined||!other?.live?.joined)throw new OnlineError(409,'對方未有參與同遊。');
            if(liveRoom(me.live.room).id!==liveRoom(other.live.room).id||!liveRoom(me.live.room).wild)throw new OnlineError(409,'雙方須身處同一個野外頻道，才可以出手。');
            if(me.busy||world.players[target].busy)throw new OnlineError(409,'其中一方仍在交戰。');
            if(this.repo.profile){const [a,b]=await Promise.all([this.repo.profile(user),this.repo.profile(target)]);if(!a||!b)throw new OnlineError(409,'尚未取得雙方本世人物，請重新保存配搭。');me.character=refreshedProfile(a,me.character);world.players[target].character=refreshedProfile(b,world.players[target].character);}
            result=startOnlineBattle(world,now,user,target,entropy,true);
          }else {
          if(input.action==='challenge' && this.repo.profile) {
            if(me.busy)throw new OnlineError(409,'交手仍在結算。');
            const profile=await this.repo.profile(user);
            if(!profile)throw new OnlineError(409,'尚未取得已保存的對戰配搭，請稍後再試。');
            me.character=refreshedProfile(profile,me.character);
            const opponent=selectOnlineOpponent(world,now,user,entropy.seed);
            const defense=await this.repo.profile(opponent.id);
            if(defense)opponent.character=refreshedProfile(defense,opponent.character);
          }
          result = applyOnlineCommand(world, now, user, input.action, command, entropy);
          }
          receipt = { user_id: user, request_id: command.requestId, input: signature, result };
        }
      }
      const battles = world.battles;
      // 完成戰報另表保存，世界只保留待結算場次，唔隨歷史戰鬥無限變大。
      world.battles = battles.filter(b => b.settledAt === null);
      world.revision = state.revision = expected + 1;
      if (!await this.repo.save(state, expected, battles, receipt)) continue;
      if (dueBattle) history = undefined; // 結算前讀取嘅舊戰報未有最新排名及賽季分數。
      if (input.action === 'leave' || input.action === 'logout' || input.action === 'titles') return { ok: true };
      if (input.action === 'huashan' || input.action === 'huashanJoin' || input.action === 'sijuePick') return huashanView(world, user, now);
      if (result !== undefined) return result;
      const [reports,confirmed]=await Promise.all([history ?? this.repo.history(user),this.repo.confirmed(user)]);
      return sharedSnapshot(world, user, now, reports, confirmed);
    }
    throw new OnlineError(503, '江湖消息繁忙，稍後可用同一指令重試。');
  }
}

/** 聊天室名帖戰力（同主畫面戰力同一公式）；舊角色資料唔齊就唔顯示 */
function peerPower(character: LifeCharacter): number | undefined {
  try {
    return combatRating({ character } as LifeGameState);
  } catch { return undefined; }
}

/** 只回傳自己戰報／收據及其他玩家可公開嘅身份與排名。 */
export function sharedSnapshot(world: OnlineWorld, user: string, now: number, battles: OnlineBattle[], confirmedRequests: string[]): OnlineSnapshot {
  const sijue = sijueHolders(world, now);
  return structuredClone({ serverNow: now, revision: world.revision, me: { ...world.players[user], rankOneEarned: world.players[user].rankOneEarned === true, topFourWon: holdsTopFour(world.players[user]) }, population: Object.keys(world.players).length, seasonBoard: seasonBoard(world, user, now), bandit: banditView(world, user, now), news: recentNews(world),
    peers: Object.values(world.players).sort((a, b) => a.rank - b.rank).map(p => ({ id: p.id, name: p.character.name, appearance: appearanceOf(p.character), titles: [...(sijue[p.id] ? [sijue[p.id]!] : []), ...((p.bullyUntil ?? 0) > now ? [BULLY_TITLE] : []), ...onlineTitleLabels(rankedCharacter(p)).filter(l => !SIJUE_LABELS.has(l))], live:p.live&&!p.wild?{...p.live,red:false}:p.live, sectId: p.character.sectId ?? null, tier: p.character.cultivation?.tier ?? 0, seasonTier: seasonTierIndex(p.season?.points ?? 0), power: peerPower(rankedCharacter(p)), rank: p.rank, online: p.onlineUntil > now, protectedUntil: p.protectedUntil, busy: p.busy })),
    liveBattles: world.battles.filter(b=>b.mode==='red').map(b=>({id:b.id,attacker:b.attacker,defender:b.defender,startedAt:b.startedAt,endsAt:b.endsAt,names:[b.characters[b.attacker].name,b.characters[b.defender].name]})),
    battles: [...world.battles.filter(b=>b.attacker===user||b.defender===user),...battles].filter((b,i,a)=>a.findIndex(x=>x.id===b.id)===i), confirmedRequests, params: { protectionMs: ONLINE_TEST.protectionMs, onlineSilverPerMinute: ONLINE_TEST.onlineSilverPerMinute, offlineSilverPerMinute: ONLINE_TEST.offlineSilverPerMinute, offlineCapMs: ONLINE_TEST.offlineCapMs },
  });
}
