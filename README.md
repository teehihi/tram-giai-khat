# Trạm Giải Khát

A Vietnamese-first match-3 campaign at a Sài Gòn street drinks cart. The production game is one HTML file with its artwork, fonts, logic and synthesized sound embedded. The seafoam 2.1 migration fixture is preserved in `baseline/seafoam-v2.1/`.

## Play

Choose **Vào ca** for the first order, **Chơi tiếp** to return to your current shift, or **Chọn màn** to open the order book. Drag or swipe one square, or select two neighbors. Match at least three identical ingredients. Invalid moves return both tiles and keep the turn. Ingredients on the order slip fly into the glass. Serve the full order before running out of moves.

The first moves have two highlighted cells, a directional arrow and a hand. Choose **Bỏ qua** to hide subsequent lessons. The book button can re-enable guidance or start an isolated practice run. Leaving practice restores the original run. Arrow keys move the board focus, Enter or Space selects a tile, and Escape clears the selection. The book also controls reduced motion. The speaker toggles sound.

| Shift | Order | Guided play | Move limit | Moves remaining for 2 / 3 stars |
| --- | --- | --- | ---: | --- |
| 01 | Đá chanh | Make a three-lime match | 12 | 3 / 6 |
| 02 | Dâu sữa đá | Make a straw with a four-match | 14 | 4 / 7 |
| 03 | Sinh tố xoài | Make a straw, then swap it with the waiting shaker | 15 | 4 / 8 |
| 04 | Khoai môn sữa | Make syrup with a five-match | 16 | 4 / 8 |
| 05 | Dâu xoài dầm | Make a shaker with intersecting runs | 17 | 5 / 9 |
| 06 | Trái cây tô | Make a tool and a cascade | 18 | 5 / 9 |

Completing an order earns one star and unlocks the next shift. All unlocked orders can be replayed. The best remaining-move result determines the stars on each order card. A loss or practice session preserves that best result. Each shift remembers its own move history. If browser storage is blocked, the campaign remains playable in memory until the document is closed or reloaded. Private browsing and separate HTML files or web origins may have separate saves.

## Drink tools

A straight four makes an **Ống hút**, which collects a full row or column when matched again. A T or L makes a **Bình lắc**, which swirls up its 3 × 3 neighborhood. A straight five or longer makes **Si-rô**, which collects the ingredient it is swapped with. A tool keeps a small ingredient marker for matching.

| Adjacent tool swap | Collection |
| --- | --- |
| Two straws | One row and one column through the starting cell |
| Straw + shaker | Three rows and three columns through the starting cell, clipped to the tray |
| Two shakers | 5 × 5 around the starting cell |
| Syrup + straw | The full straw-oriented line through every tile of the partner's ingredient |
| Syrup + shaker | A 3 × 3 neighborhood at every tile of the partner's ingredient |
| Two syrups | The entire tray |

A wave collects each position once. Other tools caught in the collection activate once. Gravity and refills settle before evaluating the order. A deadlocked board automatically reshuffles.

## Run and verify

Use Node 20+ and Python 3. The JavaScript build has no third-party dependencies.

```sh
npm test
npm run build
npm start
```

Open http://localhost:3000 or open `dist/index.html` directly in a browser that supports local HTML. For the browser suite, install Python Playwright and Chromium, then run the following commands. The suite also accepts a `CHROMIUM_PATH` executable.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
npm run test:browser
```

The engine suite has 35 deterministic tests, covering adjacent swaps, 256 opening boards, invalid-move rollback, intersection merging, tool creation and combinations, unique collections, cascade scoring, clipped edge effects, gravity, reshuffle, last-move wins, losses, star boundaries, save migration and six playable routes.

Chromium 151.0.7922.34 completed all six shifts on a 1440 × 900 desktop with mouse input and on a 390 × 844 emulated phone using taps and swipes. The phone ran the packaged HTML with network access disabled. The suite checked the order totals and glass fill after every move, ingredient flights, reduced motion, tutorial skip/practice, a 33-cell straw/shaker combination, star thresholds on receipts, unlocks and reload, campaign completion, loss after 12 turns, 49-tile retry and keyboard play. It also played a real 2.1 save, migrated the in-progress second shift, and completed an order with storage access blocked. The winning routes took 3, 8, 9, 4, 9 and 9 moves and earned 3, 2, 2, 3, 2 and 3 stars. Screens in `captures/campaign-*.png` come from that run. Managed Chromium blocks direct file-URL navigation on the test machine, so the offline test supplied the production HTML bytes as the initial document.

Shift 02 has a new deterministic seed and shift 03 starts with one shaker for its two-step tutorial. Old 2.1 move histories replay from their original boards. All six drink orders, goals and move budgets are retained.

The cart, streetscape, customer, ingredient and tool sprites are original SVG or CSS artwork. Barlow and Barlow Condensed ship with their SIL Open Font Licenses in `assets/fonts/`.

### Sound and rating feedback

Matching plays the sound of ice touching glass, while a shaker or a combination
adds recorded cocktail-shaker foley. A fresh three-star result awards staggered
stars and its own original chime. The full-screen result uses a saturated enamel backdrop, animated medals and one primary action. Campaign notes stay out of the victory layout. Reduced motion shows stars immediately;
mute silences both the foley and chimes. The production HTML embeds the recordings
for offline play. See [sound credits](assets/sfx/CREDITS.md).

### VFX pass

The tray is a darker, cool-toned surface so the saturated ingredient silhouettes
remain readable. A basic match has a compact squash/pop, trails show collected
ingredients, and cascades have a brief chain count. Tool combos draw their
actual lanes or a localized ripple without blocking the game board. Results occupy a separate full-screen serving view. Three stars stamp in time with the chime; the next order shows its recipe and shift time and can be opened immediately. Reduced
motion skips the visual flourishes and supported devices may provide a short
combination-only haptic when reduced motion is off.

The board and gameplay navigation are hidden while the separate result view is open. Bonus animation never blocks navigation. See the portrait regression tests in tests/browser.py.

The end-of-order reveal runs for at most 1.61 seconds. Stars land 235 ms apart
with rising notes and light haptics where supported. The counter shows the real
campaign best-star total (maximum 18) and never rewards the same star twice.
Tap the ticket or the skip button to finish the reveal immediately; the next
order is always available. There are no ads or purchasable rewards.

### Result artwork

The completed lime order uses an original OpenAI ImageGen scene of the glass and its counter, bundled as WebP. The board and other orders retain their existing illustrations.

On a fresh win, the scene settles in, medals land left, right, then higher in the center, where the third medal emits a brief gold ring. The next action stays available; reduced motion shows the final state immediately.

The tighter win uses distinct star hits 155 ms apart, a gain-limited low-end accent on the third star, and a 250 ms scene kick that never moves the controls. Play has separate swipe, reject, match, landing, stripe/syrup, and shaker sounds with pitched combo layers.

A distinct short synthesized jingle plays after the last star on a newly won shift. The speaker toggle also mutes this jingle; returning to a finished result does not replay it.
