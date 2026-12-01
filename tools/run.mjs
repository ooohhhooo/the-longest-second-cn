// 导出驱动：node run.mjs <dry|pic|audio> [outDir]
import { spawn } from 'node:child_process'; import { writeFileSync, mkdirSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MODE = process.argv[2] || 'dry', OUT = process.argv[3] || '.', DIR = new URL('.', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const routes = '深圳-太原,北京-洪洞县,深圳-太原';
const url = `file://${DIR}cap.html?test=1&rec=1&routes=${encodeURIComponent(routes)}${process.env.JUMP ? '&jump=1' : ''}`;
const PORT = 9341;
const chrome = spawn(CHROME, ['--headless=new', `--user-data-dir=${join(tmpdir(), 'ltscn-' + MODE)}`, '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', `--remote-debugging-port=${PORT}`, '--window-size=1920,1080', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let list; for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (list.length) break; } catch { } await sleep(500); }
const ws = new WebSocket(list.find((x) => x.type === 'page').webSocketDebuggerUrl); await new Promise((r) => ws.onopen = r);
let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + JSON.stringify(d.params.exceptionDetails).slice(0, 500)); else if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) logs.push(d.params.type + ' ' + d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300)); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e, awaitPromise = false) => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise }); if (r.result?.exceptionDetails) throw new Error((r.result.exceptionDetails.exception?.description || "") + " " + JSON.stringify(r.result.exceptionDetails).slice(0, 300)); return r.result?.result?.value; };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: +(process.env.DSF || 1), mobile: false });
await send('Page.navigate', { url });
for (let i = 0; i < 240; i++) { if (await ev('!!(window.__CAP && window.__FILM && document.querySelector("#gate") && !document.querySelector("#gate").hidden)')) break; await sleep(1000); }
console.log('booted', await ev('!!window.__CAP'), 'rooms', await ev('(window.__ROOMS||[]).length'));
console.log('fonts', JSON.stringify(await ev('window.__CAP.prep ? window.__CAP.prep() : true', true)));
const t0 = Date.now();
if (MODE === 'audio') {
  const SR = 48000, LEN = 420;
  const res = await ev(`new Promise((resolve) => {
    const SR = ${SR}, ctx = new OfflineAudioContext(2, SR * ${LEN}, SR); window.__OFFCTX = ctx;
    window.__CAP.start(true);
    let k = 0, fin = false;
    const sched = () => { k++; const t = k / 30; if (t >= ${LEN} - .1) return; ctx.suspend(t).then(() => { if (!fin) { const r = window.__CAP.step(); if (r.done) fin = true; else sched(); } ctx.resume(); }); };
    sched();
    ctx.startRendering().then((buf) => { window.__ABUF = buf; resolve({ len: buf.length, frames: window.__CAP.info().frame }); });
  })`, true);
  console.log('rendered', res, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  // 只取录进成片的帧对应的声音，接缝处做 8ms 交叉淡化
  const meta = await ev(`(() => { const buf = window.__ABUF, SR = buf.sampleRate, per = SR / 30, fr = window.__CAP.capFrames(); const L = buf.getChannelData(0), Rr = buf.getChannelData(1);
    const outL = new Float32Array(Math.round(fr.length * per) + 10), outR = new Float32Array(outL.length); let o = 0, prev = -2; const X = Math.round(SR * .008);
    for (const f of fr) { const a = Math.round((f - 1) * per), b = Math.round(f * per); const jump = f !== prev + 1; for (let i = a; i < b; i++, o++) { let g = 1; if (jump && o > 0 && i - a < X) g = (i - a) / X; outL[o] = L[i] * g; outR[o] = Rr[i] * g; } prev = f; }
    // 接缝前也淡出
    window.__AOUT = [outL.subarray(0, o), outR.subarray(0, o)]; return { samples: o, SR }; })()`);
  console.log('cut', meta);
  // 16 位 WAV，分块传回
  const CH = 1 << 20; const n = meta.samples; const chunks = [];
  for (let s = 0; s < n; s += CH) {
    const b64 = await ev(`(() => { const [L, R] = window.__AOUT, s = ${s}, e = Math.min(${n}, s + ${CH}); const v = new Int16Array((e - s) * 2); for (let i = s, j = 0; i < e; i++) { v[j++] = Math.max(-32768, Math.min(32767, L[i] * 32767)); v[j++] = Math.max(-32768, Math.min(32767, R[i] * 32767)); } let bin = ''; const u = new Uint8Array(v.buffer); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(bin); })()`);
    chunks.push(Buffer.from(b64, 'base64'));
  }
  const data = Buffer.concat(chunks), hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + data.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22); hdr.writeUInt32LE(meta.SR, 24); hdr.writeUInt32LE(meta.SR * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(data.length, 40);
  writeFileSync(`${OUT}/sfx.wav`, Buffer.concat([hdr, data]));
} else {
  await ev('window.__CAP.start(false); true');
  if (process.env.COVER) await ev(`(() => { const st = document.createElement('style'); st.textContent = '#clock{visibility:hidden!important} #cap .rep,#cap .endgold,#cap .thought,#cap .pill,#title,#small,#text{visibility:hidden!important}'; document.head.appendChild(st); return true; })()`);
  let ff = null;
  if (MODE === 'pic') ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '30', `${OUT}/picture.mp4`], { stdio: ['pipe', 'ignore', 'inherit'] });
  let n = 0, shots = 0;
  const SAMPLES = MODE === 'dry' ? JSON.parse(process.argv[4] || '[]') : [];
  for (;;) {
    const r = await ev('window.__CAP.step()');
    if (r.done) break; n++;
    if (MODE === 'pic' && r.cap) {
      const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 93 });
      const buf = Buffer.from(s.result.data, 'base64');
      if (!ff.stdin.write(buf)) await new Promise((res) => ff.stdin.once('drain', res));
      shots++;
      if (shots % 300 === 0) console.log(`frames ${shots}  T=${r.T.toFixed(1)}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    if (MODE === 'dry' && r.cap) { shots++; if (SAMPLES.includes(shots)) { const s = await send('Page.captureScreenshot', process.env.COVER ? { format: 'png' } : { format: 'jpeg', quality: 80 }); writeFileSync(`${OUT}/d${String(shots).padStart(5, '0')}.${process.env.COVER ? 'png' : 'jpg'}`, Buffer.from(s.result.data, 'base64')); } }
  }
  if (ff) { ff.stdin.end(); await new Promise((r) => ff.on('close', r)); }
  console.log('steps', n, 'captured', shots, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
const info = await ev('window.__CAP.info()');
writeFileSync(`${OUT}/log-${MODE}.txt`, info.log.join('\n') + '\n\n' + logs.join('\n'));
console.log(info.log.join('\n')); console.log(logs.slice(0, 20).join('\n'));
ws.close(); chrome.kill(); process.exit(0);
