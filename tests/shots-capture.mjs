// Retake Lanternlight's four screenshots in real Chrome over CDP.
// For each shot in shots.json: open the staged game, wait for
// window.__shotReady, and capture a 1280x800 JPEG into screenshots/.
// Chrome must already be running headless with remote debugging on
// port 9223 and the game served on :8080:
//   node tests/shots-capture.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const PORT = 9223;
const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const page = list.find((t) => t.type === 'page');
if (!page) throw new Error('no page target found on the debugging port');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});

let nextId = 1;
const pending = new Map();
ws.onmessage = (msg) => {
  const data = JSON.parse(msg.data);
  if (data.id && pending.has(data.id)) {
    pending.get(data.id)(data);
    pending.delete(data.id);
  }
};
function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve) => pending.set(id, resolve));
}
async function evalJs(expression) {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true });
  if (res.result?.exceptionDetails) throw new Error(`page error: ${JSON.stringify(res.result.exceptionDetails)}`);
  return res.result?.result?.value;
}
async function waitFor(expression, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await evalJs(expression)) return true;
    await sleep(100);
  }
  return false;
}

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

for (const shot of shots) {
  await send('Page.navigate', { url: `http://localhost:8080/${shot.query}` });
  const ready = await waitFor(`window.__shotReady === true`);
  if (!ready) throw new Error(`${shot.name}: shot never became ready`);
  const res = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
  const bytes = Buffer.from(res.result.data, 'base64');
  writeFileSync(new URL(`../screenshots/${shot.name}`, import.meta.url), bytes);
  console.log(`${shot.name}: ${bytes.length} bytes`);
}

ws.close();
console.log('all four screenshots retaken');
