import type { OnlineSnapshot } from './online';
import type { CombatReplay, LifeCharacter } from './lifeEngine';
export interface LiveMessage {feast?:{left:number;drank:boolean}|null;id:string;seq:number;sender:string;recipient:string|null;/** 頻道（null＝江湖公頻） */room?:string|null;name:string;body:string;created_at:string}
export interface LiveMessages {messages:LiveMessage[];blocked:string[]}
export interface LiveWatch {id:string;startedAt:number;endsAt:number;serverNow:number;replay:CombatReplay;look:{sectId:string|null;weaponId:string|null};
 /** 以下由 2026-12-20 起提供；舊伺服器冇就由名冊推算 */
 attacker?:string;defender?:string;winner?:string|null;seasonDelta?:Record<string,number>;jadeAwards?:Record<string,number>;characters?:Record<string,LifeCharacter>}

/** 同一已驗身份請求，一併補讀名冊與目前頻道。 */
export interface LiveView {snapshot:OnlineSnapshot;chat:LiveMessages}
