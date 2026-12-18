# App Store screenshots: the final set

20 JPEGs: 10 for "iPhone with Dynamic Island (medium)" at 2622 × 1206 and
10 for "iPad 13-inch" at 2752 × 2064. Upload them in their numbered order.

| Files | Rendered from |
| --- | --- |
| `*-01-raid` to `*-07-plaza`, `*-09-pets`, `*-10-roulette` (18 files) | One full run (`npx playwright test --config scripts/app-store/playwright.config.ts`, 20 passed) on commit `126aa33`: main `b356405` plus this branch's script-only commits |
| `iphone-08-shop`, `ipad-08-shop` | The pictures the owner approved on 18 Dec (PR #1436), rendered from `fa69e0f` (main `b356405` plus the shot-8 fix). Today's code draws shot 8's layout the same, pixel for pixel; only the game frame inside the phone can differ, because each run plays the game again. |

The game code in every file is main `b356405`.
`app-store-final.zip` holds the 20 JPEGs.
