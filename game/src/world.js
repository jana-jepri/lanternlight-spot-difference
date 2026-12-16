// Lanternlight — the rules: four scenes, seven differences each.
// A click on either picture that lands on an unfound difference marks
// it on both pictures. Finding all seven banks the seconds left as a
// bonus and opens the next scene. The timer runs out and the game ends.
// P pauses the game (the timer stops too); M mutes the chimes.
//
// Round 2 (16 Dec 2026): finds in a row build a streak — each find
// without a miss in between is worth 10 more than the last, up to
// +50 — and a miss breaks the streak. The streak resets with the
// scene; the best streak of the whole game is kept for the win card.
import { DIFFERENCES_PER_LEVEL, HINTS_PER_LEVEL, LEVEL_TIME_MS, SCORE, STARS } from './config.js';
import { pick } from './random.js';
import { SCENES } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_LEVEL = 'level';
export const SCREEN_WIN = 'win';
export const SCREEN_OVER = 'over';

export function createWorld(random) {
  return {
    random,
    levelIndex: 0,
    found: new Set(),
    score: 0,
    hintsLeft: HINTS_PER_LEVEL,
    timeLeftMs: LEVEL_TIME_MS,
    screen: SCREEN_TITLE,
    message: 'Find 7 differences. Click one on either picture.',
    wrong: 0,
    hintId: null,
    hintUntilMs: 0,
    wrongFlashUntilMs: 0,
    cursor: { x: 300, y: 250 },
    levelBonus: 0,
    totalFound: 0,
    nowMs: 0,
    paused: false,
    muted: false,
    /** Finds in a row without a miss, inside this scene. */
    streak: 0,
    /** Best streak reached anywhere in this game. */
    bestStreak: 0,
    /** Stars earned per finished scene, in order. */
    stars: [],
    /** Stars earned by the scene that just finished. */
    sceneStars: 0,
  };
}

export function scene(world) {
  return SCENES[world.levelIndex];
}

export function foundCount(world) {
  return world.found.size;
}

export function allFound(world) {
  return world.found.size >= DIFFERENCES_PER_LEVEL;
}

/** The nearest unfound difference within reach of a scene point, if any. */
export function differenceAt(world, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of scene(world).differences) {
    if (world.found.has(diff.id)) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.r + 12 && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

/** Points for a find at this streak: 100, then +10 a find up to +50. */
export function streakPoints(streak) {
  return SCORE.found + Math.min((streak - 1) * SCORE.streakStep, SCORE.streakCap);
}

/**
 * Stars for the scene that just finished: 3 for a clean, fast hunt
 * (no hint, a minute to spare), 2 for a good one, 1 for finishing.
 */
export function starsForScene(world) {
  const secondsLeft = Math.max(0, Math.ceil(world.timeLeftMs / 1000));
  const hintsUsed = HINTS_PER_LEVEL - world.hintsLeft;
  if (secondsLeft >= STARS.three.secondsLeft && hintsUsed <= STARS.three.hintsUsed) return 3;
  if (secondsLeft >= STARS.two.secondsLeft && hintsUsed <= STARS.two.hintsUsed) return 2;
  return 1;
}

/** Stars earned across the whole game so far. */
export function totalStars(world) {
  return world.stars.reduce((sum, stars) => sum + stars, 0);
}

/** Mark a difference found, through the same path a click takes. */
export function findDifference(world, diff) {
  if (world.found.has(diff.id)) return false;
  world.found.add(diff.id);
  world.totalFound += 1;
  world.streak += 1;
  if (world.streak > world.bestStreak) world.bestStreak = world.streak;
  const points = streakPoints(world.streak);
  world.score += points;
  world.message = world.streak >= 2
    ? `Found ${diff.name}! Streak ×${world.streak} — +${points}. ${foundCount(world)} of ${DIFFERENCES_PER_LEVEL}.`
    : `Found ${diff.name}! ${foundCount(world)} of ${DIFFERENCES_PER_LEVEL}.`;
  world.hintId = null;
  if (allFound(world)) {
    const secondsLeft = Math.max(0, Math.ceil(world.timeLeftMs / 1000));
    world.levelBonus = secondsLeft * SCORE.timeBonusPerSecond;
    world.score += world.levelBonus;
    world.sceneStars = starsForScene(world);
    world.stars.push(world.sceneStars);
    world.message = `Scene complete! Time bonus +${world.levelBonus}.`;
    world.screen = world.levelIndex >= SCENES.length - 1 ? SCREEN_WIN : SCREEN_LEVEL;
  }
  return true;
}

/** A click at a scene point: a hit marks a difference, a miss costs 10 and breaks the streak. */
export function clickScene(world, x, y) {
  if (world.paused) return { hit: false, paused: true };
  const diff = differenceAt(world, x, y);
  if (diff) {
    findDifference(world, diff);
    return { hit: true, diff };
  }
  world.wrong += 1;
  if (world.streak > 0) world.streak = 0;
  world.score = Math.max(0, world.score + SCORE.wrong);
  world.message = 'Not a difference — 10 points. Look closer.';
  world.wrongFlashUntilMs = world.nowMs + 350;
  return { hit: false };
}

export function useHint(world) {
  if (world.screen !== SCREEN_PLAY || world.paused) return null;
  if (world.hintsLeft <= 0) {
    world.message = 'No hints left in this scene.';
    return null;
  }
  const remaining = scene(world).differences.filter((diff) => !world.found.has(diff.id));
  if (remaining.length === 0) return null;
  const chosen = pick(world.random, remaining);
  world.hintsLeft -= 1;
  world.score = Math.max(0, world.score + SCORE.hint);
  world.hintId = chosen.id;
  world.hintUntilMs = world.nowMs + 2600;
  world.message = `Hint: look near ${chosen.name} (−25 points).`;
  return chosen;
}

/** Freeze the clock mid-scene; only works while playing. Returns true when it paused. */
export function pauseGame(world) {
  if (world.screen !== SCREEN_PLAY || world.paused) return false;
  world.paused = true;
  world.message = 'Paused — the timer is stopped. Press P to keep playing.';
  return true;
}

export function resumeGame(world) {
  if (!world.paused) return false;
  world.paused = false;
  world.message = `Scene ${world.levelIndex + 1}: ${scene(world).name} — find ${DIFFERENCES_PER_LEVEL - foundCount(world)} more.`;
  return true;
}

export function togglePause(world) {
  return world.paused ? resumeGame(world) : pauseGame(world);
}

/** Silence the chimes; the choice is kept in the world so the boot code can store it. */
export function toggleMute(world) {
  world.muted = !world.muted;
  return world.muted;
}

export function nextLevel(world) {
  if (world.levelIndex >= SCENES.length - 1) return false;
  world.levelIndex += 1;
  world.found = new Set();
  world.hintsLeft = HINTS_PER_LEVEL;
  world.timeLeftMs = LEVEL_TIME_MS;
  world.hintId = null;
  world.paused = false;
  world.streak = 0;
  world.sceneStars = 0;
  world.screen = SCREEN_PLAY;
  world.message = `Scene ${world.levelIndex + 1}: ${scene(world).name} — find 7 differences.`;
  return true;
}

export function restartLevel(world) {
  world.found = new Set();
  world.hintsLeft = HINTS_PER_LEVEL;
  world.timeLeftMs = LEVEL_TIME_MS;
  world.hintId = null;
  world.paused = false;
  world.streak = 0;
  world.sceneStars = 0;
  world.screen = SCREEN_PLAY;
  world.message = `Scene ${world.levelIndex + 1}: ${scene(world).name} — find 7 differences.`;
}

export function restartGame(world) {
  world.levelIndex = 0;
  world.score = 0;
  world.totalFound = 0;
  world.wrong = 0;
  world.levelBonus = 0;
  world.paused = false;
  world.streak = 0;
  world.bestStreak = 0;
  world.stars = [];
  world.sceneStars = 0;
  restartLevel(world);
}

export function startGame(world) {
  restartGame(world);
  world.screen = SCREEN_PLAY;
}

/**
 * Advance the clock; returns 'timeout' when the scene's time runs out.
 * While paused the clock stands still, so nothing here runs at all.
 */
export function tick(world, deltaMs) {
  if (world.paused) return null;
  world.nowMs += deltaMs;
  if (world.screen !== SCREEN_PLAY) return null;
  if (world.hintId && world.nowMs >= world.hintUntilMs) world.hintId = null;
  world.timeLeftMs -= deltaMs;
  if (world.timeLeftMs <= 0) {
    world.timeLeftMs = 0;
    world.screen = SCREEN_OVER;
    world.message = 'Time ran out. Press R to try this scene again.';
    return 'timeout';
  }
  return null;
}
