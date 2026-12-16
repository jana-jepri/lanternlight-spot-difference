// Real-browser input test for Lanternlight (Node + Chrome DevTools
// Protocol, no extra packages; Node 22+ has a global WebSocket).
// Drives the game through real mouse clicks and key presses and reads
// the live state back. Chrome must already be running headless with
// remote debugging on port 9223 and the game served on :8080:
//   google-chrome --headless=new --no-sandbox --disable-gpu \
//     --remote-debugging-port=9223 --user-data-dir=/tmp/spot-chrome-profile \
//     --window-size=1280,800 about:blank
//   node serve.ts   (in another shell)
// Then: node tests/cdp.mjs
const PORT = 9223;

let checks = 0;
let failures = 0;
function check(name, ok) {
  checks += 1;
  if (!ok) {
    failures += 1;
    console.error(`FAIL: ${name}`);
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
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
  const events = [];
  ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    if (data.id && pending.has(data.id)) {
      pending.get(data.id)(data);
      pending.delete(data.id);
    } else if (data.method) {
      events.push(data);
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
  async function waitFor(expression, timeoutMs = 10000) {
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
  await send('Page.navigate', { url: 'http://localhost:8080/?seed=1' });
  check('page loads', await waitFor(`document.querySelector('#game') !== null`));
  await sleep(500);

  async function key(keyName, code, keyCode, modifiers = 0) {
    const base = { key: keyName, code, windowsVirtualKeyCode: keyCode, modifiers };
    await send('Input.dispatchKeyEvent', { type: 'keyDown', ...base });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
  }
  async function click(x, y) {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await sleep(120);
  }
  async function state(expr) {
    return evalJs(`window.__world.${expr}`);
  }

  check('title screen at boot', (await state('screen')) === 'title');
  // A click anywhere starts the game.
  await click(640, 400);
  check('click starts the game', (await state('screen')) === 'play');
  // The cat sits at scene (70, 372); the left panel starts at (20, 76).
  await click(20 + 70, 76 + 372);
  check('real click finds the cat', (await state('found.size')) === 1);
  check('score is 100 after one find', (await state('score')) === 100);
  check('streak is 1 after one find', (await state('streak')) === 1);
  // The moon sits at scene (520, 66): a second find in a row pays 110.
  await click(20 + 520, 76 + 66);
  check('real click finds the moon', (await state('found.size')) === 2);
  check('second find in a row pays 110 (score 210)', (await state('score')) === 210);
  check('streak is 2 after two finds', (await state('streak')) === 2);
  // A click on open ground misses and breaks the streak.
  await click(20 + 300, 76 + 480);
  check('real click on open ground misses', (await state('wrong')) === 1);
  check('a miss breaks the streak', (await state('streak')) === 0);
  check('miss costs 10 (score 200)', (await state('score')) === 200);
  // P pauses; the clock stands still while paused.
  await key('p', 'KeyP', 80);
  check('P pauses', (await state('paused')) === true);
  const timePaused = await state('timeLeftMs');
  await sleep(1200);
  check('timer frozen while paused', (await state('timeLeftMs')) === timePaused);
  // Clicks do nothing while paused.
  await click(20 + 520, 76 + 66);
  check('click ignored while paused', (await state('found.size')) === 2);
  await key('p', 'KeyP', 80);
  check('P resumes', (await state('paused')) === false);
  // M mutes.
  await key('m', 'KeyM', 77);
  check('M mutes', (await state('muted')) === true);
  await key('m', 'KeyM', 77);
  check('M unmutes', (await state('muted')) === false);
  // Arrow keys move the cursor 24 px; Shift + arrow moves 8 px.
  const cx0 = await state('cursor.x');
  await key('ArrowRight', 'ArrowRight', 39);
  check('arrow moves the cursor 24 px', (await state('cursor.x')) === cx0 + 24);
  await key('ArrowRight', 'ArrowRight', 39, 8);
  check('shift + arrow moves the cursor 8 px', (await state('cursor.x')) === cx0 + 24 + 8);
  // H spends a hint.
  const hintsBefore = await state('hintsLeft');
  await key('h', 'KeyH', 72);
  check('H spends a hint', (await state('hintsLeft')) === hintsBefore - 1);
  check('hint ring is set', (await state('hintId')) !== null);

  // The headless autotest path: a fresh page plays all five scenes
  // through the real click path and reports the result in its title.
  await send('Page.navigate', { url: 'http://localhost:8080/?autotest=1&seed=1' });
  check('autotest finishes', await waitFor(`window.__testDone === true`));
  const title = await evalJs(`document.title`);
  check('autotest wins all five scenes', title === 'AUTOTEST WIN score=6000 found=35 clicks=35 wrong=0 muted=false');

  ws.close();
  console.log(`${checks - failures}/${checks} browser checks passed.`);
  if (failures > 0) process.exit(1);
}

main().catch((err) => {
  console.error(`CDP test failed: ${err.message}`);
  process.exit(1);
});
