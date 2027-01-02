# Opening the story: what must be true, and in what order

The one list for turning story mode on together with 2.0 (the owner,
1 Jan 2027: "truyện cùng 2.0 dĩ nhiên rồi"). Read from the code, the pull
requests and the docs at `claude/game-2-0` 056192755 on 1 Jan 2027, about
1:00 AM PT. Whoever finishes a line changes its state here. No dates of 2.0
are named here; the steps are in order only.

- [The list](#the-list)
- [Size and memory, measured](#size-and-memory-measured)
- [The order of the day](#the-order-of-the-day)
- [Which chapters are out on day one](#which-chapters-are-out-on-day-one)

State: **done** (and how it was proved), **under way**, **open**, **owner**
(needs the owner's yes or hands).

## The list

### A. The switches

| #   | What must be true                                                                                                                                                                                                                                                                                                                                             | Who                                                 | Where                                                                                                  | Proved by                                                                                                                                                                                     | State                                                                                                                                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A1  | `STORY_MODE_ON` is true in the build that goes to Apple and Google, or the apps carry no story at all                                                                                                                                                                                                                                                         | this session                                        | `story-flag.ts`, the switch PR                                                                         | `story-cut.test.ts`; the built app's file list                                                                                                                                                | in the switch PR: the iPhone build carries the story (157 MB, 1,342 pictures)                                                                                                                          |
| A2  | The game shows the story only when the **server** says it is open for this account; no answer yet shows nothing ([story-server.md](story-server.md), "What the game asks")                                                                                                                                                                                    | this session                                        | `story-flag.ts`, `story/server-word.ts`, `app/story-finished-wiring.ts`                                | `story-server-word.test.ts`, `story-closed-again.test.ts`, `story-routes.test.ts`                                                                                                             | in the switch PR; to be seen on the test server                                                                                                                                                        |
| A3  | Apple and Google can open the story before every player can, from any chapter and at any level                                                                                                                                                                                                                                                                | this session                                        | `STORY_EARLY_ACCOUNTS`: `apps/server/src/story/early-accounts.ts`, `access.ts`                         | `story-early.test.ts`: a named account gets every chapter at once, the one beside it nothing, the admin routes refuse it, no id in the log; nobody by default                                 | server: #2210. The app's half (no level holds this account back: story, Shop): in the switch PR. Its value on Render: owner. **It must be an account with an email**: the early door turns guests away |
| A4  | The release rows say what is out on day one: **all seven chapters and the finale** (the owner, 1 Jan: "Mở hết một lượt", #320)                                                                                                                                                                                                                                | this session, switch PR                             | `apps/server/src/story/releases.ts`                                                                    | `storyReleaseProblems` at the server's start; `story-routes.test.ts`                                                                                                                          | decided; the eight rows: in the switch PR                                                                                                                                                              |
| A5  | `STORY_ENABLED=on` on production's game server                                                                                                                                                                                                                                                                                                                | owner                                               | Render                                                                                                 | `GET /api/story?content=8` without a login answers 401 (404 on 1 Jan, checked)                                                                                                                | owner, on the day                                                                                                                                                                                      |
| A6  | The story stands in the list of things that open by level: level 2, with the first win (the owner, 1 Jan: "Mở ở cấp 2", #320, in place of level 7), for whom the server has opened it. What its XP opens (Missions and the Spire 3, the Plaza 4, the Shop 5, Ranks 6, and each Keeper beaten its raid) stands on one sheet once the player has left the story | this session                                        | `feature-unlocks.ts`, `lobby/openings.ts`, `story/story-in-front.ts`                                   | `feature-unlocks.test.ts`, `openings.test.ts`, `story-unlock.spec.ts`; the sheet looked at in six languages ([the guide](story-opening/level-2.webp), [the sheet](story-opening/opened.webp)) | in the switch PR                                                                                                                                                                                       |
| A7  | The film says that the story has opened, in place of a sheet: as the Lobby next comes free and never over somebody who has pressed something there, never on the visit that held the training or the tour, and again if the game was closed in the middle                                                                                                     | this session, on the premiere's film                | `app/story-intro-wiring.ts`, `app/lobby-visit.ts`, `app/lobby-moment.ts`, `story/intro/my-moment.ts`   | `story-unlock.spec.ts`, `premiere-gate.test.ts`, `story-told.test.ts`                                                                                                                         | in the switch PR                                                                                                                                                                                       |
| A8  | The tests that assumed "off" are each looked at, so that none steps aside                                                                                                                                                                                                                                                                                     | this session                                        | those files                                                                                            | the suite, and each test broken once on purpose                                                                                                                                               | in the switch PR                                                                                                                                                                                       |
| A9  | Who has finished the finale isn't told "More chapters soon" on PLAY's card                                                                                                                                                                                                                                                                                    | this session, after #2147                           | `i18n/areas/storyintro/`                                                                               | `story-now.test.ts`                                                                                                                                                                           | in the switch PR: "Replay your favorites any time"                                                                                                                                                     |
| A10 | A new player starts with the guided training match, then choosing a fighter, the Lobby, the save-account sheet for a guest, and the tour (account 1, #2236); then their first win, the film, chapter 1. One thing at a time, each in its turn. Getting started has the story's first stage as its second step                                                 | this session, with account 1                        | `firstBattleAhead()`, `tourAsking()` and `storyInFront()`, read by `lobbyBusy()`; `getting-started.ts` | `newcomer-path.spec.ts`: the first evening, from the first loading to the first stage won and back, a guest and an account; `getting-started.spec.ts`                                         | in the switch PR                                                                                                                                                                                       |
| A11 | The Plaza opens at level 4 and its south gate leads into the story, which asks for its level as every way in does                                                                                                                                                                                                                                             | this session                                        | `lobby/hub.ts`                                                                                         | `story-unlock.spec.ts`: the gate opens the map at level 4                                                                                                                                     | in the switch PR                                                                                                                                                                                       |
| A12 | Guests play the story; their progress stays on the guest account                                                                                                                                                                                                                                                                                              | this session                                        | `handlers/story.ts`                                                                                    | `story-stages.test.ts`, `story-storage.test.ts`                                                                                                                                               | #2215                                                                                                                                                                                                  |
| A13 | A quiet "Save my account" line for guests after a chapter's end: logging out of a guest account loses its story                                                                                                                                                                                                                                               | this session, after the PRs that change the results | the story's results                                                                                    | its spec, looked at at 667×375                                                                                                                                                                | open                                                                                                                                                                                                   |

### B. The story itself, still on its way into 2.0

| #   | What                                                                      | Where                                                                   | State on 1 Jan, 1:05 AM PT                                         |
| --- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------ |
| B1  | Chapter 1's rock                                                          | #2206                                                                   | **in 2.0** (5596391dd)                                             |
| B2  | The page before a fight                                                   | #2193                                                                   | open; its session says the owner approved it and tests are running |
| B3  | The Lobby's story poster, Golden Hour by the coins                        | #2147                                                                   | **in 2.0** (4e02e0e09)                                             |
| B4  | Comic buttons                                                             | `claude/comic-buttons-2-0` 513b11ab8                                    | no PR yet                                                          |
| B5  | One shadow for everyone                                                   | `claude/story-one-shadow` 35501d935                                     | no PR yet; the owner has the stills                                |
| B6  | Moving water                                                              | `claude/story-moving-water-2-0` 78fad36a2                               | the owner approved it on 1 Jan; being drawn                        |
| B7  | Acting                                                                    | `claude/story-acting-2-0` b2e9fc656                                     | the three clips are being made again                               |
| B8  | The premiere                                                              | `claude/story-premiere-2-0` dd0ceb1b3                                   | under way                                                          |
| B9  | Painted backdrops, chapters 5 and 6                                       | `claude/story-backdrops-chapter-5` 2b9f86896                            | 5 approved and going in; 6 next                                    |
| B10 | Sound and voices                                                          | its own session                                                         | under way                                                          |
| B11 | Playing the fountain's notes with your party (the owner's choice, 29 Dec) | `docs/plaza-notes-and-party-plan.md` on `claude/hopeful-johnson-z8kcj1` | LEAD starts it when the Plaza is in                                |
| B12 | Painted backdrops, chapter 7                                              | its own session                                                         | under way                                                          |

Already in 2.0: #2140, #2145, #2175, #2184, #2187, #2194, #2196, #2200. Each
line is proved by its PR's own checks, then by 2.0's full run. The switch PR
joins after all of them.

### C. Seen working, outside the test suite

| #   | What must be seen                                                                                                                                                                                               | Who                                                                                                                                                                                                                                                          | Proved by                                                                                                        | State                                                                                                                                                                                  |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | **A whole chapter and then its Keeper's stage on a real iPhone**, the page never closed for its memory. The flag's own comment asks for it. Suggested: chapter 1 (the heaviest comic is its last) and chapter 7 | owner, on TestFlight                                                                                                                                                                                                                                         | the owner's word, with the phone's model; no crash in the log                                                    | open. **No iPhone has ever been measured**                                                                                                                                             |
| C2  | The same on a real Android phone with 3 to 4 GB                                                                                                                                                                 | owner, or a tester                                                                                                                                                                                                                                           | its model and the log                                                                                            | open. No page of a comic was ever seen closing, on any device; **none was measured on a phone either**. What died on Android was an emulator, at the title screen (its session, 1 Jan) |
| C3  | On the test server: a stage won and its stars, coins and chest saved and still there after a restart; chapter 2 opening after chapter 1; the Plaza's south gate                                                 | this session                                                                                                                                                                                                                                                 | a run with a test account against the test database                                                              | open: needs a test account with an email and the release rows on the test server, in one visit                                                                                         |
| C4  | Account deletion takes the story's rows with it                                                                                                                                                                 | done in the schema                                                                                                                                                                                                                                           | `on delete cascade` on both tables (20261218120000)                                                              | **done** in code; not tried on a live account                                                                                                                                          |
| C5  | The story's migrations are on production                                                                                                                                                                        | done                                                                                                                                                                                                                                                         | every story migration is on `main`, which applies them                                                           | **done**. 2.0 has ten others that `main` lacks; none is the story's                                                                                                                    |
| C6  | The server has room: each story fight is a room of its own. `render.yaml` asks for the larger plan before a launch                                                                                              | owner                                                                                                                                                                                                                                                        | Render's plan; docs say about 60 people fighting today                                                           | owner                                                                                                                                                                                  |
| C7  | Apps 1.0 to 1.2 beside a story player: no card, no request, no error                                                                                                                                            | this session                                                                                                                                                                                                                                                 | read in code, and app 1.0 run from its own commit beside a player wearing the finale's entrances, aura and frame | **done** for 1.0 ([what they see](#what-apps-10-to-12-see)); 1.1 and 1.2 read in code only                                                                                             |
| C8  | The story can be closed again in a minute if something is wrong                                                                                                                                                 | this session                                                                                                                                                                                                                                                 | switch off on the test server: card and gate go, progress stays                                                  | the server's answer: **done** on the test server (1 Jan: on 200, off 404, each after a restart of about a minute). The screens: with C3                                                |
| C9  | **Every one of the 61 stages played through once** on the joined 2.0, to its results                                                                                                                            | this session, at the end                                                                                                                                                                                                                                     | the run's list, one line a stage                                                                                 | open                                                                                                                                                                                   |
| C10 | **Every one of the 107 comics opened once**, on a phone's size, on Low too                                                                                                                                      | this session, at the end                                                                                                                                                                                                                                     | the run's list and its pictures                                                                                  | open                                                                                                                                                                                   |
| C11 | The slope of all 61 stages for a newcomer: no stage of the main road a wall (the Normal bot wins about a quarter of its tries or more)                                                                          | this session                                                                                                                                                                                                                                                 | [balance-runs/story-slope.md](balance-runs/story-slope.md)                                                       | **done** for every stage a bot can play: three were walls (c5-t4, c5-t6, c7-t7) and win 35%, 35% and 34% now                                                                           |
| C12 | **The Octave (finale, stage 4) tried by a person.** It can't be lost, only missed and played again                                                                                                              | this session played it in the harness (1 Jan): all seven notes ring for all 18 champions, 39 s when quick; starting 2 s after each line, still won, in about 43 s. Running across a wrong rune pad counted as choosing it: fixed. Next: the owner on a phone | a win, and how many notes were missed                                                                            | harness done; the owner's try open                                                                                                                                                     |

### D. Left over from the re-read (account 1, 1 Jan)

| #   | What                                                | State                                                                                                                                                                                                                                                                                                                             |
| --- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | The stage-by-stage counts of the chapters           | Counted from the catalog: chapters 1 to 7 have **8 stages each** (road + side: 7+1, 6+2, 6+2, 7+1, 7+1, 6+2, 7+1), the finale **5**: 61 stages. First clears pay 500 coins a chapter and chests 500; the finale 430 and 400. Which counts account 1 meant: asked through LEAD. Still to do: hold each doc's numbers against these |
| D2  | The shadow test's allowance for unfinished chapters | Nothing found: `story-comic-shadows.test.ts` has three strict tests and no allowance. Struck                                                                                                                                                                                                                                      |

### E. Words outside the game

Facts only here; every word players or the stores read waits for the owner.

| #   | What says "off" or says nothing today                                                                                              | Who                                     | State                                                                                                                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| E1  | The 2.0 store text and the reviewer's notes                                                                                        | account 1; the owner approves           | account 1 says its draft now reads "Seven chapters and a finale, all here from day one" (#320, 1 Jan)                                            |
| E2  | `docs/app-store-listing.md` lines 275, 352, 379 and 402 to 419 (the same for 1.x)                                                  | account 1                               | 1.x's own record: it stays true of 1.x                                                                                                           |
| E3  | `docs/ios-app.md`, "Story mode stays out of the apps"                                                                              | this session, switch PR                 | in the switch PR                                                                                                                                 |
| E4  | `docs/story-server.md` (lines 3 to 8, the switches), `story-finale.md:4`, `story-introduction.md`, `hidden-picks.md:170`           | this session, switch PR                 | in the switch PR                                                                                                                                 |
| E5  | README: no word of the story, and the play-modes picture leaves its card out (`readme-shots.spec.ts:80`)                           | this session, switch PR                 | in the switch PR; the Lobby's picture is taken again at the end                                                                                  |
| E6  | The website: no word of the story anywhere (each "story" on it is a costume's)                                                     | this session drafts, the owner approves | drafted: [story-website.md](story-website.md), six languages; the owner approves, live with 2.0                                                  |
| E7  | Privacy policy: lists "levels, missions, in-game coins and items" as progress; it does not name story stages, stars or comics read | owner                                   | fact for the owner: the same kind of data, not named                                                                                             |
| E8  | App Privacy label: Gameplay Content, "progress, coins and items"                                                                   | owner                                   | fact: the story adds no new kind of data                                                                                                         |
| E9  | Age rating 13+: Cartoon or Fantasy Violence and Contests Frequent; Horror/Fear None                                                | owner                                   | fact: the story's fights are the game's own, without blood. Its night and shadow scenes are the ones to look at before "None" is confirmed again |

## Size and memory, measured

Both apps' web bundles built on 1 Jan from 056192755, with the flag true and
false (a local change, not committed). iOS and Android came out the same size.
This is the game's own files inside the app, without the native shell.

| The bundle           | Story left out | Story in     | The story adds |
| -------------------- | -------------- | ------------ | -------------- |
| On the phone         | 99.3 MB        | **160.6 MB** | +61.3 MB       |
| Zipped (to download) | 85.5 MB        | **145.0 MB** | +59.6 MB       |
| - pictures           | 47.4 MB        | 102.2 MB     | +54.8 MB       |
| - sounds             | 32.5 MB        | 36.7 MB      | +4.2 MB        |
| - code and words     | 5.3 MB         | 5.8 MB       | +0.5 MB        |
| Files                | 935            | 1,799        | +864           |

Pictures, sounds and trails below are the source files, which the build
copies as they are. "Shared" pictures are used by more than one chapter and
are counted in each row.

| Chapter | Comics (panels) | Comic pictures: own | shared | Trail  | Own sounds | Words, six languages, zipped |
| ------- | --------------- | ------------------- | ------ | ------ | ---------- | ---------------------------- |
| 1       | 16 (79)         | 3.0 MB              | 1.1 MB | 1.9 MB | 0.2 MB     | 0.03 MB                      |
| 2       | 15 (72)         | 2.6 MB              | 0.8 MB | 2.3 MB | 0.2 MB     | 0.03 MB                      |
| 3       | 17 (71)         | 4.1 MB              | 0.9 MB | 3.1 MB | 0.2 MB     | 0.03 MB                      |
| 4       | 11 (70)         | 2.9 MB              | 1.3 MB | 1.2 MB | 0.1 MB     | 0.03 MB                      |
| 5       | 14 (94)         | 7.5 MB              | 0.9 MB | 2.6 MB | 0.2 MB     | 0.04 MB                      |
| 6       | 15 (95)         | 4.2 MB              | 0.8 MB | 2.3 MB | 0.3 MB     | 0.04 MB                      |
| 7       | 12 (101)        | 5.9 MB              | 0.9 MB | 1.1 MB | 0.6 MB     | 0.04 MB                      |
| Finale  | 7 (74)          | 2.3 MB              | 2.2 MB | 1.5 MB | 0.5 MB     | 0.03 MB                      |

Also in the story: the world map 1.4 MB, the stickers 0.5 MB, the premiere
0.4 MB. The biggest single files are 0.45 to 0.62 MB
(`promenade-dusk-near`, chapter 1's and 3's trail grounds, `world-large`).
No one file is worth chasing. Chapters 5 to 7's new backdrops, the premiere
and the voices will add to this: measure again on the commit that ships.

**The stores' limits.** We are far under all of them.

| Limit                                | Number                                     | Source                                                                                      |
| ------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------- |
| App Store, app uncompressed          | 4 GB                                       | developer.apple.com, App Store Connect help, "Maximum build file sizes"                     |
| iPhone asks first on mobile data     | over 200 MB                                | other people's reports only; Apple's page can't be reached from here. **Not confirmed**     |
| Google Play, base module to download | 500 MB (an older copy of the page: 200 MB) | developer.android.com, "App Bundle FAQ"; Play Console's own page can't be reached from here |

**Memory.** Width × height × 4 of every picture a comic shows, as
[story-scenery.md](story-scenery.md), "Memory", counts it. Browsers may hold
less, since pictures are drawn smaller than they are. Things held in a hand
and soft shades (47 small pictures, 0.9 MB of files) are not in the counts.

| What                                        | Decoded                                                                                                                                         |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| The heaviest comics                         | chapter 1's last (`ch1.oneNight`) **152 MB**, chapter 7's opening 136, chapter 6's opening 126, chapter 7's last note 99, chapter 2's ending 96 |
| A middling comic (half of the 107 are less) | 31 MB                                                                                                                                           |
| All comics together                         | 2,173 MB (the doc says about 1.5 GB: older)                                                                                                     |
| The world map                               | 14 MB, or 32 MB for the large one, and about 11 MB of veils and clouds                                                                          |
| One chapter's trail                         | at most 50 MB ([story-trail.md](story-trail.md))                                                                                                |
| The Octave's fighters                       | 38 MB, a quarter of it on Low ([story-finale.md](story-finale.md))                                                                              |

So the risk is not the size but reading many comics in a row on an iPhone,
since a closed comic's pictures stay until the browser wants the room.
Chromium gives them back; Safari is unmeasured (C1). A change that lets them go
was in 2.0 and was taken out again (1f67293844): in Chromium it measured
worse. Its session keeps it ready and brings it back only if a real phone
shows that memory is the trouble.

## The order of the day

The knot: Apple must be able to open what the notes describe ("accessible for
review", guideline 2.3.1; a demo account and the server turned on, 2.1), the
website runs on the same server as the apps, and 2.0 reaches the website
before the App Store because Apple's reviewer needs 2.0's server
([coin-packs-launch-day.md](coin-packs-launch-day.md)). So
`STORY_ENABLED=on` during the review opens the story to everyone on the web.

| Way                                                                                                                                                                                                     | Who sees the story during the review              | What it costs                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1. Named accounts first (chosen: LEAD, 1 Jan).** A server setting lists account ids that get the story while it is still closed to the rest. Nothing else changes for them: no admin rights, no tools | the demo account given to the stores, nobody else | A small change in `access.ts` and `config.ts`: the same early story an admin gets today, chosen by account, plus A2. One more setting for the owner on Render, taken away after. A reviewer who makes an account of their own sees no story, so the notes must say to use the demo account |
| **2. Open the web first.** `STORY_ENABLED=on` when 2.0 reaches the website                                                                                                                              | every web player from level 2                     | No code for the review. Web players are through chapter 1 days before the App Store has it. If Apple is slow, the gap grows. Nothing to explain to Apple                                                                                                                                   |
| **3. Hold the website at 1.x** while the server runs 2.0 with the story on                                                                                                                              | whoever reviews the app                           | The website and the server go live together today, daily: that has to be held for the whole review, with every other fix to the page. And the web's first day on 2.0 is then the launch day, untried                                                                                       |
| **4. By content version.** Rows ask for a version only the new app says it has                                                                                                                          | whoever has the app                               | The version means "what this build can draw". Said differently by two builds with the same content, it lies, and a web player would be told to update a page that is up to date. Not advised                                                                                               |
| **An admin account for Apple**                                                                                                                                                                          | -                                                 | Never                                                                                                                                                                                                                                                                                      |

**Way 1, with way 2 as the spare.** If the named account gives
any trouble in review, the owner turns `STORY_ENABLED` on and answers Apple;
nothing needs a new build.

Way 1 opens **every** chapter the build holds to the named account, as it
does for an admin, whatever the release rows say. Apple then can see all that
the app carries. For this account a chapter doesn't wait for the one before it,
nor for a level, so nothing has to be played forward: a reviewer with an hour
can begin at the finale. Inside a chapter the stages still open in order. An
admin's early story stays as it is for players, in order, so that it can be
judged as they will meet it.

| Step | What                                                                                                                                  | Who                        | Stop if                                             |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | --------------------------------------------------- |
| 1    | All of B is in 2.0; the switch PR joins last; 2.0's full run is green                                                                 | LEAD                       | anything is red                                     |
| 2    | Test server: `STORY_ENABLED=on`, a whole chapter, its rewards (C3), then off again (C8)                                               | this session               | a reward is lost, or a card stays behind            |
| 3    | TestFlight and an Android test build against the test server: C1 and C2                                                               | owner                      | the page closes: its memory first, then build again |
| 4    | 2.0's server and website go live, `STORY_ENABLED` not set. Web players see no story: same as the day before                           | LEAD and the owner         | the story shows to anyone                           |
| 5    | The named-accounts setting gets the demo account. It may be at level 1. Open it once in the very build Apple gets                     | owner, with this session   | the demo account has no story                       |
| 6    | Send to Apple and Google with the approved notes, **Manually release this version**                                                   | owner                      | the notes don't match the rows chosen in A4         |
| 7    | Approved: check A4's rows are live on the server                                                                                      | this session               | `releases.ts` on production isn't what was chosen   |
| 8    | Set `STORY_ENABLED=on`, wait for the server to start again, see the story with an ordinary account on the web. **Then** press Release | owner; this session checks | an ordinary account has no story                    |
| 9    | Empty the named-accounts setting again: nobody is named                                                                               | owner; this session        |                                                     |

Step 8 in that order means nobody who updates finds the story missing. The
setting is read when the server starts, so choose a quiet hour: a restart
touches the matches being played. An opening at a set moment, as the coin
packs have (`SHOP_PRICES_FROM`), could be added; it is not needed while the
owner presses both buttons.

A release row's `date` is only shown. It opens nothing by itself: each later
chapter needs its PR merged and deployed (the daily deploy is about 4 AM PT).

### What apps 1.0 to 1.2 see

Nothing of the story. Their builds have the flag off and leave its pictures,
sounds and words out; an app never asks the server for it, and its server
answers don't change. Read in the code. They keep playing with 2.0 players as
before. What they show of a story reward another player wears, read in each
version's code (1.0 `1957671`, 1.1 `cfb6c90`, 1.2 `2e6ad54`):

| Reward                         | 1.0                                 | 1.1                                | 1.2                 |
| ------------------------------ | ----------------------------------- | ---------------------------------- | ------------------- |
| A Keeper's title               | its English name, as a common title | the same, but it knows chapter 1's | knows all           |
| Chapter 1's frame and entrance | doesn't know them                   | knows both                         | knows both          |
| Frames of chapters 2 to 7      | doesn't know them                   | doesn't know them                  | knows all           |
| A friend's portrait            | the default picture                 | the default picture                | the default picture |
| A sticker                      | its stand-in emote                  | its stand-in emote                 | its stand-in emote  |

**Looked at in app 1.0** (1 Jan, run from its own commit in the harness):

- In the Lobby's party, a friend with the finale's or chapter 1's entrance,
  the Eighth Note aura and the Pearlwater frame stands and greets like anyone.
  Nothing extra is drawn and nothing fails.
- In the pick room, an unknown frame shows as the plain portrait, with no
  empty ring.
- In a fight, the unknown aura and entrance reach the drawing code without an
  error. The pictures prove no more than that: a known aura could not be told
  in them either.
- A Keeper's note in the Plaza: 1.0 has no listener for it (read in code).

1.1 and 1.2 were read in code, not run.

## Which chapters are out on day one

**All of them** (the owner, 1 Jan 2027, 1:23 AM PT, on #320: "Mở hết một
lượt"), after "chapters 1 and 2, then one a week" had been proposed. A player
still goes through them in order: a chapter opens when the one before it is
finished.

```ts
export const STORY_RELEASES: readonly StoryRelease[] = [
  { chapter: "c1", released: true },
  { chapter: "c2", released: true },
  { chapter: "c3", released: true },
  { chapter: "c4", released: true },
  { chapter: "c5", released: true },
  { chapter: "c6", released: true },
  { chapter: "c7", released: true },
  { chapter: "finale", released: true },
];
```

`storyReleaseProblems` finds nothing wrong with these rows. They go in with
the switch PR, not before.

What it means for the rest of this list:

- About 2 hours for a skilled player and 3.5 for an ordinary one, comics
  read ([how long a chapter lasts](#how-long-a-chapter-lasts)), and 7,830
  coins from first clears and chests, more than a Legendary skin's 6,000.
- A fault in a late chapter can't be mended in the weeks before it opens, so
  C9, C10 and C11 cover all eight.
- "Coming soon" is never read on the map or on a comic's last page. "More
  chapters soon" on the cards would greet whoever has finished it all: A9.
- Everything in B for chapters 5 to 7 and the finale is due before the
  switch.

### How long a chapter lasts

Fights: each stage played 48 times by two bots
in the server's own story rooms (`scripts/balance/story-stages.ts`), the mean time of a win. Comics: what Auto takes to turn every page in English. Both
leave out the map, the page before a fight, results and loading, so real play
is longer.

| Chapter                    | Fights, skilled | Fights, ordinary | Comics on Auto | Together, skilled | ordinary |
| -------------------------- | --------------- | ---------------- | -------------- | ----------------- | -------- |
| 1                          | 6.6 min         | 13 min           | 6.9 min        | 13 min            | 20 min   |
| 2                          | 8.3             | 18               | 6.4            | 15                | 24       |
| 3                          | 7.6             | 16               | 6.2            | 14                | 22       |
| 4                          | 7.2             | 14               | 6.3            | 13                | 20       |
| 5                          | 10.7            | 39               | 10.4           | 21                | 49       |
| 6                          | 8.7             | 28               | 8.5            | 17                | 36       |
| 7                          | 7.1             | 18               | 8.8            | 16                | 27       |
| Finale, without the Octave | 2 to 7          | 3                | 7.9            | 10 to 15          | 11       |

Skilled is the human-like bot, which rarely loses: the mean win, once.
Ordinary is the Normal bot, its lost tries added as if each lasted as long as
a win. A person learns from a lost try and a bot doesn't, so the ordinary
numbers are on the long side. The bots can't win the finale's fourth stage
(the Octave), and take 21 or 333 seconds over its fifth, so the finale is a
guess.

Chapter 5 took an ordinary player about two hours before its two walls were
lowered ([balance-runs/story-slope.md](balance-runs/story-slope.md)).
