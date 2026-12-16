// The screenshot scenes behind ?shot=start|mid|found|end. Each one
// plays the real rules forward from a fresh game, so the frame is what
// a short game really looks like and the same seed always gives the
// same frame.
import { findDifference, nextLevel, scene } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

/** Stage `world` to the named scene and return the screen to draw over it. */
export function stageShot(name, world) {
  if (name === 'mid') {
    // Three of seven found in the market: gold rings on three
    // differences, four still hiding, counter reading "3 of 7 found".
    world.screen = SCREEN_PLAY;
    for (const diff of scene(world).differences.slice(0, 3)) findDifference(world, diff);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'found') {
    // The new library scene, four of seven found, and a hint ring
    // pulsing on one of the three still hiding — the shot the bounty
    // asks for: markers on found differences, several still unfound,
    // counter visible.
    nextLevel(world);
    nextLevel(world);
    nextLevel(world);
    world.screen = SCREEN_PLAY;
    for (const diff of scene(world).differences.slice(0, 4)) findDifference(world, diff);
    const remaining = scene(world).differences.find((diff) => !world.found.has(diff.id));
    if (remaining) {
      world.hintId = remaining.id;
      world.hintUntilMs = Number.MAX_SAFE_INTEGER;
    }
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // Play every scene to its end through the real rules.
    while (world.screen !== SCREEN_WIN) {
      for (const diff of scene(world).differences) findDifference(world, diff);
      if (world.screen === 'level') nextLevel(world);
      else break;
    }
    return { screen: SCREEN_WIN };
  }
  return { screen: SCREEN_TITLE };
}

export { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN };
