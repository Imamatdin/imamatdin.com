import { createScope } from './runtime';
/** @param {HTMLElement} root */
export function mount(root) {
    const scope = createScope(root);
    try {
        (() => {
            'use strict';
            const $ = id => scope.byId(id), cv = $('plate'), ctx = cv.getContext('2d'), off = document.createElement('canvas'), oc = off.getContext('2d');
            off.width = 440;
            off.height = 440;
            const img = oc.createImageData(440, 440), pix = img.data, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
            const C = .12, L = .9, ambient = 25, skinBase = 35.0, skinC = .6;
            const lo = C * (32 - ambient), hi = lo + 2 * C + L;
            const H = T => T <= 32 ? C * (T - ambient) : T < 34 ? lo + (T - 32) * (C + L / 2) : hi + C * (T - 34);
            const T = h => h <= lo ? ambient + h / C : h < hi ? 32 + (h - lo) / (C + L / 2) : 34 + (h - hi) / C;
            const frac = h => clamp((T(h) - 32) / 2, 0, 1);
            const palette = [[0, 12, 12, 27], [.17, 40, 22, 79], [.35, 107, 33, 119], [.52, 179, 48, 99], [.68, 230, 102, 64], [.84, 255, 184, 99], [1, 255, 243, 207]];
            const rgb = v => { let x = clamp((v - 24) / 16, 0, 1), k = 1; while (k < palette.length - 1 && x > palette[k][0])
                k++; let a = palette[k - 1], b = palette[k], f = (x - a[0]) / (b[0] - a[0]); return [a[1] + f * (b[1] - a[1]), a[2] + f * (b[2] - a[2]), a[3] + f * (b[3] - a[3])]; };
            const colors = Array.from({ length: 1024 }, (_, i) => rgb(24 + 16 * i / 1023));
            const N = 16, S = N * 4, M = S * S, NN = N * N, enthalpy = new Float64Array(M), next = new Float64Array(M), field = new Float64Array(M), maps = [];
            for (let j = 0; j < 440; j++)
                for (let i = 0; i < 440; i++) {
                    const x = i / 110, y = j / 110, cx = Math.floor(x), cy = Math.floor(y), fx = x - cx, fy = y - cy, edge = Math.min(fx, fy, 1 - fx, 1 - fy), grain = ((Math.imul(i + 13, 73856093) ^ Math.imul(j + 19, 19349663)) >>> 0) % 101 / 100 - .5;
                    const lx = clamp(fx * N - .5, 0, N - 1), ly = clamp(fy * N - .5, 0, N - 1), ix = Math.floor(lx), iy = Math.floor(ly), a = (cy * N + iy) * S + cx * N + ix;
                    maps.push([a, a + (ix < N - 1 ? 1 : 0), a + (iy < N - 1 ? S : 0), a + (ix < N - 1 ? 1 : 0) + (iy < N - 1 ? S : 0), lx - ix, ly - iy, edge, grain]);
                }
            let cells = [], meltCells = [], example = true, skin = skinBase, px = 2.5, py = 1.5, sel = 6, mode = 'cool', held = false, pointer = false, demo = false, time = 0, flux = 0, hist = [], lastSample = 0, visible = true, last = 0, drawAt = 0, lastUi = 0, view = { x: 0, y: 0, s: 1 }, raf = 0, dirty = true;
            const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
            function summarize() { cells = Array(16).fill(0); meltCells = Array(16).fill(0); for (let y = 0; y < S; y++)
                for (let x = 0; x < S; x++) {
                    let k = y * S + x, id = Math.floor(y / N) * 4 + Math.floor(x / N);
                    cells[id] += T(enthalpy[k]) / NN;
                    meltCells[id] += frac(enthalpy[k]) / NN;
                } }
            function resetState() { enthalpy.fill(H(29.7)); field.fill(29.7); summarize(); skin = skinBase; px = 2.5; py = 1.5; sel = 6; held = pointer = demo = false; time = flux = lastSample = 0; hist = []; example = false; sample(); syncButtons(); dirty = true; }
            function contact() { return held || pointer || demo; }
            function select(x, y) { px = clamp(x, .08, 3.92); py = clamp(y, .08, 3.92); sel = Math.floor(py) * 4 + Math.floor(px); dirty = true; }
            function sample() { hist.push({ t: time, h: cells.slice(), m: meltCells.slice() }); while (hist.length > 101 || hist[0].t < time - 20.2)
                hist.shift(); }
            function advance(dt) { if (demo) {
                let s = time * .66;
                select(2 + 1.17 * Math.sin(s), 2 + 1.17 * Math.sin(s * .77 + 1.8));
            } let qs = 0; const active = contact(), g = .18; for (let k = 0; k < M; k++)
                field[k] = T(enthalpy[k]); for (let y = 0; y < S; y++)
                for (let x = 0; x < S; x++) {
                    let k = y * S + x, dx = (x + .5) / N - px, dy = (y + .5) / N - py, dist = (dx / .74) ** 2 + (dy / .58) ** 2, w = active ? Math.max(0, 1 - dist) : 0, tc = field[k], q = .14 * w * (skin - tc), heat = mode === 'warm' ? .48 * w * clamp((39.5 - tc) / 1.0, 0, 1) : 0, diff = 0;
                    if (x % N > 0)
                        diff += field[k - 1] - tc;
                    if (x % N < N - 1)
                        diff += field[k + 1] - tc;
                    if (y % N > 0)
                        diff += field[k - S] - tc;
                    if (y % N < N - 1)
                        diff += field[k + S] - tc;
                    next[k] = enthalpy[k] + dt * (q + heat + g * diff - .008 * (tc - ambient));
                    qs += q / NN;
                } enthalpy.set(next); skin += dt * (-qs + .08 * (skinBase - skin)) / skinC; flux = qs; time += dt; if (time - lastSample >= .2) {
                summarize();
                sample();
                lastSample = time;
            } dirty = true; }
            function seed() { resetState(); mode = 'warm'; held = true; for (let i = 0; i < 750; i++) {
                let t = i * .02;
                if (t < 5)
                    select(1.05 + t * .17, .95 + t * .16);
                else if (t < 10)
                    select(1.9 + (t - 5) * .25, 1.75 + (t - 5) * .19);
                else
                    select(3.15, 2.7);
                advance(.02);
            } held = false; flux = 0; mode = 'cool'; example = true; summarize(); syncButtons(); }
            function wake() { example = false; }
            function syncButtons() { $('cool').setAttribute('aria-pressed', mode === 'cool'); $('warm').setAttribute('aria-pressed', mode === 'warm'); $('demo').setAttribute('aria-pressed', demo); $('demo').textContent = demo ? 'Ⅱ Stop demo' : '▶ Demo contact'; $('hold').setAttribute('aria-pressed', held); $('hold').textContent = held ? 'Release contact' : 'Hold contact'; }
            function raster() { for (let k = 0; k < M; k++)
                field[k] = T(enthalpy[k]); for (let k = 0; k < maps.length; k++) {
                let [a, b, c, d, fx, fy, edge, grain] = maps[k], t = (field[a] * (1 - fx) + field[b] * fx) * (1 - fy) + (field[c] * (1 - fx) + field[d] * fx) * fy, gap = edge < .025, fade = clamp((edge - .025) / .055, 0, 1);
                let v = gap ? 24.1 + grain * .65 : ambient + (t - ambient) * (.91 + .09 * fade) + grain * .27;
                let color = colors[Math.round(clamp((v - 24) / 16, 0, 1) * 1023)], o = k * 4;
                let contour = gap ? 1 : (Math.abs(v - Math.round(v)) < .055 ? .89 : 1);
                pix[o] = color[0] * contour;
                pix[o + 1] = color[1] * contour;
                pix[o + 2] = color[2] * contour;
                pix[o + 3] = 255;
            } oc.putImageData(img, 0, 0); }
            function resize() { let w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !h)
                return; cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); dirty = true; draw(); }
            function line(x1, y1, x2, y2, col = '#bfb2bd70') { ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
            function txt(s, x, y, align = 'left', color = '#c2b9c2', size = 10) { ctx.font = size + 'px Courier New,monospace'; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); }
            function draw() { let w = cv.clientWidth, h = cv.clientHeight; if (!w || !h)
                return; ctx.clearRect(0, 0, w, h); let pad = w < 520 ? 37 : 65, s = Math.min(w - pad * 2, h - 82), x = (w - s) / 2, y = (h - s) / 2; view = { x, y, s }; raster(); ctx.fillStyle = '#0e0d13'; ctx.fillRect(x - 9, y - 9, s + 18, s + 18); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, x, y, s, s); ctx.strokeStyle = '#c2a6a069'; ctx.strokeRect(x - .5, y - .5, s + 1, s + 1); let f = s / 4; for (let i = 0; i <= 4; i++) {
                let xx = x + i * f, yy = y + i * f;
                line(xx, y - 13, xx, y - 7);
                line(x - 13, yy, x - 7, yy);
                line(xx, y + s + 7, xx, y + s + 13);
                line(x + s + 7, yy, x + s + 13, yy);
                if (i < 4) {
                    txt(String.fromCharCode(65 + i), xx + f / 2, y - 18, 'center');
                    txt(String(i + 1), x - 22, yy + f / 2 + 4, 'center');
                }
            } let a = x + px * f, b = y + py * f; ctx.save(); ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.ellipse(a, b, f * .74, f * .58, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); line(a - 12, b, a + 12, b, '#fff1d6'); line(a, b - 12, a, b + 12, '#fff1d6'); ctx.restore(); let sx = x + (sel % 4) * f, sy = y + Math.floor(sel / 4) * f; ctx.strokeStyle = '#f8e1b6'; ctx.lineWidth = 1.2; ctx.strokeRect(sx + 2, sy + 2, f - 4, f - 4); line(x, y + s + 20, x + f, y + s + 20); line(x, y + s + 17, x, y + s + 23); line(x + f, y + s + 17, x + f, y + s + 23); txt('5 mm', x + f / 2, y + s + 34, 'center'); txt(contact() ? 'CONTACT' : 'NO CONTACT', x + s, y + s + 34, 'right', '#c7bbc3'); if (w > 690) {
                txt('FIELD / 04×04', 17, 30);
                txt('PCM / RESISTIVE', 17, 46);
                txt('T [°C]', w - 16, 30, 'right');
                txt('SIMULATION', w - 16, 46, 'right');
            } }
            function ui() { summarize(); const tc = cells[sel], m = meltCells[sel]; $('cellId').textContent = String(sel + 1).padStart(2, '0'); $('traceCell').textContent = String(sel + 1).padStart(2, '0'); scope.metric($('cellTemp'), tc.toFixed(1), ' °C'); scope.metric($('flux'), Math.abs(flux).toFixed(2), ' W'); scope.metric($('melt'), Math.round(m * 100), '%'); $('fill').style.width = (m * 100) + '%'; $('direction').textContent = !contact() ? 'No contact' : Math.abs(flux) < .005 ? 'Near thermal equilibrium' : flux > 0 ? 'Skin → cell' : 'Cell → skin'; $('simTime').textContent = ' · ' + time.toFixed(1) + ' s' + (example ? ' / sample' : ''); $('traceState').textContent = example ? 'Example heater pass' : mode === 'cool' ? 'Cooling' : 'Heating'; $('captionHint').textContent = example ? 'Drag across the surface · sample from simulated heater pass' : 'Drag across the surface · simulation, not IR footage'; let a = [], b = []; for (const z of hist) {
                let xx = 438 + (z.t - time) * 20;
                if (xx < 38)
                    continue;
                a.push((a.length ? 'L' : 'M') + xx.toFixed(1) + ' ' + (178 - clamp((z.h[sel] - 24) / 16, 0, 1) * 160).toFixed(1));
                b.push((b.length ? 'L' : 'M') + xx.toFixed(1) + ' ' + (178 - z.m[sel] * 160).toFixed(1));
            } $('tempLine').setAttribute('d', a.join(' ')); $('meltLine').setAttribute('d', b.join(' ')); }
            function coords(e) { let r = cv.getBoundingClientRect(); return [(e.clientX - r.left - view.x) / view.s * 4, (e.clientY - r.top - view.y) / view.s * 4]; }
            function stopPointer() { pointer = false; dirty = true; }
            scope.on(cv, 'pointerdown', e => { let [x, y] = coords(e); if (x < 0 || x > 4 || y < 0 || y > 4)
                return; e.preventDefault(); wake(); demo = held = false; pointer = true; cv.setPointerCapture(e.pointerId); select(x, y); syncButtons(); cv.focus({ preventScroll: true }); });
            scope.on(cv, 'pointermove', e => { if (pointer) {
                let [x, y] = coords(e);
                select(x, y);
            } });
            scope.on(cv, 'pointerup', stopPointer);
            scope.on(cv, 'pointercancel', stopPointer);
            scope.on(cv, 'lostpointercapture', stopPointer);
            scope.on(cv, 'keydown', e => { const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }; if (dirs[e.key]) {
                e.preventDefault();
                wake();
                demo = false;
                select(clamp(Math.floor(px) + dirs[e.key][0], 0, 3) + .5, clamp(Math.floor(py) + dirs[e.key][1], 0, 3) + .5);
                syncButtons();
            }
            else if (e.code === 'Space') {
                e.preventDefault();
                wake();
                demo = false;
                held = !held;
                syncButtons();
            } });
            scope.assign($('demo'), "onclick", () => { wake(); demo = !demo; held = pointer = false; syncButtons(); });
            scope.assign($('hold'), "onclick", () => { wake(); held = !held; demo = pointer = false; syncButtons(); });
            scope.assign($('cool'), "onclick", () => { wake(); mode = 'cool'; syncButtons(); dirty = true; });
            scope.assign($('warm'), "onclick", () => { wake(); mode = 'warm'; syncButtons(); dirty = true; });
            scope.assign($('reset'), "onclick", () => { resetState(); ui(); draw(); });
            function tick(ms) { raf = scope.requestAnimationFrame(tick); if (!visible || document.hidden) {
                last = ms;
                return;
            } let dt = last ? Math.min((ms - last) / 1000, .08) : 0; last = ms; if (dt > 0 && !example) {
                let n = Math.max(1, Math.ceil(dt / .02));
                for (let i = 0; i < n; i++)
                    advance(dt / n);
            } if (dirty && ms - drawAt > (reduced ? 90 : 32)) {
                draw();
                drawAt = ms;
                dirty = false;
            } if (ms - lastUi > 100) {
                ui();
                lastUi = ms;
            } }
            seed();
            if ('ResizeObserver' in window)
                scope.resizeObserver(resize).observe(cv);
            else
                scope.on(window, 'resize', resize);
            if ('IntersectionObserver' in window) {
                const seen = new Set(), observer = scope.intersectionObserver(es => { for (const e of es) {
                    if (e.isIntersecting)
                        seen.add(e.target);
                    else
                        seen.delete(e.target);
                } visible = seen.size > 0; last = 0; });
                observer.observe(scope.query('.instrument'));
                observer.observe(scope.query('.trace'));
            }
            scope.on(document, 'visibilitychange', () => { pointer = held = demo = false; last = 0; syncButtons(); });
            resize();
            ui();
            raf = scope.requestAnimationFrame(tick);
        })();
        return scope.dispose;
    }
    catch (error) {
        scope.dispose();
        throw error;
    }
}
