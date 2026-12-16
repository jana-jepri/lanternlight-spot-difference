// Lanternlight — the controls, in one place, so the footer, the title
// screen and anything else that names them never drift apart. New in
// round 2 (16 Dec 2026): the footer help lines are built from this
// list instead of being typed twice in render.js.
export const CONTROLS = [
  { keys: 'Click', action: 'a difference on either picture' },
  { keys: 'Arrows + Enter', action: 'move the crosshair and click' },
  { keys: 'H', action: 'hint (−25 points)' },
  { keys: 'R', action: 'restart scene' },
  { keys: 'N', action: 'next scene' },
  { keys: 'P / Esc', action: 'pause (the timer stops)' },
  { keys: 'M', action: 'mute the chimes' },
  { keys: 'Shift + arrows', action: 'move the crosshair 8 px' },
];

/** The footer's first help line: how to play, in one breath. */
export function footerHelp() {
  return 'Click a difference on either picture · Arrows + Enter · H hint · R restart · P pause · M mute';
}

/** The footer's second help line: what everything costs and pays. */
export function scoringHelp() {
  return 'Wrong click −10 · Hint −25 · Finds in a row pay +10 more, up to +50';
}
