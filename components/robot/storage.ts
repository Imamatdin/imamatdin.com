/**
 * SSR-safe persistence. Every access is guarded twice: once for the server
 * (no window) and once with try/catch, because Safari in private mode throws
 * on getItem rather than returning null.
 */

type Store = 'localStorage' | 'sessionStorage';

const read = (key: string, store: Store): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window[store].getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string, store: Store): void => {
  if (typeof window === 'undefined') return;
  try {
    window[store].setItem(key, value);
  } catch {
    /* quota exceeded or storage disabled — the robot degrades, nothing breaks */
  }
};

const KEYS = {
  visited: 'robot:visited',
  quiet: 'robot:quiet',
  dnd: 'robot:dnd',
  routes: 'robot:routes',
  spoken: 'robot:spoken',
  dj: 'robot:dj-seen',
  weather: 'robot:weather',
  lastSeen: 'robot:last-seen',
  traces: 'robot:traces',
} as const;

/** A set persisted as a JSON array, tolerant of anything else being in there. */
function readSet(key: string, store: Store): string[] {
  const raw = read(key, store);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function addToSet(key: string, value: string, store: Store, cap = 200): void {
  const set = readSet(key, store);
  if (set.includes(value)) return;
  set.push(value);
  // Bounded so a long session can't grow storage without limit.
  write(key, JSON.stringify(set.slice(-cap)), store);
}

export interface StoredWeather {
  valence: number;
  energy: number;
  /** ms epoch of the last write, so absence can be integrated on return. */
  t: number;
}

/** One page's memory trace: stability in hours, last reinforced at t (ms). */
export interface Trace {
  s: number;
  t: number;
}

function readJson<T>(key: string, fallback: T): T {
  const raw = read(key, 'localStorage');
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

export const storage = {
  hasVisited: () => read(KEYS.visited, 'localStorage') === '1',
  markVisited: () => write(KEYS.visited, '1', 'localStorage'),

  isQuiet: () => read(KEYS.quiet, 'localStorage') === '1',
  setQuiet: (on: boolean) => write(KEYS.quiet, on ? '1' : '0', 'localStorage'),

  isDnd: () => read(KEYS.dnd, 'localStorage') === '1',
  setDnd: (on: boolean) => write(KEYS.dnd, on ? '1' : '0', 'localStorage'),

  hasSeenDj: () => read(KEYS.dj, 'sessionStorage') === '1',
  markDjSeen: () => write(KEYS.dj, '1', 'sessionStorage'),

  /** Once-per-route-per-session bookkeeping for route comments. */
  hasSeenRoute: (path: string) => readSet(KEYS.routes, 'sessionStorage').includes(path),
  markRouteSeen: (path: string) => addToSet(KEYS.routes, path, 'sessionStorage'),

  /** Stops the robot repeating itself within a session. */
  hasSaid: (text: string) => readSet(KEYS.spoken, 'sessionStorage').includes(text),
  markSaid: (text: string) => addToSet(KEYS.spoken, text, 'sessionStorage'),
  forgetSaid: () => write(KEYS.spoken, '[]', 'sessionStorage'),

  /** Validated on read: localStorage is visitor-editable, never trust its shape. */
  getWeather: (): StoredWeather | null => {
    const w = readJson<Partial<StoredWeather> | null>(KEYS.weather, null);
    if (!w || !finite(w.valence) || !finite(w.energy) || !finite(w.t)) return null;
    return { valence: w.valence, energy: w.energy, t: w.t };
  },
  setWeather: (w: StoredWeather) => write(KEYS.weather, JSON.stringify(w), 'localStorage'),

  getLastSeen: (): number | null => {
    const n = Number(read(KEYS.lastSeen, 'localStorage'));
    return Number.isFinite(n) && n > 0 ? n : null;
  },
  setLastSeen: (t: number) => write(KEYS.lastSeen, String(t), 'localStorage'),

  getTraces: (): Record<string, Trace> => {
    const all = readJson<Record<string, Partial<Trace>>>(KEYS.traces, {});
    const clean: Record<string, Trace> = {};
    for (const [path, tr] of Object.entries(all)) {
      if (tr && finite(tr.s) && finite(tr.t) && tr.s > 0) clean[path] = { s: tr.s, t: tr.t };
    }
    return clean;
  },
  setTraces: (traces: Record<string, Trace>) => {
    // Keep the most recently reinforced pages only, so storage stays bounded.
    const kept = Object.entries(traces)
      .sort((a, b) => b[1].t - a[1].t)
      .slice(0, 60);
    write(KEYS.traces, JSON.stringify(Object.fromEntries(kept)), 'localStorage');
  },
};
