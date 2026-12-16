// Mouse and keyboard input, translated into scene actions. The canvas
// is a fixed 1280x800 logical area scaled to the window, so a click is
// mapped back through the canvas's on-screen rectangle. The keyboard
// cursor lives in scene coordinates and is drawn on both pictures, so
// arrows + Enter play the whole game without a mouse; holding Shift
// with an arrow moves it in fine 8-pixel steps instead of 24.
//
// Revised in-window for round 2 (16 Dec 2026): the pointer and the
// keyboard are now two small pieces — createPointer and createKeyboard
// — so each can be read and tested on its own. What they do is
// unchanged: the same clicks, the same keys, the same steps.
import { CURSOR_FINE_STEP, CURSOR_STEP, PANEL_L, PANEL_R, SCENE } from './config.js';
import { BUTTONS } from './render.js';

export const ACTION_START = 'start';
export const ACTION_RESTART = 'restart';
export const ACTION_HINT = 'hint';
export const ACTION_NEXT = 'next';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';

/** Single keys that fire an action, whatever the screen. */
const KEY_ACTIONS = {
  h: ACTION_HINT,
  H: ACTION_HINT,
  r: ACTION_RESTART,
  R: ACTION_RESTART,
  n: ACTION_NEXT,
  N: ACTION_NEXT,
  p: ACTION_PAUSE,
  P: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  m: ACTION_MUTE,
  M: ACTION_MUTE,
};

/** Arrow and WASD keys move the cursor; Shift makes the step fine. */
const KEY_MOVES = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0],
};

/** A mouse position in the canvas's own 1280x800 coordinates. */
function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function pointInRect(point, rect) {
  return point.x >= rect.x && point.x < rect.x + rect.w && point.y >= rect.y && point.y < rect.y + rect.h;
}

/** A logical point inside a picture, as scene coordinates, or null. */
function sceneAt(point) {
  for (const panel of [PANEL_L, PANEL_R]) {
    if (pointInRect(point, panel)) {
      return { x: point.x - panel.x, y: point.y - panel.y };
    }
  }
  return null;
}

/**
 * The pointer half: clicks on buttons fire their action, clicks on a
 * picture move the cursor there and click the scene, and a click
 * anywhere else starts (or advances) the game.
 */
function createPointer(canvas, world, hooks) {
  function onClick(event) {
    const point = toLogical(canvas, event);
    for (const [name, rect] of Object.entries(BUTTONS)) {
      if (pointInRect(point, rect)) {
        hooks.onAction(name);
        return;
      }
    }
    const at = sceneAt(point);
    if (at) {
      world.cursor = { x: at.x, y: at.y };
      hooks.onScene(at.x, at.y);
    } else {
      // A click outside the pictures still starts the game from the
      // title screen (or advances from a card screen).
      hooks.onAction(ACTION_START);
    }
  }

  canvas.addEventListener('click', onClick);
  return {
    detach() {
      canvas.removeEventListener('click', onClick);
    },
  };
}

/**
 * The keyboard half: Enter (or Space) clicks where the cursor is,
 * single keys fire actions, and arrows move the cursor — 24 px, or
 * 8 px with Shift held.
 */
function createKeyboard(world, hooks) {
  function moveCursor(dx, dy, event) {
    event.preventDefault();
    const step = event.shiftKey ? CURSOR_FINE_STEP : CURSOR_STEP;
    const nx = Math.max(0, Math.min(SCENE.w - 1, world.cursor.x + dx * step));
    const ny = Math.max(0, Math.min(SCENE.h - 1, world.cursor.y + dy * step));
    world.cursor = { x: nx, y: ny };
    hooks.onCursor(nx, ny);
  }

  function onKey(event) {
    const key = event.key;
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      hooks.onAction(ACTION_START);
      hooks.onScene(world.cursor.x, world.cursor.y);
      return;
    }
    const action = KEY_ACTIONS[key];
    if (action) {
      hooks.onAction(action);
      return;
    }
    const move = KEY_MOVES[key];
    if (move) moveCursor(move[0], move[1], event);
  }

  window.addEventListener('keydown', onKey);
  return {
    detach() {
      window.removeEventListener('keydown', onKey);
    },
  };
}

/**
 * `hooks` is what the game does with an action: onScene(x, y) for a
 * click inside a picture, onAction(name) for a button or key, onCursor
 * when the keyboard cursor moves. Returns the input handle; call
 * `detach` to remove the listeners.
 */
export function createInput(canvas, world, hooks) {
  const pointer = createPointer(canvas, world, hooks);
  const keyboard = createKeyboard(world, hooks);
  return {
    detach() {
      pointer.detach();
      keyboard.detach();
    },
  };
}
