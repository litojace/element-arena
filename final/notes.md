# Last trial copy of 1.1 (23 December 2026, PT): notes as it goes

Copy: release/ios-1.1 (bc4f43641) with main 574d1fb9d merged in. No conflict. It differs from main in three files, all of the Node.js fix: `ci_post_clone.sh`, its test and its part of `docs/ios-app.md`.

- `npm ci`, typecheck, lint: pass.
- Unit, integration and multiplayer tests: 10,250 pass, 1 skipped, in 790 files.
- `npm run ios:build` (the build script's own step, on Linux): passes. MARKETING_VERSION 1.1, STORY_MODE_ON false.
- 1.0 and 1.1 together: the real 1.0 client (1957671) and the 1.1 client in one room on a 1.1 server, stand-in accounts. 1v1 with each as host, Roulette with bots, Cragmuff, Prismell, the weekly event. Both move, fight, reach the results and leave; no page error. Picture: `old-and-new/fights-and-results.png` (left to right: fight on 1.0, on 1.1; end on 1.0, on 1.1). "Couldn't save" there is the stand-in accounts.
