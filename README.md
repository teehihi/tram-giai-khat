# Trạm Giải Khát · Saigon Sip & Swap

**Make the match. Fill the glass. Serve the next order.**

A Vietnamese-language match-3 game set at a Sài Gòn street drinks cart. Swap ingredients to finish six orders before your moves run out. Make straws, shakers, and syrup, then pair them for bigger clears.

**[▶ Play free in your browser on itch.io](https://teehihi.itch.io/saigon-sip-and-swap)** · Touch / mouse / keyboard · No download required

<p align="center">
  <img src="https://img.itch.zone/aW1hZ2UvNTUyNDY3NC8zMzMzNzc0MS5wbmc=/347x500/hqVvhv.png" alt="Portrait gameplay showing the match-3 ingredient board" width="240">
  <img src="https://img.itch.zone/aW1hZ2UvNTUyNDY3NC8zMzMzNzc0Mi5wbmc=/347x500/Zm8mWV.png" alt="Three-star lime drink result at the illustrated counter" width="240">
</p>

## Behind the counter

- **Six drinks, six shifts.** Start with đá chanh, then unlock new orders as you play.
- **Learn on the board.** A hand, two highlighted cells, and an arrow show the opening move. Skip the lesson or replay it from the help booklet without losing your current order.
- **Make a tool, then mix two together.** A match of four makes a straw, a T or L makes a shaker, and five in a line makes syrup. A straw plus a shaker sweeps three rows and three columns, clipped at the edges.
- **Leave moves on the receipt.** Complete the order for one star; save more moves for two or three. Retry unlocked shifts to improve your best result. Invalid swaps do not cost a move.

| Action | Control |
| --- | --- |
| Swap adjacent ingredients | Swipe, drag, or choose two neighbors |
| Move keyboard focus | Arrow keys |
| Select a tile | Enter or Space |
| Clear a selection | Escape |
| Sound and motion | Speaker toggle; reduced-motion option in the help booklet |

<details>
<summary>View all six orders and star thresholds</summary>

| Shift | Order | Move limit | Moves left for 2 / 3 stars |
| --- | --- | ---: | ---: |
| 01 | Đá chanh | 12 | 3 / 6 |
| 02 | Dâu sữa đá | 14 | 4 / 7 |
| 03 | Sinh tố xoài | 15 | 4 / 8 |
| 04 | Khoai môn sữa | 16 | 4 / 8 |
| 05 | Dâu xoài dầm | 17 | 5 / 9 |
| 06 | Trái cây tô | 18 | 5 / 9 |

</details>

## Run the source

The game is built with HTML, CSS, vanilla JavaScript, SVG, Web Audio, and local browser storage. No backend or package installation is needed. Use Node.js 20+:

```sh
npm test
npm run build
npm start
```

Open **http://localhost:3000**, or open the generated `dist/index.html` in a browser. The build embeds its artwork, fonts, and audio for offline play. Progress lives in your browser; reopening under a different hostname or in private browsing can start a separate save.

<details>
<summary>Tests and project layout</summary>

- `src/engine.mjs`: swaps, matches, tools, gravity, refills, scoring, and deadlock reshuffles.
- `src/levels.mjs`: shift goals, opening moves, and tutorial setup.
- `src/app.mjs`, `src/style.css`, `src/sound.mjs`: interface, results, motion, and feedback.
- `assets/`: bundled art, fonts, and recorded sound.
- `baseline/seafoam-v2.1/`: legacy save migration fixture, not a production build.

The 35 engine tests cover the puzzle rules, three-star thresholds, six solvable shifts, and save migration. The Chromium suite exercised all six shifts with mouse and emulated touch, including tutorial, replay, mute, and reduced motion. This is not a physical-device compatibility claim.

Python 3 and Playwright are needed only for browser automation:

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
npm run test:browser
```

</details>

## Art and audio credits

- Original SVG/CSS artwork and an OpenAI ImageGen illustration for the completed lime order. Other drinks use the existing game illustrations. AI assisted the code.
- Barlow and Barlow Condensed ship under their included SIL Open Font Licenses. The gameplay ice and shaker recordings are credited in [sound credits](assets/sfx/CREDITS.md).
- **itch.io edition:** three-star finish uses [“VICTORY” by Spring / Spring Enterprises](https://opengameart.org/content/fanfares), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), edited for speed, volume, and ending. The GitHub source build uses its original synthesized result jingle.
