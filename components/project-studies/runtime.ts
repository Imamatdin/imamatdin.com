/** A lifetime for a canvas renderer. Every resource is released on route change. */
export function createScope(root: HTMLElement) {
  let disposed = false;
  const cleanups: (() => void)[] = [];
  const frames = new Set<number>();
  const timers = new Set<number>();
  const intervals = new Set<number>();
  const aborts = new Set<AbortController>();
  function onDispose(fn: () => void) { cleanups.push(fn); }
  function byId(id: string): HTMLElement {
    const el = root.querySelector<HTMLElement>('#' + CSS.escape(id));
    if (!el) throw new Error('Missing project element: ' + id);
    return el;
  }
  function on(target: EventTarget, type: string, listener: EventListener, options?: boolean | AddEventListenerOptions) {
    target.addEventListener(type, listener, options);
    onDispose(() => target.removeEventListener(type, listener, options));
  }
  function assign<T extends object, K extends keyof T>(target: T, key: K, value: T[K]) {
    const previous = target[key]; target[key] = value;
    onDispose(() => { if (target[key] === value) target[key] = previous; });
    return value;
  }
  function requestFrame(callback: FrameRequestCallback) {
    if (disposed) return 0;
    const id = window.requestAnimationFrame(time => { frames.delete(id); if (!disposed) callback(time); });
    frames.add(id); return id;
  }
  function cancelFrame(id: number) { window.cancelAnimationFrame(id); frames.delete(id); }
  function setTimer(callback: () => void, delay: number) {
    if (disposed) return 0;
    const id = window.setTimeout(() => { timers.delete(id); if (!disposed) callback(); }, delay);
    timers.add(id); return id;
  }
  function clearTimer(id: number) { window.clearTimeout(id); timers.delete(id); }
  function setRepeat(callback: () => void, delay: number) {
    if (disposed) return 0;
    const id = window.setInterval(() => { if (!disposed) callback(); }, delay);
    intervals.add(id); return id;
  }
  function clearRepeat(id: number) { window.clearInterval(id); intervals.delete(id); }
  function resizeObserver(callback: ResizeObserverCallback) {
    const observer = new ResizeObserver((entries, obs) => { if (!disposed) callback(entries, obs); });
    onDispose(() => observer.disconnect()); return observer;
  }
  function intersectionObserver(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    const observer = new IntersectionObserver((entries, obs) => { if (!disposed) callback(entries, obs); }, options);
    onDispose(() => observer.disconnect()); return observer;
  }
  function scopedFetch(input: RequestInfo | URL, init?: RequestInit) {
    const controller = new AbortController();
    if (disposed || init?.signal?.aborted) controller.abort();
    aborts.add(controller);
    const forwardAbort = () => controller.abort();
    init?.signal?.addEventListener('abort', forwardAbort, { once: true });
    // Keep the controller registered until unmount; response bodies may still be streaming.
    onDispose(() => init?.signal?.removeEventListener('abort', forwardAbort));
    return window.fetch(input, { ...init, signal: controller.signal });
  }
  function metric(el: HTMLElement, value: number | string, unit: string) {
    const small = document.createElement('small'); small.textContent = unit;
    el.replaceChildren(document.createTextNode(String(value)), small);
  }
  function dispose() {
    if (disposed) return; disposed = true;
    frames.forEach(id => window.cancelAnimationFrame(id)); frames.clear();
    timers.forEach(id => window.clearTimeout(id)); timers.clear();
    intervals.forEach(id => window.clearInterval(id)); intervals.clear();
    aborts.forEach(ctrl => ctrl.abort()); aborts.clear();
    for (const fn of cleanups.reverse()) { try { fn(); } catch (error) { console.warn('Project renderer cleanup:', error); } }
    cleanups.length = 0;
  }
  return { root, get disposed() { return disposed; }, byId, query: (s: string) => root.querySelector(s), all: (s: string) => root.querySelectorAll(s), on, assign, onDispose, metric, dispose,
    requestAnimationFrame: requestFrame, cancelAnimationFrame: cancelFrame, setTimeout: setTimer, clearTimeout: clearTimer,
    setInterval: setRepeat, clearInterval: clearRepeat, resizeObserver, intersectionObserver, fetch: scopedFetch };
}
