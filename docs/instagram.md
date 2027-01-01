# Instagram

The game's Instagram, @tussletails (named @elementarena.usa until the game became TussleTails, 3 Dec 2026): the profile, the posts and the
plan they go out on, run by Claude sessions through Meta's API ("Running
the account" below). The owner created the account and the Meta app.
The YouTube channel has its own page: [youtube.md](youtube.md).

Rules for everything posted (owner, 27 Nov): only the game's name, TussleTails (Element Arena before 3 Dec; the relaunch's welcome post says "formerly Element Arena" once),
and the game's own art and characters. Never compare the game with another
game or company, and never use their names or hashtags.

**Free in the browser and on the App Store** (owner, 27 Nov; the game left open
beta on 8 Dec 2026, `docs/open-beta.md`): the web game is a first taste
before the apps, which will bring more champions, skins and features. So
the posts:

- say it's free in the browser now (no longer "open beta": posts made
  before 8 Dec said so, and stay as they went out);
- say TussleTails for iPhone and iPad is out now, free on the App Store
  (since 21 Dec 2026), and point to the link in bio, where the website's
  "Get the app" leads to it. The Android app comes later: never give a date
  or promise a particular champion, skin or feature;
- ask players to report bugs: in the game, the gear at the top of the
  Lobby, then **Help**, then **Report a problem** (it needs a free
  account), or in the
  comments, which the scheduled runs thank and pass on to the owner;
- on iPhone and iPad, point to the App Store, never to the TestFlight
  beta, which it replaced. The home-screen how-to (post 11) is dropped for
  good (owner, 4 Dec); for Android the game's own steps are under the gear
  (`apps/client/src/fullscreen-help.ts`).

The game marked the web version BETA beside its name until 8 Dec 2026; the
mark is gone (`docs/open-beta.md`).

**Handoff (28 Nov):** [instagram-handoff.md](instagram-handoff.md) has where things stand and how to carry on from a new Claude account.

## Make the pictures

Everything is in the game's look, **Poster** (docs/ui-themes.md, owner,
27 Nov): the fighter's element colour with its halftone, ink slabs with the
white stripe, white clippings with hard offset shadows, skewed ink plates,
the red bar under PLAY, Anton capitals and Archivo text. It is built from
the game itself, never from the website (apps/site), which is redone apart:
its rules and skin names (packages/shared), its fonts
(apps/client/public/assets/fonts), the fighters' drawings
(apps/client/public/assets/fighters), its painted art and real captures.

```bash
npx playwright test --config scripts/instagram/playwright.config.ts
python3 scripts/instagram/make-reel.py
npx tsx scripts/instagram/make-posts.mjs
```

The first command records, in Poster:

- **the battles** (`battles.spec.ts`, about 8 minutes; `SCENE=duels,ffa`
  for some): the website's scenes (`scripts/site-clips/scenes.ts`, every
  fighter firing its ultimate within a few ticks), but as a phone shows
  them: **the whole screen, with the HUD, joystick, skill buttons and
  scoreboard** (owner, 28 Nov: battle pictures are full screen with every
  button, never cropped to the court), at the owner's iPhone size held
  sideways (956 × 440 at 3×, with the Dynamic Island's safe areas), one
  frame per tick in `instagram-clips/battles/<scene>/`. Pick each post's
  frame by eye: a big move going off, every fighter still in sight
  (`screen(...)` in `make-posts.mjs`);
- **the screens outside battle** (`screens.spec.ts`, `SCREEN=plaza,friends`
  for some): the Plaza during an Orb Shower (the page's clock is set into
  one) with made-up players placed by the Plaza's own coordinates, clear of
  lamp posts and the HUD, and the Friends sheet with made-up friends. Every
  coin count is blurred where it stands (the owner's rule for the website:
  no amounts of the game's money outside the game), so Journey, Ranks and
  mission rewards, which show coin amounts, are not used yet;
- **a champion's skill buttons** (`kit.spec.ts`, `CHAMP=pyranda`): the
  free-for-all scene with the player as that champion, nobody casting and
  the ultimate charged, each button saved as it looks in battle, for the
  champion spotlights (owner, 28 Nov: show what the skill buttons look
  like);
- **the three Mythical skins** in the game's fitting room at Stage III, in Poster,
  frame by frame on the page's own clock
  (about 6 minutes): standing, then each one's Entrance, Victory and
  Ultimate with their effects as the game draws them;
- `music.spec.ts` renders one of the game's songs (`MUSIC_SONG`, "Music
  takes turns" below), from its loudest stretch, at its level in the game,
  into `instagram-clips/music.wav`; `report.spec.ts`
  captures the Menu for post 10.

`make-reel.py`
cuts the recordings into the skins Reel, puts the music under it (faded,
levelled to -14 LUFS) and picks each skin's still at its Ultimate's peak; `make-posts.mjs` (run with tsx, as it reads packages/shared) puts the
stills on post 8.

The pictures land in `instagram/` (not committed): `profile-picture.png`,
each post as `NN-name-feed.jpg` (1080 × 1350, 4:5), `-square.jpg`
(1080 × 1080) and `-story.jpg` (1080 × 1920), and the Reel,
`08-skins-reel.mp4` (1080 × 1920, 30 fps, H.264, 27 s, AAC sound) with its
cover `08-skins-reel-cover.jpg`. Post the **feed** version; use the
**story** version for Stories. The profile grid shows posts cropped to 3:4,
so every word sits 84 px or more from the left and right edges.

To change a post, edit its entry in `POSTS` in
`scripts/instagram/make-posts.mjs`;
`POSTS=6 npx tsx scripts/instagram/make-posts.mjs` makes only that one.

### Keeping the pictures current (owner, 28 Nov)

Other sessions keep changing the game's look, and the owner wants what goes
out to show the game as it is. A posted picture can't be changed (the API
has no edit), so this is about what is still to come: before an item goes
out, if a merge since its picture was made changed what that picture
shows, retake it, look at it, and ship it before its time. The pictures in
`apps/site/social/` were last made at the commit that last changed them
(`git log -1 -- apps/site/social/<file>`).

**Always the latest information** (owner, 6 Dec: "từ giờ về sau nhớ dùng
thông tin mới nhất"). Every number and name a picture or caption states
(orb times, percentages, rounds, the ring, arena and champion names, counts)
is checked against main as it is now (`packages/shared`, `apps/server`),
never copied from an older picture, caption or this page. Where the game has
the number, `make-posts.mjs` reads it from there (the How to play orb times
come from `RULES`), and `tests/unit/instagram-plan.test.ts` checks the How
to play caption's numbers against the rules. The 6 Dec retake had said the
first orb comes at 12 s after #979 made it 8 s, and named three arenas by
their old names.

| Post                                                                 | Shows of the game                                                                                   | Retake with                                                                              |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 2 Duels, 5 Teams, 7 Free-for-all, 9 Spire, 11's cover and last slide | a real battle, whole screen: court, fighters, effects, HUD and touch controls                       | `battles.spec.ts`, then pick the frame again by eye                                      |
| 3 Roster                                                             | the fighters' drawings, names and elements (packages/shared)                                        | `make-posts.mjs`                                                                         |
| 6 Pyranda, 14 Terradon, 15 Sunbara (champion spotlights)             | the drawing, and each skill's button as a phone shows it in battle (owner, 28 Nov)                  | `CHAMP=<id>` `kit.spec.ts`, then `make-posts.mjs`                                        |
| 16 How to play (carousel and story)                                  | a duel's controls (numbered from their boxes), 2v2's orb spots, the ring; Pyranda's buttons         | `guide.spec.ts`, `CHAMP=pyranda` `kit.spec.ts`, then `POSTS=0 GUIDE=1 make-posts.mjs`    |
| 17 What's new (carousel and story)                                   | the Lobby in a den, Ranks → Cup, the Pets tab, a heritage figure from each set, the duel's ultimate | `update.spec.ts`, `heritage.spec.ts`, then `POSTS=0 NEWS=1 make-posts.mjs`               |
| 19 Pets (carousel and story)                                         | the Shop's Pets tab (prices blurred), your pet following you in the Plaza                           | `update.spec.ts` (frame `plaza-pet-1`), then `POSTS=0 PETS=1 make-posts.mjs`             |
| 20 Heritage sets (carousel and story)                                | one figure per Legendary heritage set in the fitting room, at its victory's peak                    | `heritage.spec.ts` (frames in `HERITAGE_SETS`), then `POSTS=0 HERITAGE=1 make-posts.mjs` |
| 8 Skins (Reel)                                                       | the Shop's fitting room in Poster, the Mythical skins                                               | `skins.spec.ts`, `make-reel.py`                                                          |
| 10 Found a bug?                                                      | Settings in Poster: the gear, the Help tab and Report a problem                                     | `report.spec.ts`, then `make-posts.mjs`                                                  |
| 12 Plaza, 13 Friends                                                 | the Plaza (made-up players placed by world coordinates), the Friends sheet (made-up friends)        | `screens.spec.ts`, then pick the frame again by eye                                      |
| 1 Welcome, 4 Lumiwick                                                | paintings only                                                                                      | `make-posts.mjs`                                                                         |

Every post's frame copies Poster (colours, fonts, slabs: the CSS in
`make-posts.mjs`), and captions name places in the game: when Poster's
palette or the gear changes, check the frames and the captions too. The
gear opens Settings (#674, 28 Nov), with Report a problem on its Help tab:
post 10 rings all three (gear, Help, Report), and other captions say only
"report it from the gear (⚙)". The sessions changing
the game's look were asked (28 Nov) to tell the Instagram session when
they merge.

## The profile

- **Handle**: `@tussletails` (the owner, 3 Dec 2026; before, `@elementarena.usa`).
- **Name**: TussleTails
- **Category** (professional account): Video Game
- **Bio** (Instagram allows 150 characters; this is 102):

  ```
  Real-time creature battles ⚔️
  18 creatures · 9 elements · 7 raid bosses
  Free to play in your browser 👇
  ```

- **Link**: https://tussletails.com (until 3 Dec 2026, https://elementarenausa.com)
- **Profile picture**: `instagram/profile-picture.png`, the app icon's
  circle-safe drawing (Instagram shows it in a circle).

Switch the account to a **professional account**, type **Business**
(Settings and activity → Account type and tools → Switch to professional
account, free; category Video Game). Business, not Creator: only a Business
account can publish Stories through the API (below). It also unlocks
insights and scheduling.

## Reels first (owner, 21 Dec)

**Every new post is a Reel first** (owner, 25 Dec: "t nghĩ là từ giờ ưu tiên
làm reel để thu hút ng mới"). Read from the account on 25 Dec 2026: our 6
Reels reached 66 to 159 accounts each (mean 113), our 17 pictures and
carousels 4 to 20 (mean 9). So a new post is a Reel, its still is the cover
and the story; a still or carousel alone only with a reason (a how-to people
save, a bug notice). Make each Reel for someone who has never seen the game:
the first second shows the best moment moving, it reads without sound, what
the game is shows within 3 s, and it ends on "Play free".

Reels reach far more people than pictures: on 21 Dec the four Reels had
133–175 views each (reach 112–159), the 18 picture and carousel posts
5–48 (reach 3–20), from each post's insights. So the plan from 28 Dec is
Reels, about three a week, with stills used only as Stories (owner: "Ok").
Earlier picture posts are remade as Reels one at a time, most useful first
(how to play, the roster, raids, the Spire, the Plaza, friends). An old
picture is archived by the owner, by hand, only when its Reel is approved
and scheduled: tell the owner which post to archive and when (as the
reposts did, `replacedBy`).

**Champion Reels show each skill, one at a time** (owner, 21 Dec: "showcase
từng skill 1 của tướng, cho bot thông minh dùng skill 1 cách chính xác
nhất"): the basic attack, the three skills and the ultimate in turn, each
cast by the Expert bot as a player should use it, in a real fight
(`scripts/pvp-video`), with the skill's name and what it does from the
game's own text (`packages/shared/src/characters.ts`).

**Slow pacing** (owner, 21 Dec: "Nhịp độ reel m làm từ từ thôi chứ đừng cắt
cảnh nhanh quá"): hold each shot long enough to follow, about 4–6 seconds
a skill (its name on screen first, then the cast and what it does to the
target), no flash cuts. Look at the Reel at full speed before sending it.

**Pace** (owner, 26 Dec, through the lead session: "reel cho nhịp độ chậm
lại xíu, nhanh quá nên bị rối"). Too much at once is what confuses, so give
it air, never slow motion:

- one big thing at a time: a move, a goal, a line on screen, not two
  together;
- about 1.5 s of calm between two big moments in a fight film;
- a camera move eases over 0.8 s or more;
- a line on screen stays about 1.5 s or more, on plain ground, off every
  player.

**Only what players have** (26 Dec). The apps carry their own copy of the
game, so what merged after an app's build is only in the browser. Before
filming, check that the app version players have shows the same thing (`git
merge-base --is-ancestor <commit> <the app's commit>`). If it doesn't, wait
for the version that does, or don't say "App Store" in the caption.

The January Reels, a working list: Tuesdays and Saturdays, 5:40 PM PT. Each
goes into `plan.json` only once the owner has approved that film, and shows
nothing that 1.2 (build 589, `2e6ad54`, sent to Apple's review on 26 Dec)
lacks: check it against that commit, not main.

| Day    | Reel                                |
| ------ | ----------------------------------- |
| 2 Jan  | Orb Ball                            |
| 5 Jan  | Volt Boba, then the Dash Track      |
| 9 Jan  | Orb Shower                          |
| 12 Jan | Five courts, five tricks (no duels) |
| 16 Jan | Your den                            |
| 19 Jan | Roulette reveals                    |
| 23 Jan | Open                                |
| 26 Jan | Open                                |
| 30 Jan | Open                                |

- Orb Ball's kick, save and goal sounds (#1805) came after 1.2 and stay in
  the film; "App Store" goes in its caption only if 1.2 is out by 1 Jan.
- Held for a later app version: Reel 29 Goldmend (its scenes, #1768), Gone
  fishing (the new fish, #1817, and the pond's close-up) and the Photo Spot
  (nobody steps into the photo, #1753).

**Reel 29, Goldmend** (held 25 Dec, off the plan until it is refilmed on the skins' new Lobby scenes and approved again; first approved 21 Dec for Mon 28 Dec 5:40 PM PT): `REEL=goldmend`
(make-reel.py) over `REEL_SKINS=pyranda-goldmend:pyranda,glacelle-goldmend:glacelle,halcyra-goldmend:halcyra`
(skins.spec.ts) and `MUSIC_SECONDS=38` (music.spec.ts, as long as the Reel or
ffmpeg's `-shortest` cuts it): each play held its full recorded length, 35 s.

**New Reels carry music of their own, not made by AI** (owner, 31 Dec:
"Reel sau này dùng nhạc riêng không phải AI đi"). The game's songs are made
with Gemini, and Google puts a hidden mark (SynthID) in every one; YouTube put
its AI label on the pets Reel, which plays the Lobby's song, and none on the
New Year one, which doesn't. So a Reel made or filmed again from now on uses
none of `music.spec.ts`'s songs, on any platform: an old tune in the public
domain played by recorded instruments (`song.py` of the New Year film, branch
`claude/instagram-new-year`: FluidSynth with the MIT-licensed FluidR3), or a
recording by people whose license allows it in an ad, with the license noted
beside the film. Not a tune from any AI music maker. The Reels scheduled by
31 Dec (1.2, the Plaza photo and stage ones) keep the sound they were approved
with.

**And it has to be really good** (owner, same day: "Nhưng m phải cố gắng làm
nhạc cho thật hay"). Pick the tune and its mood for the film's own story, lay
its phrases and accents on the cuts and the best moment, and give it a real
ending. Use the best free recorded instruments for the part, not the first
soundfont at hand, with played-in timing and loudness, room and a balanced
mix. A session can't hear: measure (loudness, clashes with the effects, the
beat against the cuts), then send the owner two or three different versions
under the film and let them choose, before anything else is finished.

**Music takes turns** (owner, 22 Dec, of the second PvP song: "nhạc pvp này
m có thể lấy làm nhạc nền cho reel luân phiên luôn nha"). A new Reel carries
a song the Reel before it didn't: `MUSIC_SONG=pvp-alt` (the default), `pvp`
or `lobby` for music.spec.ts. Reel 30 plays `pvp`, so the next new Reel
starts with `pvp-alt`. A Reel already approved keeps the sound it was
approved with. Reel 29 was cut to the Lobby's song before 22 Dec (Arena
Stance): post the approved file, or take that song from the commit before
the change; a new render would play another song.

## Holiday posts (owner, 25 Dec)

"làm 1 post tối nay merry christmas đi, rồi các ngày holiday lớn nữa": a
picture for each big holiday, its evening at 5:40 PM PT, its story in the same
run. Each is drawn the game's way, not a contact sheet:

- the champions are the game's own drawings (`creatureSvg`, at the game's
  line weight), today's looks unless a newer version is live;
- anything worn for the day (a Santa hat) is fitted with the head-fit kit
  (`skins/head-fit.ts`) in each champion's view, and is never a Shop item or
  an event: the picture and caption promise nothing to get;
- the scenery follows docs/scenery-style.md: a thin warm pen, one main light,
  shade, snow or weather lying on things, feet on the ground with contact
  shadows;
- the words are the greeting and the small wordmark, in the theme's fonts,
  checked by the no-fallback check before the file is written;
- kind to people who don't celebrate, no jokes about religion.

Christmas 2026 (Reel 32 and the afternoon's story): the Reel and the story
picture come from one animated scene, made by a second session on the game's
live rigs (its scripts: `scripts/instagram/christmas-reel/` on the
`claude/christmas-reel` branch); the story is a still of that scene and the
Reel's cover its last frame. `scripts/instagram/holiday/` holds the first
painted scene (the Plaza's painted houses graded to night, the Plaza's pine
painter made big, the champions' drawings with fitted Santa hats), kept as a
fallback and a starting point for the next holiday:

- `npx playwright test --config scripts/instagram/holiday/playwright.config.ts`
  writes a still (`32-christmas-story.jpg` in `OUT`); `REEL=1` also writes
  frames, `LAYERS=1` the painted-once parts with where each goes.
- `MUSIC_SONG=lobby MUSIC_SECONDS=12` for music.spec.ts, then
  `python3 scripts/instagram/holiday/encode-reel.py <frames> <mp4>`.

## The posts

Their captions are in `scripts/instagram/plan.json`, which is what goes out
(`tests/unit/instagram-plan.test.ts` keeps them within the rules: at most
five hashtags, `#TussleTails`, no other game's name, at most 2,200
characters). Reports since December 2025 say Instagram caps posts at five
hashtags; five works under either rule.

| Post                        | Picture                                                                    |
| --------------------------- | -------------------------------------------------------------------------- |
| 1. Welcome                  | the duel at dusk (loading art), "Open beta · free in your browser"         |
| 2. Duels                    | a real duel, the charged beam into the lightning field                     |
| 3. The roster               | the 18 fighters' drawings on their elements' colours                       |
| 4. Raid boss: Lumiwick      | Lumiwick's raid splash                                                     |
| 5. 2v2 teams                | a real 2v2                                                                 |
| 6. Champion spotlight       | Pyranda and its kit                                                        |
| 7. Free-for-all             | a real four-way fight in the Sweet Kitchen                                 |
| 8. The Shop: Mythical skins | a Reel (below)                                                             |
| 9. The Spire                | a real Spire floor                                                         |
| 10. Found a bug? Tell us.   | Settings' Help tab, rings on the gear, Help and Report (report.spec.ts)    |
| 12. The Plaza               | the Plaza in an Orb Shower, made-up players with their titles (every tier) |
| 13. Bring your friends      | the Friends sheet: a request, Invite, Join and Watch, the friend code      |

**Post 8**: Post `08-skins-reel.mp4` as a **Reel**, with `08-skins-reel-cover.jpg` as
its cover: the three skins' Entrance, Victory and Ultimate with their full
effects, to the game's Lobby music. The API can't add Instagram's music
library, so the Reel carries its own sound; posted by hand, a track from
the library may replace it (a Business account gets its commercially
licensed part). `08-skins-feed.jpg` (the three at their
Ultimate's peak) is the still version, for a later post or Story.

## Posting plan (US Pacific time)

The plan is `scripts/instagram/plan.json`: each item's time, kind (post,
carousel, Reel or story), its files in `apps/site/social/` and its caption. That file,
not this page, is what goes out. Launch with three posts on the first day,
so a visitor from the website finds a full first row; a post every day of
launch week, each showing one more of the game's features (owner, 28 Nov:
the first days introduce what the game has); then three a week, Monday,
Wednesday and Friday. Posts go out at 5:40 PM PT (after school and work on
the West Coast, 8:40 PM on the East Coast). The day after each post, its story
version goes up at 11:40 AM PT. The API can't add a link sticker, so stories
point to the link in bio.

**The relaunch as TussleTails** (owner, 3 Dec 2026: the game was renamed,
the account became @tussletails, every earlier post was archived, and the
plan starts again from scratch). The pictures were retaken from the renamed
game; the brand mark reads TUSSLE in white and TAILS in the title's gold.
Launch on a Friday, the first day of a Golden Hour weekend, then a post
every day for two weeks:

| Date (PT)           | Post                                  |
| ------------------- | ------------------------------------- |
| Fri 4 Dec, 5:40 PM  | 1. Welcome, 2. Duels, 16. How to play |
| Sat 5 Dec, 9:40 AM  | 18. iPhone beta (story 5:45 PM)       |
| Sat 5 Dec, 5:40 PM  | 3. The roster                         |
| Sun 6 Dec, 5:40 PM  | 17. What's new (the Cup's last night) |
| Mon 7 Dec, 5:40 PM  | 4. Raid boss: Lumiwick                |
| Tue 8 Dec, 5:40 PM  | 20. Heritage sets                     |
| Wed 9 Dec, 5:40 PM  | 5. 2v2 teams                          |
| Thu 10 Dec, 5:40 PM | 19. Pets                              |
| Thu 10 Dec, 7:40 PM | 24. Skin showcase (Reel)              |
| Fri 11 Dec, 5:40 PM | 14. Terradon                          |
| Sat 12 Dec, 5:40 PM | 25. Duel: Sunbara v Cindrake (Reel)   |
| Sun 13 Dec, 5:40 PM | 13. Bring your friends                |
| Mon 14 Dec, 9:40 AM | 25. Duel, reposted (Reel)             |
| Mon 14 Dec, 5:40 PM | 7. Free-for-all                       |
| Tue 15 Dec, 5:40 PM | 8. The Shop (Reel)                    |
| Wed 16 Dec, 5:40 PM | 15. Sunbara                           |
| Thu 17 Dec, 5:40 PM | 10. Found a bug? Tell us              |
| Fri 18 Dec, 5:40 PM | 6. Pyranda                            |
| Sat 19 Dec, 5:30 PM | 28. The iPad preview (Reel)           |
| Sat 19 Dec, 5:40 PM | 12. The Plaza                         |
| Sun 20 Dec, 5:40 PM | 9. The Spire                          |
| Tue 22 Dec, 5:40 PM | 30. Out now on the App Store (Reel)   |
| Wed 23 Dec, 5:40 PM | 26. Free-for-all: Lily Marsh (Reel)   |
| Sat 26 Dec, 5:40 PM | 27. 2v2: Sandstorm Canyon (Reel)      |

**Post 24, the skin showcase Reel** (owner, 9 to 10 Dec): one skin from
each set on the champion it suits best (Riptide Ranger, Phoenix Prince,
Ghost Ship Wisp, Mariachi, Hotaru, Lady Liberty, Chim Lạc Đông Sơn and the
Mythical Rimebane), each turned slowly front, side, back and round in the
Shop's fitting room, then its Entrance or Victory; Rimebane ends on its
Ultimate. Recorded by `showcase.spec.ts` (`MUSIC_SECONDS=46` for
`music.spec.ts`), cut by `make-showcase.py`, which sets Vietnamese words in
Oswald's latin and vietnamese halves and stops on any missing letter. Before
it goes out again, look at every skin's side and back frames: a hat must sit
on the head in every view (CLAUDE.md, "Designing skins").

**Post 25, a whole duel** (owner, 10 Dec: "t thấy trận 1v1 của cindrake hay vì ko ai
ngờ tướng buff máu thuần lại thắng tướng dame cao như cindrake"; "ok caption với giờ
đăng"). Sunbara (Light, Support) beats Cindrake (Fire, Burst damage fighter) 3–2 on
Neon Rooftop after trailing 1–2, filmed start to finish as a spectator on a
16:9 phone held sideways, the whole court and nothing else in view
(`scripts/pvp-video/`, `SPECTATE=1 WHOLE_COURT=1 SE=1 VIEWPORT=782x440`): no
YOU anywhere, neutral breaks and result, one camera view for all 3,706
frames. Its cover (`25-duel-reel-cover.jpg`, also its story) is the two
champions' selection art and "BET ON THE HEALER?", drawn in Chromium and
checked for font fallback; it gives the result away no more than the
caption does.

**Post 25 reposted** (owner, 13 Dec, late evening PT: "Quay lại Reel 25 rồi đăng thay luôn
đi", "Ok duyệt zoom 1.45, đăng ngày mai luôn"). The duel that went out on
12 Dec showed the game's score badge with a stray 0 (the recorder's unseen
spectator). It is the same match re-recorded on 13 Dec PT: the game's own
score panel hidden over the court (the Reel's header has the score), and
the duel's camera following its two fighters' distance, at most 1.45 times
the whole screen (`reel.py`). It goes out Mon 14 Dec 9:40 AM PT with the
same caption and cover (`25-duel-reel-repost`), once the owner has archived
the old post by hand ("Để t archive"): `publish.mjs` holds it until then.
Its cover (`25-duel-reel-cover.jpg`, also its story) was redone at the
owner's request, 14 Dec, in the TikTok covers' look (docs/tiktok.md, on
the branch of PR #1300): Sunbara and Cindrake as big cut-outs drawn by the
game, each on its element's colour, a VS, and "BET ON THE HEALER?", with no
winner or score. The owner approved it ("Ok duyệt cover reel 25, merge rồi
đăng đi"). Remake it with `npx tsx scripts/instagram/duel-cover.ts`: names,
elements, roles and the court come from `packages/shared`, and the script
stops if a word leaves the grid's 3:4 or the Reel's and story's bars, or
falls back to another font (`VIEWS=<folder>` writes the grid's crop and
the 360 px view).

**Posts 26 and 27, a whole free-for-all and a whole 2v2** (owner, 10 Dec,
about 2:52 PM PT: "Ok duyệt reel"). Filmed after the bots' new opening and
orb sense (#1148), as a spectator on a 16:9 phone like post 25, with one
change the owner asked for: when only two fighters stand (two in all in a
2v2), the window eases in on them, at most 1.6 times closer, and back out
before the round's card (`reel.py LAST2=1`; a two-left stretch under 2.2 s
stays wide). 26: Terradon wins the free-for-all on Lily Marsh 3–2–2–1 after
no wins in the first four rounds. 27: Shadopus and Mossloth beat Wombolder
and Astrabun 3–2 on Sandstorm Canyon from 1–2. The recorder keeps its
unseen spectator off the score badge (it read one name against three
before). Each cover (`26-ffa-reel-cover.jpg`, `27-teams-reel-cover.jpg`,
also the stories) shows the four fighters' selection art, no result,
checked for font fallback.

**Post 30, out now on the App Store** (owner, 22 Dec: the caption approved,
then "Chọn bản A"): the launch Reel with version A of its sound, where the
song leads and each scene keeps one or two hits. It goes out only once the
website and the link in bio send iPhones to the App Store. Its cover is the
story the next morning (owner: "Đăng thêm story"). Until the Reel is out,
its caption's counts are checked against the game by
`tests/unit/instagram-plan.test.ts`.

**Post 28, the iPad preview as a Reel** (owner, 19 Dec: "Dựng bản Reel";
the content approved by the lead session for the owner, and the post by
the owner, about 1:50 AM PT: "Đăng 5:30 PM hôm nay"). The App Store preview's iPad cut, as the
owner approved it on 18 Dec (branch `claude/app-preview-outputs`,
`.coordinator-shots/app-preview/ipad/`), set whole and untouched in a
1080 × 1920 Reel by `scripts/instagram/ipad-reel.ts`: the 4:3 picture full
width in the middle (1080 × 810, y 555 to 1365), the wordmark above it, and
below it the mode on screen as PLAY calls it, beside a block in its colour
(`--mode-*`, the Plaza in `--st-plaza`, the Wardrobe in `--r-legendary` as
the preview's "Fits for days" plate). It is not filmed again in 9:16: the
game only runs held sideways. The preview's own lines are burned into the
picture, so the band does not repeat them; the top wordmark fades in
only once the preview's own corner wordmark is gone (2.55 s) and out
under the end card's, so two logos never show at once. The sound is the preview's, copied. The cover (also
the story) is the preview's alternative poster frame, 7.60 s, with the end
card's FREE TO PLAY plate. Every band is checked for font fallback and the
safe zone before a file is written. It goes out Sat 19 Dec 5:30 PM PT
(`28-ipad-reel`, no story), so at the 5:52 PM run, with 12 The Plaza;
the review copies, frames and zoomed crops are on the branch
`claude/insta-ipad-reel`.

**Bot names in Reels** (owner, 13 Dec PT: "cho những reel từ giờ về sau:
đặt tên nhân vật cho bot giống người chơi thật xíu"). Every Reel filmed
from now on names its bot fighters as players name themselves in a casual
game (`kairo_22`, `mochi.exe`, `sunnyyy`), not "Mochi" or "Kairo". The names
live in one list, `scripts/pvp-video/names.json`: 10 characters or fewer
(the game allows 20, and none clips on the HUD at 1080 wide), never a real
person's name or handle, a brand, a streamer or anything rude. The recorder
picks four from it by the match's seed and writes them into the master,
where `reel.py` reads them; `NAMES=a,b,c,d` sets them by hand. Reels 26 and 27 were
re-recorded with them on 14 Dec (owner: "ok duyệt reel 26 27"): `sunnyyy`,
`cloud_bean`, `noodlecat` and `moonpie_` in the free-for-all, `ghostie_` and
`lil_ember` against `zzzbunny` and `nova_xo` in the 2v2. Reels cut before
13 Dec (24, and 25 and its repost) keep their names.

**Whole matches as Reels, postponed** (8 Dec). Three PvP matches filmed
start to finish in the phone view (`scripts/pvp-video/`) were scheduled
for Wed 9, Sun 13 and Mon 21 Dec (#1101), then held back (the owner, 8 Dec,
about 2:30 PM PT: "ok làm theo (a), hoãn cả 3 Reel"): the camera followed
one fighter and missed the others' fights, and the filmed fighter, marked
YOU, always won. They come back refilmed as a spectator (no YOU, the camera
on the fights), once the owner approves them; the 05-teams and
07-free-for-all stills keep their evenings meanwhile. Meta took the
first cut's files as they were (1:47 to 2:47, 47 to 77 MB, `publish.mjs
check`), and `publish.mjs` waits up to 20 minutes for a Reel.

**New schedule and new music** (owner, 10 Dec, about 3:25 PM PT: "Ok đổi lịch và thay nhạc Arena Stance luôn"). The Showcase goes out that evening at 7:40 PM, its story Fri 11 Dec at 2:40 PM (11:40 AM is the pets' story); the duel Reel moves to Sat 12 Dec, the Shop Reel to Tue 15 Dec, and the stills after them a day each; Mon 21 Dec is left empty. The Showcase and the Shop Reel carry the Lobby's new song, Arena Stance (#1155): `music.spec.ts` now starts it at 34.76 s, where the full band comes in after the quiet intro, and only their sound was re-made, levelled to −14 LUFS with a 2 s fade (the picture is the same stream, copied).

Each post's story goes up at 11:40 AM PT the next day. Post 11 (Play it
like an app) is dropped for good (owner, 4 Dec): the iPhone beta on
TestFlight (post 18) replaces it. Its pictures, its scrubbed iPhone
crops (`scripts/instagram/phone/`), `phone-howto.py` and the `HOWTO=1` and
`BETA=1` makers were removed on 6 Dec, after post 18 and its story went out
(outdated: the old name on the icon).

**The 4 Dec update** (owner via the coordinator, 4 Dec: "update the posts
so they reflect the game's changes and promote the new features"): post 17
was redone for the Weekend Cup (#859), pets (#843), dens (#868), the five
Legendary heritage sets (Hồn Việt and #860, #866, #869, #872: worded as
celebrations, one figure each, no stereotypes) and the ultimates' moment
(#864, #871); posts 20 (heritage) and 19 (pets) were added, and 12 (the
Plaza) moved to Fri 18 Dec so it can be retaken with pets in it. Waiting
on open PRs, so not posted yet: a "play in six languages" post only once
#867 (the whole game translated) is on main, otherwise it says "menus and
main screens"; the Weekend Cup's frame only once #876 is on main (the
title Weekend Champion is on main already). Never coin or shard amounts.

The first plan (30 Nov to 16 Dec, as Element Arena) went out until 2 Dec
and is archived on the account.

**Reposting with new pictures** (owner, 6 Dec: the six posts then live
showed the old PLAY button and art from before the thinner outlines;
"archive them all and post them again with new pictures"). A posted
picture can't be edited, and the API can't archive (it can delete since
Dec 2025, but a deletion can't be undone and the owner asked to archive),
so the owner archives the old copies by hand in the app. In plan.json the
original keeps its entry with `replacedBy` (never posted again) and its
repost is a new item with `repostOf`, the same caption (outdated lines cut)
and the retaken pictures under the same file names. `publish.mjs` holds a
repost while its original still shows on the account (archived posts drop
out of the API's media list), so the grid never shows both, then posts it
at the next run, up to 7 days late. Likes and comments stay on the archived
copies. The 6 Dec reposts: Mon 7 Dec 5:30 PM PT welcome, duels and How to
play; Tue 8 Dec 5:30 PM PT What's new (its story moved to 5:35 PM that day,
after it). The owner kept the roster and iPhone beta posts (6 Dec, 9:35 PM
PT: "important"), so theirs were cancelled.

Post 17, What's new (owner, 2 Dec: "there are new features"): the 1 Dec
update (#811 Plaza gift boxes, #813 Void Shards, Golden Hour, win-streak
bounties and mastery rewards, #809 friendlier townsfolk), at lunchtime on
3 Dec, with a "Golden Hour tonight" story at lunchtime on Fri 4 Dec, the
first Golden Hour.

Post 16, How to play (owner, 1 Dec: controls, how to use skills, basic
tactics, where health and energy come from in each mode), goes out at
lunchtime on 2 Dec, beside the evening's raid post, so the players launch
week brings find it early. Every number on it is the game's (RULES,
ORB_SPOTS, RING, EX, TEAMUP, ELEMENT_GIFTS, the arenas' tips); the orb
times are read from RULES, since a match's first orb moved to 8 s (#979).

Added 1 Dec (owner: "the game has a few new updates"): 14 and 15 spotlight
the champions the 30 Nov update changed (Terradon reworked, #787; Sunbara
heals teammates, #786), on two free evenings of week 2, and post 13's
caption says what a party can do now (#771).

Week 4: read Insights (Professional dashboard) for which post reached the
most people, and make more like it: the next champion spotlights, the other
six raid bosses (their art is in `apps/client/src/art/raid-splash/`), and
the first short Reels from the battle captures.

**Match Reels are filmed in the phone view only** (owner, 8 Dec: "ko còn
quay bằng desktop nữa"): a duel, a 2v2 or a free-for-all is recorded as a
phone held sideways shows it, the game's own follow camera, without the
joystick and skill buttons, cut tight round the fight
(`scripts/pvp-video/README.md`, "Match Reels"). No desktop or wide
recording goes into a Reel.

### Scheduling, free

- **Meta Business Suite** (business.facebook.com, or its app): Create post →
  pick the Instagram account → add picture and caption → Schedule. Needs the
  professional account; Business Suite asks to link a Facebook Page (it can
  be a new, empty one). Posts can be scheduled up to 75 days ahead; check that the time zone
  it shows is Pacific time.
- **The Instagram app** also schedules: on the last screen before Share, open More
  options (Advanced settings in older versions) → Schedule this post.

Reply to every comment in the first hour after a post; on a new account
that does more for reach than anything else in the plan.

## Running the account (owner, 27 Nov)

The owner is busy and handed the posting to Claude sessions: "có chứ"
(yes, post it yourself), and both ways of approving, "phòng hờ t quên"
(in case they forget):

- **(a) A plan every two weeks.** The session sends the next two weeks'
  posts (pictures, captions, dates in PT) to the owner, in its own session,
  with that session's link. Once approved, they go out as scheduled.
- **(b) Silence is a yes after 24 hours.** If the owner hasn't answered a
  plan within 24 hours of it being sent, the session posts it as planned.
- **Always the owner's yes first, never by silence:** anything about money
  (prices, coins for real money, in-app purchases), launch or release
  dates, giveaways and contests, partnerships and press, other people's
  pictures or names, and anything legal or about security. Nothing that
  breaks the rules at the top of this page goes out at all.
- **"Dừng" (stop)** from the owner stops all posting and replies at once.

Comments, checked three times a day: thank people, answer the usual
questions (where to play: the link in bio; free: yes, in the browser; on iPhone and iPad: free on the App Store, "Get the app" from the link in bio; the Android app: later, no date; until then, on Android: Chrome's
⋮ menu, then Install app; fullscreen otherwise: the gear's own steps), and
hide spam, scams and abuse. Never promise a date, a prize or a feature.
**A bug report** gets a short thank-you ("thanks, passed on to the team")
and goes to the owner with what the player said. Complaints, payments,
accounts or personal data, anyone who seems to be a child sharing personal
details, press and business: no reply from the session; it tells the owner
the same day. Every Sunday the session sends a short report: reach, the best post,
new followers, and what needs the owner.

How it works: Meta's Graph API, the official and free route (never a
password: logging in as a person from a server breaks Instagram's terms and
gets accounts locked).

- **The Meta app** "Element Arena Social" (developers.facebook.com), in the
  business portfolio "elementarena.usa", use case Instagram API, **API setup
  with Unified login** (apps made since late October 2026 no longer offer
  "Instagram login"). Its configuration: a **system-user access token** that
  **never expires**, for the Instagram account @tussletails (formerly
  @elementarena.usa; id `17841460513990684`), with `instagram_basic`,
  `instagram_content_publish`, `instagram_manage_comments` and
  `instagram_manage_insights` (reach for the weekly report). The
  configuration also grants `instagram_manage_messages`,
  `instagram_manage_events`, `ads_management` and `ads_read`, which nothing
  here uses. No App Review: the app serves only the owner's own account.
- **If the token loses the account** (`me/assigned_instagram_accounts`
  comes back empty: on 27 Nov, linking the account to a Facebook Page while
  editing the profile took it out of the portfolio): add it back in
  business.facebook.com/settings → Instagram profiles, then in the app's
  Unified login setup → Generate access tokens, generate a new token as
  the portfolio's admin, and save it over the old one with the cloud
  environment's credential form. Permissions added to the configuration
  only reach a token generated after them.
- **The token** is a network secret on the cloud environment ELEMENT_ARENA
  for `graph.facebook.com`: its proxy adds it to every request, so no
  session, file or chat ever holds it. To revoke it, remove it in the
  environment's settings or the system user in the business portfolio.
- **Posting**: `node scripts/instagram/publish.mjs due` posts what is due
  (`list` shows the plan against the account; `due --dry` shows what would
  go; `check <id>` has Meta fetch one item without publishing). Node's
  fetch needs `NODE_USE_ENV_PROXY=1` to go through the cloud's proxy. It
  keeps the rules above: `paused` in plan.json stops everything; nothing
  goes before `approval.approvedAt`, or 24 hours after `approval.sentAt`;
  nothing is posted twice; a post more than 48 hours late, or a story more
  than 20, is left and reported. `tests/unit/instagram-plan.test.ts` checks
  the plan (every file served, captions within the limits and the rules).
- **Comments**: `publish.mjs comments` lists the last two weeks' comments
  the account hasn't answered or hidden (JSON lines with each comment's id);
  `reply <comment-id> <text>` answers one, `hide <comment-id>` hides one.
- **The scheduled task** "TussleTails Instagram" (on the owner's account,
  in the ELEMENT_ARENA cloud environment) starts a fresh session at 9:52 AM,
  11:52 AM and 5:52 PM PT every day (its schedule:
  `CRON_TZ=America/Los_Angeles 52 9,11,17 * * *`). Each runs `due`, then
  goes through `comments` by the rules above, and ends with a short report
  in Vietnamese, pushed to the owner's phone when something happened or
  needs them. On Sundays the 5:52 PM run adds the week's report, and a run
  says so when fewer than five days of the plan are left. To stop it:
  "dừng" to any session (it sets `paused` in plan.json, or turns the task
  off), or turn the task off in the Claude app's scheduled tasks.
- **A post goes out at the first run after its time**, not at the time
  itself. An item set between runs waits for the next one: the story at
  2:40 PM on 11 Dec goes out at 5:52 PM, and anything after 5:52 PM waits
  overnight, until 9:52 AM. A Reel, post or carousel may still go out up to
  48 hours late and a story up to 20 hours (`publish.mjs`, `LATE`), so it
  isn't lost, only late. To post on time, set the item a few minutes before
  a run, or add a one-off run of the same task at that time (10 Dec: a
  7:47 PM PT run for the Showcase set at 7:40 PM).
- **The pictures** are in `apps/site/social/`, served by the website at
  `https://tussletails.com/social/` (until 4 Dec 2026,
  `https://elementarenausa.com/social/`), where Meta fetches them; a new
  plan copies its files there in the same pull request.
- **Not through the API**: the profile (name, bio, link, picture: the owner
  sets them in the app), music from Instagram's library, link and poll
  stickers, and DMs. So a Reel carries its own sound (new ones: music of
  their own, not made by AI, above) and links stay in the bio.
