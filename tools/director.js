// ============================================================================
// 成片导演 v10：前半段同 v3；后半段：主角自己的一句 → 洪洞改口 → 井喷 → 镇雄急刹 → 留白；字幕改为地图气泡 + 心里话楷体。
// 画面一遍、声音一遍，跑的是同一份脚本，所以两遍严格对齐。
// 后半段六拍：一夜过去 → 第一句（大字打、化光穿窗）→ 犹豫与改口 → 万家灯火（固定全景多弧齐飞）→ 急刹放慢（镇雄）→ 话先到家 & 轮到你了
// ============================================================================
(() => {
  const F = window.__FILM, D = F.D;
  const FPS = 30, DT = 1 / FPS;
  const JUMP = /[?&]jump=1/.test(location.search); // 调试：直接从第 14 幕开始
  let T = 0, frame = 0, capture = false, done = false;
  const capFrames = [];
  const log = [];
  const note = (s) => log.push(`${T.toFixed(2)}s ${s}`);

  // ---------- 叠加层 ----------
  // 字幕规范（v6）：说出口的话 = 胶囊气泡「城市 · 一句话」钉在地图上（同第 12 幕）；没说出口的半句 = 霞鹜文楷、无框，跟在气泡旁；
  // 居中大字 / 金句 = 思源宋体细体。
  { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/lxgw-wenkai-webfont@1.7.0/lxgwwenkai-regular.css'; document.head.appendChild(l); }
  const cap = document.createElement('div'); cap.id = 'cap';
  cap.innerHTML = `<style>
    #cap { position: fixed; inset: 0; z-index: 60; pointer-events: none; font-family: "Noto Serif SC", serif; color: #f3ece1; overflow: hidden; }
    #cap .pill { position: absolute; left: 0; top: 0; white-space: nowrap; font: 500 26px/1 "Noto Sans SC", sans-serif; letter-spacing: .02em; color: #f6f0e6; background: rgba(10,12,18,.9); border: 1.5px solid rgba(255,196,138,.62); border-radius: 999px; padding: .48em .85em .5em; box-shadow: 0 8px 26px rgba(0,0,0,.42); opacity: 0; transform-origin: 50% 100%; }
    #cap .pill .ct { color: #ffd3a0; }
    #cap .pill .sep { color: rgba(255,211,160,.62); margin: 0 .42em; }
    #cap .pill.front { font-size: 24px; }
    #cap .pill.mid { font-size: 20px; border-color: rgba(255,196,138,.5); background: rgba(10,12,18,.9); }
    #cap .pill.far { font-size: 16px; border-color: rgba(255,196,138,.3); background: rgba(10,12,18,.7); color: rgba(236,232,240,.8); }
    #cap .pill.main { font-size: 30px; border-color: rgba(255,196,138,.82); box-shadow: 0 10px 30px rgba(0,0,0,.5), 0 0 24px rgba(255,180,100,.12); }
    #cap .pill.big { font-size: 40px; border-color: rgba(255,196,138,.8); padding: .5em .9em .52em; }
    #cap .pill .txt { display: inline-block; }
    #cap .pill .txt .c { display: inline-block; white-space: pre; }
    #cap .pill .cur { display: inline-block; width: 3px; height: .95em; margin-left: 3px; vertical-align: -.12em; background: #ffc98a; box-shadow: 0 0 10px rgba(255,190,110,.9); }
    #cap .stem { position: absolute; left: 0; top: 0; width: 1.5px; background: linear-gradient(to bottom, rgba(255,196,138,.75), rgba(255,196,138,.05)); opacity: 0; }
    #cap .thought { position: absolute; left: 0; top: 0; padding: 22px 40px; font: 400 31px/1.66 "LXGW WenKai", "Noto Serif SC", serif; letter-spacing: .05em; color: rgba(238,242,250,.97); white-space: nowrap; text-shadow: 0 2px 12px rgba(0,0,0,.95), 0 0 26px rgba(0,0,0,.75); background: radial-gradient(closest-side, rgba(3,5,12,.84) 0%, rgba(3,5,12,.54) 55%, rgba(3,5,12,0) 100%); opacity: 0; }
    #cap .thought.center { left: 50%; top: auto; bottom: 72px; transform: translateX(-50%); text-align: center; }
    #cap .rep { position: absolute; left: 0; right: 0; top: 38%; padding: 60px 0; text-align: center; font: 400 48px/1.5 "LXGW WenKai", "Noto Serif SC", serif; letter-spacing: .12em; color: #f6efe4; text-shadow: 0 2px 18px rgba(3,5,12,.9), 0 0 28px rgba(255,200,130,.18); background: radial-gradient(ellipse 34% 50% at 50% 50%, rgba(3,6,15,.86) 0%, rgba(3,6,15,.28) 60%, rgba(3,6,15,0) 100%); opacity: 0; }
    #cap .endgold { position: absolute; left: 0; right: 0; top: 23%; text-align: center; font: 300 60px/1.58 "Noto Serif SC", serif; letter-spacing: .06em; color: #f3ece1; text-shadow: 0 2px 24px rgba(0,0,0,.98), 0 0 36px rgba(0,0,0,.95); opacity: 0; }
    #cap .endgold em { font-style: normal; color: #ffc98a; }
    #cap .black { position: absolute; inset: 0; background: #000; opacity: 0; }
    #cap .meas { position: absolute; left: -9999px; top: 0; visibility: hidden; }
    body.cap-hide-lines .b14 .lines .l1, body.cap-hide-lines .b14 .lines .l2 { visibility: hidden; }
    body.cap-hide-reply .b14 .reply { visibility: hidden !important; }
    body.cap-hide-turn .b14 .turn { visibility: hidden !important; }
    body.cap-end-label .b14 label { font-size: 0 !important; }
    body.cap-end-label .b14 label::after { content: "轮到你了"; font-size: 15px; letter-spacing: .5em; padding-left: .5em; color: rgba(243,236,225,.9); }
    body.cap-end-blank .b14 .rbox { border-color: rgba(243,236,225,.42) !important; }
    body.cap-end-blank .b14 .row { border-bottom-color: rgba(243,236,225,.5) !important; }
    body.cap-end-blank .b14 .caret { box-shadow: 0 0 12px rgba(255,200,130,.85) !important; }
    .b14 .caret { animation: none !important; }
    .b14 .turn { top: var(--turnTop, 64%) !important; transform: translate(-50%, -50%) scale(1.75) !important; }
    .b14 .rqueue, .b14 .note { visibility: hidden !important; }
    /* 全片底部旁白：副字幕放大提亮；彩蛋旁白统一成心里话的楷体 */
    #small { font: 400 25px/1.62 "Noto Sans SC", sans-serif !important; letter-spacing: .04em !important; color: rgba(238,232,222,.9) !important; margin-top: 16px !important; max-width: 42em !important; text-shadow: 0 2px 12px rgba(0,0,0,.95), 0 0 22px rgba(0,0,0,.8) !important; }
    #ui.rec.act1 #small, #ui.rec.act13 #small { font-size: 23px !important; margin-top: 12px !important; }
    #ui.rec #toast { font-family: "LXGW WenKai", "Noto Serif SC", serif !important; font-weight: 400 !important; font-size: 31px !important; letter-spacing: .05em !important; color: rgba(226,232,244,.95) !important; }
    #cap .nh { position: absolute; right: 44px; bottom: 40px; width: 160px; height: 226px; border: 1px solid rgba(160,196,255,.55); background: #03060f; opacity: 0; z-index: 5; }
    #cap .nh canvas { display: block; width: 100%; height: 100%; }
    #cap .nh span { position: absolute; right: 7px; bottom: 5px; font: 400 14px/1 "Noto Sans SC", sans-serif; letter-spacing: .12em; color: rgba(205,222,255,.9); }
    .d9 { visibility: hidden !important; }
    body.cap-own-caret .b14 .caret { visibility: hidden !important; }
    #cap .ghost { position: absolute; left: 0; top: 0; display: flex; align-items: center; justify-content: center; white-space: pre; font-family: "Noto Serif SC", serif; font-weight: 300; color: #f3ece1; opacity: 0; z-index: 99; }
    #cap .ghost i { display: inline-block; width: 2.5px; height: 1em; margin-left: 3px; background: #ffc98a; box-shadow: 0 0 12px rgba(255,190,110,.95), 0 0 26px rgba(255,170,90,.5); }
    #cap .lonecur { position: absolute; background: #ffc98a; box-shadow: 0 0 12px rgba(255,190,110,.95); opacity: 0; z-index: 99; }
    body.cap-end-blank .b14 .rbox span { visibility: hidden !important; }
    * { transition: none !important; }
  </style>
  <div class="layer"></div>
  <div class="thought center one"></div>
  <div class="rep">人没回去，话先到家了。</div>
  <div class="endgold"><div>对它来说是一秒，</div><div>对你来说是<em>一夜</em>。</div></div><div class="nh"><canvas width="320" height="452"></canvas><span>南海诸岛</span></div><div class="black"></div><div class="lonecur"></div><div class="ghost"><span></span><i></i></div><div class="meas"></div>`;
  document.body.appendChild(cap);
  const $c = (q) => cap.querySelector(q);
  const layer = $c('.layer');
  // ---------- 补间：DOM 透明度、#gl 亮度、若干数值 ----------
  const fades = new Map();
  const fadeTo = (el, to, dur = .6) => { const cur = parseFloat(el.style.opacity || '0'); fades.set(el, { from: cur, to, t0: T, dur }); };
  const runFades = () => { for (const [el, f] of fades) { const k = Math.min(1, (T - f.t0) / f.dur), e = k * k * (3 - 2 * k); el.style.opacity = String(f.from + (f.to - f.from) * e); if (k >= 1) fades.delete(el); } };
  const V = { dim: 1, webHide: 1, arcDim: 1, ambient: 1, turnOp: 1, linesOp: 1, speed: 1, wave: 0, homes: 0, clockOp: 1, turnTop: 64, bed: 1 };
  const vt = new Map();
  const vTo = (name, to, dur) => { if (dur <= 0) { V[name] = to; vt.delete(name); return; } vt.set(name, { from: V[name], to, t0: T, dur }); };
  const runV = () => { for (const [n, f] of vt) { const k = Math.min(1, (T - f.t0) / f.dur), e = k * k * (3 - 2 * k); V[n] = f.from + (f.to - f.from) * e; if (k >= 1) vt.delete(n); } };
  const applyDom = () => {
    const gl = document.querySelector('#gl'); if (gl) gl.style.filter = Math.abs(V.dim - 1) > .001 ? `brightness(${V.dim.toFixed(3)})` : '';
    const tn = document.querySelector('.b14 .turn'); if (tn) tn.style.filter = `opacity(${V.turnOp.toFixed(3)})`;
    const ck = document.querySelector('#clock'); if (ck) ck.style.filter = V.clockOp < .999 ? `opacity(${V.clockOp.toFixed(3)})` : '';
    document.body.style.setProperty('--turnTop', V.turnTop.toFixed(2) + '%');
    const ln = document.querySelector('.b14 .lines'); if (ln) ln.style.filter = `opacity(${V.linesOp.toFixed(3)})`;
  };
  // 网页自己的彩蛋字幕、选项框：CSS 过渡被关掉了，这里按片子时间补上淡入淡出
  const watch = [];
  const watchEl = (el, cls, dur) => watch.push({ el, cls, dur, on: false, t0: -9 });
  const runWatch = () => { for (const w of watch) { const on = w.el.classList.contains(w.cls); if (on !== w.on) { w.on = on; w.t0 = T; } const k = Math.min(1, (T - w.t0) / w.dur), e = k * k * (3 - 2 * k); w.el.style.opacity = String(on ? e : 1 - e); } };
  watchEl(document.querySelector('#toast'), 'on', .65);
  const choice = document.querySelector('.choice'); if (choice) watchEl(choice, 'on', .45);

  // ---------- 操作 ----------
  const cam = () => F.cams[D.cur];
  const clickAt = (x, y) => {
    const c = document.querySelector('#gl'), o = { clientX: x, clientY: y, pointerId: 7, isPrimary: true, bubbles: true, button: 0, pointerType: 'mouse' };
    try { c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o)); } catch (e) { note('点击出错：' + (e && e.message)); }
  };
  const v3 = new THREE.Vector3(), box = new THREE.Box3();
  const clickEgg = (roomIdx, egg) => {
    const room = window.__ROOMS[roomIdx]; const c = room.clickables.find((q) => q.egg === egg);
    if (!c) { note(`找不到彩蛋 ${egg}`); return; }
    c.mesh.updateMatrixWorld(true); box.setFromObject(c.mesh); box.getCenter(v3);
    const cm = cam(); cm.updateMatrixWorld(); v3.project(cm);
    const x = (v3.x * .5 + .5) * innerWidth, y = (-v3.y * .5 + .5) * innerHeight;
    note(`点彩蛋 ${egg} @${x.toFixed(0)},${y.toFixed(0)}`); clickAt(x, y);
  };
  const goTo = (n, t0 = 0, dur = 1.6) => {
    F.go(n - 1); D.trDur = dur;
    if (t0 > 0) { D.t = t0; F.recs[n - 1].state._last = t0 - .001; }
    note(`→ 第 ${n} 幕（从 ${t0}s）`);
  };
  const input = () => document.querySelector('#b14in');
  const fillText = (s) => { const el = input(); el.value = s; el.dispatchEvent(new Event('input', { bubbles: true })); };
  const enter = () => { input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); note(`发送：${input().value || '(已清空)'}`); };
  const S14 = () => window.__S14;
  const tauW = () => { const s = S14(); return s && s.sendT !== null ? D.t - s.sendT : -1; };
  const P = (name) => { if (name && typeof name === 'object') return name; const p = findPlace(name); if (!p) note('找不到地名 ' + name); return p; };
  const pos3 = (p) => proj(p.lat, p.lon, .05);

  // ---------- 镜头：导演接管第 14 幕地图镜头 ----------
  // 公式与网页 mapCamPose 一致（k2 = 0），交还网页时无缝
  const poseFor = (a, b) => {
    const A = pos3(P(a)), B = pos3(P(b)), mid = A.clone().lerp(B, .5);
    const span = Math.max(6.4, Math.max(.2, A.distanceTo(B)) * 1.08, Math.abs(A.z - B.z) * 1.42, Math.abs(A.x - B.x) * .95);
    const h = clamp(span * 1.08, 9.2, 36);
    return { pos: new THREE.Vector3(mid.x + h * .28, h, mid.z + h * .78), look: new THREE.Vector3(mid.x, 0, mid.z + span * .05) };
  };
  const poseRaw = (lat, lon, h) => { const m = proj(lat, lon, 0); return { pos: new THREE.Vector3(m.x + h * .28, h, m.z + h * .78), look: new THREE.Vector3(m.x, 0, m.z + h * .05) }; };
  const lerpPose = (a, b, k) => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k) });
  let camCtl = null; const myLook = new THREE.Vector3();
  const camGlide = (pose, dur, drift = 0) => {
    const c = F.cams[13];
    camCtl = { fromP: c.position.clone(), fromL: camCtl ? myLook.clone() : S14().look.clone(), pose, t0: T, dur, drift };
  };
  window.__S14cam = (t, c) => {
    if (!camCtl) return false;
    const k = ease.io3(clamp((T - camCtl.t0) / camCtl.dur));
    let tp = camCtl.pose.pos, tl = camCtl.pose.look;
    if (camCtl.drift) { const dk = ease.io2(clamp((T - camCtl.t0) / 14)) * camCtl.drift; tp = tp.clone().lerp(tl, dk); }
    c.position.copy(camCtl.fromP).lerp(tp, k); myLook.copy(camCtl.fromL).lerp(tl, k);
    c.lookAt(myLook); c.fov = 48; S14().look.copy(myLook);
    return true;
  };

  // ---------- 光弧：导演自己往地图里画，可同时飞多条，飞完留下常亮金线 ----------
  const ARCS = [], SEG = 96, RAD = 6;
  const BELLS = [659.25, 739.99, 830.61, 987.77, 1108.73, 830.61, 739.99, 987.77, 659.25, 1108.73];
  let bellI = 0;
  const makeArc = (a, b, o = {}) => {
    const pa = P(a), pb = P(b), A = pos3(pa), B = pos3(pb);
    const d = A.distanceTo(B), peak = clamp(1.2 + d * .21, 1.3, 5.4);
    const curve = new THREE.QuadraticBezierCurve3(A.clone(), A.clone().lerp(B, .5).setY(peak), B.clone());
    const mk = (col) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 5; return m; };
    const body = mk(new THREE.Color(1.25, .86, .5)), hot = mk(new THREE.Color(2.4, 1.75, 1.05));
    const g = S14().mapG; g.add(body, hot);
    const arc = { thin: !!o.thin, pan: o.pan || 0, a, b, curve, body, hot, r: 0, t0: T, dur: o.dur || 2.6, prog: o.prog || null, landed: false, landT: -1, focus: !!o.focus, settle: o.settle ?? .5 };
    if (o.head) { arc.head = makePoints(new Float32Array(3), new Float32Array([2.4, 1.6, .8]), new Float32Array([.55]), { min: 4, max: 90 }); g.add(arc.head); }
    if (o.ring) {
      arc.ring = new THREE.Mesh((o.thin ? new THREE.RingGeometry(.16, .2, 40) : new THREE.RingGeometry(.25, .36, 40)), new THREE.MeshBasicMaterial({ color: 0xffc48a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
      arc.ring.rotation.x = -Math.PI / 2; arc.ring.position.copy(B).setY(.06); g.add(arc.ring);
    }
    if (o.label) {
      const camH = F.cams[13].position.y, sk = clamp(camH / 14, 1, 2.6);
      arc.lab = textSprite(pb.label || '', .46 * sk, { font: SANS, px: 62, color: '#ffe2b8', fill: 'rgba(8,10,16,.86)', box: 'rgba(255,196,138,.78)', radius: .42, padX: .55, padY: .24 });
      arc.lab.material.depthTest = false; arc.lab.renderOrder = 9; arc.lab.material.opacity = 0;
      arc.lab.position.copy(B).add(new THREE.Vector3(0, .62 * sk, -.3 * sk)); g.add(arc.lab);
    }
    arc.bell = o.bell || 0;
    ARCS.push(arc); note(`光弧 ${a} → ${b}`);
    return arc;
  };
  const tube = (arc, r) => { for (const m of [arc.body, arc.hot]) { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(arc.curve, SEG, r, RAD, false); } arc.r = r; };
  const _hp = new THREE.Vector3();
  const updateArcs = () => {
    const camH = F.cams[13].position.y, r = clamp(.0017 * camH, .02, .068);
    for (const a of ARCS) {
      const rr = r * (a.thin ? .5 : 1); if (!a.r || Math.abs(rr - a.r) / a.r > .03) tube(a, rr);
      const p = a.prog ? a.prog() : ease.io2(clamp((T - a.t0) / a.dur));
      if (p >= .999 && !a.landed) {
        a.landed = true; a.landT = T;
        if (a.bell && !(braked && !a.focus)) F.audio.fx('bell', { freq: BELLS[bellI++ % BELLS.length], gain: a.bell, dur: a.focus ? 1.5 : 1, pan: a.pan }); if (braked && !a.focus) a.noRing = true;
      }
      const pp = a.landed ? 1 : p, n = Math.floor(pp * SEG), per = RAD * 6;
      a.body.geometry.setDrawRange(0, n * per);
      const h0 = Math.max(0, Math.floor((pp - .14) * SEG)); a.hot.geometry.setDrawRange(h0 * per, (n - h0) * per);
      const age = a.landed ? T - a.landT : -1;
      const dimK = a.focus ? 1 : V.arcDim;
      a.body.material.opacity = (a.landed ? lerp(.8, a.settle, smooth(clamp(age / 1.4))) : .8) * dimK;
      a.hot.material.opacity = (a.landed ? 1 - smooth(clamp(age / .5)) : p > 0 ? 1 : 0) * dimK;
      if (a.head) { a.curve.getPointAt(Math.min(1, pp), _hp); const at = a.head.geometry.attributes.position; at.setXYZ(0, _hp.x, _hp.y, _hp.z); at.needsUpdate = true; a.head.material.uniforms.uOp.value = (a.landed ? Math.exp(-age * 2.2) : p > 0 ? 1 : 0) * dimK; }
      if (a.ring) { const rk = clamp(camH / 14, 1, 2.6); const rp = a.landed ? clamp(age / 1.5) : 0; a.ring.material.opacity = a.landed && rp < 1 ? (1 - rp) * .85 : 0; a.ring.scale.setScalar(rk * (1 + rp * (a.thin ? 1.6 : 3.2))); if (a.thin) a.ring.material.opacity *= .65; if (a.noRing) a.ring.material.opacity = 0; }
      if (a.lab) a.lab.material.opacity = a.landed ? smooth(clamp(age / .35)) * (1 - smooth(clamp((age - (a.focus ? 4.0 : 1.9)) / .6))) * .95 : 0;
    }
  };
  // 网页自己的路线（临泉、洪洞）：网页的细线换成导演的金线，进度跟网页的光点同步
  const webArc = (a, b) => { let frozen = false; return makeArc(a, b, { prog: () => { if (frozen) return 1; const p = ease.io2(clamp((tauW() - 4.2) / 3.8)); if (p >= .999) frozen = true; return p; } }); };
  // 结尾：全国县城的家，按离深圳的远近一圈圈亮起来
  let HOMES = null;
  const makeHomes = () => {
    const L = CN_COUNTIES.filter((q) => q.city !== '三沙'), SZ = proj(22.547, 114.086, 0), R = rng(77), n = L.length;
    const pos = new Float32Array(n * 3), aD = new Float32Array(n), aPh = new Float32Array(n); let mx = 0;
    L.forEach((q, i) => { const p = proj(q.lat, q.lon, .04); pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; aD[i] = Math.hypot(p.x - SZ.x, p.z - SZ.z); mx = Math.max(mx, aD[i]); aPh[i] = R(); });
    for (let i = 0; i < n; i++) aD[i] = aD[i] / mx + aPh[i] * .05;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aD', new THREE.BufferAttribute(aD, 1)); g.setAttribute('aPh', new THREE.BufferAttribute(aPh, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: { uPx: UPX, uT: { value: 0 }, uOp: { value: 0 }, uTime: { value: 0 } },
      vertexShader: `attribute float aD, aPh; uniform float uPx, uT, uTime; varying float vA, vF;
        void main(){ float k = uT - aD; float on = smoothstep(0., .015, k); float fl = on * exp(-max(0., k) * 9.); float tw = .78 + .22 * sin(uTime * 1.7 + aPh * 40.);
          vA = on * .88 * tw + fl * .95; vF = fl; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp((.2 + fl * .3) * uPx / max(.001, -mv.z), 1.6, 22.); }`,
      fragmentShader: `uniform float uOp; varying float vA, vF; void main(){ vec2 p = gl_PointCoord - .5; float d = dot(p, p) * 4.; if (d > 1.) discard; vec3 c = mix(vec3(1.45, .82, .38), vec3(2.4, 1.9, 1.3), clamp(vF, 0., 1.)); gl_FragColor = vec4(c * exp(-d * 3.5) * vA * uOp, 1.); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; S14().mapG.add(pts);
    const MT = chinaMapTex();
    const ringM = new THREE.ShaderMaterial({
      uniforms: { uT: m.uniforms.uT, uOp: m.uniforms.uOp, uC: { value: new THREE.Vector2(SZ.x, SZ.z) }, uMx: { value: mx }, uMap: { value: MT.tex }, uX0: { value: MT.X0 }, uZ0: { value: MT.Z0 }, uSp: { value: MT.SPAN } },
      vertexShader: `varying vec2 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform float uT, uOp, uMx, uX0, uZ0, uSp; uniform vec2 uC; uniform sampler2D uMap; varying vec2 vW;
        void main(){ vec2 uv = vec2((vW.x - uX0) / uSp, 1. - (vW.y - uZ0) / uSp); float land = smoothstep(.15, .45, texture2D(uMap, uv).a);
          float d = distance(vW, uC) / uMx; float x = d - uT; float ring = exp(-x * x / .00035); float trail = x < 0. ? exp(x * 9.) * .07 : 0.; float grow = smoothstep(.03, .14, uT);
          float fade = 1. - smoothstep(1.0, 1.25, uT); gl_FragColor = vec4(vec3(1.2, .82, .46) * (ring * .32 + trail) * fade * grow * land * uOp, 1.); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const ringP = new THREE.Mesh(new THREE.PlaneGeometry(90, 80), ringM); ringP.rotation.x = -Math.PI / 2; ringP.position.set(SZ.x, .035, SZ.z); ringP.frustumCulled = false; S14().mapG.add(ringP);
    note('县城灯点 ' + n); return pts;
  };
  let post14 = false, braked = false;
  window.__S14post = () => {
    if (!post14) return; const S = S14(); const k = V.webHide;
    if (S.fromLab) S.fromLab.material.opacity *= k; if (S.toLab) S.toLab.material.opacity *= k;
    S.toRing.material.opacity *= k; S.me.material.uniforms.uOp.value *= k;
    if (S.curArcLine) S.curArcLine.material.opacity = 0;
    S.glyphs.visible = false;
    for (const ch of S.pastArcsG.children) ch.material.opacity = 0;
    S.arcs.uOp.value = V.ambient;
    if (V.homes > 0) { if (!HOMES) HOMES = makeHomes(); const u = HOMES.material.uniforms; u.uT.value = V.wave; u.uOp.value = V.homes; u.uTime.value = T; }
    updateArcs();
  };

  // ---------- 井喷段素材（短句来自 Gemini 方案）：起势 3 句大气泡 → 加速 → 井喷 → 一刀急刹 ----------
  const BURST_END = 11.8;
  const BURST = [
    { t: 0.0, from: '乌鲁木齐', to: '商水县', city: '乌鲁木齐', text: '钱转你卡上了，给娃买双合脚的鞋', layer: 'main' },
    { t: 1.5, from: '上海', to: '仪陇县', city: '上海', text: '奶奶，香肠给我冻着，别让表弟顺走了', layer: 'main' },
    { t: 2.9, from: '海伦市', to: '深圳', city: '海伦', text: '初一早起记得煮饺子，妈在家等你', layer: 'main' },
  ];
  // [出发, 到达, 气泡上的地名, 短句, 层级]
  const RAW = [
    ['青岛', '会宁县', '青岛', '送完这单，回屋吃口热的', 'front'], ['噶尔县', '于都县', '噶尔', '刚下哨，暖气足，真不冷', 'front'],
    ['杭州', '鄱阳县', '杭州', '红包收着，别老退回来', 'front'], ['郑州', '固始县', '郑州', '车刚过家门口，没停', 'front'],
    ['南京', '临沂', '南京', '刚接生个腊月小宝宝', 'front'], ['宁波', '毕节', '宁波', '船上信号差，先拜个年', 'front'],
    ['东莞', '邵阳', '东莞', '厂里发了饺子，挺香', 'front'], ['喀什', '汉中', '喀什', '这边刚亮灯，一切都好', 'front'],
    ['苏州', '宿州', '苏州', '最后一车发完就收工', 'mid'], ['北京', '绥化', '北京', '刚巡完楼，屋里暖和', 'mid'],
    ['成都', '大竹县', '成都', '店里挂满红灯笼，不冷清', 'mid'], ['深圳', '黄冈', '深圳', '房东阿姨送了盘饺子', 'mid'],
    ['天津', '邯郸', '天津', '刚抢修完，正往回赶', 'mid'], ['上海', '沭阳县', '上海', '年前最后一桌刚翻完台', 'mid'],
    ['广州', '玉林', '广州', '送完这单就回出租屋', 'mid'], ['武汉', '恩施', '武汉', '队里包饺子呢，放心', 'mid'],
    ['西安', '榆林', '西安', '工地没事，年后就回', 'mid'], ['重庆', '达州', '重庆', '三倍工资，攒着买房', 'mid'],
    ['厦门', '三明', '厦门', '刚打烊，买了碗热面', 'mid'], ['沈阳', '通化', '沈阳', '刚下道，手套没湿', 'mid'],
    ['珠海', '湛江', '珠海', '风大了，开饭别等我', 'mid'], ['长沙', '娄底', '长沙', '改完这版就开吃，妈', 'mid'],
    ['昆明', '昭通', '昆明', '服务区买了份热饺子', 'mid'], ['义乌', '周口', '义乌', '妈，除夕那天视频看烟花', 'mid'],
    ['济南', '菏泽', '济南', '桌上摆了俩菜，挺丰盛', 'mid'], ['合肥', '阜阳', '合肥', '刚出无尘室，新年好', 'mid'],
    ['呼和浩特', '赤峰', '呼和浩特', '锅炉房热着呢，穿短袖', 'mid'], ['兰州', '天水', '兰州', '刚下高速，买着卤味了', 'mid'],
    ['南宁', '百色', '南宁', '刚歇口气，爸早点睡', 'far'], ['香港', '延吉市', '香港', '室友煮了火锅，真没饿', 'far'],
    ['拉萨', '雅安', '拉萨', '雪停了，信号刚恢复', 'mid'], ['福州', '赣州', '福州', '卖完这锅就回家躺着', 'far'],
    ['保定', '北京', '保定', '别吃泡面，自己煮点菜', 'far'], ['潍坊', '深圳', '潍坊', '香肠腊肉都给你留着', 'far'],
    ['岳阳', '广州', '岳阳', '忙完早点睡，别熬夜', 'far'], ['丹东', '杭州', '丹东', '街上挂红灯了，给你拍了', 'far'],
  ];
  // 压轴两句：峰值最后 1.2 秒出现在前景，晚一点熄灭
  const LAST = [['盐城', '北京', '盐城', '爸嘴上不说，一直看门', 'front'], ['绵阳', '上海', '绵阳', '钱别乱转，我俩够花', 'front']];
  { // 发射间隔：0.75 → 0.16（破堤）→ 0.10–0.14（井喷）
    let t = 4.2, gap = .75; const order = [];
    // 华东中部太挤：每个城市只出一次，远景层不挂字（交给无字光弧）
    const seen = new Set(); const RAWK = RAW.filter((r) => r[4] !== 'far' && !seen.has(r[0]) && seen.add(r[0]));
    const fr = RAWK.filter((r) => r[4] === 'front'), md = RAWK.filter((r) => r[4] === 'mid'), fa = [];
    for (let i = 0; order.length < RAWK.length; i++) { if (fr[i]) order.push(fr[i]); if (md[2 * i]) order.push(md[2 * i]); if (md[2 * i + 1]) order.push(md[2 * i + 1]); if (fa[i]) order.push(fa[i]); }
    for (const r of order) { if (t > BURST_END - 2.4) break; BURST.push({ t, from: r[0], to: r[1], city: r[2], text: r[3], layer: r[4] }); t += gap; gap = t < 8.2 ? Math.max(.2, gap * .8) : .16; }
    note(`井喷短句排到 ${t.toFixed(2)}s`);
    LAST.forEach((r, i) => BURST.push({ t: BURST_END - 2.2 + i * .35, from: r[0], to: r[1], city: r[2], text: r[3], layer: 'front', life: 2.2 - i * .35, last: true }));
  }
  // ---------- 钉在地图上的元素：气泡、竖线、心里话 ----------
  const _pv = new THREE.Vector3();
  const toScreen = (w) => { const c = F.cams[13]; c.updateMatrixWorld(); _pv.copy(w).project(c); return { x: (_pv.x * .5 + .5) * innerWidth, y: (-_pv.y * .5 + .5) * innerHeight }; };
  const PINS = [];
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // o: { world, life, main, stem, enter }；气泡底边在钉点上方 lift 像素
  const OFFS = [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, -2]];
  const overlap = (a, b) => { const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); return ox > 0 && oy > 0 ? (ox * oy) / Math.min(a.w * a.h, b.w * b.h) : 0; };
  const pinPill = (city, text, world, o = {}) => {
    const layerName = o.layer || (o.main ? 'main' : 'front');
    const el = document.createElement('div'); el.className = 'pill ' + layerName;
    el.innerHTML = `<span class="ct">${esc(city)}</span><span class="sep">·</span>${esc(text)}`;
    layer.appendChild(el);
    const w = el.offsetWidth, h = el.offsetHeight, lift = o.lift ?? (layerName === 'main' ? 44 : 16);
    // 防重叠：在钉点附近找一个跟已有气泡重叠最少的位置（只挪一次，之后跟着地图走）
    const sc = toScreen(world); let best = null;
    if (layerName !== 'main') {
      for (const [ix, iy] of OFFS) {
        const dx = ix * (w * .28), dy = iy * (h + 8);
        const box = { x: clampX(sc.x - w / 2 + dx, w), y: clamp(sc.y - lift - h + dy, 40, innerHeight - 40 - h), w, h };
        let sum = 0; for (const q of PINS) if (q.kind === 'pill' && q.out < 0 && q.box) sum += overlap(box, { x: q.box.x, y: q.box.top, w: q.w, h: q.h }) * (q.layer === 'far' ? .3 : 1);
        if (!best || sum < best.sum - 1e-6) best = { sum, dx, dy }; if (sum < .02) break;
      }
    }
    const pin = { el, world: world.clone(), t0: T, life: o.life ?? 2.4, out: -1, outDur: o.outDur ?? .4, lift, w, h, kind: 'pill', layer: layerName, dx: best ? best.dx : 0, dy: best ? best.dy : 0,
      peak: { main: 1, front: 1, mid: .82, far: .55 }[layerName], z: { main: 30, front: 20, mid: 12, far: 6 }[layerName] };
    el.style.zIndex = pin.z;
    if (o.stem) { pin.stem = document.createElement('div'); pin.stem.className = 'stem'; layer.appendChild(pin.stem); }
    PINS.push(pin); return pin;
  };
  // 心里话：跟着某个钉点；钉点在画面下半部就放到上方
  const pinThought = (html, world, o = {}) => {
    const el = document.createElement('div'); el.className = 'thought'; el.innerHTML = html; layer.appendChild(el);
    const pin = { el, world: world.clone(), t0: T, life: o.life ?? 99, out: -1, outDur: .6, w: el.offsetWidth, h: el.offsetHeight, kind: 'thought', above: o.above, gap: o.gap ?? 70, z: 40 };
    el.style.zIndex = pin.z; PINS.push(pin); return pin;
  };
  const unpin = (p, dur) => { if (p.out < 0) { p.out = T; if (dur) p.outDur = dur; } };
  const clampX = (x, w) => clamp(x, 48, innerWidth - 48 - w);
  const avoidNH = (x, y, w, h) => (x + w > innerWidth - 210 && y + h > innerHeight - 262) ? innerHeight - 262 - h : y;
  const updatePins = () => {
    for (let i = PINS.length - 1; i >= 0; i--) {
      const p = PINS[i], s = p.el.style, sc = toScreen(p.world);
      if (p.out < 0 && T - p.t0 >= p.life) p.out = T;
      const a = clamp((T - p.t0) / (p.kind === 'pill' ? .3 : .7)), ea = p.kind === 'pill' ? 1 + 2.2 * (a - 1) ** 3 + 1.2 * (a - 1) ** 2 : smooth(a);
      const k = p.out >= 0 ? clamp((T - p.out) / p.outDur) : 0;
      if (k >= 1) { p.el.remove(); if (p.stem) p.stem.remove(); PINS.splice(i, 1); continue; }
      const op = smooth(clamp(a * 1.4)) * (1 - smooth(k)) * (p.peak ?? 1);
      if (p.kind === 'pill') {
        const drift = p.layer === 'main' ? 0 : (T - p.t0) * 4;
        const x = clampX(sc.x - p.w / 2 + p.dx, p.w), top = clamp(sc.y - p.lift - p.h + p.dy, 40, innerHeight - 40 - p.h) - 10 * k - drift;
        if (p.layer === 'far' || k > 0) s.filter = `blur(${((p.layer === 'far' ? .5 : 0) + 2.5 * k).toFixed(2)}px)`;
        s.opacity = op.toFixed(3); s.transform = `translate(${x.toFixed(1)}px, ${(top + (1 - ea) * 14).toFixed(1)}px) scale(${(.86 + .14 * ea).toFixed(3)})`;
        const top2 = avoidNH(x, top, p.w, p.h); if (top2 !== top) { s.transform = `translate(${x.toFixed(1)}px, ${(top2 + (1 - ea) * 14).toFixed(1)}px) scale(${(.86 + .14 * ea).toFixed(3)})`; } p.box = { x, top: top2 };
        if (p.stem) { const st = p.stem.style, y0 = top + p.h, len = Math.max(0, sc.y - y0); st.opacity = (op * .9).toFixed(3); st.height = len.toFixed(1) + 'px'; st.transform = `translate(${sc.x.toFixed(1)}px, ${y0.toFixed(1)}px)`; }
      } else {
        const above = p.above ?? sc.y > innerHeight * .55;
        const x = clampX(sc.x - p.w * .3, p.w), y = avoidNH(x, clamp(above ? sc.y - p.gap - p.h : sc.y + p.gap * .5, 30, innerHeight - 30 - p.h), p.w, p.h);
        s.opacity = op.toFixed(3); s.transform = `translate(${x.toFixed(1)}px, ${(y + (1 - ea) * 10).toFixed(1)}px)`;
      }
    }
  };
  const clearPins = (dur = .3, kind) => { for (const p of PINS) if (!kind || p.kind === kind) unpin(p, dur); };

  // ---------- 打字：打在气泡里，逐字带余温落笔、删字暗散、回车化光 ----------
  const ty = document.createElement('div'); ty.className = 'pill'; ty.style.zIndex = 50;
  ty.innerHTML = '<span class="ct"></span><span class="sep">·</span><span class="txt"><span class="cur"></span></span>';
  layer.appendChild(ty);
  const tyCt = ty.querySelector('.ct'), tySep = ty.querySelector('.sep'), tyTxt = ty.querySelector('.txt'), tyCur = ty.querySelector('.cur'), meas = $c('.meas');
  let tyChars = [], tyLastKey = -9, tyEnterT = -1, tyTarget = null, tyOn = false, tyPos = null, tyT0 = 0, tyW = 0, tyH = 0;
  // pos: { fixed: true } → 画面下方居中；{ world } → 钉在城市上方
  const tyStart = (city, finalText, pos, size) => {
    for (const c of tyChars) c.el.remove(); tyChars = []; tyEnterT = -1;
    ty.className = 'pill ' + size; tyCt.textContent = city;
    meas.innerHTML = `<div class="pill ${size}" style="opacity:1;position:static;display:inline-block"><span class="ct">${esc(city)}</span><span class="sep">·</span>${esc(finalText)}<span class="cur"></span></div>`;
    const m = meas.firstChild; tyW = m.offsetWidth + 4; tyH = m.offsetHeight;
    tyPos = pos; tyOn = true; tyT0 = T;
  };
  const tyType = (ch) => { const el = document.createElement('span'); el.className = 'c'; el.textContent = ch; tyTxt.insertBefore(el, tyCur); tyChars.push({ el, t0: T, td: -1, w: 0 }); tyLastKey = T; F.audio.fx('key'); };
  const tyDel = () => { for (let i = tyChars.length - 1; i >= 0; i--) if (tyChars[i].td < 0) { const c = tyChars[i]; c.td = T; c.w = c.el.getBoundingClientRect().width; c.el.style.width = c.w + 'px'; break; } tyLastKey = T; F.audio.fx('key'); };
  const runTy = () => {
    if (!tyOn) { ty.style.opacity = '0'; return; }
    // 气泡位置：左边固定，字往右长，不左右晃
    let x, top;
    if (tyPos.fixed) { x = (innerWidth - tyW) / 2; top = innerHeight - 150 - tyH; }
    else { const sc = toScreen(tyPos.world); x = clampX(sc.x - 70, tyW); top = clamp(sc.y - 56 - tyH, 40, innerHeight - 40 - tyH); }
    const a = smooth(clamp((T - tyT0) / .35));
    const kE = tyEnterT >= 0 ? clamp((T - tyEnterT) / .32) : 0;
    ty.style.opacity = (a).toFixed(3);
    ty.style.transform = `translate(${x.toFixed(1)}px, ${(top + (1 - a) * 12).toFixed(1)}px)`;
    ty.style.background = `rgba(10,12,18,${(.9 * (1 - kE)).toFixed(3)})`;
    ty.style.borderColor = `rgba(255,196,138,${(.8 * (1 - kE)).toFixed(3)})`;
    ty.style.boxShadow = kE > 0 ? 'none' : '';
    tyCt.style.opacity = tySep.style.opacity = (1 - kE).toFixed(3);
    for (let i = tyChars.length - 1; i >= 0; i--) {
      const c = tyChars[i], s = c.el.style;
      if (c.td >= 0) {
        const k = clamp((T - c.td) / .2);
        s.opacity = String(1 - k); s.width = (c.w * (1 - k)).toFixed(2) + 'px'; s.transform = `translateX(${(-8 * k).toFixed(2)}px) scale(${(1 - .25 * k).toFixed(3)})`; s.filter = `blur(${(2.5 * k).toFixed(2)}px) brightness(${(1 - .5 * k).toFixed(3)})`;
        if (k >= 1) { c.el.remove(); tyChars.splice(i, 1); }
        continue;
      }
      const ap = clamp((T - c.t0) / .14), warm = 1 - clamp((T - c.t0) / .5);
      let op = ap, tx = 0, ty0 = (1 - ease.out2(ap)) * 8, sc2 = 1, blur = 0, br = 1;
      if (tyEnterT >= 0) {
        // 回车：每个字化成光点，一个接一个飞向目标（窗口 / 北京光点），越飞越小越亮
        const k = ease.in2(clamp((T - tyEnterT - i * .028) / .8));
        if (!c.cx) { const r = c.el.getBoundingClientRect(); c.cx = r.left + r.width / 2; c.cy = r.top + r.height / 2; }
        const tg = typeof tyTarget === 'function' ? tyTarget() : tyTarget;
        tx = (tg.x - c.cx) * k; ty0 += (tg.y - c.cy) * k - Math.sin(k * Math.PI) * 60; op *= 1 - smooth(clamp((k - .55) / .45)); sc2 = 1 - .65 * k; blur = 2.5 * k; br = 1 + 2.4 * k;
      }
      s.opacity = op.toFixed(3);
      s.transform = `translate(${tx.toFixed(2)}px, ${ty0.toFixed(2)}px) scale(${sc2.toFixed(3)})`;
      s.filter = blur > .01 || br > 1.001 ? `blur(${blur.toFixed(2)}px) brightness(${br.toFixed(3)})` : '';
      s.color = `rgb(${Math.round(lerp(246, 255, warm))},${Math.round(lerp(240, 214, warm))},${Math.round(lerp(230, 158, warm))})`;
      s.textShadow = warm > .01 ? `0 0 ${(14 * warm).toFixed(1)}px rgba(255,190,110,${(.8 * warm).toFixed(3)})` : '';
    }
    tyCur.style.opacity = tyEnterT >= 0 ? '0' : (T - tyLastKey < .5 || (T % 1.0) < .55) ? '1' : '0';
    if (tyEnterT >= 0 && T - tyEnterT > 1.7) tyOn = false;
  };
  function* typeScript(parts, per = .12) {
    let k = 0;
    for (const part of parts) {
      if (typeof part === 'number') { yield W(part); continue; }
      if (part.del) { for (let i = 0; i < part.del; i++) { tyDel(); yield W(.17); } continue; }
      for (const ch of part) { tyType(ch); k++; yield W(per * (.7 + .6 * ((k * 37 % 11) / 11)) + ('，。'.includes(ch) ? .12 : 0)); }
    }
  }
  const finalOf = (parts) => { let s = []; for (const p of parts) { if (typeof p === 'number') continue; if (p.del) s = s.slice(0, -p.del); else s.push(...p); } return s.join(''); };
  function* typeLine(city, parts, pos, size, target) {
    const txt = finalOf(parts);
    tyStart(city, txt, pos, size);
    yield W(.5);
    yield* typeScript(parts);
    fillText(txt); enter();
    tyEnterT = T; tyTarget = target;
    yield W(.4);
  }
  const screenOf = (name) => toScreen(pos3(P(name)));
  const lift = (name, y = .6) => { const p = P(name); return proj(p.lat, p.lon, y); };
  const at = (lat, lon) => proj(lat, lon, .05);
  let loneOn = false;

  // ---------- 南海诸岛附图：全国地图出现时放在右下角（按完整矢量数据画：东经 104.8–124.8°、北纬 1.8–26.2°） ----------
  const NH = { el: $c('.nh'), v: 0, drawn: false, want: false };
  const drawNH = () => { window.__drawNH(NH.el.querySelector('canvas'), 104.8, 124.8, 1.8, 26.2); NH.drawn = true; note('南海诸岛附图（东经 104.8–124.8°，北纬 1.8–26.2°）'); };
  const runNH = () => {
    if (NH.want && !NH.drawn) drawNH();
    NH.v += ((NH.want ? 1 : 0) - NH.v) * Math.min(1, DT / .3);
    const blk = parseFloat($c('.black').style.opacity || '0');
    NH.el.style.opacity = (NH.v * (1 - blk)).toFixed(3);
    NH.el.style.filter = V.dim < .999 ? `brightness(${V.dim.toFixed(3)})` : '';
  };
  // 结尾输入框里的字和光标：自己画，光标紧跟最后一个字
  const GH = { el: $c('.ghost'), txt: '', on: false, mode: 'blink', t0: 0, lastKey: -9 };
  const runGhost = () => {
    const el = GH.el; if (!GH.on) { el.style.opacity = '0'; return; }
    const inp = document.querySelector('#b14in');
    if (GH.mode !== 'breathe') { const r = inp.getBoundingClientRect(), k = r.width / Math.max(1, inp.offsetWidth); GH.r = r; GH.fs = parseFloat(getComputedStyle(inp).fontSize) * k; }
    const r = GH.r; el.style.left = r.left + 'px'; el.style.top = r.top + 'px'; el.style.width = r.width + 'px'; el.style.height = r.height + 'px'; el.style.fontSize = GH.fs.toFixed(1) + 'px';
    el.firstChild.textContent = GH.txt;
    const cur = el.lastChild;
    if (GH.mode === 'blink') { el.style.opacity = String(V.turnOp); cur.style.opacity = (T - GH.lastKey < .5 || (T % 1.1) < .55) ? '1' : '0'; }
    else { const u = T - GH.t0; const b = .5 - .5 * Math.cos(u * Math.PI * 2 / 1.1); const f = u < 2.2 ? 1 : Math.max(0, 1 - (u - 2.2) / .8); el.style.opacity = '1'; cur.style.opacity = (Math.max(b, u < .15 ? 1 : 0) * f).toFixed(3); }
  };
  // ---------- 脚本 ----------
  const W = (s) => { const until = T + s; return () => T >= until - 1e-6; };
  const U = (fn, max = 60) => { const t0 = T; return () => fn() || T - t0 > max; };
  const PENTA = [659.25, 739.99, 830.61, 987.77, 1108.73, 1318.5, 1479.98, 1661.22];
  let lastPing = -9, pingI = 0;
  const ping = (g = .008, pan = 0) => { if (T - lastPing < .11) return; lastPing = T; F.audio.fx('ping', { freq: PENTA[(pingI++ * 3) % PENTA.length], gain: g, dur: .7, pan }); };
  function* script() {
    if (!JUMP) {
      // ===== 一、凌晨 2:47：楼道 → 点门上的旧春联 → 进屋 → 删字 → 问 DeepSeek =====
      capture = true;
      yield W(2.9);
      clickEgg(0, 'fu');
      yield U(() => F.recs[0].inst.ready && F.recs[0].inst.ready(D.t), 80);
      yield W(.6);
      // ===== 二、放慢的 0.6 秒 =====
      const MONT = [[2, 0, 6.6], [3, .6, 6.6], [4, 1.0, 9.6], [5, 0, 8.6], [6, .8, 8.0], [7, .8, 7.0], [8, .8, 6.6], [9, .8, 7.4], [10, 1.6, 11.6], [11, 5.8, 19.0]];
      vTo('bed', .28, 1.2);
      for (const [n, a, b] of MONT) { goTo(n, a, n === 2 ? 1.5 : 1.2); yield W(b - a); }
      // ===== 三、不只是你：全国地图 =====
      goTo(12, 0, 1.5); vTo('bed', .12, .8); yield W(1.6); NH.want = true; yield W(9.2); NH.want = false;
      // ===== 四、她也还没睡 =====
      goTo(13, 2.0, 1.5); vTo('bed', .18, 1.5);
      yield U(() => choice && choice.classList.contains('on'), 20);
      yield W(2.3);
      choice.querySelector('[data-c=down]').click(); note('点「先放下手机」');
      yield U(() => F.recs[12].inst.ready && F.recs[12].inst.ready(D.t), 40);
      yield W(.6);
    } else capture = true;

    // ===== 后段第一拍 · 一夜过去（约 7 秒）：钟加速走到 8:00，只留护手霜一句（心里话字体） =====
    document.body.classList.add('cap-hide-lines', 'cap-hide-turn', 'cap-hide-reply');
    window.__S14cool = 0; vTo('clockOp', 0, .5); vTo('bed', .15, 2.0);
    goTo(14, 6.2, JUMP ? .1 : 1.8);
    const kegg = F.kit.egg; F.kit.egg = (id) => { if (id !== 'words') kegg(id); };
    post14 = true;
    yield W(1.5); vTo('speed', 2.4, .8);
    yield U(() => D.cur === 13 && D.t >= 15.8, 40); vTo('linesOp', 0, .6);
    yield U(() => D.t >= 17.4, 40); vTo('speed', 1, .7);
    const one = $c('.one'); one.textContent = '给妈买的护手霜，本来打算带回去。';
    yield W(.4); fadeTo(one, 1, .6);
    yield W(2.4); fadeTo(one, 0, .45);
    yield W(.4);

    // ===== 第二拍 · 主角自己的那句（约 11 秒）：照 DeepSeek 说的，直说 + 给个具体日子；化光穿窗，落到太原 =====
    yield* typeLine('深圳', ['妈，今年不回了。', .45, '除夕跟你视频，', .3, '元宵我回家', .5], { fixed: true }, 'big', () => toScreen(S14().room.WIN));
    webArc('深圳', '太原');
    yield U(() => tauW() >= 3.6, 10);
    camGlide(poseRaw(30.6, 101.6, 30), .01); NH.want = true;
    yield U(() => tauW() >= 3.95, 10); vTo('speed', 1.5, .35);
    yield U(() => tauW() >= 5.3, 10);
    const th1 = pinThought('那张票，是我自己退的。<br>你抢了那么久，我没敢告诉你。', at(26.0, 103.2), { above: false, gap: 0 });
    yield U(() => tauW() >= 8.0, 10); vTo('speed', 1, .4);
    yield W(2.1);
    unpin(th1, .45);

    // ===== 第三拍 · 犹豫与改口（约 10 秒）：镜头滑到华北，在北京的气泡里打「爸 今年」→ 删 → 改口 =====
    camGlide(poseFor('北京', '洪洞县'), 1.4); vTo('webHide', 0, .5); NH.want = false;
    yield W(.5);
    yield* typeLine('北京', ['爸，今年', .7, { del: 2 }, .3, '我其实上个月辞职了，', .55, '今年回去你别骂我行不', .5], { world: lift('北京', .05) }, 'main', () => screenOf('北京'));
    camCtl = null; vTo('webHide', 1, 0);
    webArc('北京', '洪洞县');
    vTo('speed', 1.5, .3);
    yield U(() => tauW() >= 5.3, 10);
    const th2 = pinThought('怕你失望，也怕亲戚问起工资。<br>可一个人在出租屋坐着，真的撑不住了。', at(40.15, 108.6), { above: true, gap: 0 });
    yield U(() => tauW() >= 8.0, 10); vTo('speed', 1, .4);
    yield W(1.9);
    unpin(th2, .4);

    // ===== 第四拍 · 井喷（约 12 秒）：起势 3 句 → 破堤加速 → 井喷 → 一刀急刹（节奏与短句参考 Gemini 方案） =====
    const FULL = poseRaw(30.6, 101.6, 30);
    camGlide(FULL, 1.7, .035); vTo('webHide', 0, .6); vTo('ambient', .6, 1.5); NH.want = true;
    yield W(1.15);
    const b0 = T; let bi = 0, si = 0;
    const BUR = BURST.slice().sort((x, y) => x.t - y.t);
    const RR = rng(2027), BIG = CITIES.filter((c) => c[3] >= 5), LAND = CN_COUNTIES.filter((q) => q.city !== '三沙');
    const SILENT = []; { let t = 3.0; while (t < BURST_END - .25) { SILENT.push(t); t += Math.max(.022, .42 * Math.pow(.88, SILENT.length)); } }
    vTo('ambient', 1.18, BURST_END);
    const LIFE = { main: 2.8, front: 2.0, mid: 1.35, far: 1.2 };
    let peakDone = false;
    while (T - b0 < BURST_END) {
      const bt = T - b0;
      while (bi < BUR.length && bt >= BUR[bi].t) {
        const m = BUR[bi++], pa = P(m.from), pb = P(m.to);
        if (!pa || !pb) continue;
        const main = m.layer === 'main', fr = m.layer === 'front';
        makeArc(pa, pb, { dur: main ? 2.5 : 2.1, head: true, ring: main || fr, thin: !main, label: false, bell: main ? .055 : fr ? lerp(.04, .02, clamp(bt / BURST_END)) : 0, pan: clamp((pb.lon - 106) / 16, -.85, .85), settle: main ? .5 : .34 });
        pinPill(m.city, m.text, proj(pa.lat, pa.lon, .05), { layer: m.layer, stem: main, life: m.life ?? LIFE[m.layer] });
        if (main) F.audio.fx('whoosh', { gain: .02, dur: 1.0 }); else ping(m.layer === 'far' ? .008 : .012, clamp((pa.lon - 106) / 16, -.85, .85));
      }
      while (si < SILENT.length && bt >= SILENT[si]) {
        si++; const c = BIG[Math.floor(RR() * BIG.length)], h = LAND[Math.floor(RR() * LAND.length)];
        makeArc({ lat: c[1], lon: c[2], label: c[0] }, { lat: h.lat, lon: h.lon, label: h.name || '' }, { dur: 1.6 + RR() * .8, head: true, thin: true, settle: .24 });
      }
      if (!peakDone && bt >= 10.6) { peakDone = true; vTo('dim', 1.12, .12); F.audio.fx('shimmer', { freq: 1318.5 }); }
      if (peakDone && V.dim > 1.11 && !vt.has('dim')) vTo('dim', 1.04, .25);
      yield W(DT);
    }
    // 一刀急刹：新消息停发，气泡一齐上飘柔焦消失，满天金线压到很暗，留 0.35 秒真空
    braked = true; clearPins(.28, 'pill');
    for (const p of PINS) if (p.kind === 'pill' && /一直看门|我俩够花/.test(p.el.textContent)) p.outDur = .38;
    vTo('arcDim', .18, .55); vTo('ambient', .22, .55); vTo('dim', 1, .3);
    yield W(1.35);

    // ===== 第五拍 · 急刹放慢（约 6 秒）：其余线压暗，广州 → 镇雄一束独光 =====
    camGlide(lerpPose(FULL, poseFor('广州', '镇雄县'), .08), 4.5); vTo('arcDim', .3, 1.5);
    makeArc('广州', '镇雄县', { dur: 2.8, head: true, ring: true, label: true, bell: .12, focus: true, settle: .62 });
    const pz = pinPill('广州', '爸妈，除夕那晚值夜班，开饭记得拉我打视频', lift('广州', .05), { main: true, stem: true, life: 2.8, outDur: .45 });
    yield W(3.35);
    const th3 = pinThought('手机我会放在护士站台面上，<br>只要不来急诊，我就一直看着你们吃。', at(23.2, 97.5), { above: false, gap: 0 });
    yield W(3.4);
    unpin(th3, .7);
    yield W(.75);

    // ===== 第六拍 · 结尾：旧金线退下 → 一道光从深圳荡开，全国县城一盏盏亮 → 金句 → 轮到你了（打了又删）→ 只剩光标 =====
    camGlide(poseRaw(33.0, 103.0, 30), 3.0); vTo('arcDim', .16, 2.4); vTo('ambient', .2, 2.4);
    note('结尾1：金线退下，地图沉成夜');
    yield W(2.2);
    const rep = $c('.rep');
    V.homes = 1; vTo('wave', 1.25, 3.6); camGlide(poseRaw(32.8, 103.4, 28.6), 7);
    F.audio.fx('whoosh', { gain: .03, dur: 2.2 }); F.audio.fx('shimmer', { freq: 987.77 });
    yield W(.8); fadeTo(rep, 1, .9); vTo('dim', .82, 1.0);
    yield W(.6); F.audio.fx('bell', { freq: 659.25, gain: .028, dur: 2, pan: -.4 });
    yield W(1.0);
    yield W(.9); F.audio.fx('bell', { freq: 987.77, gain: .02, dur: 2.2, pan: .2 });
    yield W(.6);
    fadeTo(rep, 0, .8); yield W(1.0);
    // 金句浮在万家灯火上
    const endgold = $c('.endgold');
    vTo('dim', .62, 1.4); fadeTo(endgold, 1, 1.2);
    note('结尾2：金句');
    yield W(2.8);
    // 轮到你了：只写这四个字；光标由导演自己画，紧跟着字
    for (const id of ['#b14from', '#b14to', '#b14in']) { const el = document.querySelector(id); el.value = ''; el.placeholder = ''; }
    document.body.classList.add('cap-end-label', 'cap-end-blank', 'cap-own-caret'); document.body.classList.remove('cap-hide-turn');
    vTo('turnOp', 0, 0); vTo('turnOp', 1, 1.2); vTo('dim', .5, 1.4);
    GH.on = true; GH.mode = 'blink'; GH.txt = '';
    note('结尾3：空输入框，只写「轮到你了」');
    yield W(2.0);
    for (const ch of ['妈', '妈，', '妈，我', '妈，我今', '妈，我今年']) { GH.txt = ch; GH.lastKey = T; F.audio.fx('key'); yield W(.2); }
    yield W(1.1);
    for (const ch of ['妈，我今', '妈，我', '妈，', '妈', '']) { GH.txt = ch; GH.lastKey = T; F.audio.fx('key'); yield W(.13); }
    note('结尾4：打了又删');
    yield W(.5);
    // 一起沉进黑里，只剩光标，呼吸两下，灭
    fadeTo(endgold, 0, 1.4); vTo('turnOp', 0, 1.6); vTo('dim', .04, 1.6); fadeTo($c('.black'), 1, 1.8);
    yield W(1.2);
    GH.mode = 'breathe'; GH.t0 = T;
    note('结尾5：只剩光标');
    yield W(3.4);
    done = true;
  }

  const gen = script();
  let wait = () => true;
  const advance = () => { while (wait()) { const r = gen.next(); if (r.done) { done = true; return; } wait = r.value; } };

  window.__CAP = {
    start(sound) {
      F.setAuto(false); D.auto = false;
      F.startFilm(!!sound); F.setAuto(false);
      window.__virtOn(); window.__manual = true;
      note('开拍');
    },
    step() {
      if (done) return { done: true };
      advance();
      if (done) return { done: true };
      runV();
      window.__dtNext = DT * V.speed; window.__tick();
      window.__vadvance(DT * 1000);
      T += DT; frame++;
      runFades(); runWatch(); runV(); applyDom(); runTy(); updatePins(); runNH(); runGhost(); if (window.__BUS) window.__BUS.bed.gain.value = V.bed; { const lc = $c('.lonecur'); lc.style.opacity = loneOn && (T % 1.1) < .55 ? '1' : '0'; }
      { const c = document.querySelector('.b14 .caret'); if (c) c.style.opacity = (T % 1.1) < .55 ? '1' : '0'; }
      if (capture) capFrames.push(frame);
      return { cap: capture, T, frame };
    },
    // 字体先加载完再开拍（霞鹜文楷、思源黑体/宋体按需子集），避免某几帧用回退字体
    async prep() {
      const all = [...new Set(((document.documentElement.innerHTML.match(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/g) || []).join('') + BURST.map((b) => (b.city || '') + b.text).join('') + '给妈买的护手霜本来打算带回去那张票是我自己退的你抢了那么久我没敢告诉你怕你失望也怕亲戚问起工资可一个人在出租屋坐着真的撑不住了手机我会放在护士站台面上只要不来急诊我就一直看着你们吃广州爸妈今晚值夜班年夜饭开饭记得拉我打视频深圳妈今年不回了除夕跟你视频元宵我回家北京爸我其实上个月辞职了今年回去你别骂我行不人没回去话先到家了对它来说是一秒对你来说是一夜轮到你·，。？！0123456789').split(''))].join('');
      const fams = ['400 31px "LXGW WenKai"', '500 26px "Noto Sans SC"', '400 25px "Noto Sans SC"', '300 50px "Noto Serif SC"'];
      for (let i = 0; i < 3; i++) { await Promise.all(fams.map((f) => document.fonts.load(f, all))); await document.fonts.ready; }
      return fams.map((f) => document.fonts.check(f, all));
    },
    info() { return { T, frame, captured: capFrames.length, log: log.slice() }; },
    capFrames() { return capFrames; },
  };
})();
