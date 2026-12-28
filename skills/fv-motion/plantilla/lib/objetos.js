// Objetos 3D del reel, todos generados por código (sin modelos ni imágenes de terceros).
(function () {
  const T3 = window.THREE;
  let _s = 7;
  const rnd = () => { _s |= 0; _s = (_s + 0x6d2b79f5) | 0; let t = Math.imul(_s ^ (_s >>> 15), 1 | _s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const V = (x, y, z) => new T3.Vector3(x, y, z);
  const mat = (color, o = {}) => new T3.MeshPhysicalMaterial({ color, roughness: .5, metalness: 0, envMapIntensity: .75, ...o });
  const mesh = (g, m, cast = true) => { const k = new T3.Mesh(g, m); k.castShadow = cast; k.receiveShadow = true; return k; };
  const noise = (x, y, z) => Math.sin(x * 1.7 + 1.3 * Math.sin(y * 2.1 + z)) * Math.cos(y * 1.9 + 1.1 * Math.sin(z * 2.3 + x)) * Math.sin(z * 1.8 + x * .7 + 1);
  function tex(w, h, draw, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
  }
  function puffy(shape, depth, bevel, seg = 10, curve = 24) {
    const g = new T3.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel * .55, bevelSegments: seg, curveSegments: curve });
    g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g;
  }

  // malla inflada: superficie suave a partir de una silueta (para el polo)
  function inflate(shape, res, r, h, fold) {
    const P = shape.getPoints(40), n = P.length; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; P.forEach(p => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }); const st = (x1 - x0) / res, NX = res + 3, NY = Math.ceil((y1 - y0) / st) + 3; const near = (x, y) => { let b = 1e9, bx = 0, by = 0, ins = false; for (let i = 0, j = n - 1; i < n; j = i++) { const a = P[j], c = P[i], dx = c.x - a.x, dy = c.y - a.y, u = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1))), qx = a.x + dx * u, qy = a.y + dy * u, d = (x - qx) ** 2 + (y - qy) ** 2; if (d < b) { b = d; bx = qx; by = qy; } if ((c.y > y) !== (a.y > y) && x < (a.x - c.x) * (y - c.y) / (a.y - c.y) + c.x) ins = !ins; } return [ins, Math.sqrt(b), bx, by]; };
    const V0 = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = x0 + (i - 1) * st, y = y0 + (j - 1) * st; V0.push([x, y, ...near(x, y)]); }
    const pos = [], uv = [], id = [], idx = []; [1, -1].forEach(sd => { const off = pos.length / 3; V0.forEach(v => { const inn = v[2] && v[3] > st * .3, x = inn ? v[0] : v[4], y = inn ? v[1] : v[5], d = inn ? v[3] : 0, k = 1 - Math.min(1, d / r); let z = h * Math.sqrt(Math.max(0, 1 - k * k)); z += fold(x, y) * Math.min(1, d / .25); pos.push(x, y, z * sd); uv.push(x, y); }); for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, e = c + 1; if (![a, b, c, e].some(q => V0[q][2] && V0[q][3] > st * .3)) continue; const T = sd > 0 ? [a, b, e, a, e, c] : [a, e, b, a, c, e]; idx.push(...T.map(q => q + off)); } });
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }

  // ───────── Hamburguesa ─────────
  function burger() {
    const G = new T3.Group(), L = {}; const R = 1.42;
    const layer = (n) => { const g = new T3.Group(); G.add(g); L[n] = g; return g; };
    const bunMat = mat(0xffffff, { vertexColors: true, roughness: .42, clearcoat: .35, clearcoatRoughness: .45 });
    const paint = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new T3.Color(); for (let i = 0; i < p.count; i++) { f(k, p.getX(i), p.getY(i), p.getZ(i)); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new T3.BufferAttribute(c, 3)); };
    // pan de arriba
    const top = [[0, 0], [R * .9, 0], [R * 1.0, .06], [R * 1.05, .2], [R * 1.03, .38], [R * .94, .6], [R * .76, .82], [R * .52, .97], [R * .26, 1.04], [0, 1.06]];
    let crv = new T3.SplineCurve(top.slice(1).map(p => new T3.Vector2(...p)));
    let g = new T3.LatheGeometry([new T3.Vector2(0, 0), ...crv.getPoints(46)], 96);
    const crumb = new T3.Color('#FFE2A8'), gold = new T3.Color('#F0A03A'), toast = new T3.Color('#B8571A');
    paint(g, (c, x, y, z) => { const n = noise(x * 2, y * 2, z * 2) * .12, r = Math.hypot(x, z); if (y < .03) c.copy(crumb); else c.copy(gold).lerp(toast, Math.min(1, Math.max(0, y * .95 - .12 + n))); if (y < .12 && r > R * .85) c.lerp(crumb, .55 * (1 - y / .12)); });
    layer('pan').add(mesh(g, bunMat));
    const sg = new T3.SphereGeometry(.062, 12, 10); sg.scale(.72, .42, 1.18);
    const sm = new T3.InstancedMesh(sg, mat('#FFF1CF', { roughness: .4 }), 78); const o = new T3.Object3D();
    for (let i = 0; i < 78; i++) {
      const u = Math.sqrt((i + .8) / 92), a = i * 2.39996 + rnd() * .3, tt = 1 - u * .8;
      const p = crv.getPoint(Math.max(.2, tt)), q = crv.getPoint(Math.max(.18, tt - .02)); const d = new T3.Vector2(q.x - p.x, q.y - p.y).normalize();
      const nx = -d.y, ny = d.x, s = ny < 0 ? -1 : 1; o.position.set(Math.cos(a) * p.x, p.y + .012, Math.sin(a) * p.x);
      o.lookAt(o.position.clone().add(V(Math.cos(a) * nx * s, ny * s, Math.sin(a) * nx * s))); o.rotateX(Math.PI / 2); o.rotateY(rnd() * 6); o.updateMatrix(); sm.setMatrixAt(i, o.matrix);
    }
    sm.castShadow = true; L.pan.add(sm);
    // pan de abajo
    const bot = [[R * .6, 0], [R * .95, .03], [R * 1.03, .16], [R * 1.02, .32], [R * .96, .42]];
    crv = new T3.SplineCurve(bot.map(p => new T3.Vector2(...p)));
    g = new T3.LatheGeometry([new T3.Vector2(0, 0), ...crv.getPoints(24), new T3.Vector2(0, .44)], 96);
    paint(g, (c, x, y, z) => { if (y > .4) c.copy(crumb); else c.copy(gold).lerp(toast, .35 + noise(x * 2, y, z * 2) * .15 - y * .4); });
    layer('base').add(mesh(g, bunMat));
    // lechuga
    const N = 220, M = 18, pos = [], idx = [], col = [];
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
      const r = j / M, a = i / N * Math.PI * 2, rr = R * (.2 + .98 * r) * (1 + .035 * r * Math.sin(a * 7 + 1)); const w = Math.pow(r, 3);
      const y = w * (.105 * Math.sin(a * 23) + .07 * Math.sin(a * 37 + 1.3) + .05 * Math.sin(a * 11)) - .13 * Math.pow(r, 6); pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr);
      const c = new T3.Color('#B9E86A').lerp(new T3.Color('#2F9E2B'), Math.pow(r, 1.4)); if (Math.sin(a * 23) > .85) c.lerp(new T3.Color('#E3FFA8'), .4); col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const lm = mat(0xffffff, { vertexColors: true, side: T3.DoubleSide, roughness: .35, clearcoat: .5 });
    const l1 = mesh(g, lm), l2 = mesh(g, lm); l2.rotation.y = 1.1; l2.position.y = -.06; l2.scale.setScalar(.95); layer('lechuga').add(l1, l2);
    // tomate
    const tt = tex(512, 512, (c) => {
      c.fillStyle = '#E3261B'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#F2503A'; c.beginPath(); c.arc(256, 256, 205, 0, 7); c.fill();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .3; c.save(); c.translate(256 + Math.cos(a) * 118, 256 + Math.sin(a) * 118); c.rotate(a); c.fillStyle = '#C9180F'; c.beginPath(); c.ellipse(0, 0, 66, 44, 0, 0, 7); c.fill(); c.fillStyle = '#FFD98A'; for (let k = 0; k < 9; k++) { c.beginPath(); c.ellipse(-44 + rnd() * 88, -26 + rnd() * 52, 9, 5, rnd() * 3, 0, 7); c.fill(); } c.restore(); }
      c.fillStyle = '#FF8A6B'; c.beginPath(); c.arc(256, 256, 34, 0, 7); c.fill();
    });
    const tg = new T3.CylinderGeometry(.74, .74, .13, 56, 1), side = mat('#D61F14', { roughness: .18, clearcoat: 1 }), cap = mat(0xffffff, { map: tt, roughness: .2, clearcoat: 1 });
    const tl = layer('tomate'); [0, 1, 2].forEach(i => { const m = mesh(tg, [side, cap, cap]), a = i * 2.094 + .5; m.position.set(Math.cos(a) * .68, i * .012, Math.sin(a) * .68); m.rotation.set(.05 * Math.sin(i * 3), a, .05 * Math.cos(i)); tl.add(m); });
    // queso: lámina que cae por las esquinas
    g = new T3.BoxGeometry(2.62, .085, 2.62, 60, 1, 60); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), ov = Math.max(0, r - 1.27); const a = Math.atan2(z, x); p.setY(i, p.getY(i) - 1.15 * Math.pow(ov, 1.35) - .05 * Math.max(0, r - 1.1) * Math.sin(a * 9)); const k = 1 - .33 * Math.min(1, ov * 1.7); p.setX(i, x * (r > 1.27 ? Math.max(k, .72) : 1)); p.setZ(i, z * (r > 1.27 ? Math.max(k, .72) : 1)); } g.computeVertexNormals(); }
    const ch = mesh(g, mat('#FFB413', { roughness: .22, clearcoat: .8, clearcoatRoughness: .2, sheen: .3 })); ch.rotation.y = .5; layer('queso').add(ch);
    // gotas de queso
    [[-.38, .3], [1.2, .2], [2.62, .36], [4.3, .24]].forEach(([a, l]) => { const d = mesh(new T3.CapsuleGeometry(.07, l, 8, 16), ch.material); d.position.set(Math.cos(a) * 1.34, -.03 - l / 2, Math.sin(a) * 1.34); L.queso.add(d); });
    // carne
    g = new T3.CylinderGeometry(R * 1.0, R * .98, .46, 128, 14, false); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const r = Math.hypot(x, z), e = Math.pow(Math.abs(y) / .23, 4); let k = 1 - .1 * e * (r > 1.2 ? 1 : 0); const n = noise(x * 5, y * 6, z * 5) * .045 + noise(x * 11, y * 13, z * 11) * .025; k += n * (r > 1.2 ? 1 : 0); p.setXYZ(i, x * k, y + (r < 1.2 ? n * .6 : 0), z * k); } g.computeVertexNormals(); }
    const mt = tex(512, 256, (c, w, h) => { c.fillStyle = '#6B3018'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = ['#8C4526', '#4A1D0D', '#A85A33', '#371408'][i % 4]; c.globalAlpha = .5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 2 + rnd() * 7, 1 + rnd() * 4, rnd() * 3, 0, 7); c.fill(); } }, [3, 1]);
    layer('carne').add(mesh(g, mat(0xffffff, { map: mt, bumpMap: mt, bumpScale: 3, roughness: .5, clearcoat: .45, clearcoatRoughness: .35 })));
    // salsa
    const sp = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2, r = R * (.93 + .05 * Math.sin(a * 6 + .6) + .03 * Math.sin(a * 11)); sp.push(V(Math.cos(a) * r, -.035 * (1 + Math.sin(a * 5)), Math.sin(a) * r)); }
    const sam = mat('#E02A12', { roughness: .12, clearcoat: 1 }); const sa = mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(sp, true), 200, .1, 14, true), sam), disc = mesh(new T3.CylinderGeometry(R * .93, R * .93, .1, 60), sam); layer('salsa').add(sa, disc);
    [[1.1, .3], [2.7, .2], [4.6, .34]].forEach(([a, l]) => { const d = mesh(new T3.CapsuleGeometry(.085, l, 8, 16), sam); d.position.set(Math.cos(a) * 1.4, -.08 - l / 2, Math.sin(a) * 1.4); L.salsa.add(d); });
    // orden, posición cerrada y abierta
    const order = ['base', 'salsa', 'carne', 'queso', 'tomate', 'lechuga', 'pan'];
    const closed = { base: -1.02, salsa: -.55, carne: -.28, queso: .02, tomate: .14, lechuga: .3, pan: .3 };
    const open = { base: -2.62, salsa: -1.86, carne: -1.12, queso: -.22, tomate: .5, lechuga: 1.12, pan: 1.75 };
    const mats = new Set(); G.traverse(m => { if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => mats.add(x)); });
    return { G, L, order, set(e, spin = 0, spread = 1) { order.forEach((n, i) => { const l = L[n], k = typeof e === 'function' ? e(i, n) : e; l.position.y = closed[n] + (open[n] - closed[n]) * k * spread; l.rotation.y = spin * (i % 2 ? 1 : -1) * k; l.rotation.z = (n === 'pan' ? .16 : 0) * k; }); }, mats, y: n => L[n].position.y };
  }

  // ───────── Polo y tejido ─────────
  function polo() {
    const s = new T3.Shape(); s.moveTo(-.42, 1.5); s.quadraticCurveTo(0, 1.12, .42, 1.5); s.lineTo(1.0, 1.32); s.quadraticCurveTo(1.35, 1.15, 1.9, .28); s.quadraticCurveTo(1.93, .16, 1.8, .08); s.lineTo(1.3, -.16); s.quadraticCurveTo(1.2, -.18, 1.14, -.08); s.lineTo(1.0, .2); s.lineTo(1.05, -1.7); s.quadraticCurveTo(0, -1.84, -1.05, -1.7); s.lineTo(-1.0, .2); s.lineTo(-1.14, -.08); s.quadraticCurveTo(-1.2, -.18, -1.3, -.16); s.lineTo(-1.8, .08); s.quadraticCurveTo(-1.93, .16, -1.9, .28); s.quadraticCurveTo(-1.35, 1.15, -1.0, 1.32); s.closePath();
    const wv = tex(64, 64, (c) => { c.fillStyle = '#999'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#eee'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(i * 16 + 2, 0); c.lineTo(i * 16 + 8, 32); c.lineTo(i * 16 + 2, 64); c.stroke(); } }, [7, 7]);
    const G = new T3.Group(), gs = (x, y, a, b, w) => Math.exp(-(((x - a) * Math.cos(w) + (y - b) * Math.sin(w)) ** 2) / .012 - (((y - b) * Math.cos(w) - (x - a) * Math.sin(w)) ** 2) / .35);
    const fold = (x, y) => .07 * gs(x, y, .62, .2, -.5) + .07 * gs(x, y, -.62, .2, .5) + .06 * gs(x, y, .35, -.8, .35) + .06 * gs(x, y, -.4, -.95, -.3) + .05 * gs(x, y, 0, -1.2, .08) + .05 * gs(x, y, 1.3, .55, -.9) + .05 * gs(x, y, -1.3, .55, .9) + .02 * Math.sin(x * 3 + y * 1.7);
    const g = inflate(s, 150, .55, .42, fold);
    const m = mat('#FFC21A', { roughness: .85, sheen: 1, sheenColor: new T3.Color('#FFE9A8'), sheenRoughness: .5, bumpMap: wv, bumpScale: .5 }); G.add(mesh(g, m));
    const cp = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * (1 + i / 30); cp.push(V(Math.cos(a) * .44, 1.5 + Math.sin(a) * .22, .2 * (1 - Math.abs(Math.cos(a)) ** 3))); }
    G.add(mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(cp), 40, .075, 12), mat('#F09A00', { roughness: .8 }))); return { G, m };
  }
  function weave() {
    const G = new T3.Group(), P = .62, NX = 13, NY = 21, A = .15, R = .235; const fib = tex(64, 128, (c) => { c.fillStyle = '#777'; c.fillRect(0, 0, 64, 128); c.lineWidth = 5; for (let i = -6; i < 12; i++) { c.strokeStyle = i % 2 ? '#fff' : '#333'; c.beginPath(); c.moveTo(-10, i * 16); c.lineTo(74, i * 16 + 40); c.stroke(); } }, [60, 2]);
    const thread = (len, ph, vert) => { const pts = [], n = 160; for (let i = 0; i <= n; i++) { const u = (i / n - .5) * len; const z = A * Math.cos(u / P * Math.PI + ph); pts.push(vert ? V(0, u, z) : V(u, 0, z)); } return new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 240, R, 12); };
    const mk = (c) => mat(c, { roughness: .7, bumpMap: fib, bumpScale: 5, sheen: 1, sheenColor: new T3.Color('#FFF3C9'), sheenRoughness: .4 }); const m1 = mk('#FFC93C'), m2 = mk('#FFB216');
    const cols = [], rows = [];
    for (let i = 0; i < NX; i++) { const m = mesh(thread(NY * P, i % 2 ? Math.PI : 0, true), m1); m.position.x = (i - (NX - 1) / 2) * P; G.add(m); cols.push(m); }
    for (let j = 0; j < NY; j++) { const m = mesh(thread(NX * P, j % 2 ? 0 : Math.PI, false), m2); m.position.y = (j - (NY - 1) / 2) * P; G.add(m); rows.push(m); }
    // aire que cruza por los poros
    const n = 240, ag = new T3.CapsuleGeometry(.022, .75, 4, 8); ag.rotateX(Math.PI / 2); const am = new T3.MeshBasicMaterial({ toneMapped: false, color: '#EAFBFF', transparent: true, opacity: .85, depthWrite: false }); const air = new T3.InstancedMesh(ag, am, n); const seeds = [...Array(n)].map(() => [Math.floor(rnd() * 10) - 5, Math.floor(rnd() * 18) - 9, rnd(), .7 + rnd() * .8, (rnd() - .5) * .16, (rnd() - .5) * .16]); const o = new T3.Object3D(); G.add(air);
    return { G, cols, rows, P, air, setAir(t, k) { air.visible = k > 0; am.opacity = .85 * k; seeds.forEach(([a, b, p, v, dx, dy], i) => { const u = ((t * v * .9 + p) % 1), z = -5 + u * 13; const f = Math.max(0, z) * .09; o.position.set(a * P + (.0) + dx + f * Math.sin(p * 40) + .0, b * P + dy + f * Math.cos(p * 50), z); o.scale.setScalar(.6 + v * .7); o.updateMatrix(); air.setMatrixAt(i, o.matrix); }); air.instanceMatrix.needsUpdate = true; } };
  }

  // ───────── Diente ─────────
  function tooth() {
    const s = new T3.Shape(); s.moveTo(0, 1.22); s.bezierCurveTo(.35, 1.5, 1.05, 1.62, 1.3, 1.12); s.bezierCurveTo(1.52, .6, 1.2, .05, 1.1, -.35); s.bezierCurveTo(1.0, -.95, .98, -1.75, .66, -1.78); s.bezierCurveTo(.36, -1.78, .46, -.72, 0, -.66); s.bezierCurveTo(-.46, -.72, -.36, -1.78, -.66, -1.78); s.bezierCurveTo(-.98, -1.75, -1.0, -.95, -1.1, -.35); s.bezierCurveTo(-1.2, .05, -1.52, .6, -1.3, 1.12); s.bezierCurveTo(-1.05, 1.62, -.35, 1.5, 0, 1.22);
    const g = puffy(s, .42, .42, 18, 40), G = new T3.Group(); const U = { uW: { value: -3 }, uG: { value: 0 } };
    const m = mat('#FFFFFF', { roughness: .16, clearcoat: 1, clearcoatRoughness: .08 });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U); sh.vertexShader = 'varying vec3 vP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
      sh.fragmentShader = 'varying vec3 vP;uniform float uW;uniform float uG;float hn(vec3 p){return sin(p.x*3.1+sin(p.y*4.))*sin(p.y*3.7+sin(p.z*3.))+.5*sin(p.x*9.+p.y*7.)*sin(p.y*11.-p.x*5.);}\n' + sh.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
        float d=step(uW,vP.x+.12*sin(vP.y*5.)); float n=hn(vP*1.1); vec3 dirty=mix(vec3(.93,.79,.42),vec3(.42,.27,.08),smoothstep(.1,.75,n)); dirty=mix(dirty,vec3(.3,.18,.05),smoothstep(.62,1.,hn(vP*1.9+2.)));
        diffuseColor.rgb=mix(vec3(.96,.985,1.),dirty,d);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float e=1.-smoothstep(0.,.09,abs(vP.x+.12*sin(vP.y*5.)-uW)); totalEmissiveRadiance+=vec3(.2,1.,.85)*e*uG;`);
    };
    G.add(mesh(g, m));
    // cepillo eléctrico
    const B = new T3.Group(); const w = mat('#FFFFFF', { roughness: .3, clearcoat: .8 }), vi = mat('#7A4BFF', { roughness: .35, clearcoat: .8 }), br = mat('#38E0C8', { roughness: .6 });
    const h = mesh(new T3.CapsuleGeometry(.2, 2.3, 10, 24), w); h.position.set(0, -1.9, .5); const gr = mesh(new T3.CapsuleGeometry(.215, 1.0, 10, 24), vi); gr.position.set(0, -2.4, .5); const nk = mesh(new T3.CylinderGeometry(.09, .13, .9, 20), w); nk.position.set(0, -.4, .5); const hd = new T3.Group(); const dk = mesh(new T3.CylinderGeometry(.36, .36, .16, 36), w); dk.rotation.x = Math.PI / 2; dk.position.z = .42; hd.add(dk);
    const bg = new T3.CylinderGeometry(.03, .026, .3, 6), bm = new T3.InstancedMesh(bg, br, 90), o = new T3.Object3D(); for (let i = 0; i < 90; i++) { const r = Math.sqrt(i / 90) * .31, a = i * 2.4; o.position.set(Math.cos(a) * r, Math.sin(a) * r, .2); o.rotation.x = Math.PI / 2; o.updateMatrix(); bm.setMatrixAt(i, o.matrix); } hd.add(bm); hd.position.y = .1; B.add(h, gr, nk, hd);
    // espuma
    const nf = 90, fm = new T3.InstancedMesh(new T3.SphereGeometry(1, 18, 14), mat('#FFFFFF', { roughness: .05, transmission: 0, transparent: true, opacity: .62, clearcoat: 1 }), nf); fm.castShadow = false; const fs = [...Array(nf)].map(() => [rnd(), rnd() * 6.28, rnd(), rnd()]);
    return { G, U, brush: B, head: hd, foam: fm, setFoam(t, x, y, k) { fm.visible = k > 0; fs.forEach(([p, a, r, z], i) => { const u = (t * 1.5 + p) % 1; o.rotation.set(0, 0, 0); o.position.set(x + Math.cos(a) * (.25 + u * .9) - u * .3, y + Math.sin(a) * (.2 + u * .8) + u * .3, .95 + z * .4); o.scale.setScalar(k * (.03 + r * .13) * Math.sin(Math.PI * u)); o.updateMatrix(); fm.setMatrixAt(i, o.matrix); }); fm.instanceMatrix.needsUpdate = true; } };
  }

  // ───────── Zapatilla en capas ─────────
  function shoe(o) {
    const G = new T3.Group(), P = {}; const add = (n, ...m) => { const g = new T3.Group(); g.add(...m); G.add(g); P[n] = g; };
    const sole = (h, top) => { const s = new T3.Shape(); s.moveTo(-1.72, 0); s.lineTo(1.35, 0); s.quadraticCurveTo(1.82, 0, 1.92, h * .5); s.quadraticCurveTo(1.95, h, 1.78, h); s.quadraticCurveTo(.6, h - top * .4, -.2, h); s.quadraticCurveTo(-1.1, h + top, -1.78, h + top); s.quadraticCurveTo(-1.98, h * .5, -1.72, 0); return s; };
    const up = new T3.Shape(); up.moveTo(-1.68, 0); up.quadraticCurveTo(-1.88, .7, -1.62, 1.32); up.quadraticCurveTo(-1.5, 1.5, -1.3, 1.36); up.quadraticCurveTo(-.95, 1.08, -.55, 1.2); up.lineTo(-.28, 1.42); up.quadraticCurveTo(-.1, 1.5, .02, 1.34); up.quadraticCurveTo(.5, .8, 1.15, .66); up.quadraticCurveTo(1.8, .52, 1.82, .02); up.closePath();
    const out = mesh(puffy(sole(o.out, 0), .86, .07, 5), mat(o.c.out, { roughness: .7 })); const lugs = []; const lg = new T3.BoxGeometry(.16, .12, 1.0); for (let i = 0; i < (o.good ? 11 : 0); i++) { const l = mesh(lg, out.material); l.position.set(-1.6 + i * .31, -.06, 0); lugs.push(l); } add('suela', out, ...lugs);
    const mid = [mesh(puffy(sole(o.mid, o.good ? .16 : .03), .84, .08, 6), mat(o.c.mid, { roughness: .55, clearcoat: o.good ? .4 : 0 }))]; if (o.good) for (let i = 0; i < 4; i++) { const c = mesh(new T3.CylinderGeometry(.13, .13, 1.12, 24), mat('#FFD23F', { roughness: .3, clearcoat: .8 })); c.rotation.x = Math.PI / 2; c.position.set(-1.45 + i * .36, .3, 0); mid.push(c); } add('espuma', ...mid);
    add('plantilla', mesh(puffy(sole(o.good ? .1 : .035, .05), .72, o.good ? .06 : .02, 4), mat(o.c.ins, { roughness: .9 })));
    const u = [mesh(puffy(up, .56, .2, 10, 30), mat(o.c.up, { roughness: .62, sheen: .6, sheenColor: new T3.Color('#ffffff') }))]; const hole = mesh(new T3.SphereGeometry(1, 32, 20), mat('#15102E', { roughness: 1 })); hole.scale.set(.55, .16, .33); hole.position.set(-.88, 1.24, 0); hole.rotation.z = .06; u.push(hole);
    const st = new T3.Shape(); st.moveTo(-1.0, .12); st.quadraticCurveTo(-.1, .3, .55, .92); st.lineTo(.3, 1.02); st.quadraticCurveTo(-.4, .5, -1.05, .4); st.closePath(); const sg = puffy(st, .02, .035, 4); [-1, 1].forEach(z => { const k = mesh(sg, mat(o.c.st, { roughness: .35, clearcoat: .6 })); k.position.z = z * .47; u.push(k); });
    for (let i = 0; i < 5; i++) { const x = .02 + i * .2, y = 1.36 - i * .16 + (i > 2 ? .04 : 0); const l = mesh(new T3.CapsuleGeometry(.05, .5, 8, 14), mat('#FFFFFF', { roughness: .7 })); l.rotation.set(Math.PI / 2, 0, 0); l.position.set(x, y, 0); u.push(l); }
    if (o.good) { const pts = []; for (let i = 0; i <= 40; i++) { const x = -1.62 + i * .083; pts.push([x, .1]); } const cg = new T3.CapsuleGeometry(.018, .045, 4, 6); cg.rotateZ(Math.PI / 2); const im = new T3.InstancedMesh(cg, mat('#FFFFFF'), 41), ob = new T3.Object3D(); pts.forEach(([x, y], i) => { ob.position.set(x, y, .49 - .0); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix); }); u.push(im); }
    add('capellada', ...u);
    const c0 = { suela: 0, espuma: o.out, plantilla: o.out + o.mid + .02, capellada: o.out + o.mid + .04 }, e0 = o.good ? { suela: -.95, espuma: -.32, plantilla: .3, capellada: .55 } : { suela: -.55, espuma: -.2, plantilla: .18, capellada: .5 };
    return { G, P, set(k) { for (const n in P) P[n].position.y = c0[n] + e0[n] * k - .75; } };
  }

  // ───────── Celular, caja y máquina ─────────
  function phone(map) {
    const G = new T3.Group(); G.add(mesh(new T3.RoundedBoxGeometry(1.5, 3.0, .16, 8, .16), mat('#17122E', { roughness: .25, clearcoat: 1, metalness: .3 }))); const w = 1.4, h = 2.88, r = .13, s = new T3.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new T3.ShapeGeometry(s, 10), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); const sc = new T3.Mesh(g, new T3.MeshBasicMaterial({ map, toneMapped: false })); sc.position.z = .083; G.add(sc); return { G, sc };
  }
  function gear(r, n, c) { const s = new T3.Shape(); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, d = 6.2832 / n; [[r, 0], [r, .28], [r * 1.24, .36], [r * 1.24, .64], [r, .72]].forEach(([q, k], j) => { const x = Math.cos(a + d * k) * q, y = Math.sin(a + d * k) * q; i + j ? s.lineTo(x, y) : s.moveTo(x, y); }); } s.closePath(); const h = new T3.Path(); h.absarc(0, 0, r * .38, 0, 7); s.holes.push(h); return mesh(puffy(s, .14, .03, 3), mat(c, { roughness: .35, clearcoat: .7 })); }
  function machine(color) {
    const G = new T3.Group(); const vi = mat(color, { roughness: .32, clearcoat: .8 }), dk = mat('#160E38', { roughness: .5 }), ye = mat('#FFD23F', { roughness: .32, clearcoat: .8 }), wh = mat('#FFFFFF', { roughness: .3, clearcoat: .6 });
    const box = (w, h, d, m, x, y, z, r = .12) => { const k = mesh(new T3.RoundedBoxGeometry(w, h, d, 5, r), m); k.position.set(x, y, z); G.add(k); return k; };
    box(2.5, 1.75, 1.9, vi, 0, 1.6, 0, .24); box(2.72, .2, 2.08, ye, 0, .72, 0, .09); box(.34, 1.5, 1.9, vi, -1.08, .02, 0, .1); box(.34, 1.5, 1.9, vi, 1.08, .02, 0, .1); box(1.75, 1.08, .1, dk, 0, 1.68, .96, .12);
    const ch = mesh(new T3.CylinderGeometry(.2, .26, .85, 28), wh); ch.position.set(.72, 2.8, -.2); const rg = mesh(new T3.TorusGeometry(.22, .06, 12, 30), ye); rg.rotation.x = Math.PI / 2; rg.position.set(.72, 3.2, -.2); G.add(ch, rg);
    const g1 = gear(.42, 10, '#FFD23F'), g2 = gear(.28, 8, '#FFFFFF'); g1.position.set(-.62, 2.68, .3); g2.position.set(-.02, 2.78, .3); G.add(g1, g2); const pf = [...Array(5)].map(() => { const m = mesh(new T3.SphereGeometry(.24, 20, 16), mat('#FFFFFF', { roughness: 1, transparent: true, opacity: .9 }), false); G.add(m); return m; });
    return { G, tick(t) { g1.rotation.z = t * 2.4; g2.rotation.z = -t * 3.3 + .2; pf.forEach((m, i) => { const u = (t * .7 + i / 5) % 1; m.position.set(.72 + Math.sin(i * 3 + u * 3) * .16 * u, 3.3 + u * 1.5, -.2); m.scale.setScalar(.35 + u * 1.1); m.material.opacity = .85 * (1 - u); }); } };
  }
  function box() {
    const G = new T3.Group(), k = tex(256, 256, (c) => { c.fillStyle = '#E8A765'; c.fillRect(0, 0, 256, 256); c.globalAlpha = .12; for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? '#7a4313' : '#fff'; c.fillRect(0, i * 3, 256, 1.4); } }); const m = mat(0xffffff, { map: k, roughness: .85 }), y = mat('#6D3BFF', { roughness: .4, clearcoat: .5 });
    G.add(mesh(new T3.RoundedBoxGeometry(2.1, 1.6, 2.1, 4, .06), m)); const b1 = mesh(new T3.BoxGeometry(.42, 1.62, 2.13), y), b2 = mesh(new T3.BoxGeometry(2.13, .3, 2.13), y); b2.position.y = .15; G.add(b1); return { G };
  }
  window.OBJ = { burger, polo, weave, tooth, shoe, phone, gear, machine, box, mat, mesh, tex, puffy, rnd, V };
})();
