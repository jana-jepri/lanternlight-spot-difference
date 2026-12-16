// Lanternlight — all canvas drawing: header, the two pictures, the
// counter and buttons, and the title / level / win / game-over cards.
// One draw per frame; the scene itself is drawn by scenes.js. When the
// game is paused a card covers the pictures and the timer stands still.
//
// Revised in-window for round 2 (16 Dec 2026): every screen is now
// its own small function instead of one long else-if chain, the header
// shows the find-streak and a thin bar tracks the whole game (all
// scenes together), the footer names the total found, and the win card
// reports the best streak. The pictures themselves are untouched.
import { DIFFERENCES_PER_LEVEL, FOOTER, HEADER, PALETTE, PANEL_L, PANEL_R, FONT } from './config.js';
import { label } from './draw.js';
import { CONTROLS, footerHelp, scoringHelp } from './help.js';
import { SCENES } from './scenes.js';
import { SCREEN_LEVEL, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, allFound, foundCount, scene, totalStars } from './world.js';

export { SCREEN_LEVEL, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN };

/** Buttons the input layer checks before a scene click. */
export const BUTTONS = {
  hint: { x: 20, y: 716, w: 180, h: 48 },
  restart: { x: 216, y: 716, w: 180, h: 48 },
  next: { x: 540, y: 520, w: 200, h: 56 },
};

function fmtTime(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** How many differences the whole game holds, across every scene. */
function totalDifferences() {
  return DIFFERENCES_PER_LEVEL * SCENES.length;
}

/** Gold rings with check marks on every difference already found, on both pictures. */
function drawFoundRings(ctx, world, panel) {
  const current = scene(world);
  for (const diff of current.differences) {
    if (!world.found.has(diff.id)) continue;
    const cx = panel.x + diff.x;
    const cy = panel.y + diff.y;
    ctx.beginPath();
    ctx.arc(cx, cy, diff.r + 6, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.foundFill;
    ctx.fill();
    ctx.strokeStyle = PALETTE.foundRing;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, diff.r + 6, -Math.PI * 0.5, Math.PI * 0.1);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Check mark.
    ctx.strokeStyle = PALETTE.foundRing;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy);
    ctx.lineTo(cx - 2, cy + 7);
    ctx.lineTo(cx + 10, cy - 7);
    ctx.stroke();
  }
}

/** A pulsing dashed ring on the one difference the hint points at. */
function drawHintRing(ctx, world, panel) {
  if (!world.hintId) return;
  const diff = scene(world).differences.find((item) => item.id === world.hintId);
  if (!diff) return;
  const pulse = 4 + Math.sin(world.nowMs / 180) * 3;
  ctx.beginPath();
  ctx.arc(panel.x + diff.x, panel.y + diff.y, diff.r + 8 + pulse, 0, Math.PI * 2);
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = PALETTE.hintRing;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.setLineDash([]);
}

/** The keyboard cursor: the same crosshair on both pictures. */
function drawCursor(ctx, world, panel) {
  if (world.screen !== SCREEN_PLAY) return;
  const cx = panel.x + world.cursor.x;
  const cy = panel.y + world.cursor.y;
  ctx.strokeStyle = PALETTE.cursor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy);
  ctx.lineTo(cx + 14, cy);
  ctx.moveTo(cx, cy - 14);
  ctx.lineTo(cx, cy + 14);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPanel(ctx, world, panel, variant, name) {
  const current = scene(world);
  ctx.save();
  ctx.beginPath();
  ctx.rect(panel.x, panel.y, panel.w, panel.h);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  current.drawBase(ctx);
  for (const diff of current.differences) diff.draw(ctx, variant);
  ctx.restore();

  // Frame and label chip.
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.strokeRect(panel.x, panel.y, panel.w, panel.h);
  ctx.fillStyle = 'rgba(23, 18, 38, 0.78)';
  ctx.fillRect(panel.x + 8, panel.y + 8, 108, 26);
  label(ctx, name, panel.x + 18, panel.y + 22, 'bold 14px ' + FONT, PALETTE.panelLabel);

  drawFoundRings(ctx, world, panel);
  drawHintRing(ctx, world, panel);
  drawCursor(ctx, world, panel);

  // Wrong-click flash.
  if (world.nowMs < world.wrongFlashUntilMs) {
    ctx.fillStyle = 'rgba(229, 83, 75, 0.22)';
    ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
  }
}

/** The brand on the left: the game's name and its tagline. */
function drawBrand(ctx) {
  label(ctx, 'Lanternlight', 20, 32, 'bold 24px ' + FONT, PALETTE.accent);
  label(ctx, 'Spot the Difference', 172, 33, '15px ' + FONT, PALETTE.muted);
}

/** The scene's name and subtitle, centred in the header. */
function drawSceneInfo(ctx, world) {
  const current = scene(world);
  label(ctx, `Scene ${world.levelIndex + 1} of ${SCENES.length} — ${current.name}`, 640, 26, 'bold 17px ' + FONT, PALETTE.text, 'center');
  label(ctx, current.subtitle, 640, 47, '13px ' + FONT, PALETTE.muted, 'center');
}

/** The clock, the score, the best score — and the streak, while it lives. */
function drawClockAndScore(ctx, world, best) {
  const lowTime = world.timeLeftMs <= 30000 && world.screen === SCREEN_PLAY;
  label(ctx, `⏱ ${fmtTime(world.timeLeftMs)}`, 1000, 32, 'bold 22px ' + FONT, lowTime ? '#ff8a7a' : PALETTE.text, 'right');
  label(ctx, `Score ${world.score}`, 1260, 24, 'bold 22px ' + FONT, PALETTE.text, 'right');
  label(ctx, `Best ${Math.max(best, world.score)}`, 1260, 48, '13px ' + FONT, PALETTE.muted, 'right');
  if (world.streak >= 2) {
    label(ctx, `Streak ×${world.streak}`, 1000, 56, 'bold 15px ' + FONT, PALETTE.streak, 'right');
  }
}

/** A thin gold bar along the header's foot: the whole game, all scenes. */
function drawTotalProgress(ctx, world) {
  const total = totalDifferences();
  const done = world.totalFound;
  ctx.fillStyle = PALETTE.progressTrack;
  ctx.fillRect(0, HEADER.h - 4, HEADER.w, 4);
  ctx.fillStyle = PALETTE.progressFill;
  ctx.fillRect(0, HEADER.h - 4, (HEADER.w * done) / total, 4);
}

function drawHeader(ctx, world, best) {
  ctx.fillStyle = PALETTE.header;
  ctx.fillRect(HEADER.x, HEADER.y, HEADER.w, HEADER.h);
  ctx.fillStyle = PALETTE.headerEdge;
  ctx.fillRect(0, HEADER.h - 2, HEADER.w, 2);
  drawBrand(ctx);
  drawSceneInfo(ctx, world);
  drawClockAndScore(ctx, world, best);
  drawTotalProgress(ctx, world);
}

/** "N of 7 found" and one dot per difference; found ones fill gold. */
function drawCounter(ctx, world) {
  const found = foundCount(world);
  label(ctx, `${found} of ${DIFFERENCES_PER_LEVEL} found`, 20, FOOTER.y + 28, 'bold 30px ' + FONT, PALETTE.text);
  const current = scene(world);
  current.differences.forEach((diff, i) => {
    const cx = 30 + i * 30;
    const cy = FOOTER.y + 72;
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fillStyle = world.found.has(diff.id) ? PALETTE.foundRing : '#3a2c5c';
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}

/** The running message, and the whole-game total on the right. */
function drawMessage(ctx, world) {
  label(ctx, world.message, 20, FOOTER.y + 108, '15px ' + FONT, PALETTE.muted);
  label(ctx, `Total ${world.totalFound} of ${totalDifferences()} found`, 1260, FOOTER.y + 72, '15px ' + FONT, PALETTE.muted, 'right');
}

/** One button: a rounded fill, an edge, a centred label. */
function drawButton(ctx, rect, buttonLabel) {
  ctx.fillStyle = PALETTE.button;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.buttonEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, buttonLabel, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 'bold 16px ' + FONT, PALETTE.buttonText, 'center');
}

function drawFooter(ctx, world) {
  drawCounter(ctx, world);
  drawMessage(ctx, world);
  drawButton(ctx, BUTTONS.hint, `💡 Hint (${world.hintsLeft})`);
  drawButton(ctx, BUTTONS.restart, '↺ Restart scene');
  label(ctx, footerHelp(), 1260, FOOTER.y + 108, '14px ' + FONT, PALETTE.muted, 'right');
  label(ctx, scoringHelp(), 1260, FOOTER.y + 132, '14px ' + FONT, PALETTE.muted, 'right');
}

function drawCard(ctx, title, lines, buttonLabel) {
  ctx.fillStyle = PALETTE.overlay;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#2a2144';
  ctx.beginPath();
  ctx.roundRect(340, 180, 600, 320, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, title, 640, 232, 'bold 38px ' + FONT, PALETTE.win, 'center');
  lines.forEach((line, i) => label(ctx, line, 640, 292 + i * 30, '17px ' + FONT, PALETTE.text, 'center'));
  if (buttonLabel) {
    const rect = BUTTONS.next;
    ctx.fillStyle = PALETTE.accent;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    label(ctx, buttonLabel, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 'bold 18px ' + FONT, '#221a38', 'center');
  }
}

function drawPausedCard(ctx) {
  drawCard(ctx, 'Paused', [
    'The timer is stopped and nothing can be clicked.',
    'Press P or Esc to keep playing.',
  ], null);
}

function drawTitleScreen(ctx) {
  ctx.fillStyle = PALETTE.dim;
  ctx.fillRect(0, HEADER.h, 1280, 800 - HEADER.h);
  label(ctx, 'Lanternlight', 640, 250, 'bold 52px ' + FONT, PALETTE.win, 'center');
  label(ctx, 'Spot the Difference', 640, 300, 'bold 24px ' + FONT, PALETTE.text, 'center');
  label(ctx, 'Two pictures, seven small changes. Find them all before the lanterns burn down.', 640, 348, '17px ' + FONT, PALETTE.muted, 'center');
  label(ctx, 'Five scenes: an evening market, a lantern garden, a quiet harbour at dusk, a starlight library, and a moonlit canal.', 640, 378, '17px ' + FONT, PALETTE.muted, 'center');
  label(ctx, 'Finds in a row build a streak — each one pays 10 more, up to +50. A miss breaks it.', 640, 408, '17px ' + FONT, PALETTE.muted, 'center');
  drawControlsList(ctx);
  label(ctx, 'Click anywhere, or press Enter, to begin', 640, 556, '17px ' + FONT, PALETTE.text, 'center');
}

/** The controls, in two columns, from the shared list in help.js. */
function drawControlsList(ctx) {
  CONTROLS.forEach((control, i) => {
    const col = i < 4 ? 340 : 700;
    const row = i < 4 ? i : i - 4;
    label(ctx, control.keys, col, 448 + row * 24, 'bold 14px ' + FONT, PALETTE.accent);
    label(ctx, control.action, col + 130, 448 + row * 24, '14px ' + FONT, PALETTE.muted);
  });
}

/** Three stars, filled for the ones earned, empty for the rest. */
function starsLine(earned) {
  return '★'.repeat(earned) + '☆'.repeat(3 - earned);
}

function drawLevelCard(ctx, world) {
  drawCard(ctx, 'Scene complete!', [
    `All ${DIFFERENCES_PER_LEVEL} differences found in ${scene(world).name}.`,
    `Time bonus +${world.levelBonus}  ·  Score ${world.score}`,
    `Stars ${starsLine(world.sceneStars)}`,
    `Next: ${SCENES[world.levelIndex + 1].name}`,
  ], 'Next scene →');
  // The seven found, named, in two columns under the card's lines.
  const names = scene(world).differences.map((diff) => diff.name);
  names.forEach((name, i) => {
    const col = i < 4 ? 380 : 650;
    const row = i < 4 ? i : i - 4;
    label(ctx, `✓ ${name}`, col, 396 + row * 22, '13px ' + FONT, PALETTE.muted);
  });
}

function drawWinCard(ctx, world, bestStreak) {
  const stars = totalStars(world);
  drawCard(ctx, 'You found them all!', [
    `All ${totalDifferences()} differences across ${SCENES.length} scenes.`,
    `Final score ${world.score}  ·  Wrong clicks ${world.wrong}  ·  Best streak ×${bestStreak}`,
    `Stars ${starsLine(Math.round(stars / SCENES.length))}  ·  ${stars} of ${SCENES.length * 3} in all`,
    world.score >= 5000 ? 'A sharp eye — the lanterns approve.' : 'The lanterns glow a little brighter for you.',
  ], 'Play again');
}

function drawOverCard(ctx, world) {
  drawCard(ctx, 'Time ran out', [
    `You found ${foundCount(world)} of ${DIFFERENCES_PER_LEVEL} differences in ${scene(world).name}.`,
    `Score ${world.score} — the scene is still there, waiting.`,
  ], 'Try this scene again');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function draw(world, screen, best, bestStreak = 0) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, 1280, 800);
    drawHeader(ctx, world, best);
    drawPanel(ctx, world, PANEL_L, 0, 'PICTURE 1');
    drawPanel(ctx, world, PANEL_R, 1, 'PICTURE 2');
    drawFooter(ctx, world);

    if (world.paused && screen === SCREEN_PLAY) {
      drawPausedCard(ctx);
    } else if (screen === SCREEN_TITLE) {
      drawTitleScreen(ctx);
    } else if (screen === SCREEN_LEVEL) {
      drawLevelCard(ctx, world);
    } else if (screen === SCREEN_WIN) {
      drawWinCard(ctx, world, bestStreak);
    } else if (screen === SCREEN_OVER) {
      drawOverCard(ctx, world);
    }
  }

  return { draw };
}
