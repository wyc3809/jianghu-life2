import {expect,it} from 'vitest';
import {claimable, pendingLetter, notice, type Letter} from '../src/cloud/mail';
import {receiveOnlineJade} from '../core/life/accountEconomy';
import type {AncestryMeta} from '../interfaces/ancestry';

const letter:Letter = {id:'1',title:'信',body:'內文',sent:'',expires:'',jade:200,read:false,claimed:false,expired:false,personal:false};
it('keeps the dot after reading until the player collects the gift',()=>{
  expect(pendingLetter({...letter,read:true})).toBe(true);
  expect(pendingLetter({...letter,read:true,claimed:true})).toBe(false);
  expect(claimable({...letter,expired:true})).toBe(false);
  expect(pendingLetter({...letter,expired:true})).toBe(false);
});
it('only publishes unexpired global text to the title page',()=>{
  const bulletin={...letter,jade:0};
  expect(notice(bulletin)).toBe(true);
  expect(notice(letter)).toBe(false);
  expect(notice({...bulletin,personal:true})).toBe(false);
  expect(notice({...bulletin,expired:true})).toBe(false);
});
it('reconciles mail totals independently from multiplayer and paid jade',()=>{
  const m={economy:{onlineCredited:{'public:test':300}},jade:{free:30,paidTest:80}} as unknown as AncestryMeta;
  expect(receiveOnlineJade(m,'mail:test',200)).toBe(200);
  const restored=JSON.parse(JSON.stringify(m));
  expect(receiveOnlineJade(restored,'mail:test',200)).toBe(0);
  expect(receiveOnlineJade(restored,'mail:test',150)).toBe(0);
  expect(receiveOnlineJade(restored,'mail:test',230)).toBe(30);
  expect(restored.jade).toEqual({free:260,paidTest:80});
});
