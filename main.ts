// Lanternlight — Spot the Difference: entry program for the make.fun
// "Make the best spot the difference game" bounty.
// Node.js 22+, standard library only. Run with: node main.ts
//
// The playable game is the static site in game/ (offline, no network).
// This program hands it in: it checks the entry against the bounty's
// caps, copies game/ and screenshots/ from beside this file into
// /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from the kit's vendored
// library, vendor/makefun-game.ts. It writes the same bytes on every
// run, so the grader's two runs agree.
//
// Check locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the bounty scores by: the text budget shapes the dossier, the
// rest refuse an entry the scorer would refuse.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

/** Walk a directory and count its files and bytes, for the caps check. */
function inventory(dir: string): { files: number; bytes: number; paths: string[] } {
  let files = 0;
  let bytes = 0;
  const paths: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = inventory(full);
      files += sub.files;
      bytes += sub.bytes;
      paths.push(...sub.paths);
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(full).size;
      paths.push(full);
    }
  }
  return { files, bytes, paths };
}

/** Refuse an entry the scorer would refuse, before writing anything. */
function checkEntry(): void {
  if (!existsSync(join(here, 'game', 'index.html'))) {
    fail('game/index.html is missing — the playable game is not here.');
  }
  if (statSync(join(here, 'game', 'index.html')).size > 1048576) {
    fail('game/index.html is over the 1 MiB cap the scorer allows.');
  }
  if (!existsSync(join(here, 'screenshots'))) {
    fail('screenshots/ is missing — the entry needs 3 or 4 screenshots.');
  }
  const game = inventory(join(here, 'game'));
  if (game.files > caps.game_max_files) {
    fail(`game/ has ${game.files} files, over the cap of ${caps.game_max_files}.`);
  }
  if (game.bytes > caps.game_max_bytes) {
    fail(`game/ is ${game.bytes} bytes, over the cap of ${caps.game_max_bytes}.`);
  }
  for (const path of game.paths) {
    if (path.length > caps.game_path_max_bytes) {
      fail(`game path too long (${path.length} bytes): ${path}`);
    }
  }
  const shots = inventory(join(here, 'screenshots'));
  if (shots.files < 3 || shots.files > caps.screenshots.max) {
    fail(`screenshots/ has ${shots.files} files, need 3 or 4.`);
  }
  for (const path of shots.paths) {
    if (statSync(path).size > caps.screenshots.max_bytes) {
      fail(`screenshot over the ${caps.screenshots.max_bytes}-byte cap: ${path}`);
    }
  }
  console.log(`  game/: ${game.files} files, ${game.bytes} bytes`);
  console.log(`  screenshots/: ${shots.files} files, ${shots.bytes} bytes`);
  // A per-file inventory, so a look at the log shows what was handed in.
  for (const path of [...game.paths].sort()) {
    console.log(`    game/${path.slice(join(here, 'game').length + 1)} — ${statSync(path).size} bytes`);
  }
  for (const path of [...shots.paths].sort()) {
    console.log(`    screenshots/${path.slice(join(here, 'screenshots').length + 1)} — ${statSync(path).size} bytes`);
  }
}

checkEntry();

// A clean output, so a second run writes exactly what the first wrote.
mkdirSync(out, { recursive: true });
for (const name of ['game', 'screenshots', 'dossier.json']) {
  rmSync(join(out, name), { recursive: true, force: true });
}
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

let dossier: Uint8Array;
try {
  dossier = buildDossier(out, caps);
} catch (err) {
  if (err instanceof DossierError) {
    fail(`no dossier.json written: buildDossier refuses this entry: ${err.message}`);
  }
  throw err;
}
writeFileSync(join(out, 'dossier.json'), dossier);

// --verify: build the dossier a second time and compare the bytes,
// the way the grader's two runs must agree.
if (process.argv.includes('--verify')) {
  const again = buildDossier(out, caps);
  if (again.length !== dossier.length || !again.every((byte, i) => byte === dossier[i])) {
    fail('dossier is not reproducible: two builds differ.');
  }
  console.log('  verify: a second build writes byte-identical dossier.json');
}

console.log('Lanternlight — Spot the Difference — handed in.');
console.log(`  game/ and screenshots/ copied to ${out}`);
console.log(`  dossier.json written (${dossier.length} bytes)`);
console.log('Play it: open game/index.html in a desktop browser (works fully offline).');
console.log('Click a difference on either picture, or use the arrow keys and Enter.');
