// QA 專用：幫會假資料（唔連伺服器）
import { guildCoGoals, guildCoContribution } from '../../../data/redesign/guildTestParams';
const ME = '00000000-0000-4000-8000-000000000001';
const msgs = [{ id: '1', seq: 1, sender: 'x', recipient: null, name: '蘇晚晴', body: '今晚戌時一齊打山賊。', created_at: new Date(Date.now() - 300000).toISOString() }];
let co = { day: 1, points: 40, by: ['a', 'b'] as string[] };
export async function organizationRequest<T>(action: string, data: any = {}): Promise<T> {
  if (action === 'messages') return { messages: msgs, blocked: [] } as T;
  if (action === 'send') { msgs.push({ id: String(msgs.length + 1), seq: msgs.length + 1, sender: ME, recipient: null, name: '高秋水', body: data.body, created_at: new Date().toISOString() }); return { ok: true } as T; }
  if (action === 'cultivate') { co.by.push(ME); co.points += guildCoContribution(11); return { points: co.points } as T; }
  const members = 3;
  return { revision: 1, serverNow: Date.now(), me: { id: ME, guildId: 'g1', name: '高秋水', role: 'leader' }, guild: { id: 'g1', name: '千燈聚義堂', intro: '守望相助。', notice: '今晚戌時山道集合，一齊圍剿響馬。', level: 1, materials: 20, leader: ME, createdAt: 0, log: [] },
    capacity: 20, attackRemaining: 5, members: [], applications: [], application: null, guilds: [], cities: [], reports: [],
    co: { day: co.day, points: co.points, goals: guildCoGoals(members), mine: co.by.includes(ME), count: co.by.length } } as T;
}
