// Headless shot-staging test for Lanternlight (Node, no browser).
// Plays the real rules forward into each of the four screenshot
// states and checks the staged frame is the one the shot promises:
// the title over the market, three of seven found in the market,
// four of seven found in the library with a hint ring, and the win
// card after all five scenes. Run with:
//   node tests/shots.mjs
import { createRandom } from '../game/src/random.js';
import { SCENES } from '../game/src/scenes.js';
import { stageShot } from '../game/src/shots.js';
import {
  SCREEN_LEVEL, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN,
  createWorld, startGame,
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

function fresh() {
  const world = createWorld(createRandom(1));
  startGame(world);
  return world;
}

{
  const world = fresh();
  const staged = stageShot('start', world);
  check('start stages the title screen', staged.screen === SCREEN_TITLE);
  check('start leaves the market untouched', world.levelIndex === 0 && world.found.size === 0);
}

{
  const world = fresh();
  const staged = stageShot('mid', world);
  check('mid stages a playing scene', staged.screen === SCREEN_PLAY);
  check('mid finds three of seven in the market', world.levelIndex === 0 && world.found.size === 3);
  check('mid leaves four hiding', world.found.size === 3 && SCENES[0].differences.length === 7);
}

{
  const world = fresh();
  const staged = stageShot('found', world);
  check('found stages a playing scene', staged.screen === SCREEN_PLAY);
  check('found stages the library, the newest scene', world.levelIndex === 3 && SCENES[3].id === 'library');
  check('found finds four of seven', world.found.size === 4);
  check('found points the hint ring at one still hiding', world.hintId !== null && !world.found.has(world.hintId));
  check('found leaves three hiding', SCENES[3].differences.length - world.found.size === 3);
}

{
  const world = fresh();
  const staged = stageShot('end', world);
  check('end stages the win card', staged.screen === SCREEN_WIN);
  check('end finds all 35 differences', world.totalFound === 35);
  check('end earns 3 stars a scene', world.stars.length === 5 && world.stars.every((s) => s === 3));
}

{
  const world = fresh();
  const staged = stageShot('no-such-shot', world);
  check('an unknown shot falls back to the title', staged.screen === SCREEN_TITLE);
}

console.log(`${checks - failures}/${checks} checks passed.`);
if (failures > 0) process.exit(1);
