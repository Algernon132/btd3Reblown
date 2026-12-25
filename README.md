# Bloons TD 3 Reblown

A browser port of Bloons Tower Defense 3, with refresh-rate-independent rendering, fast-forward, auto-start, Strongest targeting and optional experimental towers.

## Run locally

From the repository root, run `python3 -m http.server 3000` and open [localhost:3000](http://localhost:3000). The site works directly on static hosting such as GitHub Pages. The scripts, artwork and data load from relative paths. Serve the repository over HTTP so the browser can fetch the assets.

For an offline copy, run `python3 build.py`, then open `dist/Bloons-TD-3.html` directly. The builder uses only the Python standard library. Its output is ignored by Git. Use a current browser with Canvas 2D and Web Audio. The offline copy also needs DecompressionStream.

## Touch controls

Phones and tablets automatically get a touch layout. In portrait, the controls sit below the map. In landscape, they sit beside it. You can rotate during a round.

1. Pick an item in the shop. Tap the map or drag to adjust the preview. Lift your finger to check the position. Tap **Place** to pay or **Cancel** to keep your cash.
2. Tap a placed tower for upgrades, target priority and selling. **Shop** closes the tower panel.
3. The bottom row controls speed, auto-start and the next round. Pause, sound, home and fullscreen (when supported) are at the top. With a Gatling Gunner on Cursor, drag across the board to aim.

## Play

Pick a track and difficulty, choose a tower and place it beside the road. Spikes, glue and pineapples go on the road. Select an existing tower to change targeting, upgrade or sell. Start each round when ready. Finish round 50 to earn a medal and continue into Freeplay. Medals and sound settings use local storage where available. Browsers handle storage for local files differently.

For towers that aim at individual bloons, use the blue button beside Sell to cycle through **First**, **Last** and **Strongest**. Strongest picks the highest-ranked eligible bloon within range. For equal ranks it picks the one closest to the exit. It skips targets the tower cannot affect. Tack Shooter, Ice Ball and Monkey Beacon cover an area and have no priority control.

The two buttons above Start Round control game speed and auto-start. Each new game starts at 1× with auto-start off. The double arrow cycles through 1×, 2× and 3×. Auto ON starts the next round after two seconds, including round 1 if enabled before play. Press Space or click the countdown to start immediately. Turn Auto off to cancel the countdown. Pausing freezes it. Victory waits for your Freeplay choice.

| Key | Action |
| --- | --- |
| 1–8 on the menu | Choose a track |
| 1–3 on the difficulty screen | Easy, Medium or Hard |
| E on either selection screen | Toggle experimental towers |
| Q, W, E, R in experimental games | Select Glue Gunner, Wizard, Gatling Gunner or Sun Monkey |
| 1–9 in play | Select a shop item in reading order |
| Space | Start a round or pause and resume |
| S | Cycle game speed through 1×, 2× and 3× |
| A | Toggle automatic round starts |
| P | Pause or resume |
| Esc | Cancel a selection or go back |
| Right click | Cancel placement |
| I | Show or hide the rendered FPS counter |
| M | Toggle sound |
| F | Toggle fullscreen where supported |

## Experimental towers

Turn on **Experimental towers** below the tracks or difficulties before starting a new game. The setting starts off and is saved locally where available. Experimental games have a separate medal record. The original twelve shop items stay in order above the new gold row. Each new tower has two paths of two paid upgrades, and you can buy both paths in full.

| Key | Tower | Base cost | Attack and upgrades |
| --- | --- | ---: | --- |
| Q | Glue Gunner | $425 | Slows bloons. Acid Glue adds damage and Splatter coats groups. Blimps resist glue. |
| W | Wizard | $750 | Magic jumps between targets, including lead and frozen bloons. Upgrade chain length, range and casting speed. |
| E | Gatling Gunner | $1,250 | Fires a stream of darts. Select the tower and tap **Cursor OFF** to enable manual aim. Move the mouse or drag the crosshair on the field. Tap **Cursor ON** to restore the previous automatic priority. Upgrade piercing, rate of fire and the number of barrels. |
| R | Sun Monkey | $4,000 | An original tower with two seeking rays. Buy splash damage, armor damage, longer range and four rays. It upgrades through purchases without hero levels. |

Base prices scale with difficulty and round to the nearest $5. Sun Monkey costs $12,400 with both paths fully upgraded before difficulty scaling. The new tower artwork, stats and upgrade paths were designed for this port. Balance is experimental.

## Timing and fidelity

Every browser animation callback draws the scene. The display, browser, device and workload determine the maximum rate. The simulation uses 25 ms steps of game time. Fast-forward increases the number of steps per real second while leaving rendering and the auto-start countdown independent. Sprite transforms interpolate between the last two steps. Hidden tabs pause active rounds, and stalls longer than 250 ms discard excess catch-up time.

The game logic, wave tables, paths, vector artwork and effects were adapted from the supplied SWF. Track textures use the original hard-light and multiply blend modes where applicable. Experimental upgrades share the original cards, fonts and price states. The menu, controls, HUD and result screens were rebuilt for the web. The legacy loader, intro and promotional links are omitted. Canvas rendering and collision timing can differ slightly from Flash. The original wave data supplies 50 campaign rounds and generates Freeplay through round 149. Game content belongs to its respective rights holders. Lilita One is included under the SIL Open Font License in FONT-LICENSE.txt.

## Where to make changes

| File | Responsibility |
| --- | --- |
| `index.html`, `src/style.css` | Page structure, script order, touch panel and responsive styling |
| `src/main.js` | Animation clock, screen changes, keyboard and pointer handling |
| `src/game/balance.js`, `upgrades.js` | Classic prices, range, difficulty, leak damage and upgrade effects |
| `src/game/waves.js` | The 50 campaign rounds as ordered groups of count and rank, then the Freeplay generator |
| `src/game/experimental.js` | Experimental stats, paths, targeting and attacks |
| `src/game/session.js`, `game.js` | Simulation steps, placement, purchases, round transitions and projectiles |
| `src/game/tower.js`, `bloon.js`, `bullet.js` | Individual entity behavior |
| `src/ui/` | Menus, drawing helpers, board, shop, touch controls and experimental artwork |
| `src/assets.js`, `src/sprites.js` | Asset loading, Flash-style timelines, interpolation and collision geometry |

The game uses plain deferred scripts in the order listed in `index.html`. The offline builder uses this same list. No package installation is required to play or build.

### Assets

`assets/manifest.json` lists the files to fetch. The supplied Flash artwork and animations retain their numeric symbol IDs. `assets/symbols.json` maps named symbols to those IDs.

- The JSON in `assets/graphics/` describes sprites, bounds and placement. The text catalogs group the original SVGs under symbol comments to reduce HTTP requests.
- `assets/paths/` holds the motion matrices for each path. The six values in a row are the Canvas 2D transform, with x and y last. Entries inherit the placement template unless a frame has an override.
- Large textures use ordered PNG byte parts in `assets/textures/`. Join them in manifest order to recover the original PNG. Split replacements at 300,000 bytes so each nonfinal part is divisible by three for base64 concatenation. Fonts and sound effects are stored separately.
- Keep large generated files and the original SWF out of commits. The tracked files are each under 350 KB.

## Tests

Run from the repository root.

- `node tests/test.cjs` runs the simulation without a browser. It covers all tracks, upgrade costs, targeting, experimental combat, selling, victory, defeat and Freeplay.
- `python3 tests/mobile.py` loads the multi-file site under a simulated repository path. It tests taps, drag placement, upgrades, rotation, combat and returning to the menu. Add `--captures dist/screenshots` to save screenshots.
- `python3 build.py` followed by `python3 tests/verify_browser.py` checks the offline build, including simulated 60, 120, 144 and 240 Hz refresh rates, 48 upgrade cards and round controls.

- `python3 tests/webkit.py` checks the site and offline build in mobile WebKit and simulates a failed sprite decode. Run `python3 build.py` first.

Browser tests use Python Playwright with Chromium and WebKit. They run locally without a separate server.
