import { createScope } from './runtime';
/** @param {HTMLElement} root */
export function mount(root) {
    const scope = createScope(root);
    try {
        (() => {
            'use strict';
            const $ = x => scope.byId(x), C = $('instrument'), ctx = C.getContext('2d', { alpha: true });
            const TAU = Math.PI * 2, N = 48, L = 8, WIN = 6;
            const names = ['open', 'read', 'write', 'close', 'poll', 'recv', 'send', 'stat'];
            const motifs = [[0, 1, 1, 2, 3, 4], [4, 5, 5, 6, 4, 6], [0, 7, 1, 1, 3, 4], [4, 5, 6, 6, 4, 5], [0, 1, 2, 2, 3, 7], [7, 0, 1, 3, 4, 7], [0, 7, 1, 2, 3, 4], [4, 5, 6, 4, 5, 6]];
            const reference = motifs.map((m, i) => Array.from({ length: N }, (_, j) => m[(j + i) % m.length]));
            const observed = reference.map(a => a.slice());
            observed[2].splice(20, 5, 7, 6, 0, 2, 5);
            observed[5].splice(28, 3, 0, 0, 7);
            const signature = (a, j) => j < WIN - 1 ? null : a.slice(j - WIN + 1, j + 1).join(',');
            const knowledge = reference.map(a => new Set(a.map((_, j) => signature(a, j)).filter(Boolean)));
            const flags = (a) => a.map((r, i) => r.map((_, j) => j >= WIN - 1 && !knowledge[i].has(signature(r, j))));
            const novelty = flags(observed), baselineFlags = flags(reference);
            let mode = 'observed', step = 25, lane = 2, threshold = 3, playing = false, clock = 0, prev = 0, angle = -.67, targetAngle = angle, drag = null, dirty = true, visible = true, W = 1, H = 1, D = 1;
            const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const trace = () => mode === 'reference' ? reference : observed, fl = () => mode === 'reference' ? baselineFlags : novelty;
            function rgb(t) { return t.map(v => Math.round(v)).join(','); }
            const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
            const bone = [232, 228, 216], carbon = [16, 20, 22], green = [111, 131, 117];
            const shade = (col, k) => `rgb(${rgb(k >= 0 ? mix(col, bone, Math.min(1, k)) : mix(col, carbon, Math.min(1, -k)))})`;
            const fade = (col, a) => `rgba(${rgb(col)},${a})`;
            const polar = (r, a, y) => [Math.cos(a) * r, Math.sin(a) * r, y];
            let scale, ox, oy, ca, sa;
            let view = "atlas", hitTiles = [];
            const tilt = .62, zLift = .79;
            function proj(p) { let x = p[0] * ca - p[1] * sa, z = p[0] * sa + p[1] * ca; return [ox + x * scale, oy + z * scale * tilt - p[2] * scale * zLift, z + p[2] * .24]; }
            ;
            function path(points) { ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
            function poly(p, fill, stroke, width = .7) { path(p.map(proj)); ctx.fillStyle = fill; ctx.fill(); if (stroke) {
                ctx.lineWidth = width;
                ctx.strokeStyle = stroke;
                ctx.stroke();
            } }
            function line(p, stroke, width = .7, dash = []) { ctx.beginPath(); p.map(proj).forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); }
            function ring(r, y, stroke, width = .8) { let p = Array.from({ length: 121 }, (_, i) => polar(r, i / 120 * TAU, y)); line(p, stroke, width); }
            function annular(r0, r1, a0, a1, z) { let n = Math.max(2, Math.ceil((a1 - a0) / .035)); let p = []; for (let i = 0; i <= n; i++)
                p.push(polar(r1, a0 + (a1 - a0) * i / n, z)); for (let i = n; i >= 0; i--)
                p.push(polar(r0, a0 + (a1 - a0) * i / n, z)); return p; }
            function annulus(r0, r1, z, fill, stroke) { poly(annular(r0, r1, 0, TAU, z), fill, stroke); }
            function body() { const R = 3.84, inn = .93, low = -.29, top = -.06; let faces = []; for (let j = 0; j < 96; j++) {
                let a = j / 96 * TAU, b = (j + 1) / 96 * TAU, m = (a + b) / 2;
                let p = [polar(R, a, low), polar(R, b, low), polar(R, b, top), polar(R, a, top)];
                faces.push({ p, depth: proj(polar(R, m, 0))[2], fill: shade(carbon, .09 + .12 * (.5 + .5 * Math.cos(m + 1.7))) });
                let q = [polar(inn, b, low), polar(inn, a, low), polar(inn, a, top), polar(inn, b, top)];
                faces.push({ p: q, depth: proj(polar(inn, m, 0))[2], fill: shade(carbon, .08) });
            } faces.sort((a, b) => a.depth - b.depth).forEach(f => poly(f.p, f.fill)); annulus(inn, R, top, shade(carbon, .12), fade(bone, .30)); for (let k = 0; k < 4; k++) {
                ring(R - .027 * k, low + .035 * k, fade(bone, .19), .65);
            } ring(3.76, top, fade(bone, .3)); ring(1.02, top, fade(bone, .4)); ring(.95, top, fade(bone, .3)); for (let j = 0; j < N; j++) {
                let a = j / N * TAU;
                line([polar(3.75, a, top + .008), polar(3.83, a, top + .008)], fade(bone, j % 6 === 0 ? .75 : .28), j % 6 === 0 ? 1.2 : .6);
            } }
            function draw() {
                if (!ctx)
                    return;
                dirty = false;
                hitTiles = [];
                let w = W, h = H;
                ctx.setTransform(D, 0, 0, D, 0, 0);
                ctx.clearRect(0, 0, w, h);
                if (view === "trace") {
                    drawTrace();
                    return;
                }
                const narrow = w < 650;
                scale = Math.min(w / (narrow ? 8.85 : 10.7), h / 6.15);
                ox = w * .5;
                oy = h * (narrow ? .50 : .49);
                ca = Math.cos(angle);
                sa = Math.sin(angle);
                const g = ctx.createRadialGradient(ox, oy + scale * .4, 0, ox, oy + scale * .4, scale * 4.5);
                g.addColorStop(0, 'rgba(16,20,22,.7)');
                g.addColorStop(1, 'rgba(16,20,22,0)');
                ctx.save();
                ctx.translate(ox, oy + scale * .42);
                ctx.scale(1, .59);
                ctx.translate(-ox, -oy - scale * .42);
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h * 2);
                ctx.restore(); // registration surface
                for (let k = 0; k < 3; k++)
                    ring(4.08 + k * .2, -.36, fade(bone, k === 0 ? .15 : .055), .6);
                for (let i = 0; i < 12; i++) {
                    let a = i / 12 * TAU;
                    line([polar(4.12, a, -.36), polar(4.29, a, -.36)], fade(bone, .2), .7);
                }
                body();
                let aData = trace(), fData = fl(), tiles = [];
                for (let r = 0; r < L; r++) {
                    for (let j = 0; j < N; j++) {
                        let a = (j + .065) / N * TAU, b = (j + .935) / N * TAU, m = (a + b) / 2, inner = 1.11 + r * .32, outer = inner + .277, op = aData[r][j], novel = fData[r][j], selected = r === lane && j >= step - WIN + 1 && j <= step, scan = j === step;
                        let h0 = .036 + op * .013 + (novel ? .14 : 0) + (selected ? .035 : 0), color = novel ? green : mix(carbon, bone, .33 + op * .055);
                        if (selected && !novel)
                            color = mix(color, bone, .35);
                        tiles.push({ a, b, m, inner, outer, op, novel, selected, scan, h: h0, color, depth: proj(polar((inner + outer) / 2, m, h0))[2], r, j });
                    }
                }
                tiles.sort((a, b) => a.depth - b.depth);
                for (let t of tiles) {
                    const { a, b, m, inner, outer, h: ht, color, novel, selected, scan, op, r, j } = t;
                    const z0 = -.045;
                    const q = [polar(outer, a, z0), polar(outer, b, z0), polar(outer, b, ht), polar(outer, a, ht)];
                    const q2 = [polar(inner, a, z0), polar(outer, a, z0), polar(outer, a, ht), polar(inner, a, ht)];
                    const q3 = [polar(inner, b, z0), polar(outer, b, z0), polar(outer, b, ht), polar(inner, b, ht)];
                    poly(q, shade(color, -.43), fade(carbon, .65), .35);
                    poly(q2, shade(color, -.30));
                    poly(q3, shade(color, -.58));
                    const top = annular(inner, outer, a, b, ht);
                    poly(top, shade(color, .04 + .13 * Math.cos(m + angle + 2)), fade(carbon, .74), .45);
                    hitTiles.push({ r, j, pts: top.map(proj) });
                    if (novel) {
                        poly(annular(inner + .05, outer - .045, a + .012, b - .012, ht + .008), shade(green, .19));
                    } // etched opcode bars on every tile
                    let n = 1 + op % 4;
                    for (let k = 0; k < n; k++) {
                        let a1 = a + (b - a) * (.19 + k * .15);
                        line([polar(inner + .055, a1, ht + .012), polar(outer - .04, a1, ht + .012)], fade(carbon, novel ? .78 : .59), Math.max(.6, scale * .011));
                    }
                    if (op >= 4)
                        line([polar(outer - .075, a + .012, ht + .014), polar(outer - .075, b - .012, ht + .014)], fade(bone, .53), .6);
                    if (selected || scan) {
                        path(top.map(proj));
                        ctx.strokeStyle = fade(bone, selected ? .95 : .55);
                        ctx.lineWidth = selected ? 1.2 : .7;
                        ctx.setLineDash(selected ? [3, 2] : []);
                        ctx.stroke();
                        ctx.setLineDash([]);
                    }
                }
                // Outer chapter marks and concentric hub hardware.
                ring(3.71, .013, fade(bone, .35), .8);
                ring(1.06, .01, fade(bone, .55), .9);
                ring(.83, -.03, fade(bone, .35), 1);
                ring(.70, -.06, fade(bone, .15), .7);
                for (let i = 0; i < 8; i++) {
                    let a = i / 8 * TAU;
                    poly(annular(.94, 1.045, a - .055, a + .055, .01), shade(bone, -.46), fade(bone, .32), .5);
                }
                // Scan bridge: a narrow physical arm above the chosen radial column.
                let aa = (step + .5) / N * TAU;
                const armY = .42;
                let b0 = aa - .014, b1 = aa + .014;
                poly(annular(.82, 3.96, b0, b1, armY), shade(bone, -.20), fade(bone, .8), .75);
                line([polar(.84, aa, .04), polar(.84, aa, armY)], fade(bone, .75), 1);
                line([polar(3.96, aa, -.10), polar(3.96, aa, armY)], fade(bone, .75), 1.2);
                line([polar(1.07, aa, .05), polar(3.72, aa, .05)], fade(bone, .46), .8, [2, 3]);
                let tick = proj(polar(3.96, aa, armY));
                ctx.fillStyle = fade(bone, .92);
                ctx.beginPath();
                ctx.arc(tick[0], tick[1], 2.7, 0, TAU);
                ctx.fill();
                // Sparse calibrated perimeter labels; no fake telemetry.
                ctx.font = `${narrow ? 9 : 11}px Courier New`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                for (let j = 0; j < N; j += 6) {
                    let a = (j + .5) / N * TAU, p = proj(polar(4.05, a, -.03));
                    ctx.fillStyle = fade(bone, .62);
                    ctx.fillText(String(j + 1).padStart(2, '0'), p[0], p[1]);
                }
                const m = (step + .5) / N * TAU, rr = 1.11 + lane * .32 + .14, p = proj(polar(rr, m, .37));
                let ex = p[0] + (p[0] > ox ? 1 : -1) * Math.min(60, scale * .7), ey = p[1] - scale * .35;
                ctx.strokeStyle = fade(bone, .7);
                ctx.lineWidth = .8;
                ctx.beginPath();
                ctx.moveTo(p[0], p[1]);
                ctx.lineTo(ex, ey);
                ctx.lineTo(ex + (p[0] > ox ? 18 : -18), ey);
                ctx.stroke();
                ctx.fillStyle = fade(bone, .94);
                ctx.textAlign = p[0] > ox ? 'left' : 'right';
                ctx.font = `${narrow ? 9 : 11}px Courier New`;
                ctx.fillText(`P${String(lane + 1).padStart(2, '0')} / ${String(step + 1).padStart(2, '0')}`, ex + (p[0] > ox ? 21 : -21), ey - 4);
            }
            // Unrolled view: the exact same data, indexed in ordinary time order.
            function drawTrace() {
                const w = W, h = H, narrow = w < 650, A = trace(), F = fl();
                const left = narrow ? 40 : Math.max(78, (w - 1050) / 2), right = narrow ? 19 : left, gw = w - left - right, dx = gw / N;
                const top = h * (narrow ? .255 : .23), rh = Math.min(narrow ? 17 : 25, h * .29 / L), bottom = top + rh * L;
                ctx.font = `${narrow ? 9 : 11}px Courier New`;
                ctx.textBaseline = 'middle';
                ctx.textAlign = 'right';
                for (let r = 0; r < L; r++) {
                    const y = top + r * rh;
                    ctx.fillStyle = fade(bone, r === lane ? 1 : .62);
                    ctx.fillText('P' + String(r + 1).padStart(2, '0'), left - 7, y + rh * .5);
                    for (let j = 0; j < N; j++) {
                        const x = left + j * dx, changed = F[r][j], op = A[r][j], selected = r === lane && j >= step - WIN + 1 && j <= step;
                        ctx.fillStyle = changed ? shade(green, .13) : shade(carbon, .20 + op * .055);
                        ctx.fillRect(x + .65, y + .9, Math.max(.8, dx - 1.25), rh - 2);
                        if (dx > 7) {
                            ctx.strokeStyle = fade(carbon, .7);
                            ctx.lineWidth = .65;
                            for (let k = 0; k <= op % 3; k++) {
                                ctx.beginPath();
                                ctx.moveTo(x + dx * (.25 + k * .23), y + rh * .28);
                                ctx.lineTo(x + dx * (.25 + k * .23), y + rh * .75);
                                ctx.stroke();
                            }
                        }
                        if (selected) {
                            ctx.strokeStyle = fade(bone, .87);
                            ctx.lineWidth = .8;
                            ctx.strokeRect(x + .4, y + .5, Math.max(.9, dx - .8), rh - 1);
                        }
                        hitTiles.push({ r, j, rect: [x, y, dx, rh] });
                    }
                }
                ctx.textAlign = 'center';
                ctx.fillStyle = fade(bone, .65);
                for (let j = 0; j < N; j += 6)
                    ctx.fillText(String(j + 1).padStart(2, '0'), left + (j + .5) * dx, top - 10);
                let scan = left + (step + .5) * dx;
                ctx.strokeStyle = fade(bone, .95);
                ctx.lineWidth = .9;
                ctx.beginPath();
                ctx.moveTo(scan, top - 2);
                ctx.lineTo(scan, bottom + 8);
                ctx.stroke();
                ctx.fillStyle = shade(bone, 0);
                ctx.beginPath();
                ctx.moveTo(scan - 3, top - 2);
                ctx.lineTo(scan + 3, top - 2);
                ctx.lineTo(scan, top + 4);
                ctx.fill();
                // A magnified window compares raw call labels, independent of the novelty flag.
                const y0 = bottom + (narrow ? 26 : 38), labelWidth = narrow ? 52 : 91, available = gw - labelWidth, tw = available / WIN, th = Math.min(narrow ? 24 : 33, (h - y0 - 60) / 2.7), x0 = left + labelWidth;
                ctx.font = `${narrow ? 9 : 11}px Courier New`;
                ctx.textAlign = 'left';
                ctx.fillStyle = fade(bone, .83);
                ctx.fillText('P' + String(lane + 1).padStart(2, '0') + ' / STEPS ' + String(Math.max(1, step - WIN + 2)).padStart(2, '0') + '–' + String(step + 1).padStart(2, '0'), left, y0 - 10);
                for (let row = 0; row < 2; row++) {
                    const arr = row ? observed : reference, y = y0 + row * (th + 4);
                    ctx.textAlign = 'left';
                    ctx.fillStyle = fade(bone, .64);
                    ctx.fillText(row ? (narrow ? 'OBS' : 'OBSERVED') : (narrow ? 'REF' : 'REFERENCE'), left, y + th / 2);
                    for (let k = 0; k < WIN; k++) {
                        let j = step - WIN + 1 + k, x = x0 + k * tw, v = j < 0 ? '—' : names[arr[lane][j]], different = j >= 0 && observed[lane][j] !== reference[lane][j];
                        ctx.fillStyle = row && different ? shade(green, .2) : shade(carbon, .08);
                        ctx.fillRect(x + .5, y, Math.max(1, tw - 2), th);
                        ctx.strokeStyle = fade(bone, row && different ? .8 : .21);
                        ctx.strokeRect(x + .5, y, Math.max(1, tw - 2), th);
                        ctx.fillStyle = row && different ? shade(carbon, 0) : shade(bone, 0);
                        ctx.font = `${narrow ? Math.max(8, Math.min(11, tw * .24)) : 13}px Courier New`;
                        ctx.textAlign = 'center';
                        ctx.fillText(v, x + tw / 2, y + th / 2);
                        ctx.font = `${narrow ? 9 : 11}px Courier New`;
                    }
                }
                ctx.textAlign = 'left';
                ctx.fillStyle = fade(bone, .61);
                ctx.fillText('Green calls below differ from reference.', left, y0 + 2 * (th + 4) + 9);
            }
            function contains(pts, x, y) { let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
                let a = pts[i], b = pts[j];
                if (((a[1] > y) !== (b[1] > y)) && (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]))
                    inside = !inside;
            } return inside; }
            function selectTile(x, y) { for (let k = hitTiles.length - 1; k >= 0; k--) {
                let t = hitTiles[k], r = t.rect;
                if (r ? (x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]) : contains(t.pts, x, y)) {
                    lane = t.r;
                    step = t.j;
                    stop();
                    sync();
                    return true;
                }
            } return false; }
            function setView(v) { view = v; C.closest('figure').dataset.view = view; $('unroll').setAttribute('aria-pressed', view === 'trace'); $('unroll').textContent = view === 'trace' ? 'Roll up ↶' : 'Unroll ↗'; $('unroll').setAttribute('aria-label', view === 'trace' ? 'Return to circular execution atlas' : 'Unroll execution atlas'); $('figureName').textContent = view === 'trace' ? 'Fig. 01B / Execution trace' : 'Fig. 01A / Execution atlas'; $('figureSubtitle').textContent = view === 'trace' ? 'Reference vs. observed' : 'Six-call signatures'; $('gestureHelp').textContent = view === 'trace' ? 'Tap a row and step to compare.' : 'Tap a tile to inspect; drag to rotate.'; C.setAttribute('aria-label', view === 'trace' ? 'Unrolled execution trace. Select a tile or use arrow keys to change process and step.' : 'Interactive three-dimensional system-call trace sculpture. Tap a tile to inspect or drag horizontally to rotate.'); dirty = true; draw(); }
            scope.assign($('unroll'), "onclick", () => setView(view === 'atlas' ? 'trace' : 'atlas'));
            scope.all('[data-case]').forEach(b => scope.assign(b, "onclick", () => { mode = 'observed'; lane = +b.dataset.case; step = lane === 2 ? 24 : 30; stop(); sync(); }));
            scope.all('.essay-body sup a').forEach(a => scope.on(a, 'click', () => { scope.query('.research-notes').open = true; }));
            function resize() { const r = C.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); D = Math.min(devicePixelRatio || 1, 2); C.width = Math.round(W * D); C.height = Math.round(H * D); dirty = true; draw(); }
            const buttons = [];
            for (let i = 0; i < L; i++) {
                let b = document.createElement('button');
                b.textContent = 'P' + String(i + 1).padStart(2, '0');
                b.setAttribute('aria-pressed', 'false');
                scope.assign(b, "onclick", () => { lane = i; sync(); });
                $('lanes').append(b);
                buttons.push(b);
            }
            const cells = [];
            for (let i = 0; i < L; i++)
                for (let j = 0; j < N; j++) {
                    let b = document.createElement('button');
                    b.setAttribute('aria-label', `Process ${i + 1}, step ${j + 1}`);
                    b.tabIndex = -1;
                    scope.assign(b, "onclick", () => { lane = i; step = j; stop(); sync(); });
                    $('matrix').append(b);
                    cells.push(b);
                }
            function policy() { let counts = [0, 0]; const f = fl(); for (let i = 0; i < L; i++) {
                let run = 0;
                for (let j = 0; j < N; j++) {
                    if (f[i][j]) {
                        run++;
                        if (run === threshold) {
                            counts[0]++;
                            if (i === 5)
                                counts[1]++;
                        }
                    }
                    else
                        run = 0;
                }
            } $('thresholdRead').value = threshold; $('flagCount').textContent = counts[0]; $('legitCount').textContent = counts[1]; $('policyText').textContent = `An alert fires after ${threshold} unfamiliar windows in a row. ${counts[1] ? 'P06 is flagged even though its change is legitimate.' : 'P06 is not flagged. A higher threshold can also miss unusual activity.'}`; }
            function sync() { const a = trace(), f = fl(); scope.all("[data-case]").forEach(b => b.classList.toggle("active", mode === "observed" && +b.dataset.case === lane)); $('position').value = step; $('stepRead').value = String(step + 1).padStart(2, '0') + '/48'; $('heroNovel').textContent = String(f.flat().filter(Boolean).length).padStart(2, '0'); $('heroState').textContent = mode === 'reference' ? 'Reference execution' : 'Observed execution'; $('reference').setAttribute('aria-pressed', mode === 'reference'); $('observed').setAttribute('aria-pressed', mode === 'observed'); $('procLabel').textContent = 'Process ' + String(lane + 1).padStart(2, '0'); buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === lane)); $('tokens').replaceChildren(); for (let k = 0; k < WIN; k++) {
                let j = step - WIN + 1 + k, d = document.createElement('div');
                d.className = 'token' + (j >= 0 && f[lane][step] ? ' novel' : '');
                d.dataset.n = String(k + 1).padStart(2, '0');
                d.textContent = j < 0 ? '—' : names[a[lane][j]];
                $('tokens').append(d);
            } $('matchLine').textContent = step < WIN - 1 ? 'Collecting the first six calls…' : f[lane][step] ? 'NOVEL / sequence absent from reference' : 'KNOWN / sequence found in reference'; cells.forEach((b, k) => { const i = Math.floor(k / N), j = k % N; b.className = (f[i][j] ? 'novel ' : '') + (i === lane && j === step ? 'selected' : ''); b.title = `P${i + 1}, step ${j + 1}: ${j < WIN - 1 ? 'warming up' : f[i][j] ? 'novel' : 'known'}`; }); policy(); dirty = true; if (!playing)
                draw(); }
            function stop() { playing = false; $('play').textContent = '▶ Scan'; $('play').setAttribute('aria-label', 'Play trace'); }
            scope.assign($('play'), "onclick", () => { if (playing) {
                stop();
                return;
            } if (step === N - 1)
                step = 0; playing = true; clock = 0; prev = 0; $('play').textContent = 'Ⅱ Pause'; $('play').setAttribute('aria-label', 'Pause trace'); sync(); });
            scope.assign($('reference'), "onclick", () => { mode = 'reference'; sync(); });
            scope.assign($('observed'), "onclick", () => { mode = 'observed'; sync(); });
            scope.assign($('position'), "oninput", e => { step = +e.target.value; stop(); sync(); });
            scope.assign($('threshold'), "oninput", e => { threshold = +e.target.value; policy(); });
            scope.assign($('resetView'), "onclick", () => { targetAngle = angle = -.67; setView('atlas'); });
            scope.on(C, 'pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, a: angle, active: false }; if (e.pointerType === 'mouse')
                C.setPointerCapture(e.pointerId); });
            scope.on(C, 'pointermove', e => { if (!drag || drag.id !== e.pointerId)
                return; let dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.active && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
                drag.active = true;
                try {
                    C.setPointerCapture(e.pointerId);
                }
                catch { }
            } if (drag.active && view === "atlas") {
                targetAngle = angle = drag.a + dx * .007;
                dirty = true;
                draw();
            } });
            scope.on(C, 'pointerup', e => { if (drag && drag.id === e.pointerId && !drag.active && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) {
                let rect = C.getBoundingClientRect();
                selectTile(e.clientX - rect.left, e.clientY - rect.top);
            } drag = null; });
            for (let type of ['pointercancel', 'lostpointercapture'])
                scope.on(C, type, () => { drag = null; });
            scope.on(C, 'keydown', e => { if (view === 'trace' && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
                e.preventDefault();
                stop();
                if (e.key === 'ArrowLeft')
                    step = Math.max(0, step - 1);
                if (e.key === 'ArrowRight')
                    step = Math.min(N - 1, step + 1);
                if (e.key === 'ArrowUp')
                    lane = Math.max(0, lane - 1);
                if (e.key === 'ArrowDown')
                    lane = Math.min(L - 1, lane + 1);
                sync();
            }
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                targetAngle = angle += e.key === 'ArrowLeft' ? -.16 : .16;
                dirty = true;
                draw();
            } });
            scope.resizeObserver(resize).observe(C);
            scope.intersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: 0 }).observe(C);
            function frame(t) { if (playing && visible && !document.hidden) {
                if (prev)
                    clock += Math.min(100, t - prev);
                if (clock >= 225) {
                    clock -= 225;
                    if (step >= N - 1)
                        stop();
                    else {
                        step++;
                        sync();
                    }
                }
            } prev = playing && visible && !document.hidden ? t : 0; if (dirty && visible)
                draw(); scope.requestAnimationFrame(frame); }
            // The architecture uses repository event names; the order is illustrative, never a live connection.
            const roles = [['Recon', 'Inspects the authorized target and records observations for the other red agents.'], ['Exploit', 'Validates suspected findings within the authorized test engagement; emits tool activity and results.'], ['Report', 'Collects findings and produces a structured engagement report.'], ['Monitor', 'Subscribes to red-team activity, evaluates events and publishes alerts for defensive agents.'], ['Defender', 'Responds to alerts with defensive actions, including changes to web-application firewall policy.'], ['Forensics', 'Examines engagement evidence and summarizes the defensive outcome.']];
            const flow = [[-1, 'orchestrator.engagement_start'], [0, 'agent.start'], [0, 'red.tool_result'], [1, 'red.tool_call'], [3, 'blue.alert'], [4, 'blue.defense_action'], [4, 'blue.waf_rule'], [5, 'agent.complete'], [2, 'red.finding'], [-1, 'orchestrator.engagement_end']];
            let selected = 3, flowTimer = null, flowIdx = 0;
            const agentEls = [...scope.all('.agent')];
            function choose(i) { selected = i; agentEls.forEach((a, j) => { a.classList.toggle('active', j === i); a.setAttribute('aria-pressed', j === i); }); if (i >= 0) {
                $('agentTitle').textContent = roles[i][0];
                $('agentDesc').textContent = roles[i][1];
            } }
            agentEls.forEach((a, i) => scope.assign(a, "onclick", () => choose(i)));
            function renderFlow() { const [i, event] = flow[flowIdx]; if (i >= 0)
                choose(i); $('busEvent').textContent = event; $('events').replaceChildren(); flow.slice(Math.max(0, flowIdx - 4), flowIdx + 1).forEach((r, k) => { let d = document.createElement('div'), a = document.createElement('span'), b = document.createElement('span'); a.textContent = String(Math.max(0, flowIdx - 4) + k).padStart(2, '0'); b.textContent = r[1]; d.append(a, b); $('events').append(d); }); [...$('queueSvg').children].forEach((r, k) => r.setAttribute('opacity', k <= flowIdx % 5 ? '1' : '.22')); }
            function finishFlow() { scope.clearInterval(flowTimer); flowTimer = null; $('runFlow').textContent = flowIdx === flow.length - 1 ? '↺ Replay event flow' : '▶ Resume event flow'; }
            scope.assign($('runFlow'), "onclick", () => { if (flowTimer) {
                finishFlow();
                return;
            } if (flowIdx === flow.length - 1)
                flowIdx = 0; renderFlow(); $('runFlow').textContent = 'Ⅱ Pause event flow'; flowTimer = scope.setInterval(() => { flowIdx++; renderFlow(); if (flowIdx === flow.length - 1)
                finishFlow(); }, reduced ? 1500 : 830); });
            scope.on(document, 'visibilitychange', () => { if (document.hidden) {
                stop();
                if (flowTimer)
                    finishFlow();
            } });
            choose(3);
            resize();
            sync();
            scope.requestAnimationFrame(frame);
        })();
        return scope.dispose;
    }
    catch (error) {
        scope.dispose();
        throw error;
    }
}
