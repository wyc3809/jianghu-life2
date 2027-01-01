import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { InkBriefStory } from '../src/components/ink/InkBriefStory';

describe('宣紙結算重點', () => {
  const text = '悟得「驚雷刀」。戰利品：「月牙彎刀」。他說「保重」。';
  it('test_result_highlight_rewards_preserves_prose', () => {
    const html = renderToStaticMarkup(createElement(InkBriefStory, { paragraphs: [text] }));
    expect(html).toContain('悟得「<strong>驚雷刀</strong>」。戰利品：「<strong>月牙彎刀</strong>」。他說「保重」。');
    expect(html.replace(/<[^>]+>/g, '')).toBe(text);
  });
  it('test_event_body_no_reward_emphasis', () => {
    const html = renderToStaticMarkup(createElement(InkBriefStory, { paragraphs: [text], event: true }));
    expect(html).toContain(text);
    expect(html).not.toContain('<strong>');
  });
});
