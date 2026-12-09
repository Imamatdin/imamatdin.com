import { Priority } from '../types';
import type { Behavior } from '../types';
import { SURPRISE_LINES } from '../lines';
import { restingMood } from '../expressions';
import { createTimers, pickFresh } from './util';

const ALPHA = 0.04;
const WARMUP = 40;
const Z_GATE = 4;
const MIN_SPEED = 2.5; // px/ms
const COOLDOWN_MS = 25_000;
const SPEAK_CHANCE = 0.35;

/** Reacts when cursor speed exceeds its running EMA mean by Z_GATE std devs. */
export const surprise: Behavior = {
  id: 'surprise',
  setup({ api, on, reducedMotion }) {
    const timers = createTimers();
    let mean = 0;
    let variance = 0;
    let n = 0;
    let last: { x: number; y: number; t: number } | null = null;
    let lastFired = 0;

    const off = on('pointer', ({ x, y, overRobot }) => {
      const t = performance.now();
      const prev = last;
      last = { x, y, t };
      if (!prev || overRobot) return;
      const dt = t - prev.t;
      if (dt <= 0 || dt > 100) return;

      const speed = Math.hypot(x - prev.x, y - prev.y) / dt;
      const sd = Math.sqrt(variance) || 1e-3;
      const z = (speed - mean) / sd;

      const d = speed - mean;
      mean += ALPHA * d;
      variance = (1 - ALPHA) * (variance + ALPHA * d * d);
      n += 1;
      if (n < WARMUP || z < Z_GATE || speed < MIN_SPEED) return;

      const s = api.getState();
      const now = Date.now();
      if (now - lastFired < COOLDOWN_MS) return;
      if (s.asleep || s.dnd || s.quiet || s.game.status !== 'off' || s.trayOpen) return;
      lastFired = now;

      api.setWeather({ valence: s.weather.valence - 0.04, energy: s.weather.energy + 0.2 });
      api.emote([{ mood: 'surprised', ms: 650 }]).then(() => {
        const cur = api.getState();
        if (!cur.bubble.visible && cur.mood === 'surprised') api.setMood(restingMood(cur.weather));
      });
      if (!reducedMotion()) api.nudge(x < window.innerWidth / 2 ? 6 : -6);
      if (Math.random() < SPEAK_CHANCE) {
        const line = pickFresh(SURPRISE_LINES);
        if (line) timers.later(() => api.speak(line, { priority: Priority.Idle, holdMs: 4000 }), 300);
      }
    });

    return () => {
      off();
      timers.clearAll();
    };
  },
};
