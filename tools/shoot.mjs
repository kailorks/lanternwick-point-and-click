// Takes Lanternwick's screenshots: serves game/, opens each ?shot= scene listed in shots.json in
// headless Chrome at 1280x800 over the DevTools protocol, waits for the page to say it is ready,
// and saves the frame as a JPEG, stepping quality down until it fits the 256 KiB cap.
//   node tools/shoot.mjs ["path to chrome"]
// SHOTS_OUT writes somewhere else (to compare candidates without replacing screenshots/).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const game = join(root, 'game');
const outDir = process.env.SHOTS_OUT ?? join(root, 'screenshots');
const scenes = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const chrome = process.argv[2] ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const W = 1280;
const H = 800;
const LIMIT = 256 * 1024;
const PORT = 9361 + Math.floor(Math.random() * 400);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = resolve(join(game, path === '/' ? 'index.html' : path));
  if (!file.startsWith(game + sep) || !existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
}).listen(0);
const site = `http://127.0.0.1:${server.address().port}`;
const profile = join(tmpdir(), `lanternwick-shoot-${process.pid}-${Date.now()}`);
const browser = spawn(chrome, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, `--window-size=${W},${H}`, '--hide-scrollbars', '--force-device-scale-factor=1', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

async function debuggerUrl() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const pages = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      const page = pages.find((p) => p.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      // Chrome has not opened its port yet.
    }
    await pause(150);
  }
  throw new Error('Chrome did not start');
}

const socket = new WebSocket(await debuggerUrl());
await new Promise((done) => socket.addEventListener('open', done));
let next = 1;
const pending = new Map();
const errors = [];
socket.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails?.exception?.description ?? msg.params.exceptionDetails?.text ?? 'exception');
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
});
const send = (method, params = {}) => new Promise((done) => {
  const id = next++;
  pending.set(id, done);
  socket.send(JSON.stringify({ id, method, params }));
});

try {
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  mkdirSync(outDir, { recursive: true });
  for (const scene of scenes) {
    await send('Page.navigate', { url: `${site}/${scene.query}` });
    let ready = false;
    for (let i = 0; i < 100 && !ready; i += 1) {
      const answer = await send('Runtime.evaluate', { expression: `location.search === ${JSON.stringify(scene.query)} && document.body?.dataset.ready === '1'`, returnByValue: true });
      ready = answer.result?.result?.value === true;
      if (!ready) await pause(100);
    }
    if (!ready) throw new Error(`${scene.name}: never ready. ${errors.join(' | ')}`);
    await send('Runtime.evaluate', { expression: 'new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))', awaitPromise: true });
    await pause(250);
    let quality = 93;
    let bytes;
    for (;;) {
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
      bytes = Buffer.from(shot.result.data, 'base64');
      if (bytes.length <= LIMIT || quality <= 40) break;
      quality -= 4;
    }
    writeFileSync(join(outDir, scene.name), bytes);
    console.log(`${scene.name}: ${bytes.length} bytes at quality ${quality}`);
  }
  if (errors.length) console.log(`page errors: ${errors.join(' | ')}`);
} finally {
  socket.close();
  browser.kill();
  server.close();
  await pause(500);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Chrome still holds a file; the OS temp folder clears it later */ }
}
