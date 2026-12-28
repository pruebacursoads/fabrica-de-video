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

  function polo(col = '#FFC21A', col2 = '#F09A00', o = {}) {
    const s = new T3.Shape(); s.moveTo(-.42, 1.5); s.quadraticCurveTo(0, 1.12, .42, 1.5); s.lineTo(1.0, 1.32); s.quadraticCurveTo(1.35, 1.15, 1.9, .28); s.quadraticCurveTo(1.93, .16, 1.8, .08); s.lineTo(1.3, -.16); s.quadraticCurveTo(1.2, -.18, 1.14, -.08); s.lineTo(1.0, .2); s.lineTo(1.05, -1.7); s.quadraticCurveTo(0, -1.84, -1.05, -1.7); s.lineTo(-1.0, .2); s.lineTo(-1.14, -.08); s.quadraticCurveTo(-1.2, -.18, -1.3, -.16); s.lineTo(-1.8, .08); s.quadraticCurveTo(-1.93, .16, -1.9, .28); s.quadraticCurveTo(-1.35, 1.15, -1.0, 1.32); s.closePath();
    const wv = tex(64, 64, (c) => { c.fillStyle = '#999'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#eee'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(i * 16 + 2, 0); c.lineTo(i * 16 + 8, 32); c.lineTo(i * 16 + 2, 64); c.stroke(); } }, [7, 7]);
    const G = new T3.Group(), gs = (x, y, a, b, w) => Math.exp(-(((x - a) * Math.cos(w) + (y - b) * Math.sin(w)) ** 2) / .012 - (((y - b) * Math.cos(w) - (x - a) * Math.sin(w)) ** 2) / .35);
    const fold = (x, y) => .07 * gs(x, y, .62, .2, -.5) + .07 * gs(x, y, -.62, .2, .5) + .06 * gs(x, y, .35, -.8, .35) + .06 * gs(x, y, -.4, -.95, -.3) + .05 * gs(x, y, 0, -1.2, .08) + .05 * gs(x, y, 1.3, .55, -.9) + .05 * gs(x, y, -1.3, .55, .9) + .02 * Math.sin(x * 3 + y * 1.7);
    const g = inflate(s, 150, .55, o.h || .42, fold);
    const m = mat(col, { roughness: .85, sheen: o.sheen ?? .8, emissive: '#FF3A10', emissiveIntensity: 0, sheenColor: new T3.Color(col).lerp(new T3.Color('#fff'), .55), sheenRoughness: .5, bumpMap: wv, bumpScale: o.bump || .5 }); G.add(mesh(g, m));
    const cp = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * (1 + i / 30); cp.push(V(Math.cos(a) * .44, 1.5 + Math.sin(a) * .22, .2 * (1 - Math.abs(Math.cos(a)) ** 3))); }
    G.add(mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(cp), 40, .075, 12), mat(col2, { roughness: .8 }))); return { G, m };
  }

  // tela tejida horizontal (x,z). apretada = sintética; abierta = algodón
  function cloth({ P, R, A, nx, nz, c1, c2, gloss }) {
    const G = new T3.Group(), rows = [], cols = [], LX = nx * P, LZ = nz * P;
    const fib = tex(64, 128, c => { c.fillStyle = '#777'; c.fillRect(0, 0, 64, 128); c.lineWidth = 5; for (let i = -6; i < 12; i++) { c.strokeStyle = i % 2 ? '#fff' : '#333'; c.beginPath(); c.moveTo(-10, i * 16); c.lineTo(74, i * 16 + 40); c.stroke(); } }, [40, 2]);
    const mk = c => gloss ? mat(c, { roughness: .16, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1.3 }) : mat(c, { roughness: .75, bumpMap: fib, bumpScale: 4, sheen: 1, sheenColor: new T3.Color('#ffffff'), sheenRoughness: .4 });
    const th = (len, ph, z) => { const p = [], n = 120; for (let i = 0; i <= n; i++) { const u = i / n * len; p.push(z ? V(0, A * Math.cos((u - len / 2) / P * Math.PI + ph), u) : V(u, A * Math.cos((u - len / 2) / P * Math.PI + ph), 0)); } return new T3.TubeGeometry(new T3.CatmullRomCurve3(p), 170, R, 10); };
    const m1 = mk(c1), m2 = mk(c2), gx = [0, Math.PI].map(p => th(LX, p, 0)), gz = [0, Math.PI].map(p => th(LZ, p, 1));
    for (let j = 0; j < nz; j++) { const m = mesh(gx[j % 2], m1); m.position.set(-LX / 2, 0, (j - (nz - 1) / 2) * P); G.add(m); rows.push(m); }
    for (let i = 0; i < nx; i++) { const m = mesh(gz[(i + 1) % 2], m2); m.position.set((i - (nx - 1) / 2) * P, 0, -LZ / 2); G.add(m); cols.push(m); }
    return { G, rows, cols, P, nx, nz, m1, m2 };
  }
  function sun() {
    const G = new T3.Group(), sp = new T3.Group(); G.add(mesh(new T3.SphereGeometry(1, 64, 48), mat('#FFC61A', { roughness: .35, clearcoat: .8, emissive: '#FF8A00', emissiveIntensity: .35 }), false)); const cg = new T3.CapsuleGeometry(.15, .42, 10, 24), cm = mat('#FF9F0A', { roughness: .35, clearcoat: .8, emissive: '#FF6A00', emissiveIntensity: .3 });
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, m = mesh(cg, cm, false); m.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0); m.rotation.z = a - Math.PI / 2; if (i % 2) m.scale.setScalar(.72); sp.add(m); } G.add(sp); return { G, sp };
  }
  function scale() {   // balanza de percha
    const G = new T3.Group(), beam = new T3.Group(), w = mat('#FFFFFF', { roughness: .3, clearcoat: .8 }), y = mat('#FFC61A', { roughness: .3, clearcoat: .9 }), d = mat('#17325C', { roughness: .4, clearcoat: .5 });
    const pole = mesh(new T3.CylinderGeometry(.09, .13, 6.2, 32), w); pole.position.y = -3.1; const base = mesh(new T3.CylinderGeometry(1.0, 1.15, .28, 48), d); base.position.y = -6.2; G.add(pole, base); const b = mesh(new T3.CapsuleGeometry(.1, 3.1, 12, 24), y); b.rotation.z = Math.PI / 2; beam.add(b); const kn = mesh(new T3.SphereGeometry(.26, 32, 24), d); beam.add(kn); G.add(beam);
    const hook = () => { const h = new T3.Group(); const r = mesh(new T3.CylinderGeometry(.03, .03, .7, 12), d); r.position.y = -.35; const hg = mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3([V(-.62, -1.0, 0), V(0, -.68, 0), V(.62, -1.0, 0)]), 30, .05, 10), d); h.add(r); return h; }; const L = hook(), RR = hook(); G.add(L, RR); return { G, beam, L, R: RR };
  }
  window.OBJ = { ...window.OBJ, polo, cloth, sun, scale };
})();
