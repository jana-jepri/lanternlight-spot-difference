// Lanternlight — the five scenes. Every scene is drawn by hand with
// canvas shapes (no images, no network). A scene is declared with
// defineScene: a base picture painted in layers, back to front, plus
// seven differences. Each difference knows where it lives (x, y, r in
// the 600x500 scene box) and draws itself for variant 0 (left picture)
// and variant 1 (right picture), so the two pictures are
// near-identical but never the same.
//
// Revised in-window on 15 Dec 2026 (see build-transcript.md): the
// shape helpers moved to draw.js, each scene's base is painted in
// named layers, and differences are built with the diff() factory.
// The art itself — every coordinate, colour and draw call — is
// unchanged, so the pictures render exactly as before.
//
// Revised in-window again on 16 Dec 2026 (round 2): the base is now
// a list of layer functions composed by defineScene, and a fourth
// scene, Starlight Library, joins the three older ones. The older
// scenes keep every coordinate, colour and draw call, so they render
// exactly as before.
import { SCENE } from './config.js';
import { bookStack, bookshelf, boat, candle, circle, ellipse, glow, gull, house, lantern, litWindow, moon, owl, poly, rr, rug, skyGradient, star } from './draw.js';

const W = SCENE.w;
const H = SCENE.h;

/** Build one difference: an id, a name for hints and messages, a hit-zone, and its painter. */
function diff(id, name, x, y, r, draw) {
  return { id, name, x, y, r, draw };
}

/** Build one scene from its description; the renderer calls drawBase, then each difference. */
function defineScene({ id, name, subtitle, layers, differences }) {
  return {
    id,
    name,
    subtitle,
    drawBase(ctx) {
      for (const layer of layers) layer(ctx);
    },
    differences,
  };
}

// ---------------------------------------------------------------------------
// Scene 1 — Evening Market
// ---------------------------------------------------------------------------
function marketSky(ctx) {
  skyGradient(ctx, [[0, '#3a2a5e'], [0.55, '#c65d7b'], [1, '#f2a65a']]);
  // Distant rooftops.
  ctx.fillStyle = '#4a2f52';
  poly(ctx, [[0, 330], [70, 285], [140, 330], [210, 290], [300, 330], [380, 292], [470, 330], [540, 295], [600, 330], [600, 360], [0, 360]], '#4a2f52');
  ctx.fillStyle = '#5d3a63';
  for (const x of [95, 245, 405, 520]) {
    rr(ctx, x, 300, 14, 18, 2, '#ffd98a');
  }
}

function marketGround(ctx) {
  // Cobble ground.
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(0, 360, W, 140);
  ctx.fillStyle = '#8a6040';
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const off = row % 2 === 0 ? 0 : 38;
      rr(ctx, 12 + col * 76 + off, 372 + row * 42, 62, 32, 9, row % 2 ? '#8a6040' : '#7d5638');
    }
  }
  // String lights across the top.
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.quadraticCurveTo(300, 108, 600, 48);
  ctx.stroke();
}

function marketStalls(ctx) {
  // Left stall: red-and-white striped awning, wooden counter.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(48, 300, 220, 14);
  rr(ctx, 44, 312, 228, 66, 6, '#8a5a2b');
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(44, 340, 228, 8);
  // Right stall: teal awning, wooden counter, baskets.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(338, 316, 220, 14);
  rr(ctx, 334, 328, 228, 66, 6, '#8a5a2b');
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(334, 356, 228, 8);
}

function marketCrates(ctx) {
  // Crates bottom-left, one stacked.
  rr(ctx, 30, 420, 74, 56, 5, '#a9713f');
  rr(ctx, 44, 384, 52, 40, 5, '#b9834e');
  ctx.strokeStyle = '#7a5233';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, 448); ctx.lineTo(104, 448);
  ctx.moveTo(44, 404); ctx.lineTo(96, 404);
  ctx.stroke();
}

function marketJars(ctx) {
  // Jars on the left stall.
  rr(ctx, 66, 272, 26, 28, 6, '#e8b64c');
  rr(ctx, 102, 272, 26, 28, 6, '#7ec8a9');
  rr(ctx, 138, 272, 26, 28, 6, '#e2725b');
  circle(ctx, 79, 268, 7, '#f7d774');
  circle(ctx, 115, 268, 7, '#a8e0c8');
  circle(ctx, 151, 268, 7, '#f2a65a');
}

function marketLanterns(ctx) {
  // Hanging lanterns (the middle one is a difference; drawn by it).
  lantern(ctx, 90, 92, 15, '#e2725b', true);
  lantern(ctx, 510, 92, 15, '#e2725b', true);
}

const MARKET_LAYERS = [marketSky, marketGround, marketStalls, marketCrates, marketJars, marketLanterns];

const MARKET_DIFFS = [
  diff('cat', 'the cat on the crate', 70, 372, 30, (ctx, variant) => {
    if (variant === 1) return;
    // A ginger cat sitting on the stacked crate.
    ellipse(ctx, 70, 372, 26, 18, '#e8913a');
    circle(ctx, 82, 352, 13, '#e8913a');
    poly(ctx, [[72, 342], [76, 330], [82, 341]], '#e8913a');
    poly(ctx, [[86, 341], [92, 330], [94, 342]], '#e8913a');
    ctx.strokeStyle = '#e8913a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(46, 380);
    ctx.quadraticCurveTo(34, 366, 40, 350);
    ctx.stroke();
    circle(ctx, 86, 350, 2, '#2c2438');
    circle(ctx, 78, 350, 2, '#2c2438');
  }),
  diff('moon', 'the moon', 520, 66, 26, (ctx, variant) => {
    moon(ctx, 520, 66, 24, variant, '#8a5a86');
  }),
  diff('sign-stars', 'the stars on the stall sign', 160, 341, 26, (ctx, variant) => {
    rr(ctx, 118, 326, 88, 30, 6, '#f5efe3');
    ctx.fillStyle = '#3a2a5e';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('FRESH', 126, 341);
    star(ctx, 196, 341, 6, '#e2725b');
    if (variant === 0) star(ctx, 182, 341, 6, '#e2725b');
  }),
  diff('lantern-colour', 'the middle lantern', 300, 96, 22, (ctx, variant) => {
    lantern(ctx, 300, 96, 16, variant === 0 ? '#e2725b' : '#43b581', true);
  }),
  diff('oranges', 'the oranges in the basket', 430, 300, 28, (ctx, variant) => {
    ellipse(ctx, 430, 308, 44, 16, '#a9713f');
    circle(ctx, 402, 296, 11, '#f28c28');
    circle(ctx, 424, 290, 11, '#f28c28');
    circle(ctx, 448, 296, 11, '#f28c28');
    circle(ctx, 458, 308, 10, '#f28c28');
    if (variant === 0) circle(ctx, 436, 276, 11, '#f28c28');
    circle(ctx, 436, 272, 3, '#43b581');
  }),
  diff('flower', 'the flower in the pot', 545, 316, 22, (ctx, variant) => {
    rr(ctx, 532, 318, 26, 22, 4, '#c65d7b');
    ctx.strokeStyle = '#43b581';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(545, 318);
    ctx.lineTo(545, 300);
    ctx.stroke();
    if (variant === 0) {
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2;
        circle(ctx, 545 + Math.cos(a) * 8, 296 + Math.sin(a) * 8, 6, '#f2a0c0');
      }
      circle(ctx, 545, 296, 5, '#ffd94d');
    }
  }),
  diff('awning-stripe', 'the stripe on the left awning', 120, 196, 24, (ctx, variant) => {
    // The left awning: five stripes; the second stripe changes colour.
    const colours = variant === 0
      ? ['#e2725b', '#e2725b', '#f5efe3', '#e2725b', '#f5efe3']
      : ['#e2725b', '#f2c94c', '#f5efe3', '#e2725b', '#f5efe3'];
    for (let i = 0; i < 5; i += 1) {
      poly(ctx, [[48 + i * 44, 182], [48 + (i + 1) * 44, 182], [48 + (i + 1) * 44 + 8, 208], [48 + i * 44 + 8, 208]], colours[i]);
    }
    ctx.fillStyle = '#f5efe3';
    ctx.fillRect(48, 182, 220, 6);
  }),
];

// ---------------------------------------------------------------------------
// Scene 2 — Lantern Garden
// ---------------------------------------------------------------------------
function gardenSky(ctx) {
  skyGradient(ctx, [[0, '#1f3a4d'], [0.55, '#7a6a8a'], [1, '#e8a06a']]);
  // Lawn.
  ctx.fillStyle = '#3d6b35';
  ctx.fillRect(0, 300, W, 200);
  ctx.fillStyle = '#477a3e';
  for (let i = 0; i < 24; i += 1) {
    const x = (i * 97) % 580 + 10;
    const y = 316 + ((i * 53) % 170);
    ellipse(ctx, x, y, 14, 5, '#477a3e');
  }
  // Stepping stones to the bridge.
  ctx.fillStyle = '#b8b0a0';
  for (let i = 0; i < 4; i += 1) ellipse(ctx, 90 + i * 26, 330 + i * 8, 16, 7, '#b8b0a0');
}

function gardenPond(ctx) {
  // Pond.
  ellipse(ctx, 300, 420, 205, 72, '#2e6f8a');
  ellipse(ctx, 300, 414, 185, 60, '#3a86a3');
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (const [x, y, len] of [[180, 400, 46], [330, 448, 60], [420, 396, 40]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  // Lily pads.
  ellipse(ctx, 210, 440, 26, 10, '#43b581');
  ellipse(ctx, 390, 452, 22, 9, '#43b581');
  ellipse(ctx, 150, 400, 18, 8, '#3fae72');
}

function gardenBridge(ctx) {
  // Arched stone bridge over the pond.
  ctx.fillStyle = '#8a7f6e';
  ctx.beginPath();
  ctx.moveTo(190, 400);
  ctx.quadraticCurveTo(300, 300, 410, 400);
  ctx.lineTo(410, 424);
  ctx.quadraticCurveTo(300, 330, 190, 424);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6e6355';
  ctx.lineWidth = 3;
  for (const x of [230, 270, 310, 350]) {
    ctx.beginPath();
    ctx.moveTo(x, 356 + Math.abs(x - 300) * 0.28);
    ctx.lineTo(x, 396);
    ctx.stroke();
  }
}

function gardenTree(ctx) {
  // Cherry tree, left.
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.moveTo(96, 330);
  ctx.lineTo(108, 330);
  ctx.lineTo(104, 210);
  ctx.lineTo(98, 210);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(102, 250);
  ctx.lineTo(70, 200);
  ctx.moveTo(102, 230);
  ctx.lineTo(140, 185);
  ctx.stroke();
  // Blossom clusters (the branch cluster at top-left is a difference).
  for (const [x, y, r] of [[84, 168, 26], [120, 150, 24], [100, 130, 22], [64, 140, 18], [142, 128, 16]]) {
    circle(ctx, x, y, r, '#f2a0c0');
    circle(ctx, x - 6, y - 4, r * 0.5, '#f7c0d4');
  }
}

function gardenFurniture(ctx) {
  // Stone lantern, right.
  ctx.fillStyle = '#9a938a';
  rr(ctx, 470, 330, 24, 12, 3, '#9a938a');
  rr(ctx, 462, 300, 40, 30, 4, '#9a938a');
  rr(ctx, 458, 288, 48, 12, 3, '#9a938a');
  poly(ctx, [[462, 288], [502, 288], [482, 268]], '#8a8378');
  // Flower bed, bottom right.
  ctx.fillStyle = '#2f5230';
  ellipse(ctx, 480, 470, 70, 16, '#2f5230');
  for (const x of [440, 470, 500, 530]) {
    ctx.strokeStyle = '#43b581';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, 452);
    ctx.stroke();
    circle(ctx, x, 448, 7, '#7ec8a9');
  }
}

const GARDEN_LAYERS = [gardenSky, gardenPond, gardenBridge, gardenTree, gardenFurniture];

const GARDEN_DIFFS = [
  diff('koi', 'the koi in the pond', 330, 420, 26, (ctx, variant) => {
    const body = variant === 0 ? '#f28c28' : '#f5efe3';
    ellipse(ctx, 330, 420, 26, 10, body);
    poly(ctx, [[354, 420], [368, 410], [368, 430]], body);
    circle(ctx, 310, 417, 2.5, '#2c2438');
    ctx.strokeStyle = body;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(318, 428);
    ctx.quadraticCurveTo(312, 434, 306, 430);
    ctx.stroke();
  }),
  diff('blossom-branch', 'the blossoms on the high branch', 150, 118, 26, (ctx, variant) => {
    if (variant === 1) return;
    circle(ctx, 150, 112, 20, '#f2a0c0');
    circle(ctx, 162, 122, 14, '#f2a0c0');
    circle(ctx, 140, 124, 13, '#f7c0d4');
    circle(ctx, 148, 106, 8, '#f7c0d4');
  }),
  diff('stone-lantern', 'the light in the stone lantern', 482, 315, 22, (ctx, variant) => {
    if (variant === 0) {
      glow(ctx, 482, 315, 34, 'rgba(255, 200, 90, 0.5)');
      rr(ctx, 472, 306, 20, 18, 3, '#ffd94d');
    } else {
      rr(ctx, 472, 306, 20, 18, 3, '#3a3230');
    }
  }),
  diff('frog', 'the frog on the lily pad', 210, 436, 20, (ctx, variant) => {
    if (variant === 1) return;
    ellipse(ctx, 210, 436, 14, 10, '#5cb85c');
    circle(ctx, 202, 426, 6, '#5cb85c');
    circle(ctx, 218, 426, 6, '#5cb85c');
    circle(ctx, 202, 425, 2, '#2c2438');
    circle(ctx, 218, 425, 2, '#2c2438');
  }),
  diff('bridge-lantern', 'the lantern under the bridge', 300, 372, 20, (ctx, variant) => {
    if (variant === 1) return;
    ctx.strokeStyle = '#2c2438';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(300, 348);
    ctx.lineTo(300, 360);
    ctx.stroke();
    lantern(ctx, 300, 372, 11, '#e2725b', true);
  }),
  diff('firefly', 'the firefly by the tree', 500, 130, 18, (ctx, variant) => {
    if (variant === 1) return;
    glow(ctx, 500, 130, 22, 'rgba(255, 240, 140, 0.6)');
    circle(ctx, 500, 130, 4, '#fff3a0');
  }),
  diff('flower-colour', 'the flower in the flower bed', 470, 448, 20, (ctx, variant) => {
    const colour = variant === 0 ? '#e2725b' : '#f2c94c';
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      circle(ctx, 470 + Math.cos(a) * 7, 448 + Math.sin(a) * 7, 5.5, colour);
    }
    circle(ctx, 470, 448, 4.5, '#ffd94d');
  }),
];

// ---------------------------------------------------------------------------
// Scene 3 — Quiet Harbour at Dusk
// ---------------------------------------------------------------------------
function harbourSky(ctx) {
  skyGradient(ctx, [[0, '#2c3e6b'], [0.55, '#8a5a7a'], [1, '#e07856']]);
  // Low sun, half-sunk.
  glow(ctx, 470, 250, 70, 'rgba(255, 180, 100, 0.4)');
  circle(ctx, 470, 252, 30, '#ffd98a');
  ctx.fillStyle = '#e07856';
  ctx.fillRect(440, 252, 60, 30);
}

function harbourSea(ctx) {
  // Sea.
  ctx.fillStyle = '#274b63';
  ctx.fillRect(0, 282, W, 218);
  ctx.fillStyle = '#2f5a75';
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const x = 20 + col * 100 + (row % 2) * 50;
      const y = 306 + row * 40;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 14, y - 5, x + 28, y);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  // Sun path on the water.
  ctx.fillStyle = 'rgba(255, 200, 120, 0.28)';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(440 + i * 4, 290 + i * 38, 60 - i * 8, 8);
  }
}

function harbourLighthouse(ctx) {
  // Lighthouse on its rocks, left.
  ctx.fillStyle = '#5d5a55';
  poly(ctx, [[60, 470], [100, 380], [160, 380], [200, 470]], '#5d5a55');
  ctx.fillStyle = '#f5efe3';
  ctx.beginPath();
  ctx.moveTo(96, 380);
  ctx.lineTo(164, 380);
  ctx.lineTo(152, 190);
  ctx.lineTo(108, 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e2725b';
  ctx.beginPath();
  ctx.moveTo(102, 330);
  ctx.lineTo(158, 330);
  ctx.lineTo(155, 292);
  ctx.lineTo(105, 292);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e2725b';
  ctx.beginPath();
  ctx.moveTo(106, 236);
  ctx.lineTo(154, 236);
  ctx.lineTo(152, 200);
  ctx.lineTo(108, 200);
  ctx.closePath();
  ctx.fill();
  // Lamp room.
  rr(ctx, 104, 168, 52, 24, 4, '#2c2438');
  poly(ctx, [[100, 168], [160, 168], [130, 146]], '#e2725b');
  circle(ctx, 130, 142, 4, '#f2c94c');
}

function harbourPier(ctx) {
  // Wooden pier, right.
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(380, 400, 200, 16);
  ctx.fillStyle = '#8a5a2b';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(384 + i * 40, 400, 34, 16);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(392, 416, 12, 54);
  ctx.fillRect(552, 416, 12, 54);
}

function harbourBoats(ctx) {
  // Sailboat, mid-water.
  ctx.fillStyle = '#f5efe3';
  poly(ctx, [[292, 372], [292, 300], [336, 372]], '#f5efe3');
  poly(ctx, [[286, 372], [286, 318], [252, 372]], '#e8dcc8');
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(290, 296);
  ctx.lineTo(290, 376);
  ctx.stroke();
  rr(ctx, 246, 372, 104, 16, 6, '#8a5a2b');
  // Rowboat, right.
  ellipse(ctx, 486, 436, 42, 12, '#7a5233');
  ellipse(ctx, 486, 432, 36, 9, '#8a5a2b');
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(470, 432);
  ctx.lineTo(502, 432);
  ctx.stroke();
}

const HARBOUR_LAYERS = [harbourSky, harbourSea, harbourLighthouse, harbourPier, harbourBoats];

const HARBOUR_DIFFS = [
  diff('beam', 'the lighthouse beam', 210, 170, 28, (ctx, variant) => {
    if (variant === 1) return;
    const g = ctx.createLinearGradient(156, 180, 330, 150);
    g.addColorStop(0, 'rgba(255, 240, 160, 0.55)');
    g.addColorStop(1, 'rgba(255, 240, 160, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(156, 172);
    ctx.lineTo(330, 132);
    ctx.lineTo(330, 196);
    ctx.lineTo(156, 188);
    ctx.closePath();
    ctx.fill();
    glow(ctx, 130, 180, 30, 'rgba(255, 240, 160, 0.5)');
  }),
  diff('gulls', 'the gulls in the sky', 420, 92, 24, (ctx, variant) => {
    gull(ctx, 380, 88, 12);
    gull(ctx, 420, 104, 12);
    if (variant === 0) gull(ctx, 452, 80, 12);
  }),
  diff('flag', 'the flag on the sailboat', 300, 296, 20, (ctx, variant) => {
    poly(ctx, [[290, 296], [290, 314], [314, 305]], variant === 0 ? '#e2725b' : '#4f8ef7');
  }),
  diff('crate', 'the crate on the pier', 522, 388, 24, (ctx, variant) => {
    if (variant === 1) return;
    rr(ctx, 500, 366, 44, 34, 4, '#a9713f');
    ctx.strokeStyle = '#7a5233';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(500, 383); ctx.lineTo(544, 383);
    ctx.moveTo(522, 366); ctx.lineTo(522, 400);
    ctx.stroke();
  }),
  diff('anchor', 'the anchor on the rowboat', 486, 452, 20, (ctx, variant) => {
    if (variant === 1) return;
    ctx.strokeStyle = '#2c2438';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(486, 452, 8, 0, Math.PI, false);
    ctx.moveTo(486, 444);
    ctx.lineTo(486, 462);
    ctx.moveTo(478, 448);
    ctx.lineTo(494, 448);
    ctx.stroke();
  }),
  diff('window', 'the lighthouse window', 130, 262, 18, (ctx, variant) => {
    rr(ctx, 122, 252, 16, 20, 6, variant === 0 ? '#ffd94d' : '#2c2438');
    if (variant === 0) glow(ctx, 130, 262, 22, 'rgba(255, 217, 77, 0.4)');
  }),
  diff('buoy', 'the buoy in the water', 250, 460, 20, (ctx, variant) => {
    ellipse(ctx, 250, 462, 16, 8, variant === 0 ? '#e2725b' : '#43b581');
    poly(ctx, [[246, 454], [254, 454], [250, 442]], variant === 0 ? '#e2725b' : '#43b581');
    circle(ctx, 250, 440, 3, '#f2c94c');
  }),
];

// ---------------------------------------------------------------------------
// Scene 4 — Starlight Library (new in round 2, 16 Dec 2026)
// ---------------------------------------------------------------------------
function libraryWall(ctx) {
  // Plum wall above, wooden floor below, dark baseboard between them.
  const g = ctx.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, '#2c2140');
  g.addColorStop(1, '#4a2f52');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 360);
  ctx.fillStyle = '#241a30';
  ctx.fillRect(0, 352, W, 10);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, 362, W, 138);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 2;
  for (const y of [392, 422, 452, 482]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
}

function libraryWindow(ctx) {
  // Tall window on the night sky, between the two bookshelves.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(226, 56, 148, 158);
  ctx.fillStyle = '#1c2440';
  ctx.fillRect(236, 66, 128, 138);
  // Fixed stars; the moon itself is a difference, drawn by it.
  ctx.fillStyle = '#f5efe3';
  for (const [x, y, r] of [[258, 88, 2], [338, 84, 1.6], [350, 150, 2], [250, 160, 1.6], [312, 182, 2], [276, 108, 1.4]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sill.
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(220, 214, 160, 10);
}

function libraryShelves(ctx) {
  bookshelf(ctx, 36, 56, 174, 284);
  bookshelf(ctx, 390, 56, 174, 284);
}

function libraryDesk(ctx) {
  // Reading desk with a drawer front and two legs.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(180, 320, 240, 14);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(188, 334, 224, 52);
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(192, 386, 12, 34);
  ctx.fillRect(396, 386, 12, 34);
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.arc(300, 360, 4, 0, Math.PI * 2);
  ctx.fill();
  // Teacup, steaming, left of centre.
  ellipse(ctx, 300, 312, 12, 6, '#f5efe3');
  ctx.strokeStyle = '#f5efe3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(313, 308, 5, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(245, 239, 227, 0.6)';
  ctx.beginPath();
  ctx.moveTo(296, 300);
  ctx.quadraticCurveTo(292, 292, 296, 286);
  ctx.moveTo(304, 300);
  ctx.quadraticCurveTo(308, 292, 304, 286);
  ctx.stroke();
  // A second, unlit candle on the right; the lit one is a difference.
  candle(ctx, 335, 300, false);
}

const LIBRARY_LAYERS = [libraryWall, libraryWindow, libraryShelves, libraryDesk];

const LIBRARY_DIFFS = [
  diff('owl', 'the owl on the bookshelf', 120, 76, 24, (ctx, variant) => {
    if (variant === 1) return;
    owl(ctx, 120, 76, 15);
  }),
  diff('library-moon', 'the moon in the window', 300, 120, 26, (ctx, variant) => {
    moon(ctx, 300, 120, 24, variant, '#1c2440');
  }),
  diff('book-colour', 'the tall book on the shelf', 466, 200, 22, (ctx, variant) => {
    // One spine on the right shelf, repainted in its own colour.
    rr(ctx, 457, 162, 19, 70, 2, variant === 0 ? '#a34d3f' : '#4d7a5a');
    ctx.fillStyle = 'rgba(245, 239, 227, 0.85)';
    ctx.fillRect(457, 167, 19, 2);
  }),
  diff('candle-flame', 'the candle flame', 225, 298, 20, (ctx, variant) => {
    candle(ctx, 225, 298, variant === 0);
  }),
  diff('scroll', 'the scroll on the desk', 380, 314, 22, (ctx, variant) => {
    if (variant === 1) return;
    // A rolled parchment, lying on the desk.
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(356, 304, 48, 16);
    circle(ctx, 356, 312, 8, '#d8c8a8');
    circle(ctx, 404, 312, 8, '#d8c8a8');
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(364, 309);
    ctx.lineTo(396, 309);
    ctx.moveTo(364, 315);
    ctx.lineTo(392, 315);
    ctx.stroke();
  }),
  diff('book-stack', 'the stack of books', 258, 330, 34, (ctx, variant) => {
    // Three books on the desk — or four.
    bookStack(ctx, 258, 344, variant === 0 ? 3 : 4);
  }),
  diff('rug-stripe', 'the stripe on the rug', 300, 452, 24, (ctx, variant) => {
    rug(ctx, 300, 452, 150, 34, variant === 0 ? '#f2c94c' : '#7ee0ff');
  }),
];

// ---------------------------------------------------------------------------
// Scene 5 — Moonlit Canal (new in round 2, 16 Dec 2026)
// ---------------------------------------------------------------------------
function canalSky(ctx) {
  skyGradient(ctx, [[0, '#16213a'], [0.55, '#3a3a6e'], [1, '#8a6a9a']]);
  // Fixed stars; the moon itself is a difference, drawn by it.
  ctx.fillStyle = '#f5efe3';
  for (const [x, y, r] of [[60, 60, 2], [150, 40, 1.6], [420, 60, 2], [520, 150, 2], [470, 190, 1.6], [350, 50, 1.4], [200, 100, 1.8]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Quays on both banks.
  ctx.fillStyle = '#4a3a52';
  ctx.fillRect(0, 330, 200, 170);
  ctx.fillRect(400, 330, 200, 170);
  ctx.fillStyle = '#5d4a63';
  ctx.fillRect(0, 330, 200, 10);
  ctx.fillRect(400, 330, 200, 10);
}

function canalHouses(ctx) {
  // Houses along the left bank and the right bank.
  house(ctx, 24, 120, 120, 210, '#6b4a5a', '#4a2f42');
  house(ctx, 156, 170, 44, 160, '#5a4a6b', '#3a2f4d');
  house(ctx, 420, 110, 130, 220, '#4a5a6b', '#2f3a4d');
  house(ctx, 540, 180, 60, 150, '#6b5a4a', '#4a3a2f');
  // Doors on the quays.
  ctx.fillStyle = '#3a2a22';
  ctx.fillRect(70, 270, 30, 60);
  ctx.fillRect(470, 270, 30, 60);
}

function canalWater(ctx) {
  // The canal itself, running down the middle of the picture.
  ctx.fillStyle = '#274b63';
  ctx.fillRect(200, 0, 200, 500);
  ctx.fillStyle = '#2f5a75';
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const x = 220 + col * 62 + (row % 2) * 30;
      const y = 40 + row * 58;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 12, y - 4, x + 24, y);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  // Moonlight on the water.
  ctx.fillStyle = 'rgba(255, 220, 140, 0.16)';
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(288 + (i % 2) * 8, 60 + i * 70, 24 - (i % 2) * 8, 7);
  }
}

function canalBridge(ctx) {
  // An arched stone bridge across the canal.
  ctx.fillStyle = '#8a7f6e';
  ctx.beginPath();
  ctx.moveTo(180, 300);
  ctx.quadraticCurveTo(300, 190, 420, 300);
  ctx.lineTo(420, 330);
  ctx.quadraticCurveTo(300, 224, 180, 330);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6e6355';
  ctx.lineWidth = 3;
  for (const x of [230, 270, 310, 350]) {
    ctx.beginPath();
    ctx.moveTo(x, 246 + Math.abs(x - 300) * 0.32);
    ctx.lineTo(x, 296);
    ctx.stroke();
  }
  // The deck, following the arch: a thick curved stroke along its top.
  ctx.strokeStyle = '#9a938a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(180, 300);
  ctx.quadraticCurveTo(300, 190, 420, 300);
  ctx.stroke();
}

function canalStrings(ctx) {
  // Strings of paper lanterns across the canal, above the bridge.
  for (const y of [84, 138]) {
    ctx.strokeStyle = '#2c2438';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(200, y - 24);
    ctx.quadraticCurveTo(300, y + 18, 400, y - 24);
    ctx.stroke();
  }
  lantern(ctx, 240, 96, 12, '#e2725b', true);
  lantern(ctx, 360, 96, 12, '#e2725b', true);
  lantern(ctx, 300, 150, 12, '#e2725b', true);
}

const CANAL_LAYERS = [canalSky, canalWater, canalHouses, canalBridge, canalStrings];

const CANAL_DIFFS = [
  diff('canal-moon', 'the moon over the canal', 500, 90, 24, (ctx, variant) => {
    moon(ctx, 500, 90, 22, variant, '#3a3a6e');
  }),
  diff('canal-window', 'the window in the left house', 100, 150, 20, (ctx, variant) => {
    // One window on the left bank: lit, or dark.
    litWindow(ctx, 88, 138, 24, 28, variant === 0);
  }),
  diff('canal-flag', 'the flag on the bridge', 250, 222, 18, (ctx, variant) => {
    // A flag on a pole planted in the bridge deck.
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(250, 214);
    ctx.lineTo(250, 254);
    ctx.stroke();
    poly(ctx, [[250, 214], [250, 232], [272, 223]], variant === 0 ? '#e2725b' : '#4f8ef7');
  }),
  diff('canal-lantern', 'the lantern on the bridge', 300, 232, 20, (ctx, variant) => {
    lantern(ctx, 300, 232, 14, variant === 0 ? '#e2725b' : '#43b581', true);
  }),
  diff('canal-cat', 'the cat on the bridge', 360, 248, 22, (ctx, variant) => {
    if (variant === 1) return;
    // A dark cat sitting on the deck, tail curled.
    ellipse(ctx, 360, 248, 18, 12, '#2c2438');
    circle(ctx, 370, 234, 9, '#2c2438');
    poly(ctx, [[364, 228], [367, 218], [371, 227]], '#2c2438');
    poly(ctx, [[372, 227], [377, 218], [379, 228]], '#2c2438');
    ctx.strokeStyle = '#2c2438';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(344, 252);
    ctx.quadraticCurveTo(336, 242, 342, 232);
    ctx.stroke();
  }),
  diff('canal-boat', 'the boat on the water', 300, 385, 26, (ctx, variant) => {
    if (variant === 1) return;
    boat(ctx, 300, 385, 22);
  }),
  diff('canal-fish', 'the fish in the water', 340, 420, 18, (ctx, variant) => {
    if (variant === 1) return;
    // A fish leaping clear of the water, tail first.
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(340, 428, 16, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ellipse(ctx, 340, 414, 14, 6, '#c9d6dd');
    poly(ctx, [[352, 414], [362, 408], [362, 420]], '#c9d6dd');
    circle(ctx, 330, 412, 1.8, '#2c2438');
  }),
];

export const SCENES = [
  defineScene({ id: 'market', name: 'Evening Market', subtitle: 'Stalls, lanterns and a cat that may or may not be there.', layers: MARKET_LAYERS, differences: MARKET_DIFFS }),
  defineScene({ id: 'garden', name: 'Lantern Garden', subtitle: 'Koi, blossom and fireflies — seven small changes.', layers: GARDEN_LAYERS, differences: GARDEN_DIFFS }),
  defineScene({ id: 'harbour', name: 'Quiet Harbour', subtitle: 'Boats, a lighthouse and gulls at dusk.', layers: HARBOUR_LAYERS, differences: HARBOUR_DIFFS }),
  defineScene({ id: 'library', name: 'Starlight Library', subtitle: 'Books, candles and an owl that may or may not be watching.', layers: LIBRARY_LAYERS, differences: LIBRARY_DIFFS }),
  defineScene({ id: 'canal', name: 'Moonlit Canal', subtitle: 'A canal, a bridge and seven small changes.', layers: CANAL_LAYERS, differences: CANAL_DIFFS }),
];
