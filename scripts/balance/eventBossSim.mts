/**
 * 事件強敵／首領同世界首領勝率：讀 pacingSim 嘅角色快照逐個打 30 場。
 * 先行：DUMP_PATH=<dir>/dump/s DUMP_DAY=1,3,7,14,30,60 PROFILE=light|normal|heavy npx vite-node scripts/balance/pacingSim.mts
 * 再行：SP=<dir> npx vite-node scripts/balance/eventBossSim.mts（另加 <dir>/fx-wb.json 真存檔）
 */
import fs from 'fs';
import { migrateLifeState } from '../../core/life/gameState';
import { startCombat } from '../../core/life/combat';
import { runAutoCombat } from '../../core/life/autoCombat';
import { simulateWorldBossFight } from '../../core/life/worldBoss';
const S=process.env.SP!;const rows:[string,any][]=[];
for(const p of ['light','normal','heavy'])for(const d of [1,3,7,14,30,60])rows.push([p+d,migrateLifeState(JSON.parse(fs.readFileSync(`${S}/dump/s-${p}-${d}.json`,'utf8')))]);
if(fs.existsSync(`${S}/fx-wb.json`)){const j=JSON.parse(fs.readFileSync(`${S}/fx-wb.json`,'utf8'));j.pendingCombat=null;rows.push(['真檔',migrateLifeState(j)]);}
const names=['山賊','頭陀','刺客','黑衣刀客','赤練娘'];
for(const [n,s] of rows){const o:string[]=[];for(const p of ['weak','normal','strong','boss'] as const){let w=0,r=0;for(let i=0;i<30;i++){const q=structuredClone(s);q.pendingCombat=null;(q as any).rngState=String(i*7919+13);startCombat(q,{source:'event',title:'x',foeName:names[i%5]!,foePower:p,rewardOnWin:{},rewardOnLose:{}});const x=runAutoCombat(q);r+=x!.rounds.length;if(x&&(x.outcome==='won'||x.outcome==='resolve'))w++;}o.push(`${p} ${Math.round(w/.3)}% ${(r/30).toFixed(1)}回`);}
const wb=[0,1,2,3].map(k=>simulateWorldBossFight(s,k,5+k));console.log(n,'t'+s.character.cultivation.tier,o.join(' | '),'WB',wb.map(x=>x.ratio.toFixed(2)+(x.heroDown?'倒':'')).join(' '));}
