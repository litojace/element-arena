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
npx tsx scripts/instagram/launch-reel/edit.ts        # -> launch-reel/launch-reel-a.mp4, -b.mp4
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
| `song.ts`                                    | where the song starts, and its beats, which the cuts land on            |
| `hits.ts`                                    | the few game sounds each version keeps, and the frame each lands on     |
| `sound.spec.ts`, `mix.ts`, `pcm.ts`          | the song and those sounds rendered by the game's code, then mixed       |
| `words.ts`, `words-check.ts`, `draw.ts`      | the words, bands and end card; their numbers checked; drawn to pictures |
| `edit.ts`                                    | the cut, the crossfades, the sound's level; stops if the file is wrong  |
| `cover-shot.ts`, `cover.spec.ts`, `cover.ts` | the cover's moment, its picture and its words                           |

**The song leads** (owner, 22 Dec, of every sound of four fights over it:
"âm thanh khá là lộn xộn"). It plays once from start to end; its full band
comes in as Full Moon lands, and every cut is on a beat. Version `a` keeps
one or two of the game's sounds a shot, each peaking on the frame its hit
shows, the song 3 dB lower for 0.3 s under it; version `b` keeps only the
first and the logo's. To try another mix, change `hits.ts` and run `edit.ts`
with `KEEP_WORDS=1 KEEP_PICTURE=1` (seconds).

What the film changes in the client, and nothing else: no "YOU" on a plate,
the score, party and touch controls hidden, an ultimate's name kept inside
the cropped picture, the camera steered. On the cards, what the test account
owns and has chosen is hidden.

No Apple logo, badge or device picture: the words "App Store" only.

## Again on 2.0

The Reel is not posted again as it is (owner, 31 Dec: "Thôi khỏi đăng reel
app store đi. Chừng nào có 2.0 đăng lại luôn"). Once 2.0 is final, the same
film is shot again on it, in two cuts, and the owner approves both:

- **the main cut**, with the store's news, as here;
- **TikTok's cut**, no advertisement: "Cute creatures. Zero chill." and the
  small logo over the opening, "1v1. No mercy." over the duel, the logo alone
  at the end. Its scripts (`editions.ts`, `REEL_EDITION=tiktok`) and its first
  version, with its caption, are in commit 8338c9f29, folder
  `docs/tiktok/review-launch-reel/`. That commit is only in the history of
  `claude/reel-app-store-launch`: keep the branch. From the repo's root:
  `git show 8338c9f29:docs/tiktok/review-launch-reel/recipe.patch | git apply --exclude='*README.md'`.

**Both cuts get new music, not made by AI** (owner, 31 Dec: "Reel sau này
dùng nhạc riêng không phải AI đi", "Nhưng m phải cố gắng làm nhạc cho thật
hay"), so not the match song here, nor any of the game's songs. It is a tune in
the public domain played by recorded instruments, or a recording by people
whose license allows it, noted beside the film. The owner chooses from two or
three versions under the film before anything else is finished
(docs/instagram.md on main, "New Reels carry music of their own"). `song.ts`
then holds the new tune's tempo and where its band comes in, and the cuts
below move to its beats.

The shots as they are now (`plan.ts`, `hits.ts`), on the match song's beats:

| Seconds      | Shot     | Its sign, and what lands                                           |
| ------------ | -------- | ------------------------------------------------------------------ |
| 0 to 5.1     | hook     | the opening's words; Full Moon at 0.6, Sunfire Pillar at 3.6       |
| 4.8 to 11.1  | duel     | "1v1. Zero chill."; Kraken Grasp into WALL SLAM! at 7.5            |
| 10.8 to 16.2 | raid     | "7 giant raid bosses"; three braziers at 12.2, Chestnut Storm 13.5 |
| 15.9 to 21.4 | spire    | "The Spire: 70 floors"; Electromagnet at 18.4                      |
| 21.1 to 26.9 | fighters | "18 fighters. Pick your main"; the cards scroll by                 |
| 26.6 to 30.8 | end      | the logo at 26.8                                                   |

Everything the film shows is cast and filmed anew in a checkout of 2.0
(courts, bosses, pets, the fighters' cards): `picked.ts` names the old
fights, and the numbers are the game's of that day (`words-check.ts`).
