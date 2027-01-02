import { expect, it } from 'vitest';
import { startMonth } from '../core/life/eventEngine';
import { initRng } from '../core/random';
import { performPracticeAction } from '../core/life/actions';
import { createNewLife } from '../core/life/gameState';
import { lifeGameStateSchema } from '../interfaces/lifeEngine';
import { pillsLeft, takeRecoveryPill } from '../core/life/recoveryPill';
import { ACTION_POINT_FULL_SECONDS, minutesToNextMonth, tickActionPoints } from '../core/life/actionPoints';

const before = Date.parse('2026-12-13T03:59:59+08:00');

it('香港凌晨四時補滿兩顆，翻月、讀檔、連按、校慢時鐘唔會多派', () => {
  initRng(332);
  const s = createNewLife(332);
  expect(takeRecoveryPill(s,before)).toBe(false);
  expect(pillsLeft(s,before)).toBe(2);
  s.character.actionPoints=4;
  expect(minutesToNextMonth(s)).toBe(3);
  expect(takeRecoveryPill(s,before)).toBe(true);
  expect(s.character.actionPoints).toBe(100);
  expect(takeRecoveryPill(s,before)).toBe(false);
  s.month=7;
  const loaded=lifeGameStateSchema.parse(JSON.parse(JSON.stringify(s)));
  expect(pillsLeft(loaded,before)).toBe(1);
  loaded.character.actionPoints=0;
  expect(takeRecoveryPill(loaded,before)).toBe(true);
  loaded.character.actionPoints=0;
  expect(takeRecoveryPill(loaded,before)).toBe(false);
  expect(pillsLeft(loaded,before-86400000)).toBe(0);
  expect(pillsLeft(loaded,before+1000)).toBe(2);
  expect(takeRecoveryPill(loaded,before+1000)).toBe(true);
});

it('服丹唔結算待決事件，亦唔改年月同氣血', () => {
  initRng(5);
  const s=createNewLife(5);
  for (let i = 0; i < 36 && !s.pending; i++) startMonth(s);
  expect(s.pending).toBeTruthy();
  s.character.actionPoints=0;
  const snapshot=structuredClone(s);
  expect(takeRecoveryPill(s,before)).toBe(true);
  expect(s.pending).toEqual(snapshot.pending);
  expect(s.month).toBe(snapshot.month);
  expect(s.character.health).toBe(snapshot.character.health);
  s.character.alive=false;
  s.character.actionPoints=0;
  expect(takeRecoveryPill(s,before)).toBe(false);
});

it('疲勞度四小時完全回復，修煉唔扣氣力', () => {
  const s=createNewLife(7);
  s.character.actionPoints=0;
  tickActionPoints(s,ACTION_POINT_FULL_SECONDS/2);
  expect(s.character.actionPoints).toBeCloseTo(50);
  tickActionPoints(s,ACTION_POINT_FULL_SECONDS);
  expect(s.character.actionPoints).toBe(100);
  expect(ACTION_POINT_FULL_SECONDS).toBe(4*3600);
  s.character.money=1e6;
  performPracticeAction(s,'train_martial');
  expect(s.character.actionPoints).toBe(100);
});
