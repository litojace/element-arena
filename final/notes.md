# Last trial copy of 1.1 (23 December 2026, PT): notes as it goes

Copy: release/ios-1.1 (bc4f43641) with main 574d1fb9d merged in. No conflict. It differs from main in three files, all of the Node.js fix: `ci_post_clone.sh`, its test and its part of `docs/ios-app.md`.

- `npm ci`, typecheck, lint: pass.
- Unit, integration and multiplayer tests: 10,250 pass, 1 skipped, in 790 files.
- `npm run ios:build` (the build script's own step, on Linux): passes. MARKETING_VERSION 1.1, STORY_MODE_ON false.
- 1.0 and 1.1 together: the real 1.0 client (1957671) and the 1.1 client in one room on a 1.1 server, stand-in accounts. 1v1 with each as host, Roulette with bots, Cragmuff, Prismell, the weekly event. Both move, fight, reach the results and leave; no page error. Picture: `old-and-new/fights-and-results.png` (left to right: fight on 1.0, on 1.1; end on 1.0, on 1.1). "Couldn't save" there is the stand-in accounts.
- The iPhone build's web files, looked at in Chromium with stand-in accounts (not on a device, not signed): 667x375, 852x393 with the island, 1024x768, each in English, Vietnamese and Japanese. Lobby, Wardrobe, Shop, Settings, the 1v1 pick room and fight, Prismell's fight, Orb Rush (a 1v1 room with its rule switched on by hand). No page error in any of the nine runs. Pictures: `iphone-build-*.webp`.
  - One small fault: at 1024x768 in Vietnamese, the 1v1 pick room's "ĐANG CHỌN" loses its N under the element badge (`ipad-pick-room-cut-word.png`).
  - From the stand-ins, not faults: "raid rewards could not load", "streak couldn't be checked", Settings' note on the browser's graphics card and its Full screen row (this ran as a web page).
- 2.0: champion list and raid boss list are the same as in bc4f43641; no champion, skill, ultimate or boss drawing file changed outside story mode's own folder. Boss *frames* and sounds are new, as planned. Fight code: health now reads through `fullHealthOf`, which is the old value unless a story room sets one.
- The 1.0 fighter that stood still in Roulette: not a fault. Four more Roulette matches, 1.0 and 1.1 in each, a direction held and changed every three seconds, position and health logged about each second (`roulette/positions.txt`). Every standstill, on both clients, was a knocked-out fighter, the court's edge or a block it was pushing into. 1.0: 83 moved, 15 held at an edge or block, 70 knocked out. 1.1: 82, 14, 72. In the first run its health was not logged; no block was near it, and the picture taken moments later shows it knocked out (`roulette/first-run-knocked-out-1.0.png`).
- The cut N in "ĐANG CHỌN" is the same in live 1.0: the word is 57 px wide in a 46 px box in both (`ipad-pick-room-cut-word-1.0-and-1.1.png`).

## The final head

release/ios-1.1 (bc4f43641) + main c05b28971 (#1635, #1627), pushed as branch claude/ios-1-1-final: commit 6d6a51f8f, tree 8894e9981.

- No conflict; the same three files differ from main.
- `npm ci`, typecheck, lint: pass. 10,273 tests pass, 1 skipped, in 791 files.
- `npm run ios:build`: passes and leaves the tree clean. 672 files, 51 MB. MARKETING_VERSION 1.1, STORY_MODE_ON false; the story search gives the same result as on the first copy.
- Voltkit in the iPhone build's web files (`voltkit-final-head.png`): Lobby, then a fight standing and moving four ways, at High. Its shut eyes lie on its own fur, front and side, with no plate behind them.
