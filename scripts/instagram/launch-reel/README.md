# The App Store launch Reel

The Instagram Reel that says TussleTails 1.0 is on the App Store, and its
cover: 1080 × 1920, 30 fps, about 31 s. Fresh fights between Expert bots,
replayed in the real client and filmed frame by frame on a stopped clock
with the app preview's tools (`scripts/app-store/preview/`).

**Film the version that is on the App Store.** 1.0 was built from commit
1957671, so every step below ran in a worktree of it, with this folder,
`scripts/app-store/preview/`, `scripts/pvp-video/` and
`scripts/instagram/reel-page.ts` copied in. The numbers in the words are
checked against that checkout's own code (`words-check.ts`).

```bash
git worktree add --detach <folder> 1957671 && cd <folder> && npm ci
# copy the scripts named above in, then:
export PW_CHROMIUM=<chrome>
CONFIG="--config scripts/instagram/launch-reel/playwright.config.ts --trace off"
npx tsx scripts/instagram/launch-reel/cast.ts duel   # hook, duel, raid, spire
npx playwright test $CONFIG record.spec.ts           # the four fights
npx playwright test $CONFIG fighters.spec.ts         # the 18 cards
npx playwright test $CONFIG sound.spec.ts
npx tsx scripts/instagram/launch-reel/edit.ts        # -> launch-reel/launch-reel.mp4
npx playwright test $CONFIG cover.spec.ts
npx tsx scripts/instagram/launch-reel/cover.ts       # -> launch-reel/launch-reel-cover.jpg
```

Everything is written to `launch-reel/` (not committed; `REEL_OUT` moves it).

| File                                         | Its job                                                                 |
| -------------------------------------------- | ----------------------------------------------------------------------- |
| `plan.ts`, `timing.ts`                       | the frame's layout, the shots, their lengths and starts                 |
| `fights.ts`                                  | who fights where, by shot                                               |
| `cast.ts`, `cast-window.ts`, `picked.ts`     | play many fights, keep the best stretches, and the ones chosen by eye   |
| `open-fight.ts`                              | a chosen fight open in the client, with only the fight on screen        |
| `record.spec.ts`, `fighters.spec.ts`         | film the fights and the Fighters screen's cards                         |
| `sound.spec.ts`                              | the match song and the fights' own effects, by the game's code          |
| `words.ts`, `words-check.ts`, `draw.ts`      | the words, bands and end card; their numbers checked; drawn to pictures |
| `edit.ts`                                    | the cut, the crossfades, the sound's level; stops if the file is wrong  |
| `cover-shot.ts`, `cover.spec.ts`, `cover.ts` | the cover's moment, its picture and its words                           |

What the film changes in the client, and nothing else: no "YOU" on a plate,
the score, party and touch controls hidden, an ultimate's name kept inside
the cropped picture, the camera steered. On the cards, what the test account
owns and has chosen is hidden.

No Apple logo, badge or device picture: the words "App Store" only.
