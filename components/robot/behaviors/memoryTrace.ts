import { Priority } from '../types';
import type { Behavior } from '../types';
import { FAMILIAR_LINES } from '../lines';
import { resolveRoute } from '../routes';
import { storage } from '../storage';
import type { Trace } from '../storage';
import { createTimers, pickFresh } from './util';

const HOUR = 3_600_000;
const S0_HOURS = 6;
const MIN_GAP_MS = 10 * 60_000;
const SPEAK_CHANCE = 0.6;

/** Retention R = e^{−Δt/S}. Each revisit multiplies S by 1 + 2.5(1 − R). */
export function rehearse(prev: Trace | undefined, now: number): { trace: Trace; retention: number | null } {
  if (!prev) return { trace: { s: S0_HOURS, t: now }, retention: null };
  const retention = Math.exp(-(now - prev.t) / HOUR / prev.s);
  const gain = 1 + 2.5 * (1 - retention);
  return { trace: { s: Math.min(prev.s * gain, 24 * 365), t: now }, retention };
}

const keyFor = (raw: string) => raw.split(/[?#]/)[0] || '/';

export const memoryTrace: Behavior = {
  id: 'memory-trace',
  setup({ api, on, path }) {
    const timers = createTimers();

    const visit = (raw: string) => {
      const key = keyFor(raw);
      const traces = storage.getTraces();
      const prev = traces[key];
      const now = Date.now();
      if (prev && now - prev.t < MIN_GAP_MS) return;

      const { trace, retention } = rehearse(prev, now);
      traces[key] = trace;
      storage.setTraces(traces);

      const route = resolveRoute(key);
      if (retention === null || route.quiet || route.thin) return;
      if (Math.random() > SPEAK_CHANCE) return;

      const pool =
        retention > 0.6 ? FAMILIAR_LINES.strong : retention > 0.2 ? FAMILIAR_LINES.fading : FAMILIAR_LINES.lost;
      const line = pickFresh(pool);
      if (line) timers.later(() => api.speak(line, { priority: Priority.Idle, holdMs: 5500 }), 3500);
    };

    visit(path());
    const off = on('route', ({ path: p }) => visit(p));

    return () => {
      off();
      timers.clearAll();
    };
  },
};
