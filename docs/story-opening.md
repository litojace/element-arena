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

| #   | What must be true                                                                                                                                                                                                                              | Who                       | Where                                                                          | Proved by                                                                                                                                             | State                                                                               |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| A1  | `STORY_MODE_ON` is true in the build that goes to Apple and Google, or the apps carry no story at all                                                                                                                                          | this session              | `story-flag.ts`, the switch PR                                                 | `story-cut.test.ts`; the built app's file list                                                                                                        | open, drafted after the story's PRs                                                 |
| A2  | The game shows the story only when the **server** says it is open for this account. Today, with the flag true and the server off, PLAY and the Plaza's gate would show a story that answers "Story mode isn't open yet."                       | this session              | `story-flag.ts`, `story-finished-wiring.ts`, `lobby/menu.ts`, `lobby/hub.ts`   | a unit test and the play-modes and trailhead specs, server on and server off                                                                          | open, in the switch PR                                                              |
| A3  | Apple and Google can open the story before every player can                                                                                                                                                                                    | this session              | `STORY_EARLY_ACCOUNTS`: `apps/server/src/story/early-accounts.ts`, `access.ts` | `story-early.test.ts`: a named account gets every chapter, the one beside it nothing, the admin routes refuse it, no id in the log; nobody by default | built (LEAD's yes, 1 Jan), its PR into 2.0. Its value on Render: owner              |
| A4  | The release rows say what is out on day one                                                                                                                                                                                                    | owner chooses             | `apps/server/src/story/releases.ts`                                            | `storyReleaseProblems` at the server's start; `story-routes.test.ts`                                                                                  | owner. LEAD and this session recommend draft (c), chapters 1 and 2, then one a week |
| A5  | `STORY_ENABLED=on` on production's game server                                                                                                                                                                                                 | owner                     | Render                                                                         | `GET /api/story?content=8` without a login answers 401 (404 on 1 Jan, checked)                                                                        | owner, on the day                                                                   |
| A6  | The story stands in the list of things that open by level (7), with its "Unlocked" sheet. `story-entry.ts` promises it; `feature-unlocks.ts` has no such row                                                                                   | this session              | `feature-unlocks.ts` and its six languages                                     | its unit test; the sheet looked at at 667×375                                                                                                         | open, in the switch PR                                                              |
| A7  | Players already past level 7 are told too: the premiere greets them once                                                                                                                                                                       | premiere                  | `claude/story-premiere-2-0`, `app/story-intro-wiring.ts`                       | its specs, with an old account and a new one                                                                                                          | under way, no PR yet                                                                |
| A8  | The tests that assume "off" are each looked at. Three step aside when the flag is on and would test nothing (`story-entry`, `story-intro-off`, `readme-shots`), one fails outright (`story-comic.test.ts:614`), `story-cut` follows the flag   | this session              | those files                                                                    | the suite, and each test broken once on purpose                                                                                                       | open, in the switch PR                                                              |
| A9  | Who has finished the **finale** isn't told "More chapters soon": PLAY's card and the Lobby's poster say it to anyone who is caught up, in six languages (`storyintro.card.done.line`). True until the finale, a promise we can't keep after it | this session, after #2147 | `story-now.ts`, `play-card.ts`, `lobby-poster.ts`                              | a unit test with every chapter done                                                                                                                   | open                                                                                |

### B. The story itself, still on its way into 2.0

| #   | What                                                                      | Where                                                                   | State on 1 Jan, 1:05 AM PT                                         |
| --- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------ |
| B1  | Chapter 1's rock                                                          | #2206                                                                   | open                                                               |
| B2  | The page before a fight                                                   | #2193                                                                   | open; its session says the owner approved it and tests are running |
| B3  | The Lobby's story poster, Golden Hour by the coins                        | #2147                                                                   | open                                                               |
| B4  | Comic buttons, and the pages Android closed                               | `claude/comic-buttons-2-0` 513b11ab8                                    | no PR yet                                                          |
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

One small point: the chapters' data files still open with "A draft until
chapter N ships" (`packages/shared/src/story/chapters/`). Comments only; the
switch PR rewrites them.

### C. Seen working, outside the test suite

| #   | What must be seen                                                                                                                                                                                                             | Who                       | Proved by                                                                  | State                                                               |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| C1  | **A whole chapter and then its Keeper's stage on a real iPhone**, the page never closed for its memory. The flag's own comment asks for it. Suggested: chapter 1 (the heaviest comic is its last) and, if released, chapter 7 | owner, on TestFlight      | the owner's word, with the phone's model; no crash in the log              | open. **No iPhone has ever been measured**                          |
| C2  | The same on a real Android phone with little memory                                                                                                                                                                           | the comic buttons session | its numbers (asked 1 Jan)                                                  | under way                                                           |
| C3  | On the test server: a stage won and its stars, coins and chest saved and still there after a restart; chapter 2 opening after chapter 1; the Plaza's south gate                                                               | this session              | a run with a test account against the test database                        | open                                                                |
| C4  | Account deletion takes the story's rows with it                                                                                                                                                                               | done in the schema        | `on delete cascade` on both tables (20261218120000)                        | **done** in code; not tried on a live account                       |
| C5  | The story's migrations are on production                                                                                                                                                                                      | done                      | every story migration is on `main`, which applies them                     | **done**. 2.0 has ten others that `main` lacks; none is the story's |
| C6  | The server has room: each story fight is a room of its own. `render.yaml` asks for the larger plan before a launch                                                                                                            | owner                     | Render's plan; docs say about 60 people fighting today                     | owner                                                               |
| C7  | Apps 1.0 to 1.2 beside a story player: no card, no request, no error                                                                                                                                                          | this session              | read in code; then a 1.2 build beside a player wearing each kind of reward | half done ([what they see](#what-apps-10-to-12-see))                |
| C8  | The story can be closed again in a minute if something is wrong                                                                                                                                                               | this session              | switch off on the test server: card and gate go, progress stays            | open; true only once A2 is in                                       |

### D. Left over from the re-read (account 1, 1 Jan)

| #   | What                                                | State                                                                                                                                                                                                                                                                                                                             |
| --- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | The stage-by-stage counts of the chapters           | Counted from the catalog: chapters 1 to 7 have **8 stages each** (road + side: 7+1, 6+2, 6+2, 7+1, 7+1, 6+2, 7+1), the finale **5**: 61 stages. First clears pay 500 coins a chapter and chests 500; the finale 430 and 400. Which counts account 1 meant: asked through LEAD. Still to do: hold each doc's numbers against these |
| D2  | The shadow test's allowance for unfinished chapters | Not found: `story-comic-shadows.test.ts` has three strict tests and no allowance, and none of the nine branches above adds one. Either it is already gone or it is under another name. LEAD asked account 1                                                                                                                       |

### E. Words outside the game

Facts only here; every word players or the stores read waits for the owner.

| #   | What says "off" or says nothing today                                                                                              | Who                                     | State                                                                                                                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| E1  | The 2.0 store text and the reviewer's notes (`docs/app-store-2-0.md:120` says the story is not in the app)                         | account 1; the owner approves           | draft on `claude/app-store-2-0-story`. It says "Chapter 1 is open now, and more follow": right for weekly chapters, **wrong for all at once**    |
| E2  | `docs/app-store-listing.md` lines 275, 352, 379 and 402 to 419 (the same for 1.x)                                                  | account 1                               | 1.x's own record: it stays true of 1.x                                                                                                           |
| E3  | `docs/ios-app.md`, "Story mode stays out of the apps"                                                                              | this session, switch PR                 | open                                                                                                                                             |
| E4  | `docs/story-server.md` (lines 3 to 8, the switches), `story-finale.md:4`, `story-introduction.md`, `hidden-picks.md:170`           | this session, switch PR                 | open                                                                                                                                             |
| E5  | README: no word of the story, and the play-modes picture leaves its card out (`readme-shots.spec.ts:80`)                           | this session, switch PR                 | open                                                                                                                                             |
| E6  | The website: no word of the story anywhere (each "story" on it is a costume's)                                                     | this session drafts, the owner approves | a short part, in the site's languages, beside the switch PR; live with 2.0, not before                                                           |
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
Chromium gives them back; Safari is unmeasured (C1). If C1 fails, the change
that lets them go is ready on `claude/story-comic-lets-go` (ec030760f).
Android's numbers come from the comic buttons session (C2).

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
| **2. Open the web first.** `STORY_ENABLED=on` when 2.0 reaches the website                                                                                                                              | every web player at level 7                       | No code for the review. Web players are through chapter 1 days before the App Store has it, and its weekly clock starts on the web's day. If Apple is slow, the gap grows. Nothing to explain to Apple                                                                                     |
| **3. Hold the website at 1.x** while the server runs 2.0 with the story on                                                                                                                              | whoever reviews the app                           | The website and the server go live together today, daily: that has to be held for the whole review, with every other fix to the page. And the web's first day on 2.0 is then the launch day, untried                                                                                       |
| **4. By content version.** Rows ask for a version only the new app says it has                                                                                                                          | whoever has the app                               | The version means "what this build can draw". Said differently by two builds with the same content, it lies, and a web player would be told to update a page that is up to date. Not advised                                                                                               |
| **An admin account for Apple**                                                                                                                                                                          | -                                                 | Never                                                                                                                                                                                                                                                                                      |

**Way 1, with way 2 as the spare.** If the named account gives
any trouble in review, the owner turns `STORY_ENABLED` on and answers Apple;
nothing needs a new build.

Way 1 opens **every** chapter the build holds to the named account, as it
does for an admin, whatever the release rows say. Apple then can see all that
the app carries. A chapter opens only after the one before it is finished, so
the demo account is played forward before it is handed over.

| Step | What                                                                                                                                             | Who                        | Stop if                                             |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- | --------------------------------------------------- |
| 1    | All of B is in 2.0; the switch PR joins last; 2.0's full run is green                                                                            | LEAD                       | anything is red                                     |
| 2    | Test server: `STORY_ENABLED=on`, a whole chapter, its rewards (C3), then off again (C8)                                                          | this session               | a reward is lost, or a card stays behind            |
| 3    | TestFlight and an Android test build against the test server: C1 and C2                                                                          | owner                      | the page closes: take the ready change, build again |
| 4    | 2.0's server and website go live, `STORY_ENABLED` not set. Web players see no story: same as the day before                                      | LEAD and the owner         | the story shows to anyone                           |
| 5    | The named-accounts setting gets the demo account. It is past level 7 and played some chapters forward. Open it once in the very build Apple gets | owner, with this session   | the demo account has no story                       |
| 6    | Send to Apple and Google with the approved notes, **Manually release this version**                                                              | owner                      | the notes don't match the rows chosen in A4         |
| 7    | Approved: check A4's rows are live on the server                                                                                                 | this session               | `releases.ts` on production isn't what was chosen   |
| 8    | Set `STORY_ENABLED=on`, wait for the server to start again, see the story with an ordinary account on the web. **Then** press Release            | owner; this session checks | an ordinary account has no story                    |
| 9    | Take the named-accounts setting away. Any later week's chapter is its own small PR                                                               | owner; this session        |                                                     |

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

A frame or entrance a version doesn't know should simply not be drawn, as
with any newer item. That, and a Keeper's note in the Plaza, still has to be
**looked at** in a 1.0 or 1.1 build (C7).

## Which chapters are out on day one

The owner chooses; all three are drafts, not in the code.

**How long a chapter lasts.** Fights: each stage played 48 times by two bots
in the server's own story rooms (`scripts/balance/story-stages.ts`), the mean time of a win. Comics: what Auto takes to turn every page in English. Both
leave out the map, the page before a fight, results and loading, so real play
is longer.

| Chapter                    | Fights, skilled | Fights, ordinary | Comics on Auto | Together, skilled | ordinary |
| -------------------------- | --------------- | ---------------- | -------------- | ----------------- | -------- |
| 1                          | 6.6 min         | 13 min           | 6.9 min        | 13 min            | 20 min   |
| 2                          | 8.3             | 18               | 6.4            | 15                | 24       |
| 3                          | 7.6             | 16               | 6.2            | 14                | 22       |
| 4                          | 7.2             | 14               | 6.3            | 13                | 20       |
| 5                          | 11.2            | **109**          | 10.4           | 22                | 119      |
| 6                          | 8.7             | 28               | 8.5            | 17                | 36       |
| 7                          | 7.2             | 19               | 8.8            | 16                | 28       |
| Finale, without the Octave | 2 to 7          | 3                | 7.9            | 10 to 15          | 11       |

Skilled is the human-like bot, which rarely loses: the mean win, once.
Ordinary is the Normal bot, its lost tries added as if each lasted as long as
a win. A person learns from a lost try and a bot doesn't, so the ordinary
numbers are on the long side. The bots can't win the finale's fourth stage
(the Octave), and take 21 or 333 seconds over its fifth, so the finale is a
guess.

**Chapter 5 stands out.** Two stages on its main road, which must be won to
reach its Keeper, stop the Normal bot nearly every time: `c5-t4` (first of
four to two rounds) 4 wins in 48, `c5-t6` (Halcyra at Hard) 3 in 48. The
human-like bot wins 79% and 77% there. The balance was set by that second bot
([balance-runs/story-c5.md](balance-runs/story-c5.md)), so this may be as
meant; whoever owns the chapter should decide before it opens.

| In week one a player can          | (a) One chapter a week                                  | (b) All at once                                                                                                |
| --------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| play for the first time           | chapter 1: about 15 to 25 minutes, one evening          | eight chapters: about 2 hours for a skilled player, 4 to 5 for an ordinary one, nearly half of it in chapter 5 |
| do after that                     | the stars they missed, Encores, comics again; then wait | the same, over 61 stages                                                                                       |
| earn from first clears and chests | 1,000 coins                                             | 7,830 coins, more than a Legendary skin's 6,000                                                                |
| look forward to                   | a new chapter each week, seven more times               | nothing new from the story                                                                                     |
| run into                          | one chapter's pictures, the lightest load on a phone    | every comic in a row, the heaviest                                                                             |
| The store text that fits          | account 1's draft as it stands                          | needs new words                                                                                                |

**Recommended: (c), chapters 1 and 2 on day one, then one a week** (LEAD
agrees, 1 Jan). Week one is two chapters and two Keepers, about 30 to 45
minutes and 2,000 coins; then something new each week for
six weeks more. Players come back, and a fault met early is mended before the next
chapter. (a) alone is a headline feature that is over in one evening; (b)
leaves nothing to come back for. The store text's "Chapter 1 is open now, and
more follow" needs its number changed for (c).

**How (c) reads in the game, checked in the words and the code:**

- Chapter 2 ends on a cliffhanger that points at chapter 3: a letter says to
  ask the gardener, and the gardens across the water go dark. Its last page
  then says "Chapter 3 · (its title) · Coming soon"
  (`story/next-chapter.ts`), and "Next: ..." once it is out.
- On the map, chapter 3 and every later region say **"Coming soon"** when the
  rows give no `date`. With a date they say "Out" and that day: a promise. So no
  row has one.
- PLAY's card and the Lobby's poster say "All caught up · More chapters
  soon".
- Nothing names a week or a day anywhere.

(a) and (c): each later week is one row more, merged and deployed.

```ts
export const STORY_RELEASES: readonly StoryRelease[] = [
  { chapter: "c1", released: true },
];
```

(c)

```ts
export const STORY_RELEASES: readonly StoryRelease[] = [
  { chapter: "c1", released: true },
  { chapter: "c2", released: true },
];
```

A chapter that isn't out needs no row: the map says "Coming soon" either way.

(b)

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
