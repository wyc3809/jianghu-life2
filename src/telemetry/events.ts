/** 輕量漏斗埋點：留喺記憶體；新手步驟另交 collector 匿名計數（唔送 props） */
import { recordStep, type Step } from './collector';

export type TelemetryEvent =
  | 'life_create'
  | 'life_resume'
  | 'month_advance'
  | 'spar_stage_clear'
  | 'choice_made'
  | 'combat_start'
  | 'combat_end'
  | 'online_enter'
  | 'life_death'
  | 'life_reincarnate'
  | 'life_end_no_heir'
  | 'coach_dismiss'
  | 'audio_mute_toggle'
  | 'a11y_text_scale'
  | 'a11y_reduce_motion'
  | 'cultivation_offline_gain'
  | 'cultivation_breakthrough';

function stepOf(name: TelemetryEvent, props?: Record<string, string | number | boolean>): Step | null {
  switch (name) {
    case 'life_create': return 'create';
    case 'month_advance': return 'month';
    case 'choice_made': return 'choice';
    case 'life_death': return 'death';
    case 'coach_dismiss': return 'guide_skip';
    case 'cultivation_breakthrough': return props?.success ? 'breakthrough' : null;
    case 'online_enter': return 'online';
    case 'spar_stage_clear': return props?.stage === 10 ? 'stage10' : props?.stage === 20 ? 'stage20' : props?.stage === 40 ? 'stage40' : null;
    default: return null;
  }
}

const buffer: Array<{ name: TelemetryEvent; props?: Record<string, string | number | boolean>; t: number }> =
  [];

export function track(
  name: TelemetryEvent,
  props?: Record<string, string | number | boolean>,
): void {
  buffer.push({ name, props, t: Date.now() });
  const step = stepOf(name, props);
  if (step) recordStep(step);
  if (typeof window !== 'undefined') {
    const w = window as unknown as { __jianghuTelemetry?: typeof buffer };
    w.__jianghuTelemetry = buffer;
    try {
      const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      gtag?.('event', name, props ?? {});
    } catch {
      /* ignore */
    }
  }
}

export function telemetryBuffer() {
  return buffer.slice();
}
