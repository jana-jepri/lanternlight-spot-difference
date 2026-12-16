// Boot and the one loop: input is read every frame, the timer ticks,
// and the renderer paints what is there. The game itself is
// click-driven, so the loop only advances the clock and repaints.
// P pauses (the timer stops), M mutes the chimes and remembers it.
//
// ?seed=N fixes the hint picks. ?shot=start|mid|found|end (with
// &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot. ?autotest=1
// plays all three scenes through the real rules and reports the
// result in the page title, for the headless play-test.
import { loadRecords, saveBest, saveBestStreak, saveMuted } from './records.js';
import { createRandom } from './random.js';
import {
  SCREEN_LEVEL, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN,
  clickScene, createWorld, nextLevel, restartGame, restartLevel,
  scene, startGame, tick, toggleMute, togglePause, useHint,
} from './world.js';
import { ACTION_HINT, ACTION_MUTE, ACTION_NEXT, ACTION_PAUSE, ACTION_RESTART, ACTION_START, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { isMuted, setMuted, sound } from './sound.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const autotest = params.get('autotest') === '1';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
let world = createWorld(createRandom(seed));
// Debug handle for the headless play-test: lets the test read the game
// state and drive clicks through the real input path.
window.__world = world;
const renderer = createRenderer(canvas);

// The records this browser holds, from records.js.
const records = loadRecords();
let best = records.best;
let bestStreak = records.bestStreak;
let screen = SCREEN_TITLE;

// The mute choice from the last visit, if there was one.
if (records.muted) {
  world.muted = true;
  setMuted(true);
}

/**
 * The one line a screen reader announces for the current screen.
 * Kept in small pieces per screen so the play line can name the
 * streak without the win line having to know about it.
 */
function screenSummary() {
  const current = scene(world);
  if (world.paused) return 'Paused. Press P to resume.';
  switch (world.screen) {
    case SCREEN_WIN:
      return `You found them all! Final score ${world.score}. Best streak ${world.bestStreak}.`;
    case SCREEN_OVER:
      return `Time ran out in ${current.name}.`;
    case SCREEN_LEVEL:
      return `Scene complete! ${world.sceneStars} of 3 stars. Score ${world.score}.`;
    case SCREEN_TITLE:
      return 'Lanternlight, spot the difference. Press Enter to begin.';
    default: {
      const streak = world.streak >= 2 ? ` Streak ×${world.streak}.` : '';
      return `Scene ${world.levelIndex + 1}, ${current.name}. ${world.found.size} of 7 found.${streak} ${Math.ceil(world.timeLeftMs / 1000)} seconds left.`;
    }
  }
}

function announce() {
  status.textContent = screenSummary();
}

function onAction(name) {
  if (name === ACTION_START) {
    if (screen === SCREEN_TITLE) {
      startGame(world);
      screen = SCREEN_PLAY;
    } else if (screen === SCREEN_LEVEL) {
      if (nextLevel(world)) screen = SCREEN_PLAY;
    } else if (screen === SCREEN_WIN || screen === SCREEN_OVER) {
      restartGame(world);
      screen = SCREEN_PLAY;
    }
    sound.click();
    announce();
    return;
  }
  if (name === ACTION_NEXT) {
    if (screen === SCREEN_LEVEL) {
      if (nextLevel(world)) {
        screen = SCREEN_PLAY;
        sound.click();
        announce();
      }
    } else if (screen === SCREEN_WIN || screen === SCREEN_OVER) {
      restartGame(world);
      screen = SCREEN_PLAY;
      sound.click();
      announce();
    }
    return;
  }
  if (name === ACTION_RESTART) {
    if (screen === SCREEN_PLAY || screen === SCREEN_OVER) {
      restartLevel(world);
      screen = SCREEN_PLAY;
      announce();
    }
    return;
  }
  if (name === ACTION_HINT) {
    if (screen !== SCREEN_PLAY) return;
    const pick = useHint(world);
    if (pick) sound.hint();
    announce();
    return;
  }
  if (name === ACTION_PAUSE) {
    if (screen !== SCREEN_PLAY) return;
    if (togglePause(world)) {
      if (world.paused) sound.pause();
      else sound.resume();
    }
    announce();
    return;
  }
  if (name === ACTION_MUTE) {
    toggleMute(world);
    setMuted(world.muted);
    saveMuted(world.muted);
    world.message = `Sound ${world.muted ? 'off' : 'on'}.`;
    announce();
  }
}

function onScene(x, y) {
  if (screen === SCREEN_TITLE) {
    startGame(world);
    screen = SCREEN_PLAY;
    announce();
    return;
  }
  if (screen !== SCREEN_PLAY) return;
  const result = clickScene(world, x, y);
  if (result.paused) {
    announce();
    return;
  }
  if (result.hit) {
    sound.found(world.streak);
    if (world.screen === SCREEN_LEVEL) {
      screen = SCREEN_LEVEL;
      sound.level(world.levelIndex);
    } else if (world.screen === SCREEN_WIN) {
      screen = SCREEN_WIN;
      sound.win();
      if (world.score > best) {
        best = world.score;
        saveBest(best);
      }
      if (world.bestStreak > bestStreak) {
        bestStreak = world.bestStreak;
        saveBestStreak(bestStreak);
      }
    }
  } else {
    sound.wrong();
  }
  announce();
}

function runShot(name) {
  const staged = stageShot(name, world);
  screen = staged.screen;
  if (screen === SCREEN_WIN) {
    if (world.score > best) best = world.score;
    if (world.bestStreak > bestStreak) bestStreak = world.bestStreak;
  }
  let painted = 0;
  function paint() {
    renderer.draw(world, screen, best, bestStreak);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
  announce();
}

function runAutotest() {
  // Play all five scenes through the real click path.
  startGame(world);
  screen = SCREEN_PLAY;
  let clicks = 0;
  while (world.screen !== SCREEN_WIN && clicks < 100) {
    for (const diff of scene(world).differences) {
      onScene(diff.x, diff.y);
      clicks += 1;
      if (world.screen === SCREEN_LEVEL) break;
    }
    if (world.screen === SCREEN_LEVEL) onAction(ACTION_NEXT);
    if (world.screen === SCREEN_OVER) break;
  }
  renderer.draw(world, screen, best, bestStreak);
  document.title = `AUTOTEST ${world.screen === SCREEN_WIN ? 'WIN' : world.screen.toUpperCase()} score=${world.score} found=${world.totalFound} clicks=${clicks} wrong=${world.wrong} muted=${isMuted()}`;
  window.__testDone = true;
  announce();
}

if (autotest) {
  runAutotest();
} else if (shot) {
  runShot(shot);
} else {
  createInput(canvas, world, {
    onScene,
    onAction,
    onCursor: () => announce(),
  });
  let last = performance.now();
  function frame(now) {
    const delta = now - last;
    last = now;
    if (tick(world, delta) === 'timeout') {
      screen = SCREEN_OVER;
      announce();
    }
    renderer.draw(world, screen, best, bestStreak);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  announce();
}
