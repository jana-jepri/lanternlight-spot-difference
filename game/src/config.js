// Lanternlight — Spot the Difference: every tuning number and colour
// in one place. The game draws two near-identical scenes side by side
// on a fixed 1280x800 logical canvas scaled to the window, so no rule
// below depends on the screen size.
//
// Revised in-window for round 2 (16 Dec 2026): a fourth scene, a
// find-streak bonus that rewards careful eyes, and a best-streak
// record kept beside the best score. Nothing here changes how the
// three older scenes look; their art and coordinates are untouched.
export const CANVAS = { w: 1280, h: 800 };

// One scene is drawn in a 600x500 box; the two panels sit side by side.
export const PANEL_L = { x: 20, y: 76, w: 600, h: 500 };
export const PANEL_R = { x: 660, y: 76, w: 600, h: 500 };
export const SCENE = { w: 600, h: 500 };

export const HEADER = { x: 0, y: 0, w: 1280, h: 64 };
export const FOOTER = { y: 588 };

// 150 seconds per scene; finishing a scene banks the seconds left.
export const LEVEL_TIME_MS = 150000;
/**
 * Scoring. A find is worth 100, plus a streak bonus: every find in a
 * row without a miss adds 10 more than the last, up to +50. A miss
 * breaks the streak and costs 10; a hint costs 25 and leaves the
 * streak alone. A perfect scene (seven finds, no miss) is worth 900
 * before its time bonus, so a perfect game over four scenes is 4800.
 */
export const SCORE = {
  found: 100,
  wrong: -10,
  hint: -25,
  timeBonusPerSecond: 2,
  streakStep: 10,
  streakCap: 50,
};
export const HINTS_PER_LEVEL = 3;
export const DIFFERENCES_PER_LEVEL = 7;

/**
 * Stars for a finished scene: 3 with no hint used and a minute left,
 * 2 with at most one hint and half a minute left, else 1.
 */
export const STARS = {
  three: { secondsLeft: 60, hintsUsed: 0 },
  two: { secondsLeft: 30, hintsUsed: 1 },
};

export const PALETTE = {
  backdrop: '#171226',
  header: '#221a38',
  headerEdge: '#3a2c5c',
  panelEdge: '#4a3a6e',
  panelLabel: '#f2c94c',
  text: '#f5efe3',
  muted: '#b8abd4',
  foundRing: '#ffd94d',
  foundFill: 'rgba(255, 217, 77, 0.18)',
  hintRing: '#7ee0ff',
  streak: '#ffb347',
  progressTrack: '#3a2c5c',
  progressFill: '#f2c94c',
  cursor: '#ffffff',
  wrongFlash: 'rgba(229, 83, 75, 0.35)',
  button: '#3a2c5c',
  buttonEdge: '#6b57a3',
  buttonText: '#f5efe3',
  accent: '#f2c94c',
  dim: 'rgba(23, 18, 38, 0.72)',
  overlay: 'rgba(23, 18, 38, 0.86)',
  win: '#ffd94d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'lanternlight-spot-difference.best';

/** Where the best find-streak is kept between visits (this browser only). */
export const BEST_STREAK_KEY = 'lanternlight-spot-difference.best-streak';

/** Where the mute choice is kept between visits (this browser only). */
export const MUTE_KEY = 'lanternlight-spot-difference.muted';

/** Keyboard cursor steps in scene pixels: arrows move 24, Shift + arrows 8. */
export const CURSOR_STEP = 24;
export const CURSOR_FINE_STEP = 8;
