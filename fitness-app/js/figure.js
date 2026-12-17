/* Home Fit · 3D mannequin engine (Three.js r149).
   Poses are keyframes: S(...) = side view, F(...) = front view. Angles in degrees.
   Side view: t torso lean, h head tilt, a/e shoulder & elbow, l/k hip & knee, f foot.
   Front view: a/e arms, l/k legs (both sides mirrored). */
(function () {
  'use strict';
  const T3 = window.THREE, R = Math.PI / 180, FY = 186;
  const LN = { t: 46, ua: 25, fa: 23, th: 33, sh: 33, ft: 9 };

  const S = o => {
    const p = { t: 0, h: 0, a1: 0, e1: 0, a2: 0, e2: 0, l1: 0, k1: 0, l2: 0, k2: 0, f1: 90, f2: 90 };
    const sh = k => k.length === 1 && 'aelkf'.includes(k);
    for (const k in o) if (sh(k)) { p[k + 1] = o[k]; p[k + 2] = o[k]; }
    for (const k in o) if (!sh(k)) p[k] = o[k];
    return p;
  };
  const F = o => ({ a: 0, e: 0, l: 0, k: 0, ...o });
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const dv = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l];
  const ad = (a, b) => ((b - a) % 360 + 540) % 360 - 180;

  function at(x, T) {
    const n = x.f.length, u = (T % x.d) / x.d * n, i = Math.floor(u) % n, f = u - Math.floor(u);
    const e = x.lin ? f : (1 - Math.cos(Math.PI * f)) / 2;
    const A = x.f[i], B = x.f[(i + 1) % n], o = {};
    for (const k in A) o[k] = A[k] + ad(A[k], B[k]) * e;
    return o;
  }

  function joints(p, fr) {
    const J = { hip: [0, 0] };
    if (fr) {
      J.hp1 = [-7, 0]; J.hp2 = [7, 0]; J.s1 = [-12, -44]; J.s2 = [12, -44]; J.sm = [0, -44]; J.nk = [0, -50]; J.hd = [0, -61];
      for (const i of [1, 2]) {
        const g = i === 1 ? -1 : 1;
        J['e' + i] = add(J['s' + i], dv(g * p.a, LN.ua));
        J['w' + i] = add(J['e' + i], dv(g * p.e, LN.fa));
        J['k' + i] = add(J['hp' + i], dv(g * p.l, LN.th));
        J['n' + i] = add(J['k' + i], dv(g * p.k, LN.sh));
        J['o' + i] = add(J['n' + i], dv(g * 90, 5));
      }
    } else {
      J.hp1 = J.hp2 = J.hip;
      const s = [Math.sin(p.t * R) * LN.t, -Math.cos(p.t * R) * LN.t], hh = (p.t + p.h) * R;
      J.s1 = J.s2 = J.sm = s;
      J.nk = add(s, [Math.sin(hh) * 6, -Math.cos(hh) * 6]);
      J.hd = add(s, [Math.sin(hh) * 16, -Math.cos(hh) * 16]);
      for (const i of [1, 2]) {
        J['e' + i] = add(s, dv(p['a' + i], LN.ua));
        J['w' + i] = add(J['e' + i], dv(p['e' + i], LN.fa));
        J['k' + i] = dv(p['l' + i], LN.th);
        J['n' + i] = add(J['k' + i], dv(p['k' + i], LN.sh));
        J['o' + i] = add(J['n' + i], dv(p['f' + i], LN.ft));
      }
    }
    return J;
  }

  function pos3(x, p) {
    const J = joints(p, x.fr);
    let dx, dy;
    if (x.an) { const a = J[x.an]; dx = (x.ax || 100) - a[0]; dy = FY - (x.ay || 5) - a[1]; }
    else { dx = x.ax || 100; dy = FY - 5 - Math.max(J.n1[1], J.n2[1], J.o1[1], J.o2[1]); }
    const Q = {}, hz = x.hz || 13;
    const put = (k, z) => {
      const j = J[k];
      Q[k] = x.fr ? [0, FY - j[1] - dy, j[0] + dx - 100] : [j[0] + dx - 100, FY - j[1] - dy, z];
    };
    put('hip', 0); put('sm', 0); put('nk', 0); put('hd', 0);
    for (const i of [1, 2]) {
      const g = i === 1 ? -1 : 1;
      put('s' + i, g * 13); put('e' + i, g * (13 + hz) / 2); put('w' + i, g * hz);
      for (const k of ['hp', 'k', 'n', 'o']) put(k + i, g * 6.5);
      if (x.fr) { const n = Q['n' + i]; Q['o' + i] = [n[0] + 9, n[1] - 1, n[2]]; }
    }
    return Q;
  }

  function makeViewer(canvas, opt = {}) {
    const ren = new T3.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opt.keep });
    ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    ren.shadowMap.enabled = true; ren.shadowMap.type = T3.PCFSoftShadowMap; ren.outputEncoding = T3.sRGBEncoding;
    const sc = new T3.Scene(), cam = new T3.PerspectiveCamera(30, 1, 1, 3000);
    sc.add(new T3.HemisphereLight(0xfff1ea, 0x5a2a22, 0.85));
    const sun = new T3.DirectionalLight(0xffffff, 1.15);
    sun.position.set(90, 230, -150); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 10, far: 700 });
    sun.shadow.bias = -0.0006; sc.add(sun);
    const fill = new T3.DirectionalLight(0xffd6c8, 0.4); fill.position.set(-120, 90, 160); sc.add(fill);
    const floor = new T3.Mesh(new T3.PlaneGeometry(900, 900), new T3.ShadowMaterial({ opacity: 0.3 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);

    const M = {
      b: new T3.MeshStandardMaterial({ color: 0xefe8e2, roughness: 0.48 }),
      h: new T3.MeshStandardMaterial({ color: 0xff9a1f, roughness: 0.42, emissive: 0x5c2400, emissiveIntensity: 0.3 }),
      pl: new T3.MeshStandardMaterial({ color: 0x1d1a19, roughness: 0.5 }),
      st: new T3.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 0.85, roughness: 0.28 }),
      f: new T3.MeshStandardMaterial({ color: 0x2a2422, roughness: 0.6 }),
      m: new T3.MeshStandardMaterial({ color: 0x171211, roughness: 0.95 })
    };
    const mat = new T3.Mesh(new T3.BoxGeometry(200, 2, 74), M.m);
    mat.position.y = 1; mat.receiveShadow = true; sc.add(mat);

    const SPH = new T3.SphereGeometry(1, 28, 18), parts = [];
    const mesh = (geo, mt) => { const m = new T3.Mesh(geo, mt); m.castShadow = true; m.receiveShadow = true; sc.add(m); return m; };
    const seg = (a, b, r1, r2, tag, mt) => { const o = mt || M.b; parts.push({ t: 'c', a, b, tag, o, m: mesh(new T3.CylinderGeometry(r2, r1, 1, 22, 1), o) }); };
    const ball = (a, r, tag, mt) => { const o = mt || M.b, m = mesh(SPH, o); m.scale.setScalar(r); parts.push({ t: 's', a, tag, o, m }); };
    const ell = (a, b, f, rr, tag) => { const m = mesh(SPH, M.b); m.scale.set(rr[0], rr[1], rr[2]); parts.push({ t: 'e', a, b, f, tag, o: M.b, m }); };
    for (const i of [1, 2]) {
      seg('s' + i, 'e' + i, 4.7, 3.9, 'ua'); ball('s' + i, 5.4, 'sho');
      ball('e' + i, 3.9, 'ua'); seg('e' + i, 'w' + i, 3.8, 2.8, 'fa'); ball('w' + i, 3.4, '');
      ball('hp' + i, 6.9, 'glute'); seg('hp' + i, 'k' + i, 6.9, 5.1, 'th'); ball('k' + i, 5.1, 'th');
      seg('k' + i, 'n' + i, 5.1, 3.3, 'sh'); ball('n' + i, 3.5, '', M.f);
      seg('n' + i, 'o' + i, 3.5, 2.9, '', M.f); ball('o' + i, 2.9, '', M.f);
    }
    ell('hip', 'sm', 0.05, [8.6, 8.6, 12.2], 'glute');
    ell('hip', 'sm', 0.42, [7.8, 12, 10.8], 'abs');
    ell('hip', 'sm', 0.74, [9.8, 13.6, 14.6], 'chest');
    seg('sm', 'nk', 3.8, 3.5, '');
    ell('nk', 'hd', 1, [8.4, 10.2, 8.2], '');
    const nose = mesh(SPH, M.b); nose.scale.setScalar(1.9); parts.push({ t: 'n', tag: '', o: M.b, m: nose });

    const dumb = big => {
      const g = new T3.Group(), h = new T3.Mesh(new T3.CylinderGeometry(1.35, 1.35, 15, 14), M.st);
      h.castShadow = true; g.add(h);
      for (const y of [-6.6, 6.6]) {
        const pl = new T3.Mesh(new T3.CylinderGeometry(big ? 6.4 : 5.4, big ? 6.4 : 5.4, 4.6, 6), M.pl);
        pl.position.y = y; pl.castShadow = true; g.add(pl);
      }
      sc.add(g); return g;
    };
    const db1 = dumb(false), db2 = dumb(false), dbg = dumb(true);
    const UP = new T3.Vector3(0, 1, 0), va = new T3.Vector3(), vb = new T3.Vector3(), vd = new T3.Vector3(), tg = new T3.Vector3();
    const V = { x: null, off: 0, size: 200 };

    V.set = x => {
      if (V.x === x) return;
      V.x = x; V.off = 0;
      const hl = x.hl || [];
      for (const q of parts) {
        const on = q.tag && (hl.includes(q.tag) || (q.tag === 'chest' && hl.includes('back')));
        q.m.material = on ? M.h : q.o;
      }
      const dax = x.db === 'g' ? 'y' : x.fr ? (x.db === 'h' ? 'z' : 'x') : (x.db === 'h' ? 'x' : 'z');
      const rot = dax === 'z' ? [Math.PI / 2, 0, 0] : dax === 'x' ? [0, 0, Math.PI / 2] : [0, 0, 0];
      db1.visible = db2.visible = !!x.db && x.db !== 'g';
      dbg.visible = x.db === 'g';
      db1.rotation.set(...rot); db2.rotation.set(...rot);
      const a = [1e9, 1e9], b = [-1e9, -1e9];
      for (const f of x.f) {
        const Q = pos3(x, f);
        for (const k in Q) {
          a[0] = Math.min(a[0], Q[k][0]); a[1] = Math.min(a[1], Q[k][1]);
          b[0] = Math.max(b[0], Q[k][0]); b[1] = Math.max(b[1], Q[k][1]);
        }
      }
      tg.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2, 0);
      V.size = Math.max(b[1] - a[1] + 44, (b[0] - a[0]) * 0.85 + 40, 130);
    };

    V.upd = p => {
      const x = V.x, Q = pos3(x, p);
      for (const q of parts) {
        if (q.t === 'c') {
          va.fromArray(Q[q.a]); vb.fromArray(Q[q.b]); vd.subVectors(vb, va);
          const L = vd.length() || 0.001;
          q.m.position.copy(va).addScaledVector(vd, 0.5);
          q.m.quaternion.setFromUnitVectors(UP, vd.divideScalar(L));
          q.m.scale.set(1, L, 1);
        } else if (q.t === 's') {
          q.m.position.fromArray(Q[q.a]);
        } else if (q.t === 'e') {
          va.fromArray(Q[q.a]); vb.fromArray(Q[q.b]); vd.subVectors(vb, va);
          q.m.position.copy(va).addScaledVector(vd, q.f);
          q.m.quaternion.setFromUnitVectors(UP, vd.normalize());
        } else {
          va.fromArray(Q.nk); vb.fromArray(Q.hd); vd.subVectors(vb, va).normalize();
          q.m.position.set(vb.x + vd.y * 8.3, vb.y - vd.x * 8.3 - 0.6, vb.z);
        }
      }
      if (dbg.visible) dbg.position.set((Q.w1[0] + Q.w2[0]) / 2, (Q.w1[1] + Q.w2[1]) / 2, (Q.w1[2] + Q.w2[2]) / 2);
      if (db1.visible) { db1.position.fromArray(Q.w1); db2.position.fromArray(Q.w2); }
      const az = ((x.fr ? 62 : 146) + V.off) * R, el = 11 * R, D = V.size / (2 * Math.tan(15 * R)) * 1.06;
      cam.position.set(tg.x + D * Math.cos(el) * Math.sin(az), tg.y + D * Math.sin(el), tg.z + D * Math.cos(el) * Math.cos(az));
      cam.lookAt(tg);
    };

    V.draw = () => ren.render(sc, cam);
    V.fit = () => {
      const w = canvas.clientWidth || 300, h = canvas.clientHeight || 300;
      ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    };
    V.frame = (T, still) => {
      if (!V.x) return;
      V.upd(still ? V.x.f[0] : at(V.x, T));
      V.draw();
    };
    V.thumb = (x, size) => {
      V.set(x);
      ren.setSize(size, size, false); cam.aspect = 1; cam.updateProjectionMatrix();
      V.upd(x.f[x.f.length > 1 ? 1 : 0]);
      V.draw();
      return canvas.toDataURL('image/png');
    };

    let drag = null;
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, o: V.off }; if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (drag) V.off = drag.o - (e.clientX - drag.x) * 0.5; });
    for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { drag = null; });
    canvas.addEventListener('dblclick', () => { V.off = 0; });
    return V;
  }

  window.Figure = { S, F, at, makeViewer };
})();
