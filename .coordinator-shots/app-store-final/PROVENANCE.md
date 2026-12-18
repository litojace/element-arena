# App Store screenshots: the final set

20 JPEGs: 10 for "iPhone with Dynamic Island (medium)" at 2622 × 1206 and
10 for "iPad 13-inch" at 2752 × 2064. Upload them in their numbered order.

| Files | Rendered from |
| --- | --- |
| `*-01-raid` to `*-06-spire`, `*-09-pets`, `*-10-roulette` (16 files) | One full run (`npx playwright test --config scripts/app-store/playwright.config.ts`, 20 passed) on commit `126aa33`: main `b356405` plus this branch's script-only commits |
| `iphone-07-plaza`, `ipad-07-plaza` | The round-2 pictures, laid out on `b8a0afa` over captures played on `fa69e0f` (game code `b356405`). In the 126aa33 run the Plaza's walkers had moved: on the iPhone a pigeon's beak touched the big heart, and on the iPad the Sprinter was cut by the screen's left edge. |
| `iphone-08-shop`, `ipad-08-shop` | The pictures the owner approved on 18 Dec (PR #1436), rendered from `fa69e0f` (main `b356405` plus the shot-8 fix). Today's code draws shot 8's layout the same, pixel for pixel; only the game frame inside the phone can differ, because each run plays the game again. |

The game code in every file is main `b356405`.
`app-store-final.zip` holds the 20 JPEGs.
