import { expect, it } from 'vitest';
import { unseenNews } from '../src/online/newsFeed';

const n = (seq: number, who?: string[]) => ({ seq, at: seq, kind: 'duel' as const, text: `第${seq}條`, who });

it('test_news_first_view_只顯示最近三條_之後按高水位', () => {
  const list = [1, 2, 3, 4, 5].map(i => n(i));
  expect(unseenNews(list, null, 'me').map(x => x.seq)).toEqual([3, 4, 5]);
  expect(unseenNews(list, 4, 'me').map(x => x.seq)).toEqual([5]);
  expect(unseenNews(list, 5, 'me')).toEqual([]);
});

it('test_news_mine_涉及自己嘅快報標記', () => {
  expect(unseenNews([n(1, ['me', 'x'])], 0, 'me')[0]!.mine).toBe(true);
  expect(unseenNews([n(1, ['x'])], 0, 'me')[0]!.mine).toBe(false);
});
