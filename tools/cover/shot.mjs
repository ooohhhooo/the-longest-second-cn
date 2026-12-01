import { spawn } from 'node:child_process'; import { writeFileSync, readFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DIR = new URL('.', import.meta.url).pathname, PORT = 9361;
const jobs = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const chrome = spawn(CHROME, ['--headless=new', `--user-data-dir=${join(tmpdir(), 'ltscn-cover')}`, `--remote-debugging-port=${PORT}`, '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let list; for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (list.length) break; } catch { } await sleep(500); }
const ws = new WebSocket(list.find((x) => x.type === 'page').webSocketDebuggerUrl); await new Promise((r) => ws.onopen = r);
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable'); await send('Page.enable');
for (const j of jobs) {
  await send('Emulation.setDeviceMetricsOverride', { width: j.w, height: j.h, deviceScaleFactor: j.dsf || 2, mobile: false });
  await send('Page.navigate', { url: `file://${DIR}cover.html?n=${Math.random()}#${encodeURIComponent(JSON.stringify(j))}` });
  for (let i = 0; i < 80; i++) { const r = await send('Runtime.evaluate', { expression: 'document.title', returnByValue: true }); if (r.result?.result?.value === 'ready') break; await sleep(250); }
  await sleep(800);
  const s = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${DIR}${j.out}`, Buffer.from(s.result.data, 'base64')); console.log('saved', j.out);
}
ws.close(); chrome.kill(); process.exit(0);
