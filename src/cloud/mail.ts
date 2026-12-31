import { cloudConfigured, cloudRealtimeClient, ensureIdentity } from './cloud';

export type Letter = {
  id: string; title: string; body: string; jade: number; sent: string; expires: string;
  read: boolean; claimed: boolean; personal: boolean; expired: boolean;
};
export type Dispatch = Pick<Letter, 'id'|'title'|'body'|'jade'|'sent'|'expires'> & {
  recipient: string|null; withdrawn: string|null; claims: number;
};
export type Inbox = { uid: string; gm: boolean; letters: Letter[]; total: number; audit: Dispatch[] | null };
export type Recipient = { uid: string; name: string };
export type Action = 'list'|'read'|'claim'|'all'|'lookup'|'send'|'audit'|'withdraw';
export const claimable = (l: Letter) => !l.expired && !l.claimed && l.jade > 0;
export const pendingLetter = (l: Letter) => !l.expired && (!l.read || claimable(l));
export const notice = (l: Letter) => !l.personal && l.jade === 0 && !l.expired;

export async function post(action: 'lookup', id: string): Promise<Recipient|null>;
export async function post(action?: Exclude<Action,'lookup'>, id?: string, form?: object): Promise<Inbox>;
export async function post(action: Action = 'list', id?: string, form?: object) {
  if (!cloudConfigured()) throw new Error('offline');
  const user = await ensureIdentity();
  if (!user) throw new Error('offline');
  const client = await cloudRealtimeClient();
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    const { data, error } = await client.rpc('wy_mail', {
      p_action: action, p_id: id ?? null, p_form: form ?? {},
    }).abortSignal(controller.signal);
    if (error || (await client.auth.getSession()).data.session?.user.id !== user.userId) throw new Error('mail');
    if (action === 'lookup') return data as Recipient|null;
    if (data?.uid !== user.userId || !Array.isArray(data.letters) || !Number.isSafeInteger(data.total)) throw new Error('mail');
    return data as Inbox;
  } finally { window.clearTimeout(timeout); }
}
