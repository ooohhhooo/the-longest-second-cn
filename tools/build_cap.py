#!/usr/bin/env python3
# 从定稿生成「导出专用」页面：确定性随机数、虚拟定时器、手动逐帧、离线音频钩子、导演脚本
import os
D = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(D, '..', 'index.html'), encoding='utf-8').read()

def rep(s, old, new, count=1):
    assert s.count(old) == count, (s.count(old), old[:90])
    return s.replace(old, new)

HEAD = r"""<script>
(() => {
  let s = 20261130 >>> 0;
  Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rST = window.setTimeout.bind(window), rCT = window.clearTimeout.bind(window);
  const Q = []; let id = 1e7; window.__vnow = 0; window.__virt = false;
  window.setTimeout = (fn, ms = 0, ...a) => { if (!window.__virt) return rST(fn, ms, ...a); const k = ++id; Q.push({ k, at: window.__vnow + (+ms || 0), fn, a }); return k; };
  window.clearTimeout = (k) => { const i = Q.findIndex((q) => q.k === k); if (i >= 0) Q.splice(i, 1); else rCT(k); };
  const rPN = performance.now.bind(performance), rDN = Date.now; let pBase = 0, dBase = 0;
  performance.now = () => window.__virt ? pBase + window.__vnow : rPN();
  Date.now = () => window.__virt ? dBase + Math.round(window.__vnow) : rDN();
  window.__virtOn = () => { pBase = rPN(); dBase = rDN(); window.__virt = true; };
  window.__vadvance = (ms) => { window.__vnow += ms; for (let guard = 0; guard < 5000; guard++) { if (!Q.length) break; let bi = 0; for (let i = 1; i < Q.length; i++) if (Q[i].at < Q[bi].at || (Q[i].at === Q[bi].at && Q[i].k < Q[bi].k)) bi = i; if (Q[bi].at > window.__vnow) break; const q = Q.splice(bi, 1)[0]; try { if (typeof q.fn === 'function') q.fn(...q.a); } catch (e) { console.error(e); } } };
})();
</script>"""

s = src
s = rep(s, '<head>', '<head>\n' + HEAD)
# 手动逐帧
s = rep(s, "function tick(nowMs) {\n  requestAnimationFrame(tick);\n  let dt = Math.min(.05, (nowMs - lastNow) / 1000 || 0); lastNow = nowMs;",
        "function tick(nowMs) {\n  if (window.__manual && !window.__inTick) return;\n  if (!window.__manual) requestAnimationFrame(tick);\n  let dt = window.__manual ? window.__dtNext : Math.min(.05, (nowMs - lastNow) / 1000 || 0); lastNow = nowMs;")
# 离线音频
s = rep(s, "ctx = new (window.AudioContext || window.webkitAudioContext)();", "ctx = window.__OFFCTX || new (window.AudioContext || window.webkitAudioContext)();")
s = rep(s, "const ok = () => !!ctx && ctx.state === 'running' && !A.muted;", "const ok = () => !!ctx && (ctx.state === 'running' || !!window.__OFFCTX) && !A.muted;")
s = rep(s, "    A.curN = n; if (!ctx || ctx.state !== 'running') return;", "    A.curN = n; if (!ctx || (ctx.state !== 'running' && !window.__OFFCTX)) return;")
# 每间屋子的彩蛋清单
s = rep(s, "  return {\n    group: g, clickables, MAST,", "  (window.__ROOMS = window.__ROOMS || []).push({ group: g, clickables });\n  return {\n    group: g, clickables, MAST,")
# 第 14 幕：暴露地图场景与状态，导演可接管镜头、自己往地图里加光弧
s = rep(s, "const arcs = homeArcs(141, 700, .85); mapG.add(arcs.lines);",
        "const arcs = homeArcs(141, 700, .85); mapG.add(arcs.lines); window.__S14 = { scene, mapG, map, lights, arcs };")
s = rep(s, "    const _cPos = new THREE.Vector3(), _cLook = new THREE.Vector3();\n    const send = () => {",
        "    const _cPos = new THREE.Vector3(), _cLook = new THREE.Vector3();\n"
        "    Object.defineProperties(window.__S14, Object.getOwnPropertyDescriptors({ roomG, pastArcsG, glyphs, me, burst, toRing, mapCamPose: (s2, tau, a, b) => mapCamPose(s2, tau, a, b),\n"
        "      get mapMode() { return mapMode; }, get sendT() { return sendT; }, get curArcLine() { return curArcLine; }, get fromLab() { return fromLab; }, get toLab() { return toLab; }, get route() { return route; }, get look() { try { return look; } catch (e) { console.warn('look 读取过早 ' + new Error().stack.split('\\n').slice(1,5).join(' | ')); return null; } },\n"
        "      forceMap() { mapMode = true; inMap = true; roomG.visible = false; mapG.visible = true; } }));\n"
        "    const send = () => {")
s = rep(s, "        const tau = sendT !== null ? t - sendT : -1;\n        if (mapMode) {\n          mapCamPose",
        "        const tau = sendT !== null ? t - sendT : -1;\n        if (window.__S14cam && window.__S14cam(t, cam, s, tau, mapMode)) return;\n        if (mapMode) {\n          mapCamPose")
s = rep(s, "        s.ui.clock = null;\n      },\n      camera(t, cam, s) {", "        if (window.__S14post) window.__S14post(t, sendT !== null ? t - sendT : -1, mapMode);\n        s.ui.clock = null;\n      },\n      camera(t, cam, s) {")
# 打补丁：允许导演缩短两次发送之间的冷却
s = rep(s, "if (!txt || (sendT !== null && tauNow < ARR + 1.2)) return;", "if (!txt || (sendT !== null && tauNow < (window.__S14cool ?? (ARR + 1.2)))) return;")
# bell 支持声像（井喷段按经度左右分布）
s = rep(s, "blip('sine', f * m, g * a, d * (o.dur || 1), { rev: .7 }));", "blip('sine', f * m, g * a, d * (o.dur || 1), { rev: .7, pan: o.pan || 0 }));")
# 调试：导出地图底图
s = rep(s, "// 平铺在地上的地图；uR", "window.__MAPTEX = () => chinaMapTex().tex.image.toDataURL('image/png');\n// 平铺在地上的地图；uR")
# 成片里没法点：去掉第 12 幕副字幕里的交互提示
s = rep(s, "该怎么开口。点一座城市看看。'", "该怎么开口。'")

# ---- v9：前半段三处网页操作提示删掉；温度滑块藏起来 ----
s = rep(s, "意思相近的词，住得也近。拖动看看，滚轮可以飞近。'", "意思相近的词，住得也近。'")
s = rep(s, "它靠这个弄懂你在问什么。点一个词试试。'", "它靠这个弄懂你在问什么。'")
s = rep(s, "大约 13 万个选项，每一次都是。拖动上面的温度试试。'", "大约 13 万个选项，每一次都是。'")
# ---- v9：第 14 幕暴露房间（窗户位置） ----
s = rep(s, "Object.getOwnPropertyDescriptors({ roomG, pastArcsG,", "Object.getOwnPropertyDescriptors({ room, roomG, pastArcsG,")
# ---- v9：主图北纬 17.6° 以南的南海断续线、岛礁不画（由右下角南海诸岛附图完整呈现） ----
s = rep(s, "  g.lineJoin = 'round'; g.lineCap = 'round';\n  // 陆地", "  g.lineJoin = 'round'; g.lineCap = 'round';\n  const SOUTH = (arr) => { let y = 0, mn = 1e9; for (let i = 1; i < arr.length; i += 2) { y += arr[i]; mn = Math.min(mn, y); } return mn > 1440; };\n  // 陆地")
s = rep(s, "g.fillStyle = 'rgba(22,40,78,.75)'; for (const r of CN_MAP.o) { path(r); g.fill(); }", "g.fillStyle = 'rgba(22,40,78,.75)'; for (const r of CN_MAP.o) { if (SOUTH(r)) continue; path(r); g.fill(); }")
s = rep(s, "for (let k2 = 0; k2 < 2; k2++) for (const r of CN_MAP.o) { path(r);", "for (let k2 = 0; k2 < 2; k2++) for (const r of CN_MAP.o) { if (SOUTH(r)) continue; path(r);")
s = rep(s, "g.shadowBlur = 8; for (const r of CN_MAP.o) { path(r); g.stroke(); }", "g.shadowBlur = 8; for (const r of CN_MAP.o) { if (SOUTH(r)) continue; path(r); g.stroke(); }")
s = rep(s, "g.setLineDash([5, 4]); for (const r of CN_MAP.p) { path(r); g.stroke(); }", "g.setLineDash([5, 4]); for (const r of CN_MAP.p) { if (SOUTH(r)) continue; path(r); g.stroke(); }")
s = rep(s, "for (const r of CN_MAP.d) { path(r); g.fill(); g.stroke(); }", "/* 九段线在主图不画，由右下角南海诸岛附图完整呈现 */")
s = rep(s, "for (let i = 0; i < CN_MAP.i.length; i += 2) { const [px, py] = P(CN_MAP.i[i], CN_MAP.i[i + 1]);", "for (let i = 0; i < CN_MAP.i.length; i += 2) { if (CN_MAP.i[i + 1] > 1440) continue; const [px, py] = P(CN_MAP.i[i], CN_MAP.i[i + 1]);")
# ---- v9：南海诸岛附图按完整矢量数据单独画 ----
s = rep(s, "// 平铺在地上的地图；uR", r"""window.__drawNH = (cv, lon0, lon1, lat0, lat1) => {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  const x0 = (lon0 - 108) * 86, x1 = (lon1 - 108) * 86, y0 = -(lat1 - 32) * 100, y1 = -(lat0 - 32) * 100;
  const k = Math.min(W / (x1 - x0), H / (y1 - y0)), ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2;
  const P = (x, y) => [ox + (x - x0) * k, oy + (y - y0) * k];
  const path = (arr) => { let x = 0, y = 0; g.beginPath(); for (let i = 0; i < arr.length; i += 2) { x += arr[i]; y += arr[i + 1]; const [px, py] = P(x, y); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
  g.fillStyle = '#03060f'; g.fillRect(0, 0, W, H); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = 'rgba(22,40,78,.9)'; for (const r of CN_MAP.o) { path(r); g.fill(); }
  g.save(); g.strokeStyle = 'rgba(70,130,230,.55)'; g.lineWidth = 3; g.shadowColor = 'rgba(70,140,255,.9)'; g.shadowBlur = 8; for (const r of CN_MAP.o) { path(r); g.stroke(); } g.restore();
  g.save(); g.strokeStyle = 'rgba(215,232,255,.95)'; g.lineWidth = 1.3; g.shadowColor = 'rgba(140,195,255,1)'; g.shadowBlur = 3; for (const r of CN_MAP.o) { path(r); g.stroke(); }
  g.fillStyle = 'rgba(215,232,255,.95)'; for (const r of CN_MAP.d) { path(r); g.fill(); g.stroke(); }
  for (let i = 0; i < CN_MAP.i.length; i += 2) { const [px, py] = P(CN_MAP.i[i], CN_MAP.i[i + 1]); g.beginPath(); g.arc(px, py, 1.5, 0, 7); g.fill(); }
  g.restore();
};
// 平铺在地上的地图；uR""")
# 配乐版：暴露底乐总线，导演在配乐段把网页底乐压低（音效不动）
s = rep(s, "bedBus = ctx.createGain(); bedBus.connect(master); fxBus = ctx.createGain(); fxBus.connect(master);", "bedBus = ctx.createGain(); const capBed = ctx.createGain(); bedBus.connect(capBed); capBed.connect(master); fxBus = ctx.createGain(); fxBus.connect(master); window.__BUS = { bed: capBed, fx: fxBus };")
# v10：第 12 幕成都卡片往北挪、武汉往南挪，避免武汉压住成都那句
s = rep(s, "      if (lon > 118) p.x -= 3.2; else if (lon > 115) p.x -= 1.6;", "      if (lon > 118) p.x -= 3.2; else if (lon > 115) p.x -= 1.6;\n      if (city === '成都') p.z -= 1.9; if (city === '武汉') p.z += .9;")
# 暴露内部 + 导演
director = open(os.path.join(D, 'director.js'), encoding='utf-8').read()
s = rep(s, "if (TESTING) window.__FILM = { D, defs, recs, cams, go, startFilm, setAuto,",
        "window.__tick = () => { window.__inTick = true; try { tick(0); } finally { window.__inTick = false; } };\nif (TESTING) window.__FILM = { THREE, audio, D, defs, recs, cams, go, startFilm, setAuto,")
s = rep(s, "requestAnimationFrame(tick);\nboot().catch(", "requestAnimationFrame(tick);\nwindow.__bootDone = boot().then(() => {\n" + director + "\n}).catch(")
open(os.path.join(D, 'cap.html'), 'w', encoding='utf-8').write(s)
print('ok', len(s))
