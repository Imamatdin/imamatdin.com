import { createScope } from './runtime';
/** @param {HTMLElement} root */
export function mount(root) {
    const scope = createScope(root);
    try {
        const SOURCE = {
            phoenix: { name: 'Phoenix', climate: 'Hot / dry', coord: '33.45° N · 112.07° W', hash: '1e982c79', blob: '1239c96b5bb2a7f3cbc198e00ecd18d9e5851660', file: 'phoenix_az_tmy.csv', encoded: 'Xl5ZV1ZVT1ddXmFbW11SVFVYYWRiYmFZX1dSVFhXV1dXVVRYV1dXWV5ma2xramdofXdxb2xnZGZkY2JiYWFeX2hwcXd6enl4VFVVVlFTVE5PTExLTU5SUFhgZGNhYmFbc3t8eXV1dXRwb2xsaWZmaHN6fX99eHRxg4F9eXVvcHBsbGppZ2NhYmt1fYSGgoJ/fnJ1dXZxcGxnZWVjZGNiZXN1dnV6eHp6kZCMhYF9e3x5dXJzcnFwcn+Ii42OkJGSkpGPioJ9eXVwcXN1c3JydIKHiomIh4aKfX6BgYGCenx5eXl3dHRze4eKi4mLhoaHl5iVko+NioeDfnx5dXZ1fY2TlZSVlpaXj5OSjYmFhoF9eXV0cnN0fouPkIqNjZORfHx+fnt5eXtzb3JuZWRpcHZ4d3d8end6kpGPioeDgIGCgX56dnR0gIiJiYuMj5KTnZ2alpGOi4eGgHx7eHd7ipSXmZqbnZ6go6KgnpuYk4+MioeCgH6BkJWXmZqdnqChpKShnJaRj5CNioiFg4GFlJqdn5+goqOkg4V8d3V5dG9vbmpnZ2ZqdXh6eXl4enx+g4GAfXx6en57eXVzcW92fn9/fnh9fX+AbG9ubmxqaWRgXF1bXVpkb3BtbWtsdHNye3t6eXl3dnVycG9taWhtc3R2dndydnl7hYeHh4aDgHp5eXl5d3R5gICAgICAgoOFjY2MiYiHhYOBgYF9enmBiYiKjY2PkJCQhYSDhYF9enl1dHNycXF3fX18fHx9f4GCkpKRj4yHg4KDgoJ/fHqAjY6Oj46Rk5SVjIyKh4SAfXp8eXh3dXR4g4eHh4GCgoKDb3Bvb29xb2hnZ2hlZmNmZmdlZmNobG9va2hoZWdmYV5cXVlaWFhdY2NjY15dYWRkXl5iYF9dXFpYWFhWV1ZbX15dXlZXWVxaS0xNS0tJSENCQ0JBQ0FDRUdFRkE/REZIXlpZWVlZWFlXVlZXVVNVWlpZWVhZWV1hbnBsbW1paGViYV9dXFldZ2hoZ2VlZ2lsW1hZVlZUVFhVV1JST05OUlNRUVJSVFVWTEpIR0dGR0dKR0VFR0VESUlISEtJS01PX2BhXl1cW1lXWVdVUVBSWVpZWFZWWFdbW11gXVxXWlhWVFNQT01QV1hZWlFNTlFXWFxcWFZUVFVSUFBPS0tMVFhYWFdUVllbe3p8end0cXBra2dkY2Nia3B0dHJ2fH+CjY6OioeDgX18end1cnBxeoOFiIiKioqLj4+NioeGhIB9fHp3c3JyfIaJi4qKi4yNhYWFf3p3dnNybWxnZmVlbXh4en5/gYOFlJORjIiGhYJ/fHp3dXNye4mOkI+QkZOVj46Jg4B7eXd0cm5sa2tocH6Eh4aHiYqKgoGCgH17eXl3dHFvbWxrb32Bg4GDhYSHgX15cG5vbGppampqZ2dnbnyAhIaGh4WFhYF7dnFubW1sbmtramxsb3h9f4SGhYWEh4WBfHl2c3BtamloaGdnaHV+goKDhIWHhIN/fHl3eHZxb25sa2loaXV+goOEhYaGmZSOiYWDgH59fHt7enl4eYKNkpaYmZmYg398fHt4dnRvbWtqaWhmZm55foGCg4WFeXl2dXVwaXBrZmJnZWdjZWpxdHFvcXF1end3dW9tbGZiYGFgYGFhY2dzeHV0d3R1', results: [[67.4995, 4.5547, .1104, 3.1817], [66.1033, 3.5501, 5.5453, 4.5008], [67.1871, 6.0679, 3.2363, 1.8744], [60.7885, null, -.5154, null], [33.0855, null, 2.8778, null], [44.5253, null, 3.3225, null], [0, null, -1.7264, null]], ablation: [51.41149453430749, 48.73887205102961] },
            houston: { name: 'Houston', climate: 'Hot / humid', coord: '29.76° N · 95.37° W', hash: '8fed0aa2', blob: '660ead5ca76ca916325fc05e46048f367d81de32', file: 'houston_tx_tmy.csv', encoded: 'SkhDPTw7PD4sKysrKiorLTE0NTk3Ojg5TExLSk1JTEpHRkdGSklJT1hbWl9dXFxaZGJhYF9cX2FkYmNfXFlYYGFgY2BiXV5gWVhXVlZWVVJQUFFQT05OU1ZVU1ZXWFhaNzg2MzIxNzg4NjY1MzIwMTI0Mi80NjY1LSknJSYmKCMkIiUkJSYnKS0uMDMxMCwsMjAtLCoqKSsoKCkmIyMhIy0xMjM3Nzc3Nzg5NDQxMC4vMDIyMDAxMzU3NTg0NzIyMjAwLisqKS0uLCorJyYqLDEvMDI0Njk2PDg5OTw7OTk6Ojw8PDs+QERHSkpLRkRBS0VCRERCQjtBRUQ/Pj5DSEtKSUVITE5VXl1eXF1aWFRQT0xISUZLUldWVFtYWFlbTkxPU1BRUk5JSktPTExQVFRTT09PTUtIPDs6Ojs2NTQzMzIzMzM6QElNUE5RUFBNV1lbXWBfX19gX1xbV1RYXFxZV1hZWldXVFRRTUxPTldVVU5JQ0ZIS0tPU0xMTElITUxNTk5MSkNBQD84My82OD5ESEZJUFFPVk9NTEtKSkc/QEBBQklQUlRSUFJTUVFRR0dFRERDQEE7Ojo5OkBBQkNISEJEQ0NCMzQ2ODg4OTg3Njk2MTY4PT8+PDs5OTQ1NzY2ODk7PDcyMTExMTIyMjMzNi8zLzIyQ0RDRUVHRkVGREJCQ0dLTU1NS0lGR0ZGSkZHR0ZHRkhHR0VGRk1SUlFPTE5LR0hGNzc5ODg5ODc3NjU1MzY3NTQ2Njw8ODo5Ojk7PD09PT05Ojk5OTw7PT47Pz07Pjo9Pj8/QUFBQUE9PD08PD9DQUJCQkFAQT8/Pj0+Pz5AQD07Ojo4ODY4Ozs7Ojk+Ojo7PDs8PT0+Pjs7Ojo6OTs+Pz8/Pz45Nzw+R0RERUdISElKSkY+NTQ9REpOT0lLS0xLTkxJSEhHR0dFRENDQkhMTlBQT0pLTU1NQ0JCQ0NBQkFCQUBAP0NDQUZGSUZGRkZEQ0FAQUJCQkRDQkJBQERHRUVGR0VGQ0RDPkBCQUJCQ0NAQEA/QEJFRUZEQ0NAQEJBPTw8PD4/PkBAQD47Oj0/QEJCQD9AQT8+REJDQkFAQEE+PT47PD9BREVEQ0NDQUA/Q0JBQ0VGR0pKS0pJSEpLS01RT0hLS0xMS0pHRkZGR0VERERCQD9FSkdGR0VGQ0BBT09NTk1NTU5OTkpGQkJITE1UVVVVVlVXQ0NFRURDQj48PDw4ODg4PUA/PEBAQD9ARENFREZGR0lHSEVDQkFGSUZITExMUFFRUFBQUE9PTkdHSEhHRkdOUVBNS0hMSkpJSURGRUZERENDQkNCQD9HTE9SUlBJSk1NWVlXV1RUUVRUUlFQT05VWV9hX1ZYXF1cUVJTVFRTUk5QTk1MTE5UWFpYV1hWWVZVQkRDREVFQ0ZEQT06Ojc2O0NERENDQkVBTFJRUFJRUUtKSU1QUVBWW1pcXlpbW1hVZWRkYmBdWlhYWFZTT09VW2BiY2RkZWRiX2BfXFpaVVJWVlRXWlhdXmFkYl9gYl9dQ0M/Pj0/PTs7Ojs/Pj8/QkhNTU5IRUVFUlBTTVJUU1RTVFNSUk5QWFxeXVhXVFBST0tLUE9OUU1OTUxKTElMUVJWV1dZVVRVZWJhYl9fYF1cXVlaWlZUYHN0dHN1dHFw', results: [[68.6890, 2.5166, 10.7905, 5.2031], [70.8313, 4.3470, 6.5716, 4.3279], [69.3682, 2.9339, 10.1627, 4.7586], [67.2902, null, 4.0717, null], [43.3072, null, 6.8774, null], [54.3719, null, 5.1582, null], [0, null, -1.6892, null]], ablation: [64.55842152816106, 65.62527846880694] },
            seattle: { name: 'Seattle', climate: 'Marine / mild', coord: '47.61° N · 122.33° W', hash: 'fd405656', blob: 'b9e1946c549f40d21572d08af8cb8a9444072fd2', file: 'seattle_wa_tmy.csv', encoded: 'REREQkNCQEBAQUNFQkA6NTg4OTo0MjI5TUxPUVJWXVlbXFdUUFBOU1dcZF1cXFhZSUZDQD4/Pj09QD89PDk7Ozg7QD8/QkBDVlFQVFJSU1JUU1JUVVRUU1BVXmNjYmBiZW1nZ2FfXFhXU1JTUlFSUFZWW1pZVlhYRUFBPj9APzg2NDY6PTw9PDs8Pzc3OztDQUNIRkVDRERDRUJDRkhISUlLS0hQT09Pa2hnYV9aWFlcXl1cWldTVlJZYmZjYmRkR0dFREJCQD9BP0NCQkFAQEdLSk9OUU1MWltbW1dRS0tIRUZJS0xMTlFUV1tdWFpXZGJoZmVhY2VmZGNhX15aXWVoaVxaVltfY2RkYl9XVFVUVFZVV1RPUlVeXlpWXF5eQkVBRUI+Pjk2NzM0NTQ1Mzs7PUJFREVHTExKS0pJSEVHREdDREZFSkxOTVFQVFJRYFpVVVZVVVlYVFBNT1BPWF1dWlJVVFVWXV9jYFtaWFNSU1RPTktJUVZWWF1eX2NhXFlWV1ZQUFFLSERFRERITU9OTkpKUFZSamtqaWhmZWZgX11bV1FVX2BhZWdqbGxoWl1iYmBdXFVVU1RSUE9SWFpcXWBfY2NlaWhlYl9bW1pZVlRQT1JYX2FjY2NlZmVmSU1SUU9OTkpHSEZHSERCQj5DQkNISEZKS0xPTk5MSUlFREZGQT9BREtFRkhNU1JSVVVXWVlaVFFQUk9PTEpOUU5NUElLS0xPR0ZLR0tKSktKS0dCQkJGR0RCQD5ASUxTS0lKS0hFRkpIR0hFR0FEQ0RAQUFCQkZITEtRU09PUVJNT0xISkhLT1BPUk1QT05OUU5MTk5QU1FPTktNTk1LTE5MTlFPU1FTaGdmZWNgXFtYWFhYWFhZXmFjYmFkZWZnYF9eWltXU09PT1BPTUlHSUZITUZNTVRVWFpcXF1bWFJQTk5QT09PUVVVVFdaW15hVVZTUFBRTk1NSkxLSEdHTFFQT05QUlRTWllbWlpZVVZUU1RRTkxLUVVWVktLT1BVUlNUVlVSTUZGSEVFRUFBQEJGSUZJTlFRVlpbWFZXU1JQUVBPTkxOT1RVW1hZWV1dV1ZVUk5MTExMR0dJSUdGTVdaXF5eX15gc3Fva2lkYF1ZV1hWVlVUWV1jZmhrbW9tYWBdX1tbU1hUUU1MT0pJSk5QVVtdYmBhUFFPTUlJSUhKRUM+PD07PkFCRT9CRkpLaWZjYF5bWltcXFpXVVNTVF5lZ2hoaWhoXVtcWVZTU1NPUVBLTEhGRUhMUE5QVFRXPT1AQUNHSUlKSkZFRENFRktLSUtISUpKUU9MTEhHR0hDQ0dGRENCREdKUk9TVFRRWlNNTEpFQkVFRkZIR0ZEREZLTUtMTVBRUVJLR0RERUdEQj8/QD09QUBIUFJVV1ZXSEpJRUZAQkBAQEFHRkVDS0ZIRUZGREZHS0dJQkFBRUdEREA+PkBBQEdJT05NTUlFNjg4ODo7Ozo6ODk2NTk6Nzg6OTs5NzY1NTMxMC8wMC8tLS8uLi4uLi0xMTg6OTU1NjYxMTQzMjIzMC8uMDEzMjEzNzg4NTI0Q0NCQkZLS0NAQEdFRT8+RUFAP0JIQkNDRkNCPz48Pj45NTQ0NTI0MzM5OUFFQEJFT0hJTEdHSExKS0hOUU1ER0hMU1FPUVRU', results: [[91.6273, 1.0308, 10.4767, 5.3674], [94.3299, .5790, 5.5133, 5.7991], [94.3848, .4950, 6.0854, 3.3894], [91.6021, null, 2.5995, null], [49.9330, null, 7.6075, null], [71.2302, null, 6.6121, null], [0, null, -1.7007, null]], ablation: [93.81957058051528, 83.6252572967068] }
        };
        const CONTROLLERS = ['DDPG', 'TD3', 'SAC', 'Fixed 100%', 'Fixed 50%', 'Forecast heuristic', 'Tower only'];
        for (const city of Object.values(SOURCE)) {
            let b = Uint8Array.from(atob(city.encoded), c => c.charCodeAt(0));
            let h = 2166136261;
            for (const x of b)
                h = Math.imul(h ^ x, 16777619) >>> 0;
            if (b.length !== 1248 || h.toString(16) !== city.hash)
                throw Error('Weather data integrity check failed: ' + city.name);
            city.field = Array.from(b, x => (x - 32) / 4);
        }
        (() => {
            'use strict';
            const $ = s => scope.query(s), $$ = s => Array.from(scope.all(s));
            const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
            const cv = $('#atlas'), cx = cv.getContext('2d'), pv = $('#plant'), pc = pv.getContext('2d');
            let city = 'seattle', mode = 'relief', metric = 'water', selected = null, path = 'sky', aw = 0, ah = 0, pw = 0, ph = 0, dpr = 1, vertices = [], scanPeriod = null, scanTimer = null;
            const reduce = matchMedia('(prefers-reduced-motion: reduce)');
            const palette = [[0, [37, 59, 105]], [.28, [66, 102, 155]], [.54, [133, 166, 203]], [.76, [229, 215, 191]], [1, [238, 164, 121]]];
            function shade(v, light = 1) { let t = clamp(v / 35, 0, 1), i = 1; while (i < palette.length - 1 && t > palette[i][0])
                i++; let a = palette[i - 1], b = palette[i], u = (t - a[0]) / (b[0] - a[0]); return 'rgb(' + a[1].map((n, k) => Math.round(clamp(lerp(n, b[1][k], u) * light, 0, 255))).join(',') + ')'; }
            function poly(c, pts, fill, stroke = null, line = 1) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) {
                c.fillStyle = fill;
                c.fill();
            } if (stroke) {
                c.strokeStyle = stroke;
                c.lineWidth = line;
                c.stroke();
            } }
            function line(c, pts, color, width = 1, dash = []) { if (!pts.length)
                return; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash); c.stroke(); c.setLineDash([]); }
            function txt(c, s, x, y, color = '#aebed4', size = 10, align = 'left') { c.font = size + 'px "Courier New", monospace'; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y); }
            function sizeCanvas(c, ctx) { let r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d)); ctx.setTransform(d, 0, 0, d, 0, 0); return [r.width, r.height, d]; }
            function fieldAt(w, h) { let x = clamp(w, 0, 51), y = clamp(h, 0, 23), i = Math.floor(x), j = Math.floor(y), i1 = Math.min(i + 1, 51), j1 = Math.min(j + 1, 23), d = SOURCE[city].field; return lerp(lerp(d[i * 24 + j], d[i1 * 24 + j], x - i), lerp(d[i * 24 + j1], d[i1 * 24 + j1], x - i), y - j); }
            function projection(w, h, z) { let u = w / 51 - .5, v = h / 23 - .5, m = aw < 600; let sw = Math.min(aw * (m ? .83 : .89), ah * 2.5), sh = ah; return [aw * .5 + sw * (u * .77 + v * .23), sh * (m ? .64 : .64) + sh * (u * (m ? .14 : .18) - v * (m ? .25 : .32)) - z / 35 * sh * (m ? .32 : .43)]; }
            function bgGrid() { let c = cx; let p0 = projection(0, 0, 0), p1 = projection(51, 0, 0), p2 = projection(51, 23, 0), p3 = projection(0, 23, 0); let shadow = c.createRadialGradient(aw * .52, ah * .73, 4, aw * .52, ah * .73, aw * .45); shadow.addColorStop(0, 'rgba(1,7,18,.48)'); shadow.addColorStop(1, 'rgba(1,7,18,0)'); c.fillStyle = shadow; c.save(); c.translate(0, ah * .10); c.scale(1, .86); c.fillRect(0, 0, aw, ah); c.restore(); for (let w = 0; w <= 51; w += 4)
                line(c, [projection(w, 0, 0), projection(w, 23, 0)], 'rgba(174,196,223,.13)', .65); for (let h = 0; h <= 23; h += 3)
                line(c, [projection(0, h, 0), projection(51, h, 0)], 'rgba(174,196,223,.14)', .65); line(c, [p0, p1, p2, p3, p0], 'rgba(184,206,232,.38)', .8); }
            function drawRelief() {
                let c = cx;
                c.clearRect(0, 0, aw, ah);
                bgGrid();
                vertices = [];
                const step = .5;
                const faces = [];
                for (let w = 0; w < 51; w += step)
                    for (let h = 0; h < 23; h += step) {
                        let a = fieldAt(w, h), b = fieldAt(w + step, h), d = fieldAt(w, h + step), e = fieldAt(w + step, h + step);
                        let bright = clamp(.91 + (a - b) * .033 + (d - a) * .037, .58, 1.18);
                        faces.push({ w, h, z: (a + b + d + e) / 4, bright, pts: [projection(w, h, a), projection(w + step, h, b), projection(w + step, h + step, e), projection(w, h + step, d)] });
                    }
                // Front and right vertical faces: the terrain is a relief plate, not a floating graph.
                for (let w = 0; w < 51; w += .5) {
                    let a = fieldAt(w, 0), b = fieldAt(w + .5, 0);
                    poly(c, [projection(w, 0, 0), projection(w + .5, 0, 0), projection(w + .5, 0, b), projection(w, 0, a)], shade((a + b) / 2, .53), 'rgba(10,22,45,.38)', .45);
                }
                for (let h = 0; h < 23; h += .5) {
                    let a = fieldAt(51, h), b = fieldAt(51, h + .5);
                    poly(c, [projection(51, h, 0), projection(51, h + .5, 0), projection(51, h + .5, b), projection(51, h, a)], shade((a + b) / 2, .63), 'rgba(12,25,44,.30)', .4);
                }
                faces.sort((a, b) => (a.w / 51 * .20 - a.h / 23 * .38) - (b.w / 51 * .20 - b.h / 23 * .38));
                for (let f of faces)
                    poly(c, f.pts, shade(f.z, f.bright), shade(f.z, f.bright), .36);
                // Printed, closely spaced contour-like cross-sections. Painter order retains surface occlusion.
                for (let h = 23; h >= 0; h--) {
                    const p = [];
                    for (let w = 0; w <= 51; w += .5)
                        p.push(projection(w, h, fieldAt(w, h)));
                    line(c, p, 'rgba(230,239,245,.24)', .55);
                }
                for (let w = 0; w <= 51; w += 2) {
                    let p = [];
                    for (let h = 0; h <= 23; h += .5)
                        p.push(projection(w, h, fieldAt(w, h)));
                    line(c, p, 'rgba(14,30,56,.27)', .45);
                }
                // Data vertices used for sampling, not invisible overlays or fabricated points.
                for (let w = 0; w <= 51; w++)
                    for (let h = 0; h <= 23; h++) {
                        let p = projection(w, h, fieldAt(w, h));
                        vertices.push({ w, h, x: p[0], y: p[1] });
                    }
                let months = [[0, 'JAN'], [13, 'APR'], [26, 'JUL'], [39, 'OCT'], [51, 'DEC']];
                for (let [w, s] of months) {
                    let p = projection(w, 0, 0);
                    line(c, [p, [p[0], p[1] + 6]], '#8198b3', .8);
                    txt(c, s, p[0], p[1] + 16, '#a9bcd2', aw < 500 ? 9 : 11, 'center');
                }
                let hr = aw < 500 ? [0, 12, 23] : [0, 6, 12, 18, 23];
                for (let h of hr) {
                    let p = projection(51, h, 0);
                    line(c, [p, [p[0] + 5, p[1] + 2]], '#8198b3', .8);
                    if (h !== 0)
                        txt(c, String(h).padStart(2, '0'), p[0] + 9, p[1] + 4, '#a9bcd2', 9);
                }
                // The shared color legend supplies the fixed elevation scale; avoid redundant axis labels over the relief.
                if (selected) {
                    let { w, h } = selected, p = projection(w, h, fieldAt(w, h));
                    let base = projection(w, h, 0);
                    line(c, [p, base], 'rgba(255,228,182,.8)', 1, [3, 4]);
                    c.beginPath();
                    c.arc(p[0], p[1], 5, 0, Math.PI * 2);
                    c.fillStyle = '#f8d6a2';
                    c.fill();
                    c.strokeStyle = '#162b47';
                    c.stroke();
                    c.beginPath();
                    c.arc(p[0], p[1], 10, 0, Math.PI * 2);
                    c.strokeStyle = 'rgba(249,217,170,.6)';
                    c.stroke();
                }
            }
            function mapRect() { return { x: aw < 500 ? 28 : Math.max(60, aw * .12), y: ah * .19, w: aw < 500 ? aw - 56 : aw * .76, h: ah * .61 }; }
            function drawMap() { let c = cx; c.clearRect(0, 0, aw, ah); let r = mapRect(), dx = r.w / 52, dy = r.h / 24; vertices = []; for (let w = 0; w < 52; w++)
                for (let h = 0; h < 24; h++) {
                    c.fillStyle = shade(fieldAt(w, h));
                    c.fillRect(r.x + w * dx, r.y + h * dy, dx + .3, dy + .3);
                    vertices.push({ w, h, x: r.x + (w + .5) * dx, y: r.y + (h + .5) * dy });
                } for (let [w, s] of [[0, 'JAN'], [13, 'APR'], [26, 'JUL'], [39, 'OCT'], [51, 'DEC']])
                txt(c, s, r.x + (w + .5) * dx, r.y + r.h + 13, '#bacadd', 10, 'center'); for (let h of [0, 6, 12, 18, 23])
                txt(c, String(h).padStart(2, '0'), r.x - 7, r.y + (h + .5) * dy, '#bacadd', 10, 'right'); if (selected) {
                let { w, h } = selected;
                c.strokeStyle = '#f8efdc';
                c.lineWidth = 1.8;
                c.strokeRect(r.x + w * dx + .5, r.y + h * dy + .5, dx - 1, dy - 1);
                line(c, [[r.x + (w + .5) * dx, r.y - 5], [r.x + (w + .5) * dx, r.y + r.h + 5]], 'rgba(255,255,255,.55)', .75, [3, 3]);
            } }
            function drawAtlas() { if (!aw || !ah)
                return; mode === 'map' ? drawMap() : drawRelief(); if (scanPeriod !== null) {
                if (mode === 'map') {
                    let r = mapRect(), x = r.x + (scanPeriod + .5) * r.w / 52;
                    cx.fillStyle = 'rgba(251,214,171,.18)';
                    cx.fillRect(x - r.w / 104, r.y, r.w / 52, r.h);
                    line(cx, [[x, r.y - 6], [x, r.y + r.h + 6]], '#f7ddb7', 1.2);
                }
                else {
                    let pts = [];
                    for (let h = 0; h <= 23; h += .25)
                        pts.push(projection(scanPeriod, h, fieldAt(scanPeriod, h)));
                    line(cx, pts, 'rgba(251,211,159,.20)', 6);
                    line(cx, pts, '#f4d3a4', 1.7);
                    let p = projection(scanPeriod, 0, 0);
                    line(cx, [projection(scanPeriod, 0, fieldAt(scanPeriod, 0)), p], '#f5dab2', 1, [3, 3]);
                    cx.beginPath();
                    cx.arc(p[0], p[1], 3, 0, Math.PI * 2);
                    cx.fillStyle = '#f4d3a4';
                    cx.fill();
                }
            } }
            function stopScan(clear = true) { if (scanTimer !== null)
                scope.clearInterval(scanTimer); scanTimer = null; if (clear)
                scanPeriod = null; $('#scanToggle').setAttribute('aria-pressed', 'false'); $('#scanToggle').textContent = '▶ Scan'; }
            function stepScan() { if (document.hidden)
                return; if (scanPeriod === null || scanPeriod === 51) {
                stopScan(false);
                return;
            } scanPeriod++; updateSample(); drawAtlas(); if (scanPeriod === 51)
                stopScan(false); }
            scope.on($('#scanToggle'), 'click', () => { if (scanTimer !== null) {
                stopScan();
                updateSample();
                drawAtlas();
                return;
            } selected = null; scanPeriod = 0; $('#scanToggle').setAttribute('aria-pressed', 'true'); $('#scanToggle').textContent = 'Ⅱ Stop'; updateSample(); drawAtlas(); scanTimer = scope.setInterval(stepScan, 210); });
            function updateSample() { let d = SOURCE[city].field; $('#sceneCity').textContent = SOURCE[city].name + ' / ' + SOURCE[city].climate; $('#sampleValue').textContent = (selected ? fieldAt(selected.w, selected.h).toFixed(2) : scanPeriod !== null ? (d.slice(scanPeriod * 24, scanPeriod * 24 + 24).reduce((a, b) => a + b, 0) / 24).toFixed(1) : (d.reduce((a, b) => a + b, 0) / d.length).toFixed(1)) + ' K'; $('#sampleLabel').textContent = selected ? 'Period ' + String(selected.w + 1).padStart(2, '0') + ' · ' + String(selected.h).padStart(2, '0') + ':00 UTC' : scanPeriod !== null ? 'Period ' + String(scanPeriod + 1).padStart(2, '0') + ' · Mean' : 'Mean of displayed bins'; }
            function selectPoint(e) { let rect = cv.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top; let v = null, dist = Infinity; for (let p of vertices) {
                let q = (p.x - x) ** 2 + (p.y - y) ** 2;
                if (q < dist) {
                    dist = q;
                    v = p;
                }
            } if (v && (mode === 'map' || dist < 48 * 48)) {
                stopScan();
                selected = { w: v.w, h: v.h };
                updateSample();
                drawAtlas();
            } }
            scope.on(cv, 'click', selectPoint);
            scope.on(cv, 'keydown', e => { if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Escape'].includes(e.key))
                return; e.preventDefault(); stopScan(); if (e.key === 'Escape')
                selected = null;
            else {
                if (!selected)
                    selected = { w: 26, h: 12 };
                selected.w = clamp(selected.w + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0), 0, 51);
                selected.h = clamp(selected.h + (e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0), 0, 23);
            } updateSample(); drawAtlas(); });
            function chooseCity(k) { stopScan(); city = k; selected = null; $$('[data-city]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.city === city))); $$('[data-result-city]').forEach(b => { let on = b.dataset.resultCity === city; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); }); updateSample(); drawAtlas(); renderBars(); }
            $$('[data-city]').forEach(b => scope.on(b, 'click', () => chooseCity(b.dataset.city)));
            $$('[data-result-city]').forEach(b => scope.on(b, 'click', () => chooseCity(b.dataset.resultCity)));
            $$('[data-mode]').forEach(b => scope.on(b, 'click', () => { mode = b.dataset.mode; $$('[data-mode]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); drawAtlas(); }));
            // Fixed isometric projection, same model and ground plane at all viewport sizes.
            let scale = 1, origin = [0, 0];
            const iso = (x, y, z = 0) => [origin[0] + (x - y * .76) * scale, origin[1] + (x * .31 + y * .49 - z) * scale];
            const mat = { dark: ['#456078', '#263f5a', '#354d63'], blue: ['#9aafc1', '#526e8a', '#7894ac'], cream: ['#e9e6d8', '#a4aaa2', '#c7c9bd'], metal: ['#a9b6be', '#687d89', '#879ba6'], warm: ['#b97d5c', '#7a4e40', '#94644e'] };
            function box3(x, y, z, w, d, h, m, stroke = '#536573') { let c = pc, p = (a, b, e) => iso(x + a, y + b, z + e); poly(c, [p(0, d, 0), p(w, d, 0), p(w, d, h), p(0, d, h)], m[1], stroke, .55); poly(c, [p(w, 0, 0), p(w, d, 0), p(w, d, h), p(w, 0, h)], m[2], stroke, .55); poly(c, [p(0, 0, h), p(w, 0, h), p(w, d, h), p(0, d, h)], m[0], stroke, .55); }
            function ellipse3(x, y, z, rx, ry, n = 32) { return Array.from({ length: n }, (_, i) => { let a = i / n * Math.PI * 2; return iso(x + Math.cos(a) * rx, y + Math.sin(a) * ry, z); }); }
            function cylinder(x, y, z, r, h, colors) { let c = pc; let pts = ellipse3(x, y, z, r, r), top = ellipse3(x, y, z + h, r, r); for (let i = 0; i < 32; i++) {
                let j = (i + 1) % 32;
                if (Math.sin((i + .5) / 32 * Math.PI * 2 + .9) < -.1)
                    continue;
                let t = (Math.cos(i / 32 * Math.PI * 2) + 1) / 2;
                poly(c, [pts[i], pts[j], top[j], top[i]], colors[Math.min(colors.length - 1, Math.floor(t * colors.length))], 'rgba(57,72,80,.24)', .4);
            } poly(c, top, colors[0], '#75848b', .8); }
            const pipes = { hot: [[38, 112, 13], [130, 112, 13], [130, 98, 13], [184, 98, 13]], sky: [[184, 98, 13], [211, 98, 13], [211, 18, 13], [300, 18, 13]], tower: [[184, 98, 13], [267, 98, 13], [267, 115, 13], [340, 115, 13]], tank: [[105, 112, 13], [105, 192, 13], [185, 192, 13]], returnSky: [[300, 52, 10], [233, 52, 10], [233, 148, 10], [147, 148, 10], [147, 125, 10]], returnTower: [[340, 141, 10], [290, 141, 10], [290, 148, 10], [147, 148, 10], [147, 125, 10]] };
            function pipe(points, color, thick, active, t) { let c = pc, p = points.map(v => iso(...v)); line(c, p, '#a4aaa5', thick + 2); line(c, p, color, thick); if (active) {
                line(c, p, '#f7e0b3', Math.max(1, thick * .27), [2, 6]);
                let seg = [];
                let total = 0;
                for (let i = 1; i < p.length; i++) {
                    let len = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
                    seg.push(len);
                    total += len;
                }
                for (let k = 0; k < 4; k++) {
                    let pos = ((t * .025 + k * total / 4) % total + total) % total;
                    let i = 0;
                    while (i < seg.length - 1 && pos > seg[i]) {
                        pos -= seg[i];
                        i++;
                    }
                    let v = pos / Math.max(1, seg[i]);
                    c.beginPath();
                    c.arc(lerp(p[i][0], p[i + 1][0], v), lerp(p[i][1], p[i + 1][1], v), 2.1, 0, Math.PI * 2);
                    c.fillStyle = '#fff2ce';
                    c.fill();
                }
            } }
            function drawPlant(t = 0) {
                if (!pw || !ph)
                    return;
                let c = pc;
                c.clearRect(0, 0, pw, ph);
                let mobile = pw < 600;
                scale = Math.min((pw - (mobile ? 24 : 110)) / 620, (ph - (mobile ? 40 : 110)) / 310);
                origin = [pw / 2 - 109.2 * scale, ph / 2 - 102 * scale];
                // Ground plate, perimeter cut edge and etched survey grid.
                const a = iso(-24, -22, -7), b = iso(402, -22, -7), d = iso(402, 232, -7), e = iso(-24, 232, -7);
                poly(c, [a, b, d, e], '#b5beb8', '#839295', .7);
                poly(c, [iso(-24, 232, -7), iso(402, 232, -7), iso(402, 232, -14), iso(-24, 232, -14)], '#8b9b99', '#73848b', .6);
                poly(c, [iso(402, -22, -7), iso(402, 232, -7), iso(402, 232, -14), iso(402, -22, -14)], '#8a9b9f', '#73848b', .6);
                poly(c, [iso(-24, -22, 0), iso(402, -22, 0), iso(402, 232, 0), iso(-24, 232, 0)], '#d4d9d0', '#99a6a5', .8);
                for (let x = -20; x < 400; x += 20)
                    line(c, [iso(x, -22, .2), iso(x, 232, .2)], '#b8c1bb', .5);
                for (let y = -20; y < 232; y += 20)
                    line(c, [iso(-24, y, .2), iso(402, y, .2)], '#b8c1bb', .5);
                const thick = Math.max(2.6, scale * 4), active = '#c17b58', cold = '#527c9c';
                for (let k of ['sky', 'tower', 'tank', 'hot', 'returnSky', 'returnTower']) {
                    let is = path === k || (k === 'returnSky' && path === 'sky') || (k === 'returnTower' && path === 'tower') || k === 'hot';
                    pipe(pipes[k], is ? (k.startsWith('return') ? cold : active) : '#a7b2af', thick, is, t);
                }
                // Panel array: individual tilted plates on support frames, brushed absorber faces.
                for (let y of [0, 29, 58])
                    for (let x of [245, 278, 311, 344]) {
                        let z = 17, dx = 29, dy = 23;
                        box3(x + 3, y + 2, 0, 2, 2, z - 1, mat.metal);
                        box3(x + dx - 4, y + dy - 3, 0, 2, 2, 8, mat.metal);
                        let p = [iso(x, y, z), iso(x + dx, y, z), iso(x + dx, y + dy, 9), iso(x, y + dy, 9)];
                        poly(c, p, path === 'sky' ? '#789dc1' : '#9aaeb7', '#35546b', .75);
                        for (let j = 1; j < 6; j++)
                            line(c, [iso(x + dx * j / 6, y, z), iso(x + dx * j / 6, y + dy, 9)], 'rgba(228,238,240,.5)', .5);
                        for (let j = 1; j < 4; j++)
                            line(c, [iso(x, y + dy * j / 4, z - (z - 9) * j / 4), iso(x + dx, y + dy * j / 4, z - (z - 9) * j / 4)], 'rgba(228,238,240,.38)', .5);
                    }
                if (path === 'sky') {
                    for (let i = 0; i < 11; i++) {
                        let x = 250 + i * 11, y = 13 + (i % 3) * 22;
                        let p = iso(x, y, 20), q = iso(x, y, 72);
                        line(c, [p, q], 'rgba(76,115,151,.4)', .8, [3, 4]);
                        let k = reduce.matches ? .65 : ((t / 2600 + i * .13) % 1);
                        let pt = [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
                        c.fillStyle = '#557d9c';
                        c.beginPath();
                        c.arc(pt[0], pt[1], 1.5, 0, 6.29);
                        c.fill();
                    }
                }
                // Rack hall: sectional roof removed, rack rows have visible face rails and LEDs.
                box3(0, 36, 0, 126, 112, 4, mat.cream);
                box3(0, 36, 4, 126, 4, 52, mat.cream);
                box3(0, 40, 4, 4, 105, 52, mat.cream);
                for (let y of [48, 83, 118])
                    for (let x of [13, 38, 63, 88]) {
                        box3(x, y, 4, 19, 15, 37, mat.dark);
                        for (let k = 0; k < 7; k++) {
                            let z = 8 + k * 4;
                            line(c, [iso(x + 2, y + 15, z), iso(x + 17, y + 15, z)], '#8ea5b5', Math.max(.45, scale * .45));
                            let p = iso(x + 15, y + 15, z + .6);
                            c.fillStyle = k % 3 === 0 ? '#e5b184' : '#bdcdd1';
                            c.fillRect(p[0], p[1], 1.1, 1.1);
                        }
                    }
                // Chiller: compressor housing, twin heat exchanger cylinders, pipe couplings.
                box3(148, 75, 0, 58, 48, 5, mat.cream);
                box3(153, 83, 5, 43, 31, 19, mat.blue);
                for (let j = 0; j < 5; j++)
                    line(c, [iso(157 + j * 7, 83, 24), iso(157 + j * 7, 114, 24)], '#5c7892', .65);
                box3(159, 89, 24, 22, 17, 12, mat.metal);
                box3(183, 92, 24, 11, 10, 8, mat.dark);
                // Evaporative tower: ribbed casing, visible fan and rim.
                box3(319, 103, 0, 66, 61, 4, mat.cream);
                box3(325, 108, 4, 53, 51, 51, mat.cream);
                for (let i = 0; i < 12; i++) {
                    let z = 8 + i * 3.4;
                    line(c, [iso(328, 159, z), iso(375, 159, z)], '#778d94', .65);
                }
                let fan = ellipse3(351, 133, 55, 19, 19);
                poly(c, fan, '#5c7487', '#81949b', 1);
                for (let i = 0; i < 7; i++) {
                    let a = i * 6.283 / 7;
                    poly(c, [iso(351, 133, 56), iso(351 + Math.cos(a) * 16, 133 + Math.sin(a) * 16, 56), iso(351 + Math.cos(a + .45) * 15, 133 + Math.sin(a + .45) * 15, 56), iso(351 + Math.cos(a + .8) * 7, 133 + Math.sin(a + .8) * 7, 56)], '#b2c0c3', '#4d667a', .55);
                }
                poly(c, ellipse3(351, 133, 57, 3, 3), '#d7d8ca');
                if (path === 'tower') {
                    for (let i = 0; i < 9; i++) {
                        let k = reduce.matches ? .5 : (t / 2800 + i / 9) % 1, p = iso(351 + (i % 3 - 1) * 8, 133 + Math.sin(i) * 7, 59 + k * 39);
                        c.fillStyle = 'rgba(123,151,170,' + (.20 * (1 - k)) + ')';
                        c.beginPath();
                        c.arc(p[0], p[1], (3 + k * 5) * scale, 0, 6.29);
                        c.fill();
                    }
                }
                // Insulated storage vessel with bands and cap, plus an unobtrusive cutaway line.
                box3(157, 166, 0, 63, 52, 4, mat.cream);
                cylinder(188, 191, 4, 22, 49, ['#bccbd0', '#899fa9', '#667f8e']);
                for (let z of [10, 25, 42])
                    line(c, ellipse3(188, 191, z, 22.3, 22.3).concat([iso(210.3, 191, z)]), 'rgba(73,96,111,.53)', .75);
                cylinder(188, 191, 53, 6, 4, ['#8096a4', '#566e81']);
                if (path === 'tank') {
                    let p = iso(188, 191, 58);
                    c.beginPath();
                    c.arc(p[0], p[1], 10 * scale, 0, 6.29);
                    c.strokeStyle = '#b77958';
                    c.lineWidth = 1.5;
                    c.stroke();
                }
                // Label leaders are drawn last. Mobile labels retain their own readable type size.
                const labels = [{ p: [56, 80, 48], s: 'IT LOAD', sub: '01 / heat source', off: [-38, -37], a: 'right' }, { p: [173, 94, 38], s: 'CHILLER', sub: '02 / compressor', off: [-3, -50], a: 'center' }, { p: [310, 12, 30], s: 'RADIATIVE PANELS', sub: '03 / dry rejection', off: [18, -48], a: 'left' }, { p: [351, 133, 58], s: 'COOLING TOWER', sub: '04 / wet rejection', off: [33, -28], a: 'left' }, { p: [188, 191, 54], s: 'THERMAL STORAGE', sub: '05 / load shifting', off: [-14, 46], a: 'right' }];
                for (let [i, l] of labels.entries()) {
                    let p = iso(...l.p);
                    if (mobile) {
                        let pos = [p[0], p[1] - 11];
                        line(c, [p, pos], '#526777', .7);
                        c.beginPath();
                        c.arc(pos[0], pos[1], 8.7, 0, Math.PI * 2);
                        c.fillStyle = '#203a52';
                        c.fill();
                        c.strokeStyle = '#e9e5d7';
                        c.lineWidth = .8;
                        c.stroke();
                        txt(c, String(i + 1).padStart(2, '0'), pos[0], pos[1] + .4, '#f6eee0', 9, 'center');
                        continue;
                    }
                    let q = [clamp(p[0] + l.off[0] * scale, 10, pw - 10), clamp(p[1] + l.off[1] * scale, 20, ph - 16)], a = l.a;
                    q[0] = clamp(q[0], a === 'right' ? 152 : 8, a === 'left' ? pw - 152 : pw - 8);
                    line(c, [p, [q[0], p[1]], q], '#6c7c87', .65, [2, 2]);
                    txt(c, l.s, q[0], q[1], '#263f55', 11, a);
                    txt(c, l.sub, q[0], q[1] + 13, '#657a86', 9, a);
                }
            }
            const descriptions = { sky: ['Reject to the sky.', 'The panels reject a portion of the condenser heat to the atmosphere. The policy requests a radiative fraction between zero and one; the physical model limits actual heat rejection to available capacity.'], tower: ['Reject the remainder.', 'The evaporative tower handles the portion of the heat that the radiative panels cannot reject. This branch consumes water, and the mixed return temperatures determine the chiller condenser temperature.'], tank: ['Move the load in time.', 'A second policy action controls thermal storage. Charging adds to the current cooling load; discharging reduces the load that the chiller must meet. It is a load-shifting mechanism, not another heat-rejection route.'] };
            $$('[data-plant]').forEach(b => scope.on(b, 'click', () => { path = b.dataset.plant; $$('[data-plant]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#plantTitle').textContent = descriptions[path][0]; $('#plantCopy').textContent = descriptions[path][1]; drawPlant(performance.now()); }));
            let plantVisible = false, last = 0;
            let io = scope.intersectionObserver(es => { plantVisible = es[0].isIntersecting; if (plantVisible && reduce.matches)
                drawPlant(0); }, { rootMargin: '100px' });
            io.observe(pv);
            function tick(t) { if (plantVisible && !reduce.matches && t - last > 40) {
                last = t;
                drawPlant(t);
            } scope.requestAnimationFrame(tick); }
            scope.requestAnimationFrame(tick);
            function element(tag, className, text) { const el = document.createElement(tag); el.className = className; if (text !== undefined)
                el.textContent = String(text); return el; }
            function renderBars() {
                let c = SOURCE[city], offset = metric === 'water' ? 0 : 2, min = metric === 'water' ? 0 : -10, max = metric === 'water' ? 100 : 20, range = max - min, pct = v => clamp((v - min) / range * 100, 0, 100), best = Math.max(...c.results.slice(0, 3).map(r => r[offset]));
                $('#resultsLabel').textContent = c.name + ' / ' + (metric === 'water' ? 'Water' : 'Electricity') + ' savings (%)';
                $('#bars').replaceChildren(...c.results.map((r, i) => {
                    const value = r[offset], err = r[offset + 1], p = pct(value), zero = pct(0), left = Math.min(p, zero), width = Math.max(0, Math.abs(p - zero));
                    const row = element('div', 'bar-row ' + (i < 3 && value === best ? 'best' : ''));
                    row.dataset.rl = String(i < 3);
                    row.setAttribute('role', 'listitem');
                    const track = element('div', 'bar-track');
                    track.setAttribute('aria-hidden', 'true');
                    const baseline = element('div', 'bar-zero'), bar = element('div', 'bar-fill');
                    baseline.style.left = zero + '%';
                    bar.style.left = left + '%';
                    bar.style.width = width + '%';
                    track.append(baseline, bar);
                    if (err !== null) {
                        const error = element('div', 'err');
                        error.style.left = pct(value - err) + '%';
                        error.style.width = (pct(value + err) - pct(value - err)) + '%';
                        track.append(error);
                    }
                    row.append(element('div', 'bar-name', CONTROLLERS[i]), track, element('div', 'bar-val', value.toFixed(1) + (err !== null ? ' ± ' + err.toFixed(1) : '') + '%'));
                    return row;
                }));
                $('#scale').replaceChildren(...(metric === 'water' ? [0, 25, 50, 75, 100] : [-10, -2.5, 5, 12.5, 20]).map(x => element('span', '', x)));
            }
            $$('[data-metric]').forEach(b => scope.on(b, 'click', () => { metric = b.dataset.metric; $$('[data-metric]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); renderBars(); }));
            $('#ablationList').replaceChildren(...['seattle', 'phoenix', 'houston'].map(k => { const c = SOURCE[k], d = c.ablation[0] - c.ablation[1], w = Math.abs(d) / 12 * 50; const row = element('div', 'ablation-row'), track = element('div', 'delta-track'), bar = element('span', 'delta-bar ' + (d < 0 ? 'negative' : '')); track.setAttribute('aria-hidden', 'true'); bar.style.left = (d < 0 ? 50 - w : 50) + '%'; bar.style.width = w + '%'; track.append(element('span', 'delta-zero'), bar); row.append(element('span', 'serif', c.name), track, element('span', 'delta-num', (d > 0 ? '+' : '') + d.toFixed(1) + ' pp')); return row; }));
            let resize = () => { [aw, ah, dpr] = sizeCanvas(cv, cx); [pw, ph] = sizeCanvas(pv, pc); drawAtlas(); drawPlant(0); };
            scope.resizeObserver(resize).observe(cv);
            scope.resizeObserver(resize).observe(pv);
            chooseCity('seattle');
            resize();
        })();
        return scope.dispose;
    }
    catch (error) {
        scope.dispose();
        throw error;
    }
}
