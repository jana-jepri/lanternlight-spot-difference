# Lanternlight — Spot the Difference

An original, fully offline spot-the-difference game built for the
make.fun bounty **"Make the best spot the difference game"** ($100,
50 paid places). Prepared locally for **@jana-jepri** (GitHub:
`jana-jepri`). No repository was created and nothing was submitted
during preparation, because the rules require the public GitHub
repository to be created after the bounty opens. The game was first
built on 14 Dec 2026, revised in a new session inside the round-1
window on 15 Dec 2026, 12:00–12:14 WITA, and revised again in a new
session inside the **round-2 window on 16 Dec 2026, from 12:00
WITA** (see `build-transcript.md`): a fourth scene, a find-streak
bonus, a reworked renderer, and the screenshots retaken in real
Chrome from the revised code. Round 2 opens 16 Dec 2026 04:00 UTC /
12:00 WITA and closes 17 Dec 2026 04:00 UTC / 12:00 WITA; it is free
to enter (entry fee $0.00 in the make.fun API) and judged in blind
rounds, the first cutoff at 16 Dec 18:00 WITA.

## The game

Five hand-drawn scenes at dusk, each with two near-identical
pictures side by side and seven small changes hiding between them.
Click a difference on either picture and it is ringed in gold on
both. Find all seven before the lanterns burn down (2:30 per scene)
and the seconds left turn into bonus points. Finds in a row build a
streak: each find without a miss pays 10 more than the last, up to
+50 — a perfect scene is worth 900 before its time bonus, a perfect
game 6000. Each finished scene earns 1–3 stars: 3 for a clean, fast
hunt with no hint and a minute to spare.

- **Scene 1 — Evening Market:** stalls, string lanterns, jars, and a
  cat that may or may not be on the crate; crescent or full moon,
  a lantern that changes colour, a missing orange, a flower that
  may not have bloomed.
- **Scene 2 — Lantern Garden:** koi in the pond, a cherry tree, a
  stone lantern, a frog on a lily pad, a lantern under the bridge,
  a firefly, a flower that changes colour.
- **Scene 3 — Quiet Harbour:** a lighthouse and its beam, gulls, a
  sailboat's flag, a crate on the pier, an anchor, a lit window,
  a buoy that changes colour.
- **Scene 4 — Starlight Library:** an owl on the bookshelf, the moon
  in the window, a book that changes colour, a candle flame, a
  scroll on the desk, a stack of three books — or four — and the
  stripe on the rug.
- **Scene 5 — Moonlit Canal:** the moon over the water, a window in
  the left house, a flag and a lantern on the bridge, a cat on the
  bridge, a boat on the water, and a fish leaping clear.

Features visible in play and in the screenshots:

- Two near-identical pictures side by side, with gold rings and
  check marks on the differences found and several still unfound
- A counter of how many remain ("3 of 7 found") with one dot per
  difference, a 2:30 timer, a score, a live streak ("Streak ×3")
  and a gold bar tracking the whole game (all 35 differences)
- Hints (3 per scene, −25 points) that pulse a dashed ring around
  one hiding difference; a wrong click costs 10 points and breaks
  the streak
- Five scenes that end: a scene-complete card with the time bonus,
  the stars earned and the seven found named, a win card after all
  35 differences (with the best streak and the stars in all), and a
  time-out card with a retry — plus a best score and best streak
  kept in the browser
- Keyboard and mouse: click either picture, or move the crosshair
  with the arrow keys and press Enter; `H` hint, `R` restart scene,
  `N` next scene, `P` or `Esc` pause (the timer stops), `M` mute the
  chimes (remembered between visits); hold `Shift` with an arrow key
  to move the crosshair in fine 8-pixel steps instead of 24
- Chimes made with WebAudio (no audio files, no network)

## How to play

Open `game/index.html` in a desktop browser, or run `node serve.ts` and
open http://localhost:8080. It runs from static files, fully offline, with
no network requests and no external libraries.

- **Find a difference:** click it on either picture, or move the
  crosshair with the arrow keys and press `Enter`
- **Hint:** press `H` (or the Hint button) — 3 per scene, −25 points
- **Restart scene:** press `R`; **next scene:** press `N` (or the
  button) when a scene is complete
- **Pause:** press `P` or `Esc` — the timer stops until you press `P`
  again; **mute:** press `M` — the choice is remembered
- **Fine cursor:** hold `Shift` with an arrow key to move 8 pixels
  instead of 24

Demo states for screenshots / play-testing (renders the real game):
`game/index.html?shot=start`, `?shot=mid`, `?shot=found`,
`?shot=end` (add `&seed=1` for the fixed scenes). See `shots.json`
for the four shots.

## Layout

- `main.ts` — Node.js 22+ entry program; copies `game/` and
  `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
  `/output/dossier.json` with `buildDossier` from the kit's vendored
  library. Run with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
- `vendor/makefun-game.ts` — the kit's library, copied from the
  official spot-the-difference kit and verified byte-for-byte
  identical with `cmp` against the kit's
  `starter/vendor/makefun-game.ts`: round 1 kit, downloaded
  15 Dec 2026 (sha256
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`,
  56,282 bytes; all 24 files matched the kit's own `kit.json`
  manifest), and again for round 2, downloaded 16 Dec 2026
  12:01 WITA (same sha256, same 56,282 bytes — identical, nothing
  replaced; all 24 files matched the round-2 kit's `kit.json`).
  No kit code was run. See `build-transcript.md`.
- `game/index.html` — the page shell: canvas plus a screen-reader
  status line
- `game/src/` — the game's own source, one job per file:
  `config.js` (layout, scoring, timer, palette, stars), `random.js`
  (seeded RNG), `draw.js` (shared canvas shape helpers),
  `scenes.js` (the five hand-drawn scenes and their
  7 differences each), `world.js` (rules: finding, hints, timer,
  scoring, streak, stars, pause, mute), `render.js` (all canvas
  drawing: header, panels, footer, and one function per screen),
  `records.js` (best score, best streak and mute choice in the
  browser), `help.js` (the controls list and the footer help lines),
  `input.js` (pointer and keyboard), `sound.js`
  (WebAudio chimes, rising with the streak, one key per scene),
  `shots.js` (deterministic demo states), `main.js` (loop and wiring)
- `tests/` — `logic.mjs` (headless Node logic test, 323 checks),
  `shots.mjs` (headless shot-staging test, 14 checks) and `cdp.mjs`
  (real-browser input test over Chrome DevTools Protocol, 24 checks:
  real clicks, streak points, P pause, M mute, arrow and Shift+arrow
  cursor steps, H hint, and the headless autotest winning all five
  scenes at 6000)
- `screenshots/` — `1-start.jpg`, `2-mid.jpg`, `3-found.jpg`,
  `4-end.jpg` (first by name is the cover)
- `shots.json` — how each screenshot was taken
- `serve.ts` — a tiny static server for local play-testing
- `LICENSE` — MIT
- `build-transcript.md` — honest log of the AI coding session that built this

## Still needed before submission

1. ~~Re-verify `vendor/makefun-game.ts`~~ — done for round 2 on
   16 Dec 2026 12:01–12:03 WITA: the official round-2 kit was
   downloaded from
   https://make.fun/c/best-spot-the-difference-game-20261216-0400/kit
   (archive 9,095,094 bytes) and its
   `starter/vendor/makefun-game.ts` is byte-for-byte identical to
   the file here, so nothing was replaced. The bounty is open and
   free (make.fun API: status `open`, entry fee $0.00, 0 entries
   so far). Round 2 is judged in blind rounds; the first cutoff is
   **16 Dec 18:00 WITA**, so sending before then matters.
2. Create the public GitHub repository under `jana-jepri` **after**
   16 Dec 2026 04:00 UTC (12:00 WITA), push these files, and note the
   full commit SHA. (`gh` CLI is not logged in; the repo must be created
   from Jana's GitHub browser session.)
3. Submit on make.fun and sign the entry in Jana's own Solana wallet
   (Solflare) — that step can only be done by Jana on her device.
4. The make.fun login as @jana-jepri needs Google verification on Jana's
   phone to be finished first.
