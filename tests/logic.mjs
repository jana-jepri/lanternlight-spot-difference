// Headless logic test for Lanternlight (Node, no browser). Imports the
// real rules and scene code and plays through them: structure, a full
// 35-click win, misses, hints, the timer, restarts, the find-streak
// and the stars added in round 2, and the pause and mute rules. Run with:
//   node tests/logic.mjs
import { CURSOR_FINE_STEP, CURSOR_STEP, DIFFERENCES_PER_LEVEL, LEVEL_TIME_MS, SCENE } from '../game/src/config.js';
import { createRandom } from '../game/src/random.js';
import { SCENES } from '../game/src/scenes.js';
import {
  SCREEN_LEVEL, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN,
  clickScene, createWorld, findDifference, nextLevel, pauseGame,
  restartGame, restartLevel, resumeGame, scene, startGame, starsForScene, streakPoints, tick,
  toggleMute, togglePause, useHint,
} from '../game/src/world.js';

let checks = 0;
let failures = 0;

function check(name, ok) {
  checks += 1;
  if (!ok) {
    failures += 1;
    console.error(`FAIL: ${name}`);
  }
}

function fresh(seed = 1) {
  const world = createWorld(createRandom(seed));
  startGame(world);
  return world;
}

// --- Scene structure -------------------------------------------------------
check('5 scenes', SCENES.length === 5);
check('scenes in order: market, garden, harbour, library, canal',
  SCENES.map((s) => s.id).join(',') === 'market,garden,harbour,library,canal');
check('35 differences in all',
  SCENES.reduce((sum, s) => sum + s.differences.length, 0) === 35);
for (const s of SCENES) {
  check(`${s.id}: 7 differences`, s.differences.length === DIFFERENCES_PER_LEVEL);
  const ids = new Set(s.differences.map((d) => d.id));
  check(`${s.id}: unique ids`, ids.size === DIFFERENCES_PER_LEVEL);
  for (const d of s.differences) {
    check(`${s.id}/${d.id}: hit-zone inside the scene box`,
      d.x - d.r >= 0 && d.x + d.r <= SCENE.w && d.y - d.r >= 0 && d.y + d.r <= SCENE.h);
    check(`${s.id}/${d.id}: has a name and a painter`,
      typeof d.name === 'string' && d.name.length > 0 && typeof d.draw === 'function');
  }
  for (let i = 0; i < s.differences.length; i += 1) {
    for (let j = i + 1; j < s.differences.length; j += 1) {
      const a = s.differences[i];
      const b = s.differences[j];
      check(`${s.id}: ${a.id} and ${b.id} separated`,
        Math.hypot(a.x - b.x, a.y - b.y) > 40);
    }
  }
}

// --- The scene art runs without a browser ----------------------------------
// A stub canvas context: every method is a no-op, gradients accept stops.
function stubCtx() {
  const gradient = { addColorStop() {} };
  const noop = () => {};
  return {
    beginPath: noop, arc: noop, ellipse: noop, fill: noop, stroke: noop,
    moveTo: noop, lineTo: noop, closePath: noop, arcTo: noop,
    quadraticCurveTo: noop, fillRect: noop, strokeRect: noop, save: noop,
    restore: noop, translate: noop, clip: noop, rect: noop,
    setLineDash: noop, fillText: noop, roundRect: noop,
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  };
}
for (const s of SCENES) {
  const ctx = stubCtx();
  try {
    s.drawBase(ctx);
    check(`${s.id}: base draws`, true);
  } catch (err) {
    check(`${s.id}: base draws (${err.message})`, false);
  }
  for (const d of s.differences) {
    for (const variant of [0, 1]) {
      try {
        d.draw(stubCtx(), variant);
        check(`${s.id}/${d.id}: draws variant ${variant}`, true);
      } catch (err) {
        check(`${s.id}/${d.id}: draws variant ${variant} (${err.message})`, false);
      }
    }
  }
}

// --- Full play-through: 35 clicks, win, score 6000 -------------------------
{
  const world = fresh();
  let clicks = 0;
  while (world.screen !== SCREEN_WIN && clicks < 100) {
    for (const d of scene(world).differences) {
      clickScene(world, d.x, d.y);
      clicks += 1;
      if (world.screen === SCREEN_LEVEL) break;
    }
    if (world.screen === SCREEN_LEVEL) nextLevel(world);
    if (world.screen === SCREEN_OVER) break;
  }
  check('win in 35 clicks', clicks === 35);
  check('screen is win', world.screen === SCREEN_WIN);
  // 35 finds at 100 + streak bonuses (900 a scene) + 5 time bonuses of 300.
  check('score 6000 (35 finds + streaks + time bonuses)', world.score === 6000);
  check('35 found in total', world.totalFound === 35);
  check('no wrong clicks', world.wrong === 0);
  check('best streak is 7 (a whole scene, no miss)', world.bestStreak === 7);
  check('3 stars a scene, 15 in all', world.stars.length === 5 && world.stars.every((s) => s === 3));
  check('last scene earned 3 stars', world.sceneStars === 3);
}

// --- The find-streak (round 2) ---------------------------------------------
{
  check('streak points: first find 100', streakPoints(1) === 100);
  check('streak points: third find 120', streakPoints(3) === 120);
  check('streak points: capped at +50', streakPoints(6) === 150 && streakPoints(20) === 150);
  const world = fresh();
  clickScene(world, scene(world).differences[0].x, scene(world).differences[0].y);
  check('first find starts the streak', world.streak === 1 && world.score === 100);
  clickScene(world, scene(world).differences[1].x, scene(world).differences[1].y);
  check('second find pays 110', world.streak === 2 && world.score === 210);
  check('best streak tracks the streak', world.bestStreak === 2);
  clickScene(world, 300, 480);
  check('a miss breaks the streak', world.streak === 0 && world.wrong === 1);
  check('best streak survives the miss', world.bestStreak === 2);
  clickScene(world, scene(world).differences[2].x, scene(world).differences[2].y);
  check('streak restarts at 1 after a miss', world.streak === 1 && world.score === 300);
  useHint(world);
  check('a hint leaves the streak alone', world.streak === 1);
  restartLevel(world);
  check('restart clears the streak', world.streak === 0);
  check('restart keeps the best streak', world.bestStreak === 2);
  for (const d of scene(world).differences) findDifference(world, d);
  check('streak resets on the next scene', (() => {
    nextLevel(world);
    return world.streak === 0 && world.bestStreak === 7;
  })());
}

// --- Stars for a finished scene (round 2) ---------------------------------
{
  check('starsForScene: 3 for a clean, fast scene', starsForScene(fresh()) === 3);
  const fast = fresh();
  for (const d of scene(fast).differences) findDifference(fast, d);
  check('clean fast scene earns 3 stars', fast.sceneStars === 3 && fast.stars[0] === 3);
  const hinted = fresh();
  useHint(hinted);
  for (const d of scene(hinted).differences) findDifference(hinted, d);
  check('one hint drops the scene to 2 stars', hinted.sceneStars === 2);
  const slow = fresh();
  tick(slow, 125000);
  for (const d of scene(slow).differences) findDifference(slow, d);
  check('25 seconds left earns 1 star', slow.sceneStars === 1);
  check('stars reset with a new game', (() => {
    restartGame(slow);
    return slow.stars.length === 0 && slow.sceneStars === 0;
  })());
}

// --- Misses, hints, timer, restarts ----------------------------------------
{
  const world = fresh();
  const before = world.score;
  const miss = clickScene(world, 300, 480);
  check('miss is not a hit', miss.hit === false);
  check('miss counts one wrong', world.wrong === 1);
  check('miss costs 10 (clamped at 0)', world.score === Math.max(0, before - 10));
  const pick = useHint(world);
  check('hint picks an unfound difference', pick !== null && !world.found.has(pick.id));
  check('hint leaves 2 hints', world.hintsLeft === 2);
  check('hint sets the ring target', world.hintId === pick.id);
  useHint(world);
  useHint(world);
  check('three hints spent', world.hintsLeft === 0);
  check('fourth hint refused', useHint(world) === null);
}

{
  const world = fresh();
  tick(world, LEVEL_TIME_MS + 1);
  check('timer runs out', world.screen === SCREEN_OVER);
  check('time left is 0', world.timeLeftMs === 0);
}

{
  const world = fresh();
  clickScene(world, scene(world).differences[0].x, scene(world).differences[0].y);
  useHint(world);
  tick(world, 5000);
  restartLevel(world);
  check('restart clears found', world.found.size === 0);
  check('restart restores 3 hints', world.hintsLeft === 3);
  check('restart restores the timer', world.timeLeftMs === LEVEL_TIME_MS);
  check('restart keeps the screen playing', world.screen === SCREEN_PLAY);
}

{
  const world = fresh();
  clickScene(world, scene(world).differences[0].x, scene(world).differences[0].y);
  const scoreBefore = world.score;
  restartGame(world);
  check('restart game clears the score', world.score === 0);
  check('restart game goes back to scene 1', world.levelIndex === 0);
  check('restart game keeps score history honest', scoreBefore === 100);
}

// --- Pause and mute (in-window revision) ------------------------------------
{
  const world = fresh();
  check('pause only works while playing', pauseGame(createWorld(createRandom(1))) === false);
  check('pause engages', pauseGame(world) === true);
  check('world reports paused', world.paused === true);
  const timeBefore = world.timeLeftMs;
  tick(world, 5000);
  check('paused clock stands still', world.timeLeftMs === timeBefore);
  const clicked = clickScene(world, scene(world).differences[0].x, scene(world).differences[0].y);
  check('clicks do nothing while paused', clicked.paused === true && world.found.size === 0);
  check('hints do nothing while paused', useHint(world) === null);
  check('resume works', resumeGame(world) === true);
  check('world reports unpaused', world.paused === false);
  tick(world, 1000);
  check('clock runs again after resume', world.timeLeftMs === timeBefore - 1000);
  check('togglePause pauses', togglePause(world) === true && world.paused === true);
  check('togglePause resumes', togglePause(world) === true && world.paused === false);
  check('pause is cleared by next level', (() => {
    pauseGame(world);
    for (const d of scene(world).differences) findDifference(world, d);
    nextLevel(world);
    return world.paused === false;
  })());
  check('toggleMute flips on', toggleMute(world) === true && world.muted === true);
  check('toggleMute flips off', toggleMute(world) === false && world.muted === false);
  check('cursor step is 24', CURSOR_STEP === 24);
  check('fine cursor step is 8', CURSOR_FINE_STEP === 8);
  check('title screen is the boot screen', createWorld(createRandom(1)).screen === SCREEN_TITLE);
}

console.log(`${checks - failures}/${checks} checks passed.`);
if (failures > 0) process.exit(1);
