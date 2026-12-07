// Plays Lanternwick from the title to the ending in headless Chrome with real mouse clicks, the
// way a player would, and fails loudly if a step does not do what the story expects.
//   node tools/playtest.mjs ["path to chrome"]
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const game = join(root, 'game');
const chrome = process.argv[2] ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9362 + Math.floor(Math.random() * 400);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = resolve(join(game, path === '/' ? 'index.html' : path));
  if (!file.startsWith(game + sep) || !existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
}).listen(0);
const site = `http://127.0.0.1:${server.address().port}/`;
const profile = join(tmpdir(), `lanternwick-playtest-${process.pid}-${Date.now()}`);
const browser = spawn(chrome, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--window-size=1280,800', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

let wsUrl;
for (let i = 0; i < 80 && !wsUrl; i += 1) {
  try { wsUrl = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((p) => p.type === 'page')?.webSocketDebuggerUrl; } catch { /* starting */ }
  if (!wsUrl) await pause(150);
}
if (!wsUrl) throw new Error(`headless Chrome did not answer on port ${PORT}`);
const socket = new WebSocket(wsUrl);
await new Promise((done) => socket.addEventListener('open', done));
let next = 1;
const pending = new Map();
const errors = [];
socket.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails?.exception?.description ?? 'exception');
});
const send = (method, params = {}) => new Promise((done) => { const id = next++; pending.set(id, done); socket.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result?.result?.value;

async function click(x, y, button = 'left') {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button, clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button, clickCount: 1 });
  await pause(60);
}

/** Clicks through any open conversation, picking `pick` at a choice. */
async function talkThrough(pick = 0) {
  for (let i = 0; i < 60; i += 1) {
    const d = await evaluate('(() => { const d = window.lanternwick.dialogue; return { line: !!d.line, choice: !!d.choice, queued: d.queue.length, walking: window.lanternwick.state.pip.walking }; })()');
    if (d.walking) { await pause(150); continue; }
    if (d.choice) { await send('Input.dispatchKeyEvent', { type: 'keyDown', code: `Digit${pick + 1}`, key: String(pick + 1) }); await send('Input.dispatchKeyEvent', { type: 'keyUp', code: `Digit${pick + 1}`, key: String(pick + 1) }); await pause(80); continue; }
    if (d.line || d.queued) { await click(640, 400); continue; }
    return;
  }
  throw new Error('conversation never ended');
}

const SLOT = (i) => [352 + i * 116 + 50, 740];
async function useItem(item, x, y, pick = 0) {
  const index = await evaluate(`window.lanternwick.state.inventory.indexOf('${item}')`);
  if (index < 0) throw new Error(`no ${item} in the satchel`);
  await click(...SLOT(index));
  await click(x, y);
  await talkThrough(pick);
}
async function act(x, y, pick = 0) { await click(x, y); await talkThrough(pick); }
async function expect(what, expression) {
  const ok = await evaluate(expression);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) throw new Error(`${what}: ${await evaluate('JSON.stringify({ scene: window.lanternwick.state.scene, inv: window.lanternwick.state.inventory, flags: window.lanternwick.state.flags })')}`);
}
const S = 'window.lanternwick.state';

try {
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: site });
  await pause(800);
  await evaluate('localStorage.clear()');
  await send('Page.navigate', { url: site });
  for (let i = 0; i < 100 && !(await evaluate('Boolean(window.lanternwick)')); i += 1) await pause(100);
  await pause(300);
  await click(640, 396); // Begin the night
  await talkThrough();
  await expect('the game starts on the dock', `window.lanternwick.mode === 'play' && ${S}.scene === 'dock'`);
  for (const [x, y, word] of [[750, 400, 'Margaret'], [400, 250, 'lanterns'], [1050, 420, 'gull'], [440, 330, 'quay']]) {
    await click(x, y, 'right');
    await expect(`looking closer mentions ${word}`, `(window.lanternwick.dialogue.line?.text ?? '').includes('${word}')`);
    await talkThrough();
  }
  await act(930, 420, 1); // talk to Ansel, the cheeky reply
  await expect('Ansel sets the goal and remembers the cheek', `${S}.flags.metAnsel && ${S}.memory.ansel.includes('cheeky')`);
  await act(380, 470); // pet Mossy
  await expect('Mossy remembers the petting', `${S}.memory.mossy.includes('petted')`);
  await act(757, 530, 0); // read the mug, right click
  await click(757, 530, 'right'); await talkThrough();
  await expect('the mug was read', `${S}.flags.readMug`);
  await act(280, 480); // take the boathook
  await expect('boathook taken', `${S}.inventory.includes('boathook')`);
  await useItem('boathook', 470, 446);
  await expect('driftwood fished out', `${S}.inventory.includes('driftwood')`);
  await act(1156, 500); // into the teahouse
  await expect('in the teahouse', `${S}.scene === 'teahouse'`);
  await act(900, 360); // meet Brindle
  await useItem('driftwood', 300, 420, 1); // light the stove, then choose honey (wrong on purpose)
  await expect('stove lit, honey tea in hand', `${S}.flags.stoveLit && ${S}.inventory.includes('sweettea')`);
  await act(1055, 390); // take a honey cake
  await expect('honey cake taken', `${S}.inventory.includes('cake')`);
  await act(110, 400); // back to the dock
  await useItem('sweettea', 930, 420);
  await expect('Ansel refuses the honey and remembers it', `${S}.memory.ansel.includes('sweet') && ${S}.inventory.includes('sweettea')`);
  await click(...SLOT(await evaluate(`${S}.inventory.indexOf('cake')`)));
  await click(930, 420); // offer him a honey cake too
  for (let i = 0; i < 60 && !(await evaluate('Boolean(window.lanternwick.dialogue.line)')); i += 1) await pause(100);
  await expect('offered honey cake, Ansel brings up the honey tea', `(window.lanternwick.dialogue.line?.text ?? '').includes('Honey again')`);
  await talkThrough();
  await act(1156, 500);
  await act(900, 360); // Brindle swaps it for bitter tea
  await expect('Brindle remembers being sent back and swaps the tea', `${S}.memory.brindle.includes('sentBack') && ${S}.inventory.includes('tea')`);
  await act(110, 400);
  await useItem('tea', 930, 420);
  await expect('Ansel gives the key', `${S}.flags.gaveTea && ${S}.inventory.includes('key')`);
  await useItem('key', 594, 240);
  await expect('the lamp hatch is open and the key stays in its lock', `${S}.flags.hatchOpen && !${S}.inventory.includes('key')`);
  await act(60, 380); // up the tower
  await expect('on the bell tower', `${S}.scene === 'belltower'`);
  await act(670, 200); // ring the bell
  await expect('Ansel heard the bell', `${S}.memory.ansel.includes('bell')`);
  await act(216, 450); // take the jar
  await useItem('cake', ...SLOT(await evaluate(`${S}.inventory.indexOf('jar')`)));
  await expect('honeyed jar made', `${S}.inventory.includes('bait')`);
  await useItem('bait', 1046, 240);
  await expect('moths caught', `${S}.inventory.includes('moths')`);
  await act(1090, 610); // stairs down
  await expect('back on the dock', `${S}.scene === 'dock'`);
  await useItem('moths', 594, 240);
  await expect('the lamp is lit and the ending plays', `${S}.flags.lampLit && window.lanternwick.mode === 'end'`);
  console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
} catch (err) {
  console.log(`STOPPED: ${err.message}`);
  if (errors.length) console.log(`page errors: ${errors.join(' | ')}`);
  process.exitCode = 1;
} finally {
  socket.close();
  browser.kill();
  server.close();
  await pause(500);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Chrome still holds a file; the OS temp folder clears it later */ }
}
