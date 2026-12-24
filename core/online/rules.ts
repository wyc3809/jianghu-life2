import { accrueWild, isBully, markBully, plunder } from './wild';
import { topFour } from './rankTitles';
import type { OnlinePlayer, OnlineWorld } from '@interfaces/online';
import { ONLINE_TEST } from '@data/redesign/onlineTestParams';
import { WILD_SILVER_MUL, liveRoom } from '@data/redesign/liveRoomParams';
import { addEnemy, applySeasonPoints, ensureSeason, seasonDelta, seasonTierIndex } from './season';
import { pushNews } from './news';
import { SEASON_TIERS } from '@data/redesign/seasonParams';
import { economyDay } from '@core/life/accountEconomy';
import { ONLINE_ATTACK_WIN_JADE, ONLINE_DEFEND_WIN_JADE, ONLINE_DAILY_WIN_LIMIT } from '@data/redesign/martialEconomyParams';

/** 只讀伺服器當日獎勵進度，不因展示而重置或回撥台帳。 */
export function onlineJadeProgress(player:OnlinePlayer,now:number):{attackWins:number;defendWins:number} {
  const d=player.jadeDay;
  return d?.day===economyDay(now)?{attackWins:d.attackWins,defendWins:d.defendWins}:{attackWins:0,defendWins:0};
}

/** 按伺服器在線租約積分收益；跨多次讀取仍保留48小時離線累積上限。 */
export function accrueOnlineRewards(p: OnlinePlayer, now: number): void {
  if (now <= p.rewardAt) return;
  const onlineMs = Math.max(0, Math.min(now, p.onlineUntil) - p.rewardAt);
  const offlineMs = now - p.rewardAt - onlineMs;
  accrueWild(p,onlineMs,offlineMs,now);
  const allowed = Math.min(offlineMs, Math.max(0, ONLINE_TEST.offlineCapMs - p.offlineAccruedMs));
  // 同遊身處野外頻道：在線銀兩 ×WILD_SILVER_MUL（2026-11-30 第 105 項）；離線部分照舊
  const wildMul = p.live?.joined && liveRoom(p.live.room).wild ? WILD_SILVER_MUL : 1;
  p.onlineRemainder += onlineMs * ONLINE_TEST.onlineSilverPerMinute * wildMul;
  p.offlineRemainder += allowed * ONLINE_TEST.offlineSilverPerMinute;
  p.pendingOnline += Math.floor(p.onlineRemainder / 60_000);
  p.pendingOffline += Math.floor(p.offlineRemainder / 60_000);
  p.onlineRemainder %= 60_000;
  p.offlineRemainder %= 60_000;
  p.offlineAccruedMs += offlineMs;
  p.rewardAt = now;
}

/** 逾期戰鬥只結算一次；較低名次勝出先交換，唔改人生血量／內力或傷勢。 */
export function settleOnlineWorld(world: OnlineWorld, now: number): void {

  for (const battle of world.battles) {
    if (battle.settledAt !== null || battle.endsAt > now) continue;
    if (battle.winner) {
      const loserId = battle.winner === battle.attacker ? battle.defender : battle.attacker;
      const winner = world.players[battle.winner], loser = world.players[loserId];
      if (winner.rank > loser.rank) [winner.rank, loser.rank] = [loser.rank, winner.rank];
      if (topFour(winner.rank)) winner.topFourWon = true;
      if (!topFour(loser.rank)) loser.topFourWon = false;
      if (winner.rank === 1) winner.rankOneEarned = true;
      loser.protectedUntil = Math.max(loser.protectedUntil,battle.endsAt + ONLINE_TEST.protectionMs);
      if (battle.mode==='red'&&!battle.revenge) {
        accrueOnlineRewards(loser,battle.endsAt);
        plunder(world,winner,loser,battle.endsAt);
      }
      // 賽季段位（第 104 項第二期）：按結算時段位計分；復仇贏分 ×1.5
      ensureSeason(winner, battle.endsAt); ensureSeason(loser, battle.endsAt);
      const wt = seasonTierIndex(winner.season!.points), lt = seasonTierIndex(loser.season!.points);
      const revengeWin = Boolean(battle.revenge) && battle.winner === battle.attacker;
      battle.seasonDelta = {
        [winner.id]: applySeasonPoints(winner, seasonDelta(wt, lt, true, revengeWin)),
        [loser.id]: applySeasonPoints(loser, seasonDelta(lt, wt, false)),
      };
      // 江湖快報：同遊交手、復仇、晉段
      const wn = winner.character.name, ln = loser.character.name;
      const shadow = loser.onlineUntil <= battle.startedAt ? '（影子應戰）' : '';
      if (revengeWin) pushNews(world, battle.endsAt, 'revenge', `${wn}向${ln}復仇得手。`, [winner.id, loser.id]);
      else if (battle.mode === 'red') pushNews(world, battle.endsAt, 'duel', `${wn}在${liveRoom(winner.live?.room).name}擊敗${ln}${shadow}。`, [winner.id, loser.id]);
      const nt = seasonTierIndex(winner.season!.points);
      if (nt > wt) pushNews(world, battle.endsAt, 'season', `${wn}晉升「${SEASON_TIERS[nt]!.name}」。`, [winner.id]);
      // 守方輸咗：攻方入仇敵名單 24 小時
      if (battle.winner === battle.attacker) addEnemy(loser, winner, battle.endsAt);
      if(battle.mode!=='red') {
      const day = economyDay(battle.endsAt);
      if(!winner.jadeDay || day>winner.jadeDay.day)winner.jadeDay={day,attackWins:0,defendWins:0,opponents:[]};
      const d=winner.jadeDay,role=battle.winner===battle.attacker?'attackWins':'defendWins';
      // 恃強凌弱：冇玉石，記惡名
      const bully = isBully(winner, loser);
      if (bully) markBully(winner, battle.endsAt);
      if(!bully && d.day===day && d[role]<ONLINE_DAILY_WIN_LIMIT && !d.opponents.includes(loserId)) {
        const jade=role==='attackWins'?ONLINE_ATTACK_WIN_JADE:ONLINE_DEFEND_WIN_JADE;
        d[role]++;d.opponents.push(loserId);winner.jadeEarnedTotal=(winner.jadeEarnedTotal??0)+jade;
        battle.jadeAwards={ [winner.id]:jade };
      }
      }
    }
    for (const id of [battle.attacker, battle.defender]) {
      if (world.players[id].busy === battle.id) world.players[id].busy = null;
    }
    battle.after = { [battle.attacker]: world.players[battle.attacker].rank, [battle.defender]: world.players[battle.defender].rank };
    battle.settledAt = battle.endsAt;
  }
  for (const p of Object.values(world.players)) { accrueOnlineRewards(p, now); ensureSeason(p, now); }
}
