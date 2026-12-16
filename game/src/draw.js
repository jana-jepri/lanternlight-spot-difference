// Lanternlight — shared canvas drawing helpers. Every scene and the
// renderer draw with these, so a shape looks the same wherever it is
// used. Nothing here knows about the game rules; it only paints.
import { SCENE } from './config.js';

const W = SCENE.w;
const H = SCENE.h;

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** A paper lantern: round body, caps, tassel. Colour picks the variant. */
export function lantern(ctx, x, y, r, colour, lit) {
  if (lit) glow(ctx, x, y, r * 2.1, 'rgba(255, 190, 90, 0.45)');
  ellipse(ctx, x, y, r, r * 1.1, colour);
  ctx.strokeStyle = 'rgba(120, 40, 20, 0.55)';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x, y + i * r * 0.45, r * 0.82, r * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rr(ctx, x - r * 0.3, y - r * 1.25, r * 0.6, r * 0.22, 2, '#8a5a2b');
  rr(ctx, x - r * 0.3, y + r * 1.03, r * 0.6, r * 0.22, 2, '#8a5a2b');
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.25);
  ctx.lineTo(x, y + r * 1.7);
  ctx.stroke();
  circle(ctx, x, y + r * 1.8, 2.5, '#e8b64c');
}

export function gull(ctx, x, y, s) {
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.8, x, y);
  ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.8, x + s, y);
  ctx.stroke();
}

/**
 * A wooden bookshelf with three shelves of books, drawn in place.
 * The spines are a fixed row of colours, so both pictures agree
 * except where a difference repaints one spine of its own.
 */
export function bookshelf(ctx, x, y, w, h) {
  const shelfYs = [y + h * 0.32, y + h * 0.64, y + h - 8];
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x, y, w, h);
  const spines = ['#a34d3f', '#4d7a5a', '#c98f2e', '#5a6b9e', '#8a5a86', '#3f7a7a', '#b85c38', '#6b8a3f'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const top = shelf === 0 ? y + 8 : shelfYs[shelf - 1] + 8;
    const bottom = shelfYs[shelf];
    let bx = x + 10;
    let i = shelf * 3;
    while (bx < x + w - 22) {
      const bw = 13 + ((i * 7) % 9);
      const bh = bottom - top - 4 - ((i * 5) % 8);
      ctx.fillStyle = spines[i % spines.length];
      ctx.fillRect(bx, bottom - bh, bw, bh);
      ctx.fillStyle = 'rgba(245, 239, 227, 0.85)';
      ctx.fillRect(bx, bottom - bh + 5, bw, 2);
      bx += bw + 2;
      i += 1;
    }
    ctx.fillStyle = '#7a5233';
    ctx.fillRect(x + 4, shelfYs[shelf], w - 8, 7);
  }
}

/** A candle on a saucer; `lit` decides whether its flame is burning. */
export function candle(ctx, x, y, lit) {
  ellipse(ctx, x, y + 16, 20, 5, '#c9b896');
  rr(ctx, x - 6, y - 6, 12, 22, 3, '#f5efe3');
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(x - 6, y - 6, 12, 4);
  if (lit) {
    glow(ctx, x, y - 16, 20, 'rgba(255, 200, 90, 0.55)');
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.moveTo(x, y - 26);
    ctx.quadraticCurveTo(x + 6, y - 14, x, y - 8);
    ctx.quadraticCurveTo(x - 6, y - 14, x, y - 26);
    ctx.fill();
  }
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 6);
  ctx.lineTo(x, y - 10);
  ctx.stroke();
}

/** A small brown owl, perched and watching. */
export function owl(ctx, x, y, s) {
  ellipse(ctx, x, y, s, s * 1.15, '#8a6b4f');
  ellipse(ctx, x, y + s * 0.55, s * 0.8, s * 0.6, '#a98a68');
  circle(ctx, x - s * 0.38, y - s * 0.35, s * 0.28, '#f5efe3');
  circle(ctx, x + s * 0.38, y - s * 0.35, s * 0.28, '#f5efe3');
  circle(ctx, x - s * 0.38, y - s * 0.35, s * 0.12, '#2c2438');
  circle(ctx, x + s * 0.38, y - s * 0.35, s * 0.12, '#2c2438');
  poly(ctx, [[x - s * 0.14, y + s * 0.05], [x + s * 0.14, y + s * 0.05], [x, y + s * 0.28]], '#e8b64c');
  poly(ctx, [[x - s * 0.85, y - s * 0.9], [x - s * 0.55, y - s * 1.25], [x - s * 0.35, y - s * 0.8]], '#8a6b4f');
  poly(ctx, [[x + s * 0.85, y - s * 0.9], [x + s * 0.55, y - s * 1.25], [x + s * 0.35, y - s * 0.8]], '#8a6b4f');
}

/** A stack of `n` books, lying flat, for a desk. */
export function bookStack(ctx, x, y, n) {
  const colours = ['#a34d3f', '#4d7a5a', '#5a6b9e', '#c98f2e'];
  for (let i = 0; i < n; i += 1) {
    const w = 58 - i * 6;
    rr(ctx, x - w / 2, y - (i + 1) * 13, w, 11, 2, colours[i % colours.length]);
    ctx.fillStyle = 'rgba(245, 239, 227, 0.9)';
    ctx.fillRect(x - w / 2 + 4, y - (i + 1) * 13 + 4, w - 8, 3);
  }
}

/** An oval rug with a woven stripe down its middle. */
export function rug(ctx, x, y, rx, ry, stripe) {
  ellipse(ctx, x, y, rx, ry, '#7a3b4d');
  ellipse(ctx, x, y, rx - 16, ry - 8, '#93495c');
  ctx.strokeStyle = stripe;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(x, y, rx - 34, ry - 15, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** A moon: full in one picture, crescent in the other (variant 0 bites the sky colour out). */
export function moon(ctx, x, y, r, variant, bite) {
  glow(ctx, x, y, r * 2.2, 'rgba(255, 240, 180, 0.35)');
  circle(ctx, x, y, r, '#ffeeb0');
  if (variant === 0) circle(ctx, x + r * 0.58, y - r * 0.25, r * 0.88, bite);
}

/** A window pane: lit gold, or dark; the cross bars stay in both. */
export function litWindow(ctx, x, y, w, h, lit) {
  rr(ctx, x, y, w, h, 3, lit ? '#ffd94d' : '#2c2438');
  if (lit) glow(ctx, x + w / 2, y + h / 2, Math.max(w, h), 'rgba(255, 217, 77, 0.4)');
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

/** A house front: walls, a pitched roof and one lit window. */
export function house(ctx, x, y, w, h, wall, roof) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);
  poly(ctx, [[x - 8, y], [x + w / 2, y - 34], [x + w + 8, y]], roof);
  litWindow(ctx, x + 10, y + 14, 26, 30, true);
}

/** A small rowing boat, seen from the side, with one passenger seat. */
export function boat(ctx, x, y, s) {
  ellipse(ctx, x, y, s * 1.6, s * 0.45, '#7a5233');
  ellipse(ctx, x, y - s * 0.08, s * 1.4, s * 0.32, '#8a5a2b');
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.8, y - s * 0.1);
  ctx.lineTo(x + s * 0.8, y - s * 0.1);
  ctx.stroke();
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + s * 0.5, y - s * 0.4);
  ctx.lineTo(x + s * 1.1, y - s * 1.2);
  ctx.stroke();
}

/** A vertical sky gradient over the top 72% of the scene box. */
export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.72);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H * 0.72);
}

/**
 * One line of text, with its alignment set for just this call, so the
 * caller never has to remember the canvas text state it leaves behind.
 */
export function label(ctx, text, x, y, font, fill, align = 'left', baseline = 'middle') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
}
