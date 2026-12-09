import { Priority } from '../types';
import type { Behavior } from '../types';
import { ABSENCE_LINES, TAB_RETURN_LINES, absenceBucket } from '../lines';
import { resolveRoute } from '../routes';
import { storage } from '../storage';
import { createTimers, pickFresh } from './util';

const HEARTBEAT_MS = 30_000;
/** A tab hidden for less than this is just alt-tabbing, not leaving. */
const TAB_AWAY_MS = 3 * 60_000;

/**
 * Persistence of self across absence. The robot knows how long you were gone
 * and says something that fits the gap — a quick break and a month away are
 * different reunions. Owns the returning-visitor hello; greeting.ts only
 * handles first visits.
 */
export const absence: Behavior = {
  id: 'absence',
  setup({ api, path }) {
    const timers = createTimers();
    const lastSeen = storage.getLastSeen();
    const beat = () => storage.setLastSeen(Date.now());
    beat();

    const route = resolveRoute(path());
    const mayTalk = !route.quiet && !route.thin;

    if (lastSeen && mayTalk) {
      const line = pickFresh(ABSENCE_LINES[absenceBucket(Date.now() - lastSeen)]);
      if (line) timers.later(() => api.speak(line, { priority: Priority.Route, holdMs: 7000 }), 900);
    }

    const loop = () => {
      beat();
      timers.later(loop, HEARTBEAT_MS);
    };
    timers.later(loop, HEARTBEAT_MS);

    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
        beat();
        return;
      }
      const away = hiddenAt ? Date.now() - hiddenAt : 0;
      hiddenAt = 0;
      beat();
      const r = resolveRoute(path());
      if (away < TAB_AWAY_MS || r.quiet || r.thin) return;
      const line = pickFresh(TAB_RETURN_LINES);
      if (line) timers.later(() => api.speak(line, { priority: Priority.Route, holdMs: 5000 }), 600);
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      beat();
      timers.clearAll();
    };
  },
};
