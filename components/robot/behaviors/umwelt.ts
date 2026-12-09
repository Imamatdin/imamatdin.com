import { Priority } from '../types';
import type { Behavior } from '../types';
import { MODE_LINES } from '../lines';
import { createTimers, pickFresh } from './util';

/** How the light of its world moves its energy. */
const MODE_ENERGY: Record<string, number> = { noon: 0.15, candle: 0, night: -0.2 };

/**
 * Umwelt: the site is the robot's world, not a page it sits on top of. The
 * noon / candle / night switch is its sky — changing it is weather it can
 * feel, so it reacts and its energy shifts. Watches <html data-mode> so it
 * stays decoupled from the toggle component.
 */
export const umwelt: Behavior = {
  id: 'umwelt',
  setup({ api }) {
    const timers = createTimers();
    const root = document.documentElement;
    let last = root.getAttribute('data-mode');

    const observer = new MutationObserver(() => {
      const mode = root.getAttribute('data-mode');
      if (!mode || mode === last) return;
      last = mode;

      const w = api.getState().weather;
      api.setWeather({ valence: w.valence, energy: w.energy + (MODE_ENERGY[mode] ?? 0) });

      const pool = MODE_LINES[mode];
      const line = pool ? pickFresh(pool) : null;
      if (line) timers.later(() => api.speak(line, { priority: Priority.Reaction, holdMs: 4500 }), 500);
    });
    observer.observe(root, { attributes: true, attributeFilter: ['data-mode'] });

    return () => {
      observer.disconnect();
      timers.clearAll();
    };
  },
};
