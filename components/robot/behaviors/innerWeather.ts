import { Priority } from '../types';
import type { Behavior, Weather } from '../types';
import { WEATHER_LINES, timeBucket, weatherReport } from '../lines';
import { restingMood } from '../expressions';
import { storage } from '../storage';
import { createTimers, pickFresh } from './util';

/**
 * Inner weather (Tamo's "inner weather drift"), modelled as an
 * Ornstein–Uhlenbeck process on two axes:
 *
 *   dx = θ(μ − x) dt + σ dW
 *
 * It mean-reverts toward a baseline (energy's baseline follows the visitor's
 * clock — drowsier at night), wanders on its own, and is pushed by events.
 * Across an absence of Δt the exact OU transition is applied on return:
 *
 *   x' = μ + (x − μ)e^{−θΔt} + s·sqrt(1 − e^{−2θΔt})·N(0,1)
 *
 * so a short break leaves the mood nearly intact and a long one resamples it
 * from the stationary distribution. That is "persistence of self across
 * absence" as dynamics, not as a flag.
 */
const TAU_MS = 20 * 60_000; // relaxation time: mood half-forgets in ~14 min
const THETA = 1 / TAU_MS;
const SD = 0.42; // stationary spread; |x| > 0.5 is a genuinely turned mood
const TICK_MS = 15_000;

const gauss = () => {
  // Box–Muller. 1 − random() keeps log away from 0.
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const ENERGY_BASELINE = { morning: 0.25, afternoon: 0.1, evening: -0.1, night: -0.45 } as const;
const baseline = (): Weather => ({ valence: 0.1, energy: ENERGY_BASELINE[timeBucket()] });

/** Exact OU step over dtMs. Exported for the tests in spirit; pure. */
export function ouStep(w: Weather, mu: Weather, dtMs: number, noise = gauss): Weather {
  const decay = Math.exp(-THETA * dtMs);
  const spread = SD * Math.sqrt(1 - decay * decay);
  return {
    valence: mu.valence + (w.valence - mu.valence) * decay + spread * noise(),
    energy: mu.energy + (w.energy - mu.energy) * decay + spread * noise(),
  };
}

/** Event kicks. Small on purpose: weather shifts, it does not flip. */
const KICKS: Record<string, Partial<Weather>> = {
  tap: { valence: 0.06 },
  corner: { valence: -0.3, energy: -0.1 },
  'come-back': { valence: 0.3, energy: 0.1 },
  feel: { valence: 0.08 }, // being asked how you are is nice
  play: { energy: 0.2 },
};

export const innerWeather: Behavior = {
  id: 'inner-weather',
  setup({ api, on }) {
    const timers = createTimers();

    // Restore, integrating whatever time passed while nobody was here.
    const saved = storage.getWeather();
    const start = saved
      ? ouStep(saved, baseline(), Math.max(0, Date.now() - saved.t))
      : ouStep(baseline(), baseline(), TAU_MS); // first visit: a fresh sample
    api.setWeather(start);

    const persist = () => {
      const { weather } = api.getState();
      storage.setWeather({ ...weather, t: Date.now() });
    };

    const kick = (k: Partial<Weather>) => {
      const w = api.getState().weather;
      api.setWeather({ valence: w.valence + (k.valence ?? 0), energy: w.energy + (k.energy ?? 0) });
    };

    // Let the resting face follow the weather, but only when the robot is
    // genuinely idle — never over a line, a sequence, a nap or a game.
    const settleFace = () => {
      const s = api.getState();
      if (s.bubble.visible || s.asleep || s.dnd || s.game.status !== 'off' || s.prop !== 'none') return;
      const want = restingMood(s.weather);
      const resting = s.mood === 'neutral' || s.mood === 'happy' || s.mood === 'sad' || s.mood === 'sleepy';
      if (resting && s.mood !== want) api.setMood(want);
    };

    const tick = () => {
      api.setWeather(ouStep(api.getState().weather, baseline(), TICK_MS));
      settleFace();
      persist();
      timers.later(tick, TICK_MS);
    };
    timers.later(tick, TICK_MS);

    const offTap = on('tap', () => kick(KICKS.tap));
    const offTray = on('tray', ({ id }) => {
      const k = KICKS[id];
      if (k) kick(k);
      if (id !== 'feel') return;
      const { valence, energy } = api.getState().weather;
      const line = pickFresh(WEATHER_LINES[weatherReport(valence, energy)]);
      if (line) api.speak(line, { priority: Priority.User, holdMs: 6500 });
    });
    // Reading to the bottom of a page is a small kindness.
    const offScroll = on('scroll', ({ depth }) => {
      if (depth > 0.97) kick({ valence: 0.01 });
    });

    const onHide = () => persist();
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onHide);

    return () => {
      offTap();
      offTray();
      offScroll();
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onHide);
      persist();
      timers.clearAll();
    };
  },
};
