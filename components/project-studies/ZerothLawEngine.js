import THREE from './three-r140';
import { nativeMeta, traceData } from './recorded-traffic';
import { createScope } from './runtime';
/** @param {HTMLElement} root */
export function mount(root) {
    const scope = createScope(root);
    let world3D, setReplayPause, setPerceptionReveal;
    try {
        /* CPU fallback: render the identical Three.js meshes with an orthographic z-buffer. */
        function makeSoftwareRenderer(T, canvas) {
            const g = canvas.getContext('2d', { alpha: false }), maxSize = 1100;
            let w = 1, h = 1, ratio = 1, img, depth, background, backgroundDepth, cache = '', staticGeometry = null, shadow = null, sw = 1024, lightMat = null;
            let calls = 0, triangles = 0;
            const sun = new T.Vector3(-55, 95, -40).normalize(), world = new T.Matrix4(), mv = new T.Matrix4(), sp = new T.Matrix4(), lp = new T.Matrix4();
            function setSize(W, H) { let r = Math.min(ratio, maxSize / Math.max(W, H), 1.35); w = Math.max(1, Math.round(W * r)); h = Math.max(1, Math.round(H * r)); canvas.width = w; canvas.height = h; img = g.createImageData(w, h); depth = new Float32Array(w * h); cache = ''; }
            function makeLight() { let c = new T.OrthographicCamera(-85, 85, 85, -85, .1, 220); c.position.set(-55, 95, -40); c.lookAt(0, 0, 0); c.updateMatrixWorld(); c.updateProjectionMatrix(); lightMat = new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); }
            const items = [];
            function collect(scene) { const stat = [], dyn = []; scene.updateMatrixWorld(true); scene.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry || !o.material)
                return; const v = o.geometry.attributes.position, ix = o.geometry.index?.array; if (!v)
                return; const n = o.geometry.attributes.normal, mat = o.material; const item = { o, vertices: v.array, normals: n?.array, index: ix, mat, instances: o.isInstancedMesh ? o.count : 1 }; if (o.isInstancedMesh && o.instanceMatrix.usage === T.DynamicDrawUsage || o.userData?.signalLamp || o.parent?.isGroup && o.material.emissiveIntensity !== undefined && o.material.emissiveIntensity !== 0)
                dyn.push(item);
            else
                stat.push(item); }); return { stat, dyn }; }
            function inst(item, i, out) { if (item.o.isInstancedMesh) {
                item.o.getMatrixAt(i, out);
                out.premultiply(item.o.matrixWorld);
            }
            else
                out.copy(item.o.matrixWorld); return out; }
            function rasterize(items, camMatrix, buf, zbuf, W, H, shadowPass = false, allowShadow = true) {
                const screen = new T.Matrix4(), mLight = new T.Matrix4(), iColor = new T.Color();
                const rgba = buf ? new Uint32Array(buf.buffer) : null;
                for (const it of items) {
                    if (shadowPass && !it.o.castShadow)
                        continue;
                    const v = it.vertices, ix = it.index;
                    const N = v.length / 3;
                    let color = it.mat.color || new T.Color('#b5bdb0');
                    const pxy = new Float32Array(N * 3), lxy = !shadowPass && allowShadow && shadow ? new Float32Array(N * 3) : null;
                    let faceCount = (ix ? ix.length : N) / 3;
                    calls++;
                    for (let j = 0; j < (it.o.isInstancedMesh ? it.o.count : 1); j++) {
                        const fade = it.o.userData?.trackAlpha?.[j] ?? 1;
                        if (fade <= 0)
                            continue;
                        inst(it, j, world);
                        screen.multiplyMatrices(camMatrix, world);
                        const e = screen.elements, me = world.elements;
                        if (lxy)
                            mLight.multiplyMatrices(lightMat, world);
                        const le = mLight.elements;
                        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
                        for (let k = 0; k < v.length; k += 3) {
                            let x = v[k], y = v[k + 1], z = v[k + 2], a = e[0] * x + e[4] * y + e[8] * z + e[12], b = e[1] * x + e[5] * y + e[9] * z + e[13];
                            let px = (a * .5 + .5) * W, py = (.5 - b * .5) * H;
                            pXY(k, px, py, e[2] * x + e[6] * y + e[10] * z + e[14]);
                            minX = Math.min(minX, px);
                            maxX = Math.max(maxX, px);
                            minY = Math.min(minY, py);
                            maxY = Math.max(maxY, py);
                            if (lxy) {
                                lxy[k] = (le[0] * x + le[4] * y + le[8] * z + le[12]) * .5 * sw + sw * .5;
                                lxy[k + 1] = sw * .5 - (le[1] * x + le[5] * y + le[9] * z + le[13]) * .5 * sw;
                                lxy[k + 2] = le[2] * x + le[6] * y + le[10] * z + le[14];
                            }
                        }
                        if (maxX < 0 || minX >= W || maxY < 0 || minY >= H)
                            continue;
                        let cr = color.r, cg = color.g, cb = color.b;
                        if (it.o.instanceColor) {
                            it.o.getColorAt(j, iColor);
                            cr *= iColor.r;
                            cg *= iColor.g;
                            cb *= iColor.b;
                        }
                        let em = it.mat.emissive, emi = it.mat.emissiveIntensity || 0;
                        let isRoad = it.mat.map && it.o.geometry.type === 'PlaneGeometry';
                        for (let f = 0; f < faceCount; f++) {
                            let a = (ix ? ix[f * 3] : f * 3) * 3, b = (ix ? ix[f * 3 + 1] : f * 3 + 1) * 3, c = (ix ? ix[f * 3 + 2] : f * 3 + 2) * 3;
                            let x0 = pxy[a], y0 = pxy[a + 1], z0 = pxy[a + 2], x1 = pxy[b], y1 = pxy[b + 1], z1 = pxy[b + 2], x2 = pxy[c], y2 = pxy[c + 1], z2 = pxy[c + 2];
                            let area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
                            if (Math.abs(area) < .01)
                                continue;
                            if (!shadowPass && area > 0 && it.mat.side !== T.DoubleSide)
                                continue;
                            let xmin = Math.max(0, Math.floor(Math.min(x0, x1, x2))), xmax = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2))), ymin = Math.max(0, Math.floor(Math.min(y0, y1, y2))), ymax = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
                            if (xmin > xmax || ymin > ymax)
                                continue;
                            triangles++;
                            let A = (y1 - y2) / area, B = (x2 - x1) / area, C = (y2 - y0) / area, D = (x0 - x2) / area;
                            let r0 = 0, g0 = 0, b0 = 0, rS = 0, gS = 0, bS = 0;
                            if (!shadowPass) {
                                let ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], vx = v[c] - v[a], vy = v[c + 1] - v[a + 1], vz = v[c + 2] - v[a + 2];
                                let wx = me[0] * ux + me[4] * uy + me[8] * uz, wy = me[1] * ux + me[5] * uy + me[9] * uz, wz = me[2] * ux + me[6] * uy + me[10] * uz, xx = me[0] * vx + me[4] * vy + me[8] * vz, xy = me[1] * vx + me[5] * vy + me[9] * vz, xz = me[2] * vx + me[6] * vy + me[10] * vz;
                                let nx = wy * xz - wz * xy, ny = wz * xx - wx * xz, nz = wx * xy - wy * xx, ln = Math.hypot(nx, ny, nz) || 1;
                                nx /= ln;
                                ny /= ln;
                                nz /= ln;
                                let direct = Math.max(0, nx * sun.x + ny * sun.y + nz * sun.z), amb = .63 + .13 * Math.max(0, ny);
                                let bright = amb + .39 * direct, shade = amb * .79 + .045;
                                const emR = em ? em.r * emi * .23 : 0, emG = em ? em.g * emi * .23 : 0, emB = em ? em.b * emi * .23 : 0;
                                const channel = (a, b) => Math.max(0, Math.min(255, Math.round(a * 255 * b)));
                                r0 = channel(cr + emR, bright * 1.03);
                                g0 = channel(cg + emG, bright);
                                b0 = channel(cb + emB, bright * .96);
                                rS = channel(cr + emR, shade * .91);
                                gS = channel(cg + emG, shade);
                                bS = channel(cb + emB, shade * 1.04);
                            }
                            let packed = (0xff000000 | (b0 << 16) | (g0 << 8) | r0) >>> 0, packedS = (0xff000000 | (bS << 16) | (gS << 8) | rS) >>> 0;
                            for (let yy = ymin; yy <= ymax; yy++) {
                                let aa = ((y1 - y2) * (xmin + .5 - x2) + (x2 - x1) * (yy + .5 - y2)) / area, bb = ((y2 - y0) * (xmin + .5 - x2) + (x0 - x2) * (yy + .5 - y2)) / area;
                                for (let xx = xmin; xx <= xmax; xx++, aa += A, bb += C) {
                                    let cc = 1 - aa - bb;
                                    if (aa < -.00002 || bb < -.00002 || cc < -.00002)
                                        continue;
                                    if (fade < .9999) {
                                        let n = (52.9829189 * ((xx * .06711056 + yy * .00583715) % 1)) % 1;
                                        if (n >= fade)
                                            continue;
                                    }
                                    let zz = aa * z0 + bb * z1 + cc * z2, idx = yy * W + xx;
                                    if (zz >= zbuf[idx])
                                        continue;
                                    zbuf[idx] = zz;
                                    if (shadowPass)
                                        continue;
                                    let out = packed;
                                    if (lxy) {
                                        let lx = aa * lxy[a] + bb * lxy[b] + cc * lxy[c], ly = aa * lxy[a + 1] + bb * lxy[b + 1] + cc * lxy[c + 1], lz = aa * lxy[a + 2] + bb * lxy[b + 2] + cc * lxy[c + 2];
                                        let sx = lx | 0, sy = ly | 0;
                                        if (sx >= 0 && sx < sw - 1 && sy >= 0 && sy < sw - 1) {
                                            let f = (Number(lz - shadow[sy * sw + sx] > .006) + Number(lz - shadow[sy * sw + sx + 1] > .006) + Number(lz - shadow[(sy + 1) * sw + sx] > .006) + Number(lz - shadow[(sy + 1) * sw + sx + 1] > .006)) * .25;
                                            if (f === 1)
                                                out = packedS;
                                            else if (f > 0)
                                                out = (0xff000000 | (Math.round(b0 + (bS - b0) * f) << 16) | (Math.round(g0 + (gS - g0) * f) << 8) | Math.round(r0 + (rS - r0) * f)) >>> 0;
                                        }
                                    }
                                    if (isRoad) {
                                        let n = (((xx * 73856093) ^ (yy * 19349663)) >>> 0) % 7 - 3;
                                        let rr = Math.max(0, Math.min(255, (out & 255) + n)), gg = Math.max(0, Math.min(255, ((out >>> 8) & 255) + n)), bbb = Math.max(0, Math.min(255, ((out >>> 16) & 255) + n));
                                        out = (0xff000000 | (bbb << 16) | (gg << 8) | rr) >>> 0;
                                    }
                                    rgba[idx] = out;
                                }
                            }
                        }
                    }
                    function pXY(k, x, y, z) { pxy[k] = x; pxy[k + 1] = y; pxy[k + 2] = z; }
                }
            }
            function render(scene, camera) {
                const cm = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
                if (!staticGeometry) {
                    staticGeometry = collect(scene);
                    makeLight();
                    shadow = new Float32Array(sw * sw);
                    shadow.fill(Infinity);
                    rasterize(staticGeometry.stat, lightMat, null, shadow, sw, sw, true, false);
                }
                const key = w + ',' + h + ',' + cm.elements.map(v => v.toFixed(4)).join(',');
                calls = triangles = 0;
                if (key !== cache) {
                    cache = key;
                    depth.fill(Infinity);
                    new Uint32Array(img.data.buffer).fill(0xff323825);
                    rasterize(staticGeometry.stat, cm, img.data, depth, w, h, false, true);
                    background = new Uint8ClampedArray(img.data);
                    backgroundDepth = new Float32Array(depth);
                }
                img.data.set(background);
                depth.set(backgroundDepth);
                rasterize(staticGeometry.dyn, cm, img.data, depth, w, h, false, true);
                g.putImageData(img, 0, 0);
                out.info.render.calls = calls;
                out.info.render.triangles = triangles;
            }
            const out = { capabilities: { getMaxAnisotropy: () => 1 }, shadowMap: {}, info: { render: { calls: 0, triangles: 0 } }, setPixelRatio(r) { ratio = r; }, setSize, render };
            return out;
        }
        /* Zeroth Law: original procedural model. Three.js r140, MIT. */
        (function () {
            'use strict';
            const T = THREE, $ = id => scope.byId(id), host = $('world'), canvas = $('city'), hud = $('hud');
            let software = false;
            const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const localDocument = ['file:', 'content:', 'blob:', 'data:'].includes(location.protocol) || location.origin === 'null';
            scope.onDispose(() => { ++loadGeneration; try {
                scene?.traverse(obj => { obj.geometry?.dispose?.(); const mats = Array.isArray(obj.material) ? obj.material : [obj.material]; for (const m of mats) {
                    if (!m)
                        continue;
                    for (const v of Object.values(m))
                        if (v?.isTexture)
                            v.dispose();
                    m.dispose?.();
                } });
                renderer?.dispose?.();
                renderer?.forceContextLoss?.();
            }
            catch { } });
            let renderer, scene, camera, ctx, width = 1, height = 1, dpr = 1, mode = 'detail', split = .52, splitTarget = .52, paused = true, visible = true, ready = false, failed = false;
            let seed = 18297;
            const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, range = (a, b) => a + (b - a) * rand(), pick = a => a[Math.floor(rand() * a.length)];
            const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
            let t = 11.612, frame = 0, last = performance.now(), viewMix = 0, pointerX = 0, pointerY = 0, orbitX = 0, orbitY = 0;
            const V = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), M = new T.Matrix4(), E = new T.Euler();
            const material = (color, roughness = .88, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
            const basic = color => new T.MeshBasicMaterial({ color });
            const mats = {}, staticBatches = new Map(), geo = { box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 12), leaf: new T.IcosahedronGeometry(1, 2), cone: new T.ConeGeometry(1, 1, 10) };
            function mat(name, color, roughness = .88, metalness = 0) { return mats[name] || (mats[name] = material(color, roughness, metalness)); }
            function addStatic(g, m, x, y, z, sx, sy, sz, ry = 0, cast = true, rx = 0, rz = 0) { const key = g.uuid + '|' + m.uuid + '|' + cast; let b = staticBatches.get(key); if (!b) {
                b = { g, m, cast, items: [] };
                staticBatches.set(key, b);
            } E.set(rx, ry, rz); Q.setFromEuler(E); M.compose(V.set(x, y, z), Q, S.set(sx, sy, sz)); b.items.push(M.clone()); }
            const box = (m, x, y, z, w, h, l, ry = 0, cast = true) => addStatic(geo.box, m, x, y, z, w, h, l, ry, cast);
            function staticFlush() { for (const b of staticBatches.values()) {
                const mesh = new T.InstancedMesh(b.g, b.m, b.items.length);
                b.items.forEach((m, i) => mesh.setMatrixAt(i, m));
                mesh.instanceMatrix.needsUpdate = true;
                mesh.castShadow = b.cast;
                mesh.receiveShadow = true;
                mesh.frustumCulled = false;
                scene.add(mesh);
            } staticBatches.clear(); }
            function texture(kind, size = 512) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); let img = g.createImageData(size, size), a = img.data; for (let i = 0; i < a.length; i += 4) {
                let x = i / 4 % size, y = Math.floor(i / 4 / size), base = kind === 'road' ? 123 : kind === 'roof' ? 170 : 185;
                let n = range(-18, 18) + 5 * Math.sin(x * .027) * Math.sin(y * .035) + 4 * Math.sin(x * .11 + y * .13);
                a[i] = a[i + 1] = a[i + 2] = clamp(base + n, 0, 255);
                a[i + 3] = 255;
            } g.putImageData(img, 0, 0); if (kind === 'roof') {
                g.strokeStyle = 'rgba(50,50,45,.12)';
                g.lineWidth = 1;
                for (let i = 0; i < size; i += 42) {
                    g.beginPath();
                    g.moveTo(i, 0);
                    g.lineTo(i, size);
                    g.stroke();
                }
            } const tx = new T.CanvasTexture(c); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(kind === 'road' ? 16 : 2, kind === 'road' ? 16 : 2); tx.encoding = T.sRGBEncoding; tx.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy()); return tx; }
            const W = 1920, H = 1080, QUANT = 10000;
            let times = [11.211, 11.311, 11.411, 11.512, 11.612, 11.712, 11.812, 11.912, 12.012, 12.112, 12.212, 12.312, 12.412, 12.513, 12.613, 12.713, 12.813, 12.913, 13.013, 13.113, 13.213, 13.313, 13.413, 13.514, 13.614, 13.714, 13.814, 13.914, 14.014, 14.114, 14.214, 14.314, 14.414, 14.514, 14.615, 14.715, 14.815, 14.915, 15.015, 15.115, 15.215, 15.315, 15.415, 15.516, 15.616, 15.716, 15.816, 15.916, 16.016, 16.116, 16.216, 16.316, 16.416, 16.516, 16.617, 16.717, 16.817, 16.917, 17.017, 17.117, 17.217, 17.317, 17.417, 17.518, 17.618, 17.718, 17.818, 17.918, 18.018, 18.118, 18.218, 18.318, 18.418, 18.518, 18.619, 18.719, 18.819, 18.919, 19.019, 19.119, 19.219, 19.319, 19.419, 19.52, 19.62, 19.72, 19.82, 19.92, 20.02, 20.12, 20.22, 20.32, 20.42, 20.521, 20.621, 20.721, 20.821, 20.921, 21.021, 21.121, 21.221, 21.321, 21.421, 21.522, 21.622, 21.722, 21.822, 21.922, 22.022];
            const classes = ['person', 'bicycle', 'motorcycle', 'car', 'bus', 'truck'], col = ['#c8d9a3', '#a0d3ba', '#edca88', '#e2e8c5', '#a9cec1', '#c5c8b2'];
            const eventLabels = { jaywalking: 'Crossing outside designated area', stopped_vehicle: 'Stopped vehicle', red_light: 'Red-light crossing', stop_line: 'Stop-line encroachment' };
            const allEvents = [["red_light", 33.537, 37.938, 24, 0.9], ["stop_line", 76.176, 114.514, 1776, 0.8], ["jaywalking", 11.612, 20.02, 18, 0.7], ["jaywalking", 14.815, 16.717, 469, 0.7], ["jaywalking", 15.415, 18.018, 492, 0.7], ["jaywalking", 67.267, 71.271, 1968, 0.7], ["jaywalking", 83.684, 87.788, 2120, 0.7], ["jaywalking", 72.573, 77.778, 2135, 0.7], ["jaywalking", 73.373, 75.576, 2179, 0.7], ["jaywalking", 75.576, 79.379, 2243, 0.7], ["jaywalking", 104.304, 108.609, 2950, 0.7], ["jaywalking", 106.707, 110.911, 2997, 0.7], ["jaywalking", 102.502, 105.205, 3009, 0.7], ["jaywalking", 109.71, 114.514, 3098, 0.7], ["stopped_vehicle", 0.501, 37.437, 8, 0.7], ["stopped_vehicle", 0, 85.085, 10, 0.7]].map(([raw, start, end, id, score]) => ({ label: eventLabels[raw], raw, start, end, id, score }));
            let events = allEvents.filter(e => e.start <= 21.622 && e.end >= 11.612);
            const signalRuns = [[0, 34.535, 'red'], [34.535, 72.472, 'green'], [72.472, 75.475, 'yellow'], [75.475, 114.514, 'red'], [114.514, 127.6275, 'green']];
            const signalAt = t => signalRuns.find(([a, b]) => t >= a && t < b)?.[2] || 'green';
            let signalLamps = [], lastSignal = null;
            const cam = { road: [[0, .05], [.15, .08], [.3, .13], [.46, .215], [.52, .235], [.58, .255], [.64, .27], [.7, .295], [.74, .32], [.8, .365], [.86, .405], [.92, .44], [1, .45], [1, 1], [0, 1]], sidewalks: [[[0, .17], [.04, .26], [.07, .36], [.085, .46], [.1, .51], [.14, .515], [.175, .53], [.175, .585], [.12, .68], [.05, .73], [0, .76]], [[0, .93], [.05, .955], [0, 1]]], median: [[.05, .115], [.3, .265], [.58, .44], [.625, .47], [.62, .49], [.57, .485], [.3, .3], [.05, .14]], islands: [[[.615, .505], [.66, .5], [.69, .515], [.675, .53], [.63, .525]], [[.318, .636], [.333, .636], [.393, .7], [.392, .706], [.33, .724], [.26, .745], [.264, .738]], [[.06, .889], [.166, .818], [.174, .818], [.223, .879], [.22, .883], [.065, .899]], [[.357, .815], [.362, .806], [.395, .787], [.455, .768], [.46, .77], [.506, .822], [.503, .829], [.378, .849], [.372, .846]]], cross: [[[.1484, .5644], [.52, .466], [.62, .478], [.62, .512], [.1859, .625]], [[.62, .478], [.645, .478], [.8727, .3958], [.95, .415], [.965, .455], [.68, .525], [.66, .502], [.62, .503]], [[.15, .688], [.178, .688], [.254, .756], [.29, .78], [.318, .8], [.348, .832], [.39, .872], [.407, .9], [.43, .955], [.45, 1], [.32, 1], [.305, .965], [.285, .925], [.265, .89], [.245, .865], [.215, .838], [.185, .812], [.16, .786], [.13, .76], [.095, .738], [.088, .728]]], stop: [[.147, .508], [.488, .432]] };
            const trees = [[.034, .39, .06, .26], [.245, .115, .035, .1], [.325, .108, .04, .1], [.395, .1, .038, .09], [.555, .14, .04, .11], [.672, .265, .055, .2], [.705, .285, .05, .21], [.73, .29, .05, .22], [.785, .33, .058, .24], [.857, .355, .06, .26], [.93, .33, .055, .25]];
            // Native excerpt: 2,690 unmodified exported foot points (84 IDs), at the original sample timestamps.
            const bytes = Uint8Array.from(atob(traceData.replace(/\s/g, '')), c => c.charCodeAt(0));
            let hash = 2166136261;
            for (const b of bytes)
                hash = Math.imul(hash ^ b, 16777619) >>> 0;
            if (hash !== 0x80905f10)
                throw Error('Native excerpt integrity error');
            let at = 0;
            function read() { let n = 0, s = 0, b; do {
                if (at >= bytes.length)
                    throw Error('Truncated replay');
                b = bytes[at++];
                n |= (b & 127) << s;
                s += 7;
            } while (b & 128); return n >>> 0; }
            function signed() { let u = read(); return (u & 1) ? -(u + 1) / 2 : u / 2; }
            let tracks = [], nativeCount = 0;
            const count = read();
            for (let i = 0; i < count; i++) {
                const id = read(), cls = read(), n = read(), p = [], ts = [];
                let k = 112, x = 0, y = 0;
                for (let j = 0; j < n; j++) {
                    k += read();
                    x += signed();
                    y += signed();
                    if (k < 112 || k > 220 || x < 0 || x > QUANT || y < 0 || y > QUANT)
                        throw Error('Invalid native point');
                    ts.push(times[k - 112]);
                    p.push([x / QUANT * W, y / QUANT * H]);
                    nativeCount++;
                }
                tracks.push({ id, cls, ts, p });
            }
            if (at !== bytes.length || tracks.length !== 84 || nativeCount !== 2690)
                throw Error('Unexpected native excerpt length');
            // Art-directed, approximate planar reconstruction. No metric camera calibration is claimed.
            const sourceMap = (u, v) => { const qx = (u - .56) / (.82 + .38 * v), qy = (v - .49) / (.82 + .38 * v); return [(qy + .29 * qx) / .87 * 62, -(.58 * qx - qy) / (.87 * .9) * 62]; };
            function setupCity() {
                scene = new T.Scene();
                scene.background = new T.Color('#253832');
                scene.fog = new T.Fog('#253832', 145, 270);
                camera = new T.OrthographicCamera(-48, 48, 48, -48, .1, 450);
                const hemi = new T.HemisphereLight(0xe2ebdd, 0x53644f, 1.10);
                scene.add(hemi);
                const sun = new T.DirectionalLight(0xffead2, 2.1);
                sun.position.set(-55, 95, -40);
                sun.target.position.set(0, 0, 0);
                scene.add(sun, sun.target);
                sun.castShadow = true;
                sun.shadow.mapSize.set(2048, 2048);
                sun.shadow.camera.left = -85;
                sun.shadow.camera.right = 85;
                sun.shadow.camera.top = 85;
                sun.shadow.camera.bottom = -85;
                sun.shadow.camera.near = 1;
                sun.shadow.camera.far = 220;
                sun.shadow.bias = -.00025;
                sun.shadow.normalBias = .045;
                sun.shadow.radius = 3;
                const fill = new T.DirectionalLight(0xb3d5cf, .35);
                fill.position.set(60, 30, 75);
                scene.add(fill);
                const road = mat('road', '#58695f', .99);
                road.map = texture('road');
                const ground = new T.Mesh(new T.PlaneGeometry(210, 210), road);
                ground.rotation.x = -Math.PI / 2;
                ground.receiveShadow = true;
                scene.add(ground);
                const curb = mat('curb', '#b8b8a6'), pave = mat('pave', '#a7a998'), garden = mat('garden', '#687a59'), paint = mat('paint', '#e1dfc7'), yellow = mat('yellow', '#c0a66a'), metal = mat('metal', '#4a5450', .55, .15), glass = mat('glass', '#405650', .44, .17), trim = mat('trim', '#bfc0ad'), soil = mat('soil', '#777d64'), concrete = mat('concrete', '#8d988a'), roof = mat('roof', '#9da899'), refuge = mat('refuge', '#a79a83');
                roof.map = texture('roof');
                function surface(pts, m, y = .02, thick = 0, worldPts = false) { let p = worldPts ? pts : pts.map(a => sourceMap(...a)); const sh = new T.Shape(); p.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)); sh.closePath(); const g = thick ? new T.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false }) : new T.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); const mesh = new T.Mesh(g, m); mesh.position.y = y; mesh.castShadow = !!thick; mesh.receiveShadow = true; scene.add(mesh); return mesh; }
                function roadLine(a, b, m, w = .12, y = .018, dashed = false) { let [x, z] = sourceMap(...a), [X, Z] = sourceMap(...b); let len = Math.hypot(X - x, Z - z), yaw = Math.atan2(X - x, Z - z); if (dashed) {
                    for (let d = 0; d < len; d += 4.2) {
                        let q = Math.min(2.3, len - d), f = (d + q / 2) / len;
                        box(m, lerp(x, X, f), y, lerp(z, Z, f), w, .018, q, yaw, false);
                    }
                }
                else
                    box(m, (x + X) / 2, y, (z + Z) / 2, w, .018, len, yaw, false); }
                function outline(poly, m, w = .10, y = .32) { for (let i = 0; i < poly.length; i++)
                    roadLine(poly[i], poly[(i + 1) % poly.length], m, w, y); }
                function sidewalk(pts, top = pave) { surface(pts, curb, .005, .22); surface(pts, top, .225, .085); outline(pts, concrete, .07, .319); }
                // Camera annotations define road margins, refuges, and crossings. Surroundings extend decoratively beyond the source frame.
                const roadEdge = cam.road.slice(0, -2);
                const upper = [[-.28, -.27], [1.35, -.27], [1.35, .59], ...roadEdge.slice().reverse(), [-.25, -.025]];
                sidewalk(upper);
                for (const p of cam.sidewalks)
                    sidewalk(p);
                sidewalk(cam.median, refuge);
                for (const p of cam.islands)
                    sidewalk(p, refuge);
                for (const p of [[[.695, .285], [.94, .33], [.945, .37], [.85, .372], [.72, .318]], [[.30, .085], [.44, .10], [.44, .115], [.30, .10]]])
                    surface(p, garden, .32, .05);
                // Far curb and lane edges use the same planar map as every track.
                for (let i = 0; i < roadEdge.length - 1; i++)
                    roadLine(roadEdge[i], roadEdge[i + 1], paint, .11, .028);
                for (const [a, b] of [[[0, .085], [.56, .411]], [[0, .206], [.485, .412]], [[0, .284], [.46, .455]], [[.69, .548], [1.20, .425]], [[.64, .594], [1.25, .6]], [[.54, .697], [1.25, .94]]])
                    roadLine(a, b, paint, .12, .023, true);
                roadLine(cam.stop[0], cam.stop[1], paint, .27, .026);
                // Intersect parallel stripes with the annotated crossing polygon, including the irregular foreground crossing.
                function zebra(poly, dir, n) { const p = poly.map(([x, y]) => [x * 1920, y * 1080]), L = Math.hypot(dir[0] * 1920, dir[1] * 1080), u = [dir[0] * 1920 / L, dir[1] * 1080 / L], v = [-u[1], u[0]], s = p.map(a => a[0] * v[0] + a[1] * v[1]), min = Math.min(...s), step = (Math.max(...s) - min) / n; const clip = (p, c, sign) => { const out = []; for (let i = 0; i < p.length; i++) {
                    let a = p[i], b = p[(i + 1) % p.length], da = sign * (a[0] * v[0] + a[1] * v[1] - c), db = sign * (b[0] * v[0] + b[1] * v[1] - c);
                    if (da >= 0)
                        out.push(a);
                    if ((da >= 0) !== (db >= 0)) {
                        let f = da / (da - db);
                        out.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]);
                    }
                } return out; }; for (let i = 0; i < n; i++) {
                    let a = min + (i + .19) * step, b = a + .49 * step;
                    let stripe = clip(clip(p, a, 1), b, -1);
                    if (stripe.length >= 3)
                        surface(stripe.map(([x, y]) => [x / 1920, y / 1080]), paint, .027);
                } }
                cam.cross.forEach((p, i) => zebra(p, [[.86, .51], [-.89, -.46], [.95, .30]][i], [26, 20, 22][i]));
                // Aerial miniature buildings and trees, using the original edition's material and mesh style.
                for (let i = 0; i < 5; i++) {
                    let x = -54 + i * 19, z = -39 - range(0, 4);
                    building(x, z, 16, 17, range(5.5, 11.5), pick(['#a8aa97', '#a3ac9f', '#8d9d91', '#c0b5a0', '#92988c']));
                }
                for (let i = 0; i < 4; i++) {
                    let x = -56 + i * 22, z = -62;
                    building(x, z, 17, 18, range(8, 14), pick(['#a8aa97', '#a3ac9f', '#8d9d91', '#c0b5a0']));
                }
                // Scenery is drawn from the source team's annotated positions, with decorative dimensions.
                for (const [u, v, r, lift] of trees) {
                    const [x, z] = sourceMap(u, v);
                    box(soil, x, .36, z, 2.6, .14, 2.6);
                    tree(x, z, clamp(lift * 22, 3.3, 6.1));
                }
                // Tree-lined foreground sidewalk outside the recorded area; not a surveyed site map.
                const outer = [[-.30, .67], [-.03, .72], [-.03, 1.15], [-.30, 1.15]];
                sidewalk(outer);
                for (let y = .78; y < 1.15; y += .12) {
                    let [x, z] = sourceMap(-.15, y);
                    tree(x, z, 4.3);
                }
                function pole(u, v, h = 5.5) { let [x, z] = sourceMap(u, v); addStatic(geo.cyl, metal, x, h / 2 + .30, z, .11, h, .11); return [x, z]; }
                for (const [u, v] of [[.10, .60], [.70, .35], [.94, .43], [.28, .29]]) {
                    let [x, z] = pole(u, v);
                    box(metal, x + .66, 5.83, z, 1.42, .10, .12);
                    box(trim, x + 1.29, 5.78, z, .51, .16, .30);
                }
                // Bus shelter: original 3D forms with glazed panels, no billboard text.
                {
                    const [x, z] = sourceMap(.495, .15);
                    box(metal, x, .46, z, 5.6, .18, 1.8);
                    box(glass, x, 1.6, z - .85, 5.3, 2.1, .11);
                    box(trim, x, 2.9, z, 5.9, .17, 2.25);
                    for (const dx of [-2.6, 2.6]) {
                        box(metal, x + dx, 1.63, z, .12, 2.55, .12);
                        box(glass, x + dx, 1.63, z, .07, 2.1, 1.65);
                    }
                    box(trim, x, .78, z - .32, 4.5, .14, .44);
                }
                // Recorded signal is red throughout the selected time window.
                {
                    const [x, z] = pole(.598, .478, 3.7);
                    box(metal, x, 4.18, z, .53, 1.18, .40);
                    for (let k = 0; k < 3; k++) {
                        const color = [0xe54e42, 0xe5b866, 0x9ed674][k];
                        let bm = new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k === 0 ? 2.8 : .035, roughness: .4 });
                        const p = new T.Mesh(new T.SphereGeometry(.17, 12, 8), bm);
                        p.position.set(x, 4.52 - k * .36, z + .23);
                        p.scale.z = .45;
                        p.userData.signalLamp = true;
                        scene.add(p);
                        signalLamps.push(bm);
                    }
                }
                {
                    const [x, z] = pole(.64, .49, 3.5);
                    box(glass, x, 3.7, z, .83, .78, .13);
                    box(paint, x, 3.7, z + .08, .50, .46, .035);
                }
                // The camera export ends within the junction. These peripheral blocks are visual context only.
                function district(x, z, w, l, inner) {
                    box(curb, x, .11, z, w, .22, l, 0, false);
                    box(pave, x, .255, z, w - .18, .19, l - .18, 0, false);
                    for (let xx = x - w / 2 + 1.2; xx < x + w / 2; xx += 3.1)
                        box(concrete, xx, .357, z, .025, .012, l - .3, 0, false);
                    for (let zz = z - l / 2 + 1.2; zz < z + l / 2; zz += 3.1)
                        box(concrete, x, .357, zz, w - .3, .012, .025, 0, false);
                    inner();
                }
                district(-48, 33, 40, 53, () => {
                    building(-56, 22, 18, 19, 8.3, '#a8aa97');
                    building(-38, 24, 12, 20, 5.2, '#8f9e90');
                    building(-55, 45, 17, 15, 11.2, '#9aa491');
                    park(-37, 46, 15, 15);
                    for (let x = -63; x < -28; x += 7.4) {
                        box(soil, x, .40, 8.9, 2.35, .12, 2.35);
                        tree(x, 8.9, range(3.3, 5.1));
                    }
                    for (let z = 15; z < 58; z += 9.1) {
                        box(soil, -28.9, .40, z, 2.25, .12, 2.25);
                        tree(-28.9, z, range(3.2, 4.8));
                    }
                });
                district(45, 47, 30, 40, () => {
                    building(48, 44, 17, 18, 8.2, '#abb09e');
                    building(47, 60, 17, 10, 5.3, '#929b8d');
                    for (let z = 34; z < 64; z += 8) {
                        box(soil, 31.7, .40, z, 2.3, .12, 2.3);
                        tree(31.7, z, range(3.4, 5.0));
                    }
                });
                district(40, -35, 38, 24, () => {
                    building(35, -36, 20, 16, 9.5, '#a5a998');
                    building(53, -37, 11, 15, 7.3, '#9aa28f');
                    for (let x = 25; x < 57; x += 8) {
                        box(soil, x, .40, -24.3, 2.2, .12, 2.2);
                        tree(x, -24.3, range(3.0, 4.4));
                    }
                });
                // Unobserved asphalt continues past the edge of the recorded view; no artificial traffic is added.
                for (let x = -90; x < -48; x += 6.3) {
                    for (let z of [-17, -10, 1.6])
                        box(paint, x, .018, z, 2.9, .019, .105, 0, false);
                }
                for (let x = 11; x < 88; x += 6.3) {
                    for (let z of [-15, -7, 1])
                        box(paint, x, .018, z, 2.9, .019, .105, 0, false);
                }
                for (let z = 34; z < 85; z += 6.3) {
                    for (let x of [2.3, 9.6, 17.8])
                        box(paint, x, .018, z, .105, .019, 2.9, 0, false);
                }
                for (const [x, z] of [[-62, 5.4], [-34, 5.4], [31, 23], [39, -22], [60, -22], [6, 69]]) {
                    addStatic(geo.cyl, metal, x, 2.75, z, .11, 5.5, .11);
                    box(metal, x + .57, 5.47, z, 1.24, .11, .12);
                    box(trim, x + 1.13, 5.42, z, .46, .13, .26);
                }
                // Asphalt inspection detail: fine seams, paired manhole lids and drains, model-space rather than screen graphics.
                const asphaltDark = mat('asphalt detail', '#56675d'), iron = mat('iron', '#46564e', .85, .22);
                for (const [x, z] of [[-19, -12], [-8, 12], [13, -12], [4, 31], [-30, -4]]) {
                    addStatic(geo.cyl, iron, x, .018, z, .41, .015, .41, 0, false);
                    addStatic(geo.cyl, asphaltDark, x, .030, z, .29, .012, .29, 0, false);
                }
                for (let x = -45; x < -5; x += 9.7) {
                    box(iron, x, .031, -19.1, .45, .015, .27, 0, false);
                    for (let k = -1; k <= 1; k++)
                        box(concrete, x + k * .12, .046, -19.1, .034, .01, .23, 0, false);
                }
                staticFlush();
                function tree(x, z, h) { const trunk = mat('trunk', '#655c4b'); addStatic(geo.cyl, trunk, x, h * .28 + .34, z, .19, h * .57, .19); const greens = ['#536f53', '#647e5d', '#71846a', '#526a53']; for (let k = 0; k < 6; k++) {
                    let a = k * 2.399;
                    let r = k ? range(.43, 1.05) : 0;
                    let rad = range(.76, 1.18) * h * .38;
                    addStatic(geo.leaf, mat('leaf' + (k % 4), greens[k % 4]), x + Math.cos(a) * r, h * .78 + range(-.18, .38), z + Math.sin(a) * r, rad, rad * range(.86, 1.25), rad, range(0, 3));
                } }
                function park(x, z, w, l) { box(garden, x, .40, z, w, .24, l); box(pave, x, .54, z, 2.1, .08, l); box(pave, x, .54, z, w, .08, 2.1); for (let i = 0; i < 6; i++) {
                    let a = i * Math.PI / 3;
                    tree(x + Math.cos(a) * 6, z + Math.sin(a) * 6, range(4.5, 6));
                } }
                function lamp(x, z, sx, sz, axis) { addStatic(geo.cyl, metal, x, 3.0, z, .09, 5.5, .09); if (axis) {
                    box(metal, x - sx * .65, 5.78, z, 1.4, .10, .10);
                    box(trim, x - sx * 1.27, 5.73, z, .51, .15, .28);
                }
                else {
                    box(metal, x, 5.78, z - sz * .65, .10, .10, 1.4);
                    box(trim, x, 5.73, z - sz * 1.27, .28, .15, .51);
                } }
                function building(x, z, w, l, h, c) {
                    let wall = mat('wall' + c, c), base = mat('base', '#818f83');
                    box(base, x, .55, z, w + .6, .42, l + .6);
                    box(wall, x, h * .5 + .7, z, w, h, l);
                    box(trim, x, h + .78, z, w + .18, .20, l + .18);
                    box(roof, x, h + .92, z, w - .22, .13, l - .22, 0, false);
                    // Architectural facade: recessed dark glazing plus rhythmic horizontal concrete bands.
                    const floors = Math.max(2, Math.floor(h / 2.65)), floorH = (h - .5) / floors;
                    for (let f = 0; f < floors; f++) {
                        let y = .94 + (f + .5) * floorH;
                        for (let s of [-1, 1]) {
                            let nx = Math.floor(w / 2.6), nz = Math.floor(l / 2.6);
                            for (let k = 0; k < nx; k++) {
                                let a = x - w / 2 + (k + .5) * w / nx;
                                box(glass, a, y, z + s * (l / 2 + .012), w / nx * .63, floorH * .58, .047, 0, false);
                                if ((k + f) % 3 === 0)
                                    box(trim, a, y - floorH * .32, z + s * (l / 2 + .07), w / nx * .69, .075, .14, 0, false);
                            }
                            for (let k = 0; k < nz; k++) {
                                let a = z - l / 2 + (k + .5) * l / nz;
                                box(glass, x + s * (w / 2 + .012), y, a, .047, floorH * .58, l / nz * .63, 0, false);
                            }
                        }
                    }
                    for (let s of [-1, 1]) {
                        box(wall, x, h + 1.13, z + s * (l / 2 - .14), w, .48, .24);
                        box(wall, x + s * (w / 2 - .14), h + 1.13, z, .24, .48, l);
                    }
                    const utilityX = x + w * range(-.25, .16), utilityZ = z + l * range(-.24, .22), uw = w * range(.19, .34), ul = l * range(.17, .30), uh = range(.72, 1.25);
                    box(concrete, utilityX, h + 1 + uh / 2, utilityZ, uw, uh, ul);
                    box(trim, utilityX, h + 1 + uh + .055, utilityZ, uw + .15, .11, ul + .15);
                    for (let k = 0; k < Math.floor(range(2, 5)); k++) {
                        let ax = x - w * .32 + k * 1.36, az = z + l * .33;
                        box(metal, ax, h + 1.26, az, 1.02, .62, 1.18);
                        box(trim, ax, h + 1.59, az, 1.06, .09, 1.22);
                        for (let j = 0; j < 4; j++)
                            box(metal, ax - .38 + j * .24, h + 1.642, az, .065, .012, .85, 0, false);
                    }
                }
            }
            function roundBox(w, l, h, r) { let sh = new T.Shape(), a = w / 2, b = l / 2; sh.moveTo(-a + r, -b); sh.lineTo(a - r, -b); sh.quadraticCurveTo(a, -b, a, -b + r); sh.lineTo(a, b - r); sh.quadraticCurveTo(a, b, a - r, b); sh.lineTo(-a + r, b); sh.quadraticCurveTo(-a, b, -a, b - r); sh.lineTo(-a, -b + r); sh.quadraticCurveTo(-a, -b, -a + r, -b); let g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: .055, bevelSize: .055, bevelSegments: 2, steps: 1, curveSegments: 3 }); g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g; }
            function cabinGeo() { const bottom = [[-.78, .74, -.95], [.78, .74, -.95], [.78, .74, .94], [-.78, .74, .94]], top = [[-.64, 1.24, -.56], [.64, 1.24, -.56], [.64, 1.24, .46], [-.64, 1.24, .46]], vs = [...bottom, ...top], tri = [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 4, 5, 6, 4, 6, 7, 3, 2, 1, 3, 1, 0], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(tri.map((n, i) => i % 3 === 0 ? n : i % 3 === 1 ? tri[i + 1] : tri[i - 1]).flatMap(i => vs[i]), 3)); g.computeVertexNormals(); return g; }
            const cars = [], groups = new Map();
            const cm = new T.Matrix4(), lm = new T.Matrix4(), cq = new T.Quaternion(), cv = new T.Vector3(), cs = new T.Vector3(), up = new T.Vector3(0, 1, 0);
            const palette = ['#d1cfc0', '#a4ae9e', '#687c73', '#d7c5a6', '#b77855', '#e1ded1', '#596b67', '#9eaa96'];
            const clsName = ['PERSON', 'BIKE', 'MOTO', 'CAR', 'BUS', 'TRUCK'];
            const bounds = [{ w: .48, h: 1.76, l: .58 }, { w: .68, h: 1.63, l: 1.85 }, { w: .78, h: 1.55, l: 2.05 }, { w: 1.96, h: 1.43, l: 4.4 }, { w: 2.65, h: 3.15, l: 9.5 }, { w: 2.55, h: 3.1, l: 7.2 }];
            const ditherMaterials = new WeakSet();
            function fadeMaterial(m) { if (ditherMaterials.has(m))
                return m; ditherMaterials.add(m); const original = m.onBeforeCompile; m.onBeforeCompile = function (shader, renderer) { original.call(this, shader, renderer); shader.vertexShader = 'attribute float aTrackAlpha; varying float vTrackAlpha;\n' + shader.vertexShader; shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTrackAlpha = aTrackAlpha;'); shader.fragmentShader = 'varying float vTrackAlpha;\n' + shader.fragmentShader; shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif(vTrackAlpha < 0.9999){float q=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(0.06711056,0.00583715)))); if(q >= vTrackAlpha) discard;}'); }; m.customProgramCacheKey = () => 'recorded-track-dither-v1'; return m; }
            function initCars() {
                const bodyMat = material('#ffffff', .46, .12), wind = material('#2f4340', .22, .24), tire = material('#2e3630', .95), hub = material('#b5b9a9', .42, .28), white = material('#f6edd1', .45), red = material('#b44d37', .5), pants = material('#414b43'), skin = material('#c4ad90'), hair = material('#4d5147'), shirt = material('#ffffff', .86), dark = material('#394843');
                const sphere = new T.SphereGeometry(1, 10, 8), wheel = new T.CylinderGeometry(.35, .35, .21, 12), rim = new T.CylinderGeometry(.20, .20, .225, 12);
                let cls = 3;
                function part(g, m, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, color = false, cast = false, animate = null) { let gr = groups.get(cls); if (!gr) {
                    gr = { parts: [], count: 0, capacity: [231, 6, 2, 178, 9, 26][cls] };
                    groups.set(cls, gr);
                } const meshGeo = g.clone(); const fade = new T.InstancedBufferAttribute(new Float32Array(gr.capacity), 1); fade.setUsage(T.DynamicDrawUsage); meshGeo.setAttribute('aTrackAlpha', fade); const im = new T.InstancedMesh(meshGeo, fadeMaterial(m), gr.capacity); im.userData.trackAlpha = fade.array; im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; im.castShadow = cast; if (cast)
                    im.customDepthMaterial = fadeMaterial(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })); im.receiveShadow = true; scene.add(im); const lq = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)); gr.parts.push({ im, fade, local: new T.Matrix4().compose(new T.Vector3(x, y, z), lq, new T.Vector3(sx, sy, sz)), color, animate, offset: new T.Vector3(x, y, z), scale: new T.Vector3(sx, sy, sz), rot: new T.Euler(rx, ry, rz) }); }
                // Exactly the car shell, windows, roof, tyres and wheel hubs from the approved Three.js prototype.
                part(roundBox(1.79, 4.22, .47, .25), bodyMat, 0, .25, 0, 1, 1, 1, 0, 0, 0, true, true);
                part(roundBox(1.67, 3.65, .20, .28), bodyMat, 0, .63, 0, 1, 1, 1, 0, 0, 0, true, false);
                part(cabinGeo(), wind, 0, 0, 0, 1, 1, 1, 0, 0, 0, false, true);
                part(roundBox(1.29, 1.06, .075, .15), bodyMat, 0, 1.20, -.03, 1, 1, 1, 0, 0, 0, true, false);
                for (let x of [-.87, .87])
                    for (let z of [-1.31, 1.31]) {
                        part(wheel, tire, x, .36, z, 1, 1, 1, 0, 0, Math.PI / 2);
                        part(rim, hub, x, .36, z, 1, 1, 1, 0, 0, Math.PI / 2);
                    }
                for (let x of [-.58, .58]) {
                    part(geo.box, white, x, .59, 2.10, .48, .14, .055);
                    part(geo.box, red, x, .59, -2.10, .44, .14, .055);
                }
                // Flush dark radiator, side mirrors, bumpers and subtle panel lines. These use the same chassis hard points.
                part(geo.box, dark, 0, .43, 2.155, .84, .12, .045);
                part(geo.box, dark, 0, .38, -2.155, .98, .11, .045);
                part(geo.box, hub, 0, .53, -2.184, .34, .11, .035);
                for (let s of [-1, 1]) {
                    part(roundBox(.22, .29, .115, .075), bodyMat, s * .89, .87, .59, 1, 1, 1, 0, 0, 0, true, false);
                    part(geo.box, wind, s * .915, .94, .53, .12, .045, .12);
                    part(geo.box, dark, s * .908, .66, -.13, .017, .015, 1.75);
                    part(geo.box, bodyMat, s * .902, .69, .25, .025, .06, .20, 0, 0, 0, true, false);
                    part(geo.box, bodyMat, s * .902, .69, -.57, .025, .06, .20, 0, 0, 0, true, false);
                }
                // Buses and trucks are proper solid meshes with glazed cabin, recessed wheels and rooftop fixtures.
                cls = 4;
                part(roundBox(2.55, 9.1, .75, .27), bodyMat, 0, .5, 0, 1, 1, 1, 0, 0, 0, true, true);
                part(roundBox(2.43, 8.82, 1.91, .23), bodyMat, 0, 1.22, 0, 1, 1, 1, 0, 0, 0, true, true);
                part(geo.box, white, 0, 3.12, 0, 2.35, .10, 8.75);
                for (let s of [-1, 1]) {
                    for (let z = -3.6; z < 4; z += 1.22)
                        part(geo.box, wind, s * 1.225, 2.35, z, .025, .86, 1.10);
                    for (let z of [-3, 3])
                        part(wheel, tire, s * 1.24, .5, z, 1.35, 1.5, 1.35, 0, 0, Math.PI / 2);
                }
                part(geo.box, wind, 0, 2.31, 4.46, 2.10, 1.15, .045);
                part(geo.box, wind, 0, 2.42, -4.46, 1.92, .75, .045);
                part(geo.box, hub, 0, 3.22, -1, 1.45, .22, 2.3);
                for (let x of [-.86, .86]) {
                    part(geo.box, white, x, 1.0, 4.57, .52, .20, .055);
                    part(geo.box, red, x, .98, -4.57, .46, .20, .055);
                }
                cls = 5;
                part(roundBox(2.28, 6.8, .42, .22), dark, 0, .50, 0);
                part(roundBox(2.48, 4.5, 2.28, .15), bodyMat, 0, .84, -1.1, 1, 1, 1, 0, 0, 0, true, true);
                part(roundBox(2.35, 2.2, 1.94, .22), bodyMat, 0, .85, 2.23, 1, 1, 1, 0, 0, 0, true, true);
                part(geo.box, wind, 0, 2.15, 3.36, 1.95, .70, .04);
                for (let s of [-1, 1]) {
                    part(geo.box, wind, s * 1.18, 2.16, 2.30, .035, .68, 1.17);
                    for (let z of [-2.2, 2.15])
                        part(wheel, tire, s * 1.15, .48, z, 1.35, 1.5, 1.35, 0, 0, Math.PI / 2);
                }
                // Pedestrians: solid, shaded human figures, animated leg and arm swing (decorative, not measured poses).
                cls = 0;
                part(geo.cyl, shirt, 0, 1.19, 0, .24, .57, .16, 0, 0, 0, true, true);
                part(sphere, skin, 0, 1.66, 0, .13, .16, .13);
                part(sphere, hair, 0, 1.74, -.015, .135, .085, .135);
                part(geo.box, pants, 0, .81, 0, .39, .22, .25);
                for (let s of [-1, 1]) {
                    part(geo.cyl, pants, s * .10, .47, 0, .085, .70, .085, 0, 0, 0, false, false, { swing: s, pivot: .82 });
                    part(roundBox(.16, .29, .11, .045), dark, s * .1, .04, .05, 1, 1, 1, 0, 0, 0, false, false, { swing: s, pivot: .82 });
                    part(geo.cyl, shirt, s * .255, 1.19, .02, .065, .42, .065, 0, 0, -s * .10, true, false, { swing: -s, pivot: 1.39, amp: .55 });
                    part(sphere, skin, s * .265, .96, .03, .065, .08, .065, 0, 0, 0, false, false, { swing: -s, pivot: 1.39, amp: .55 });
                }
                for (cls of [1, 2]) {
                    const moto = cls === 2;
                    const wg = new T.CylinderGeometry(moto ? .29 : .34, moto ? .29 : .34, moto ? .14 : .065, 14);
                    for (let z of [-.62, .62]) {
                        part(wg, tire, 0, .32, z, 1, 1, 1, 0, 0, Math.PI / 2);
                        part(new T.CylinderGeometry(.22, .22, .075, 12), hub, 0, .32, z, 1, 1, 1, 0, 0, Math.PI / 2);
                    }
                    part(geo.box, dark, 0, .58, 0, .12, .12, 1.12);
                    part(geo.cyl, hub, 0, .57, .53, .055, .63, .055, -.30);
                    part(geo.box, hub, 0, .88, .45, .65, .07, .075);
                    if (moto)
                        part(roundBox(.46, .73, .33, .14), bodyMat, 0, .54, 0, 1, 1, 1, 0, 0, 0, true, true);
                    part(geo.box, pants, 0, .81, -.16, .35, .15, .40);
                    part(geo.cyl, shirt, 0, 1.11, .06, .22, .54, .14, .25, 0, 0, true, true);
                    part(sphere, skin, 0, 1.48, .15, .13, .15, .13);
                    for (let s of [-1, 1]) {
                        part(geo.cyl, pants, s * .16, .61, .09, .08, .46, .08, .40);
                        part(geo.cyl, shirt, s * .22, 1.07, .34, .055, .40, .055, -.66, 0, 0, true);
                    }
                }
            }
            // Source: Imamatdin/zeroth-law-traffic, b8a4c1de97bb371c153a52dd15dc33198f9fd924, web/src/data/load.js
            const REF_W = 1920, REF_H = 1080;
            function floorIndex(arr, x) {
                let lo = 0, hi = arr.length - 1, ans = -1;
                while (lo <= hi) {
                    const m = (lo + hi) >> 1;
                    if (arr[m] <= x) {
                        ans = m;
                        lo = m + 1;
                    }
                    else
                        hi = m - 1;
                }
                return ans;
            }
            function decodeTracks(replay) {
                const T = replay.t;
                const q = replay.q;
                return replay.tracks.map((tr) => {
                    const n = tr.k.length;
                    const ts = new Float64Array(n), x = new Float32Array(n), y = new Float32Array(n);
                    const w = new Float32Array(n), h = new Float32Array(n), v = new Float32Array(n), hd = new Float32Array(n);
                    const st = new Float32Array(n), face = new Int8Array(n), walk = new Float32Array(n);
                    for (let i = 0; i < n; i++) {
                        ts[i] = T[tr.k[i]];
                        x[i] = (tr.x[i] / q) * REF_W;
                        y[i] = (tr.y[i] / q) * REF_H;
                        w[i] = (tr.w[i] / q) * REF_W;
                        h[i] = (tr.h[i] / q) * REF_H;
                        v[i] = tr.v[i] / 100;
                        hd[i] = tr.hd[i];
                        st[i] = tr.st[i] / 10;
                    }
                    let last = 0;
                    let firstDecided = -1;
                    for (let i = 0; i < n; i++) {
                        let j0 = i, j1 = i;
                        while (j0 > 0 && ts[i] - ts[j0 - 1] <= 0.6)
                            j0--;
                        while (j1 < n - 1 && ts[j1 + 1] - ts[i] <= 0.6)
                            j1++;
                        const dx = x[j1] - x[j0];
                        if (Math.abs(dx) > 0.12 * h[i]) {
                            last = dx > 0 ? 1 : -1;
                            if (firstDecided < 0)
                                firstDecided = i;
                        }
                        face[i] = last;
                    }
                    const initial = firstDecided < 0 ? 1 : face[firstDecided];
                    for (let i = 0; i < n && face[i] === 0; i++)
                        face[i] = initial;
                    for (let i = 1; i < n; i++)
                        walk[i] = walk[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]) / Math.max(h[i], 1);
                    return { id: tr.id, cls: tr.cls, raw: tr.raw, t0: ts[0], t1: ts[n - 1], ts, x, y, w, h, v, hd, st, face, walk };
                });
            }
            function poseAt(tr, t) {
                if (t < tr.t0 || t > tr.t1)
                    return null;
                const i = floorIndex(tr.ts, t);
                const j = Math.min(i + 1, tr.ts.length - 1);
                const u = j === i ? 0 : (t - tr.ts[i]) / (tr.ts[j] - tr.ts[i]);
                const L = (a) => a[i] + (a[j] - a[i]) * u;
                let dh = tr.hd[j] - tr.hd[i];
                if (dh > 180)
                    dh -= 360;
                if (dh < -180)
                    dh += 360;
                return {
                    x: L(tr.x), y: L(tr.y), w: L(tr.w), h: L(tr.h), v: L(tr.v), hd: tr.hd[i] + dh * u,
                    st: u < 0.5 ? tr.st[i] : tr.st[j], face: tr.face[u < 0.5 ? i : j], walk: L(tr.walk), i,
                };
            }
            // Offline excerpt: retain the exact native samples and the full-source decoder's facing and walk origin.
            // Bounding-box width, heading and stopped-duration are unavailable in the excerpt, and not consumed by the 3D renderer.
            function decodePreview(list) {
                const b = Uint8Array.from(atob(nativeMeta.replace(/\s/g, '')), c => c.charCodeAt(0));
                let hash = 2166136261;
                for (const v of b)
                    hash = Math.imul(hash ^ v, 16777619) >>> 0;
                if (hash !== 0x6d454f44)
                    throw Error('Native metadata checksum');
                let o = 0;
                const U = () => { let n = 0, k = 0, v; do {
                    if (o >= b.length)
                        throw Error('Truncated metadata');
                    v = b[o++];
                    n |= (v & 127) << k;
                    k += 7;
                } while (v & 128); return n >>> 0; }, D = () => { const v = U(); return v & 1 ? -(v + 1) / 2 : v / 2; };
                const num = U();
                if (num !== list.length)
                    throw Error('Track count mismatch');
                const out = [];
                for (const r of list) {
                    const id = U(), n = U();
                    if (id !== r.id || n !== r.ts.length)
                        throw Error('Metadata track mismatch');
                    const ts = Float64Array.from(r.ts), x = Float32Array.from(r.p, p => p[0]), y = Float32Array.from(r.p, p => p[1]), h = new Float32Array(n), v = new Float32Array(n), face = new Int8Array(n), walk = new Float32Array(n);
                    let H = 0, V = 0;
                    for (let i = 0; i < n; i++) {
                        H += D();
                        V += D();
                        h[i] = H / 10000 * 1080;
                        v[i] = V / 100;
                    }
                    for (let i = 0; i < n; i++)
                        face[i] = (b[o + (i >> 3)] >> (i & 7)) & 1 ? 1 : -1;
                    o += Math.ceil(n / 8);
                    walk[0] = new DataView(b.buffer, b.byteOffset + o, 4).getFloat32(0, true);
                    o += 4;
                    for (let i = 1; i < n; i++)
                        walk[i] = walk[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]) / Math.max(h[i], 1);
                    out.push({ id: r.id, cls: r.cls, ts, x, y, h, v, face, walk, t0: ts[0], t1: ts[n - 1], w: new Float32Array(n).fill(NaN), hd: new Float32Array(n).fill(NaN), st: new Float32Array(n).fill(NaN) });
                }
                if (o !== b.length)
                    throw Error('Metadata length mismatch');
                return out;
            }
            // A 3D bearing is not present in the original footage export. Use one road-aligned
            // orientation per motor vehicle, derived from the existing decoder's facing.
            // Pedestrians keep the original per-pose facing and distance-based walking animation.
            function prepareNative(tr) { tr.world = Array.from(tr.x, (x, i) => sourceMap(x / W, tr.y[i] / H)); let sum = 0; for (const f of tr.face)
                sum += f; tr.fixedFace = sum === 0 ? tr.face[0] : Math.sign(sum); return tr; }
            tracks = decodePreview(tracks).map(prepareNative);
            let fullLoaded = false, sourceState = 'loading', dataSource = 'embedded native foot points', replayStart = 11.612, replayEnd = 21.622, loadedSampleCount = nativeCount;
            let playbackAnchor = t, visibilityRevision = 0, cameraState = null;
            function planVisibility() { } // No lifecycle filters; all source-active objects are rendered.
            function outsideViewport(c, pad = 5) { const [x, y, w, h] = screenBounds(c); return x + w < -pad || x > width + pad || y + h < -pad || y > height + pad; }
            // This is a read-only, native export. The source blob checksum is checked whenever SubtleCrypto is available.
            const SOURCE_ROOT = 'https://raw.githubusercontent.com/Imamatdin/zeroth-law-traffic/b8a4c1de97bb371c153a52dd15dc33198f9fd924/web/public/data/C3905/';
            const SOURCE_URLS = [SOURCE_ROOT + 'replay.json', 'https://cdn.jsdelivr.net/gh/Imamatdin/zeroth-law-traffic@b8a4c1de97bb371c153a52dd15dc33198f9fd924/web/public/data/C3905/replay.json', 'https://zeroth-law-traffic.vercel.app/data/C3905/replay.json'];
            const SOURCE_SHA = 'e94bbb13ca47f2c8dc30a8a5a7efc77dbd33283d';
            function decodeNative(j) {
                if (j.video !== 'C3905.MP4' || j.q !== 10000 || j.width !== 3840 || j.height !== 2160 || j.duration !== 127.6275 || j.t.length !== 1275 || j.tracks.length !== 452)
                    throw Error('Not the pinned C3905 source export');
                if (j.t.some((t, i) => !Number.isFinite(t) || (i && t <= j.t[i - 1])))
                    throw Error('Invalid timestamps');
                let ids = new Set(), n = 0;
                for (const r of j.tracks) {
                    if (ids.has(r.id) || !Number.isInteger(r.cls) || r.cls < 0 || r.cls > 5 || !r.k.length)
                        throw Error('Invalid track identity');
                    ids.add(r.id);
                    for (let i = 0; i < r.k.length; i++) {
                        const k = r.k[i];
                        if (!Number.isInteger(k) || k < 0 || k >= j.t.length || (i && k <= r.k[i - 1]) || ['x', 'y', 'w', 'h', 'v', 'hd', 'st'].some(key => !Number.isFinite(r[key][i])))
                            throw Error('Invalid source observation');
                        n++;
                    }
                }
                if (n !== 31938)
                    throw Error('Unexpected number of native observations');
                return { tracks: decodeTracks(j).map(prepareNative), times: j.t.slice(), duration: j.duration, n };
            }
            async function validateText(text) { if (globalThis.crypto?.subtle) {
                const enc = new TextEncoder(), body = enc.encode(text), prefix = enc.encode('blob ' + body.length + '\0'), buf = new Uint8Array(prefix.length + body.length);
                buf.set(prefix);
                buf.set(body, prefix.length);
                const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1', buf)), x => x.toString(16).padStart(2, '0')).join('');
                if (digest !== SOURCE_SHA)
                    throw Error('Source checksum mismatch');
            } return decodeNative(JSON.parse(text)); }
            function status(text, state) { sourceState = state; $('sourceStatus').textContent = text; $('sourceStatus').dataset.state = state; $('sourceLoad').hidden = state === 'full'; $('sourceRetry').hidden = state === 'full' || state === 'loading'; $('engineLabel').textContent = state === 'full' ? 'RECORDED TRACKS / 3D' : 'NATIVE EXCERPT / 3D'; $('recordingLabel').textContent = state === 'full' ? '01 / C3905.MP4 · FULL RECORDING' : '01 / C3905.MP4 · NATIVE EXCERPT'; }
            function rebuildTimeline() { const scrub = $('replayScrub'); scrub.min = replayStart; scrub.max = replayEnd; scrub.value = t; $('replayStart').textContent = replayStart.toFixed(1) + ' S'; $('replayEnd').textContent = replayEnd.toFixed(1) + ' S'; const marks = $('replayMarks'); marks.replaceChildren(); for (const e of events) {
                let a = clamp((e.start - replayStart) / (replayEnd - replayStart), 0, 1), b = clamp((e.end - replayStart) / (replayEnd - replayStart), 0, 1);
                if (b <= a)
                    continue;
                const i = document.createElement('i');
                i.style.left = a * 100 + '%';
                i.style.width = (b - a) * 100 + '%';
                marks.appendChild(i);
            } const items = $('eventItems'); items.replaceChildren(); for (const [i, e] of events.entries()) {
                const button = document.createElement('button');
                button.className = 'event-link';
                button.dataset.event = e.id;
                const tr = tracks.find(tr => tr.id === e.id);
                const start = Math.max(replayStart, e.start, tr?.t0 ?? replayStart), end = Math.min(replayEnd, e.end, tr?.t1 ?? replayEnd);
                button.dataset.time = Math.max(replayStart, Math.min(end, start + .45)).toFixed(3);
                button.setAttribute('aria-pressed', 'false');
                const a = document.createElement('span');
                a.textContent = String(i + 1).padStart(2, '0') + ' / #' + e.id;
                const b = document.createElement('span');
                b.textContent = '↗';
                button.append(a, document.createTextNode(e.label + ' '), b);
                items.append(button);
            } }
            function installFull(data, source) { pendingFull = null; $('sourceRetry').textContent = '[ Retry ]'; tracks = data.tracks; times = data.times; replayStart = 0; replayEnd = data.duration; fullLoaded = true; loadedSampleCount = data.n; dataSource = source; events = allEvents.slice().sort((a, b) => a.start - b.start); t = clamp(t, replayStart, replayEnd); playbackAnchor = t; visibilityRevision++; selected = null; rebuildTimeline(); status('Full source loaded · 452 track IDs · 127.6 s', 'full'); $('replayDescription').textContent = 'Full C3905 export: 452 track IDs, 31,938 native observations. Original source decoder and pose interpolation; all active pedestrians and vehicles are rendered. Model orientation, size and the ground map are illustrative.'; draw(true); }
            let loadGeneration = 0, userPaused = false, pendingFull = null;
            async function loadFull() { if (scope.disposed)
                return; const generation = ++loadGeneration; status('Loading the original C3905 recording…', 'loading'); const urls = SOURCE_URLS; const jobs = urls.map(async (url) => { const ctrl = new AbortController(), timer = scope.setTimeout(() => ctrl.abort(), 9000); try {
                const res = await scope.fetch(url, { signal: ctrl.signal, credentials: 'omit' });
                if (!res.ok)
                    throw Error('HTTP ' + res.status);
                return { data: await validateText(await res.text()), url };
            }
            finally {
                scope.clearTimeout(timer);
            } }); try {
                const result = await Promise.any(jobs);
                if (scope.disposed || generation !== loadGeneration)
                    return;
                if (localDocument) {
                    installFull(result.data, result.url);
                }
                else {
                    installFull(result.data, result.url);
                }
            }
            catch (e) {
                if (scope.disposed || generation !== loadGeneration)
                    return;
                status('Offline native excerpt · 84 IDs · 2,690 original foot points. Full recording unavailable; retry or open replay.json.', 'preview');
            } }
            const localAnimated = new T.Matrix4(), qa = new T.Quaternion(), va = new T.Vector3();
            function modelFor(tr, p, time) {
                const b = bounds[tr.cls], scale = tr.cls === 0 ? 1.10 : tr.cls === 3 ? 1.05 : 1.0;
                const [x, z] = sourceMap(p.x / W, p.y / H), f = tr.cls === 0 ? p.face : tr.fixedFace;
                const angle = f > 0 ? Math.PI / 2 : -Math.PI / 2;
                return { id: tr.id, cls: tr.cls, x, z, angle, scale, bounds: b, active: events.some(e => e.id === tr.id && time >= e.start && time <= e.end), speed: p.v, alpha: 1, solidAlpha: 1, kind: 'solid', gap: false, stationary: p.v < .15, px: p.x, py: p.y, face: p.face, walk: p.walk, history: [] };
            }
            function observationsAt(time) { const out = []; for (const tr of tracks) {
                const p = poseAt(tr, time);
                if (p)
                    out.push(modelFor(tr, p, time));
            } return out; }
            function updateCars(dt) {
                cars.length = 0;
                for (const g of groups.values())
                    g.count = 0;
                for (const tr of tracks) {
                    const p = poseAt(tr, t);
                    if (!p)
                        continue;
                    const c = modelFor(tr, p, t);
                    for (let n = Math.max(0, floorIndex(tr.ts, t - 3.6)); n <= p.i; n++)
                        c.history.push(tr.world[n]);
                    if (c.history.length)
                        c.history.push([c.x, c.z]);
                    cars.push(c);
                    let g = groups.get(tr.cls);
                    if (!g || g.count >= g.capacity)
                        throw Error('Native class capacity exceeded');
                    let ix = g.count++;
                    const color = new T.Color(palette[tr.id % palette.length]);
                    let scale = c.scale, y = tr.cls === 0 ? .12 : .045;
                    cq.setFromAxisAngle(up, c.angle);
                    cm.compose(cv.set(c.x, y, c.z), cq, cs.set(scale, scale, scale));
                    for (const part of g.parts) {
                        let l = part.local;
                        if (part.animate && p.v > .25) {
                            let a = part.animate, ang = Math.sin(p.walk * Math.PI * 1.35) * .43 * a.swing * (a.amp || 1), dy = part.offset.y - a.pivot, dz = part.offset.z;
                            va.set(part.offset.x, a.pivot + Math.cos(ang) * dy - Math.sin(ang) * dz, Math.sin(ang) * dy + Math.cos(ang) * dz);
                            qa.setFromEuler(new T.Euler(part.rot.x + ang, part.rot.y, part.rot.z));
                            l = localAnimated.compose(va, qa, part.scale);
                        }
                        lm.multiplyMatrices(cm, l);
                        part.im.setMatrixAt(ix, lm);
                        part.fade.setX(ix, 1);
                        if (part.color)
                            part.im.setColorAt(ix, color);
                    }
                }
                for (const gr of groups.values())
                    for (const part of gr.parts) {
                        part.im.count = gr.count;
                        part.im.instanceMatrix.needsUpdate = true;
                        part.fade.needsUpdate = true;
                        if (part.im.instanceColor)
                            part.im.instanceColor.needsUpdate = true;
                    }
                const signal = signalAt(t);
                if (lastSignal !== signal) {
                    signalLamps.forEach((m, i) => m.emissiveIntensity = ['red', 'yellow', 'green'][i] === signal ? 2.8 : .035);
                    if (renderer && renderer.invalidateStatic)
                        renderer.invalidateStatic();
                    lastSignal = signal;
                }
                const read = $('replayTime');
                if (read) {
                    read.textContent = t.toFixed(1) + ' s';
                    $('replayScrub').value = t;
                    $('replayCount').textContent = cars.filter(c => c.cls === 0).length + ' people / ' + cars.filter(c => c.cls !== 0).length + ' vehicles / signal ' + signal;
                }
            }
            function project(x, y, z) { V.set(x, y, z).project(camera); return [(V.x * .5 + .5) * width, (.5 - V.y * .5) * height, V.z]; }
            function screenBounds(c) { let l = Infinity, b = Infinity, r = -Infinity, a = -Infinity; let B = c.bounds, co = Math.cos(c.angle), si = Math.sin(c.angle); for (let x of [-B.w * .5, B.w * .5])
                for (let y of [.03, B.h])
                    for (let z of [-B.l * .5, B.l * .5]) {
                        let p = project(c.x + (x * co + z * si) * c.scale, y * c.scale, c.z + (-x * si + z * co) * c.scale);
                        l = Math.min(l, p[0]);
                        b = Math.min(b, p[1]);
                        r = Math.max(r, p[0]);
                        a = Math.max(a, p[1]);
                    } return [l, b, r - l, a - b]; }
            let selected = null;
            let regions = [];
            function drawHUD() {
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.clearRect(0, 0, width, height);
                const edge = split * width;
                regions = [];
                const mobile = width < 600;
                const labelSet = [];
                ctx.save();
                ctx.beginPath();
                ctx.rect(edge, 0, width - edge, height);
                ctx.clip();
                ctx.fillStyle = mode === 'catalogue' ? 'rgba(8,28,23,.25)' : 'rgba(8,28,23,.19)';
                ctx.fillRect(edge, 0, width - edge, height);
                ctx.font = `${mobile ? 9 : 11}px ui-monospace, SFMono-Regular, Consolas, monospace`;
                ctx.lineWidth = 1;
                ctx.lineCap = 'round';
                const ordered = cars.slice().sort((a, b) => Number(b.id === selected) - Number(a.id === selected) || Number(b.active) - Number(a.active) || Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
                for (const c of ordered) {
                    const [x, y, w, h] = screenBounds(c);
                    if (x + w < 0 || x > width || y + h < 0 || y > height || w < 2)
                        continue;
                    regions.push({ id: c.id, cls: c.cls, x, y, w, h, kind: c.kind });
                    if (x + w < edge)
                        continue;
                    let active = c.active, chosen = c.id === selected, color = chosen ? '#fff2ba' : active ? '#f0b783' : c.cls === 0 ? '#c8dbbc' : '#dcf1a7';
                    ctx.strokeStyle = color;
                    ctx.fillStyle = color;
                    if (c.history.length > 2) {
                        ctx.beginPath();
                        c.history.forEach((p, i) => { let q = project(p[0], .06, p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
                        ctx.globalAlpha = (chosen ? .94 : active ? .62 : c.cls === 0 ? .24 : .38) * c.alpha;
                        ctx.setLineDash(c.kind !== 'solid' ? [3, 3] : []);
                        ctx.lineWidth = chosen ? 2 : active ? 1.25 : .8;
                        ctx.stroke();
                        const p = project(c.x, .08, c.z);
                        ctx.beginPath();
                        ctx.arc(p[0], p[1], chosen ? 3 : 1.6, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.globalAlpha = (chosen ? .98 : active ? .86 : c.cls === 0 ? .46 : .64) * c.alpha;
                    ctx.setLineDash(c.kind !== 'solid' ? [3, 3] : []);
                    ctx.lineWidth = chosen ? 1.8 : active ? 1.25 : .8;
                    const pad = active || chosen ? 3 : 1.5;
                    if ((c.cls === 0 || c.kind !== 'solid') && !chosen && !active) {
                        const q = Math.min(3, w * .45);
                        ctx.beginPath();
                        ctx.moveTo(x, y + q);
                        ctx.lineTo(x, y);
                        ctx.lineTo(x + q, y);
                        ctx.moveTo(x + w - q, y);
                        ctx.lineTo(x + w, y);
                        ctx.lineTo(x + w, y + q);
                        ctx.moveTo(x, y + h - q);
                        ctx.lineTo(x, y + h);
                        ctx.lineTo(x + q, y + h);
                        ctx.moveTo(x + w - q, y + h);
                        ctx.lineTo(x + w, y + h);
                        ctx.lineTo(x + w, y + h - q);
                        ctx.stroke();
                    }
                    else
                        ctx.strokeRect(x - pad, y - pad, w + 2 * pad, h + 2 * pad);
                    if (chosen || active || (c.cls !== 0 && (c.id % 3 === 0 || !mobile) && w > 12)) {
                        const prefix = c.kind === 'gap' ? 'GAP ' : c.kind === 'acquired' ? 'ACQ ' : c.kind === 'lost' ? 'LOST ' : chosen || active ? clsName[c.cls] + ' ' : '';
                        const txt = prefix + '#' + c.id;
                        let lx = Math.max(edge + 3, x - 2), ly = y - 5, tw = ctx.measureText(txt).width + 8;
                        if (ly > 15 && lx + tw < width && labelSet.every(a => Math.abs(a[1] - ly) > 14 || lx > a[0] + a[2] + 3 || lx + tw + 3 < a[0])) {
                            labelSet.push([lx, ly, tw]);
                            ctx.fillStyle = '#1a2c25';
                            ctx.globalAlpha = .88 * c.alpha;
                            ctx.fillRect(lx - 2, ly - 11, tw, 14);
                            ctx.fillStyle = color;
                            ctx.globalAlpha = c.alpha;
                            ctx.fillText(txt, lx + 2, ly);
                        }
                    }
                }
                ctx.restore();
                ctx.globalAlpha = 1;
                ctx.setLineDash([]);
            }
            function resize() { if (!renderer)
                return; const r = host.getBoundingClientRect(); width = Math.max(1, r.width); height = Math.max(1, r.height); dpr = Math.min(window.devicePixelRatio || 1, width < 600 ? 1.65 : 1.5); renderer.setPixelRatio(dpr); renderer.setSize(width, height, false); hud.width = Math.round(width * dpr); hud.height = Math.round(height * dpr); hud.style.width = width + 'px'; hud.style.height = height + 'px'; draw(true); }
            // Camera restored from the original zeroth-law-three.html, not the later V1 camera.
            function setOriginalCamera() {
                viewMix = mode === 'detail' ? 1 : 0;
                const aspect = width / height;
                const mobile = width < 680;
                let field = lerp(mobile ? 52 : 76, mobile ? 50 : 74, viewMix);
                let halfV = field / 2;
                if (aspect < 1)
                    halfV = field / (2 * aspect);
                camera.left = -halfV * aspect;
                camera.right = halfV * aspect;
                camera.top = halfV;
                camera.bottom = -halfV;
                camera.updateProjectionMatrix();
                let yaw = lerp(.48, .72, viewMix), pitch = lerp(1.11, 1.02, viewMix), dist = 145;
                let tx = lerp(mobile ? 0 : 9, 0, viewMix), tz = lerp(mobile ? 0 : -6, 0, viewMix);
                camera.position.set(tx + Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, tz + Math.cos(yaw) * Math.cos(pitch) * dist);
                camera.lookAt(tx, 0, tz);
                camera.updateMatrixWorld();
                cameraState = { yaw, pitch, dist, tx, tz, field, halfV, view: mode };
                planVisibility();
            }
            function draw(force = false) { if (!renderer || failed)
                return; try {
                setOriginalCamera();
                updateCars(0);
                renderer.render(scene, camera);
                drawHUD();
            }
            catch (err) {
                console.error('Scene render:', err);
                if (!software) {
                    try {
                        activateCompatibility();
                        return;
                    }
                    catch (second) {
                        console.error(second);
                    }
                }
                fallback('Could not render this scene on this device. Open the original recorded replay below.');
            } }
            function activateCompatibility() { if (software || failed)
                return; const old = renderer; software = true; canvas.hidden = true; $('software').hidden = false; renderer = makeSoftwareRenderer(T, $('software')); host.dataset.engine = 'software'; try {
                old?.dispose?.();
            }
            catch { } resize(); }
            function tick(now) { scope.requestAnimationFrame(tick); if (failed)
                return; if (software && now - last < 45)
                return; let elapsed = Math.min(.10, Math.max(0, (now - last) / 1000)); last = now; if (document.hidden || !visible)
                return; const move = !paused; let previous = split; split = reduced ? splitTarget : lerp(split, splitTarget, Math.min(1, elapsed * 12)); if (move) {
                if (fullLoaded) {
                    t += elapsed;
                    if (t >= replayEnd)
                        t = 0;
                }
                else {
                    t = Math.min(replayEnd, t + elapsed);
                    if (t >= replayEnd) {
                        paused = true;
                        setReplayPause?.(true, false);
                    }
                }
                draw();
            }
            else if (Math.abs(previous - split) > .0001)
                drawHUD(); frame++; }
            function init() {
                try {
                    ctx = hud.getContext('2d');
                    try {
                        if (localDocument)
                            throw Error('Local file: compatibility renderer');
                        renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
                        renderer.outputEncoding = T.sRGBEncoding;
                        renderer.toneMapping = T.ACESFilmicToneMapping;
                        renderer.toneMappingExposure = 1.04;
                        renderer.shadowMap.enabled = true;
                        renderer.shadowMap.type = T.PCFSoftShadowMap;
                    }
                    catch (e) {
                        software = true;
                        canvas.hidden = true;
                        renderer = makeSoftwareRenderer(T, $('software'));
                        $('software').hidden = false;
                    }
                    setupCity();
                    initCars();
                    ready = true;
                    host.dataset.engine = software ? 'software' : 'three';
                    $('engineLabel').textContent = 'PREVIEW / 3D';
                    rebuildTimeline();
                    scope.resizeObserver(resize).observe(host);
                    scope.intersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(host);
                    resize();
                    scope.requestAnimationFrame(tick);
                    scope.on(canvas, 'webglcontextlost', e => { e.preventDefault(); if (software)
                        return; try {
                        software = true;
                        canvas.hidden = true;
                        renderer = makeSoftwareRenderer(T, $('software'));
                        $('software').hidden = false;
                        host.dataset.engine = 'software';
                        $('engineLabel').textContent = fullLoaded ? 'RECORDED TRACKS / 3D' : 'PREVIEW / 3D';
                        resize();
                    }
                    catch (err) {
                        fallback('Graphics context lost. Showing a static preview.');
                    } });
                }
                catch (e) {
                    console.error(e);
                    fallback('WebGL unavailable. Showing a static procedural preview.');
                }
            }
            function fallback(message) { failed = true; paused = true; host.dataset.engine = 'fallback'; $('engineLabel').textContent = 'RENDERER UNAVAILABLE'; $('renderNote').textContent = message + ' '; const link = document.createElement('a'); link.href = 'https://zeroth-law-traffic.vercel.app'; link.textContent = 'Original project replay ↗'; $('renderNote').append(link); $('renderNote').hidden = false; $('detailCaption').textContent = message; for (const el of scope.all('[data-render-control]'))
                el.disabled = true; }
            world3D = { setMode(m) { const changed = mode !== m; mode = m; splitTarget = m === 'detail' ? .52 : 0; viewMix = m === 'detail' ? 1 : 0; split = splitTarget; if (changed) {
                    t = replayStart;
                    playbackAnchor = t;
                    visibilityRevision++;
                    selected = null;
                } resize(); }, setSplit(v) { split = splitTarget = clamp(v, 0, 1); if (ready && !failed)
                    drawHUD(); }, setPaused(v, fromUser = true) { if (fromUser)
                    userPaused = v; paused = v; if (!v && t >= replayEnd) {
                    t = replayStart;
                    playbackAnchor = t;
                    visibilityRevision++;
                    draw(true);
                } }, seek(v) { const x = Number(v); if (!Number.isFinite(x))
                    return; t = clamp(x, replayStart, replayEnd); playbackAnchor = t; visibilityRevision++; draw(true); }, select(id) { selected = id; drawHUD(); }, get selected() { return selected; }, inspect(time) { return observationsAt(clamp(Number(time), replayStart, replayEnd)).map(c => ({ ...c, screen: screenBounds(c), outside: outsideViewport(c, 0) })); }, pick(x, y) { return regions.filter(r => x >= r.x - 5 && x <= r.x + r.w + 5 && y >= r.y - 5 && y <= r.y + r.h + 5).sort((a, b) => a.w * a.h - b.w * b.h)[0] || null; }, get ready() { return ready && !failed; }, get state() { return { engine: host.dataset.engine, mode, split, paused, revision: T.REVISION, time: t, camera: cameraState, anchor: playbackAnchor, tracks: new Set(tracks.map(x => x.id)).size, selected, cars: cars.length, active: cars.filter(x => x.active).map(x => x.id), dataHash: fullLoaded ? SOURCE_SHA : hash.toString(16), sourceState, dataSource, fullLoaded, samples: loadedSampleCount, start: replayStart, end: replayEnd, signal: signalAt(t), visibleTracks: cars.map(c => ({ id: c.id, cls: c.cls, px: c.px, py: c.py, x: c.x, z: c.z, angle: c.angle, alpha: c.alpha, solidAlpha: c.solidAlpha, kind: c.kind, segment: c.segment, entry: c.entry, seeded: c.seeded, gap: c.gap, stationary: c.stationary })), meshCounts: Object.fromEntries([...groups].map(([cls, g]) => [cls, g.parts[0].im.count])), drawCalls: renderer?.info.render.calls, triangles: renderer?.info.render.triangles }; } };
            scope.on($('sourceRetry'), 'click', () => { if (pendingFull) {
                const r = pendingFull;
                pendingFull = null;
                setReplayPause?.(true);
                installFull(r.data, r.url);
            }
            else
                loadFull(); });
            scope.on($('sourceFile'), 'change', async (e) => { const f = e.target.files?.[0]; if (!f)
                return; ++loadGeneration; try {
                const data = await validateText(await f.text());
                installFull(data, 'local replay.json');
            }
            catch (err) {
                status('Could not load this file: ' + err.message, 'preview');
            }
            finally {
                e.target.value = '';
            } });
            init();
            if (ready && !failed) {
                if (localDocument) {
                    status('Offline native excerpt · 84 IDs · 2,690 observations. Select Load full or open replay.json for the full recording.', 'preview');
                    $('sourceRetry').textContent = '[ Load full ]';
                }
                else
                    loadFull();
                if (!reduced)
                    scope.requestAnimationFrame(() => { if (!userPaused && paused)
                        setReplayPause?.(false, false); });
            }
        })();
        (function () {
            const $ = id => scope.byId(id);
            let paused = true, split = 52;
            function setSplit(v) { split = Number(v); $('split').value = split; $('splitLine').style.left = split + '%'; $('detailScene').dataset.single = split === 0 || split === 100 ? 'true' : 'false'; $('cameraLabel').style.visibility = split < 13 ? 'hidden' : 'visible'; $('tracksLabel').style.visibility = split > 87 ? 'hidden' : 'visible'; $('cameraBtn').setAttribute('aria-pressed', String(split === 100)); $('tracksBtn').setAttribute('aria-pressed', String(split === 0)); $('splitBtn').setAttribute('aria-pressed', String(split > 0 && split < 100)); world3D?.setSplit(split / 100); }
            setPerceptionReveal = setSplit;
            scope.on($('split'), 'input', e => setSplit(e.target.value));
            scope.on($('cameraBtn'), 'click', () => setSplit(100));
            scope.on($('splitBtn'), 'click', () => setSplit(52));
            scope.on($('tracksBtn'), 'click', () => setSplit(0));
            function setPause(v, fromUser = true) { paused = v; $('pauseBtn').setAttribute('aria-pressed', String(v)); $('pauseBtn').textContent = v ? '[ Play ]' : '[ Pause ]'; world3D?.setPaused(v, fromUser); }
            setReplayPause = setPause;
            scope.on($('pauseBtn'), 'click', () => setPause(!paused));
            setSplit(52);
            setPause(true, false);
        })();
        (() => { const $ = id => scope.byId(id); const select = (id, time) => { if (time !== undefined) {
            world3D.seek(time);
            if ($('pauseBtn').getAttribute('aria-pressed') === 'false')
                $('pauseBtn').click();
        } world3D.select(id); $('tracksBtn').click(); scope.all('[data-event]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.event) === id))); $('trackInfo').textContent = id === null ? 'Select an observation to highlight its track. These are provisional engine outputs, not verified violations.' : 'Track #' + id + ' · exported detection identity. Model size, bearing and color are illustrative. Original track positions are retained.'; $('clearTrack').hidden = id === null; }; scope.on($('replayScrub'), 'input', e => { if ($('pauseBtn').getAttribute('aria-pressed') === 'false')
            $('pauseBtn').click(); world3D.seek(e.target.value); }); scope.on($('eventItems'), 'click', e => { const b = e.target.closest('[data-event]'); if (!b)
            return; select(Number(b.dataset.event), Number(b.dataset.time)); $('detailScene').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }); scope.assign($('clearTrack'), "onclick", () => select(null)); })();
        (() => {
            'use strict';
            const $ = id => scope.byId(id), host = $('detailScene'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
            let serial = 0;
            function cancel() { serial++; host.dataset.scan = 'false'; $('scanBtn').removeAttribute('aria-busy'); }
            for (const id of ['cameraBtn', 'tracksBtn', 'splitBtn', 'pauseBtn', 'split', 'replayScrub', 'clearTrack'])
                scope.on($(id), id === 'split' || id === 'replayScrub' ? 'input' : 'click', cancel);
            scope.all('[data-back]').forEach(el => scope.on(el, 'click', cancel));
            scope.on($('eventItems'), 'click', cancel);
            scope.on($('scanBtn'), 'click', () => { cancel(); let token = serial; if (reduce) {
                setPerceptionReveal(0);
                return;
            } setPerceptionReveal(100); host.dataset.scan = 'true'; $('scanBtn').setAttribute('aria-busy', 'true'); const start = performance.now(), dur = 1450; function step(now) { if (token !== serial)
                return; const x = Math.min(1, (now - start) / dur), ease = x * x * (3 - 2 * x); setPerceptionReveal(100 * (1 - ease)); if (x < 1)
                scope.requestAnimationFrame(step);
            else {
                setPerceptionReveal(0);
                cancel();
            } } scope.requestAnimationFrame(step); });
            let down = null;
            scope.on(host, 'pointerdown', e => { if (host.dataset.single === 'true' && Number($('split').value) === 0 && host.dataset.scan !== 'true')
                down = [e.clientX, e.clientY];
            else
                down = null; });
            scope.on(host, 'pointercancel', () => down = null);
            scope.on(host, 'pointerup', e => { if (!down)
                return; const d = Math.hypot(e.clientX - down[0], e.clientY - down[1]); down = null; if (d > 8)
                return; const box = $('world').getBoundingClientRect(), r = world3D.pick(e.clientX - box.left, e.clientY - box.top); if (!r)
                return; world3D.select(r.id); scope.all('[data-event]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.event) === r.id))); $('trackInfo').textContent = 'Track #' + r.id + ' · ' + ['person', 'bicycle', 'motorcycle', 'car', 'bus', 'truck'][r.cls] + ' · ' + (r.kind === 'solid' ? 'active source track' : r.kind === 'gap' ? 'missing observation interval' : r.kind === 'lost' ? 'tracking loss' : 'detector acquisition; no observed entrance') + '. Model size, bearing and color are illustrative. Original track positions are retained.'; $('clearTrack').hidden = false; });
        })();
        return scope.dispose;
    }
    catch (error) {
        scope.dispose();
        throw error;
    }
}
