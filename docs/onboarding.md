# Onboarding: the Lobby tour and How to play

How a new player learns the game, and what we took from bigger games.
Code: `apps/client/src/hub-tour.ts` (tour), `apps/client/src/how-to-play.ts`
(reference screen), `getting-started.ts` (first steps), `training/` (the
training match). Tests: `tests/unit/hub-tour.test.ts`,
`tests/unit/how-to-play.test.ts`, `tests/visual/hub-tour.spec.ts`.

## What big games do (research, Nov 2026)

Sources were checked where the page could be read; others come from search
summaries and are marked. No reliable public numbers on tutorial skip rates
were found for any of these games, so none are quoted here.

1. **Teach by doing.** Brawl Stars puts new players in a short controls
   tutorial and a bot match before the lobby (secondary). Celia Hodent's GDC
   2016 onboarding talk (Fortnite UX) argues for active tutorials
   (gdcvault.com/play/1022951).
2. **Several short lessons at the right moment beat one long one.** Apple's
   guide cites Clash Royale's five short tutorials, and says to explain
   side systems (daily challenges, leaderboards, purchases) in context,
   after onboarding (developer.apple.com/app-store/onboarding-for-games,
   read in full).
3. **Few coach marks, about what is on screen.** NN/g warns that a run of
   coach marks strains memory and makes an app look harder
   (nngroup.com/articles/mobile-instructional-overlay; snippet only).
4. **Let players skip, and replay later.** Wild Rift asks if you have played
   League and lets you skip; Hearthstone's practice matches can be skipped
   (both secondary). Pokémon UNITE keeps its tutorials under Practice;
   Genshin keeps tutorial cards in its Archive (secondary). Apple: offer a
   reference section players can open at any time.
5. **A tutorial is worth more in a more complex game.** A CHI 2012 study of
   45,000 players found tutorials raised play time by up to 29% only in the
   most complex game (grail.cs.washington.edu/projects/game-abtesting/chi2012).
   Our battles are complex enough; the hub menus are not, so the hub tour is
   short and the battle is taught by playing it.
6. **Help screens:** topics in tabs, one idea per card, a picture and one to
   three sentences, and a way to go and try it (UNITE ties guides to its
   training mode).

## What we do

| Moment               | What                                                                                                                                     | Where                       |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| First loading        | It opens into the **training match**, then choosing a fighter                                                                            | `training/`                 |
| First Lobby          | A new guest's **save your account** warning                                                                                              | `guest-warning.ts`          |
| After it (level ≤ 5) | **Lobby tour**: 6 spotlights (PLAY, rail, cards, fighter, Lobby/Plaza, Menu). Skip on every step, no confirmation. Esc skips, → is Next. | `hub-tour.ts`               |
| Lobby                | **Getting started**: 4 steps (bot match, the story's first stage, Cragmuff, wear the reward)                                             | `getting-started.ts`        |
| First battle         | **Training match**: time stops, the real button lights up, the player presses it (below)                                                 | `training/`                 |
| Level 2              | **The story's film**, after the first win ([story-introduction.md](story-introduction.md))                                               | `app/story-intro-wiring.ts` |
| Levels 2 to 6        | **Unlocked** dialog: what has opened since (Missions, the Spire, the Plaza, the Shop, Ranks, a raid boss), on one sheet                  | `lobby/openings.ts`         |
| First visit          | Feature tips already in place: Plaza help (desktop), Spire guide, mission "how to complete"                                              | each screen                 |
| Any time             | **How to play**: Basics, Battle, Controls, Modes, Progress, Plaza & friends; Go buttons open the feature; "Replay the Lobby tour"        | `how-to-play.ts`            |

Rules kept:

- **Data, not branches.** Tour steps and help cards are arrays. A step
  whose target isn't on screen is passed over; a new mode is a new card.
  Numbers (rounds, EX cost, orb heal, fighter count, rites) come from the
  shared rules, so the text can't drift; the unit test checks it.
- **Phones first.** The bubble is placed beside its target inside the
  safe area (`placeBubble`, unit-tested); controls show the device in use
  (touch buttons on a phone, the player's own keys, controller names).
- **How the tour ended is kept with the account** (migration
  `20261121090000_lobby_tour.sql`: `arena_preferences.tour`,
  `tour_reached`, `tour_at`; `GET`/`POST /api/account/tour`), and in this
  browser too (`arena-tour:<account>`). The browser answers first; only
  when it has never seen the tour end does the client ask the account, once,
  and it starts the tour after the answer (no answer: it shows it). So
  another device doesn't show it again.
- **Every ending is counted:** the server logs one `arena-tour` line
  (`result`, `reached`, `steps`, `replay`; no account), and the database
  row is the per-account record the funnel query reads
  (`docs/player-funnel.md`). A replay that ends differently replaces the
  row.

## The first match is a training match (2.0, 1 Jan 2027)

The owner asked for it: every new player's first battle is a guided match
that stops time, lights up the real button, lets the player press it and
shows what it does. Facts behind it (1 Jan 2027): of 32 accounts whose first
finished match was against a bot, 12 lost it, and 5 of those 12 never
finished another (6 of the 20 who won).

**Today's first minutes, played** (harness, 667x375, the server's own room
and Easy bot, standing still like a player still reading): six tour cards of
menus; THE REVEAL and a second wait for I'M READY; the bot's first hit about
2.5 s after GO; knocked out after about 25 s with the coach still on "Drag
the left side"; the coach's line over the bot's name; four skill icons and
not a word on what they do; GOOD FIGHT 0-1 and a PLAY AGAIN that doesn't say
the next match is longer.

**What we took from others.** Little is written down about how the big games
run their first fight: whether time stops, how controls are lit and how long
it takes were not found for any of Brawl Stars, Wild Rift, Mobile Legends,
Honor of Kings or Pokémon UNITE (search summaries only; only Apple's page was
read). A fixed first champion is common (Shelly, Layla), and Wild Rift gives
the choice straight after. Apple: one short step at a time, a way to skip, a
replay, unguided play soon. Players complain of tutorials that are long,
can't be skipped, come back for veterans, or get stuck. One designer (George
Fan, Plants vs. Zombies) advises **against** stopping the game for a message,
so ours stops only for a press, never for an OK, and a step the player
already knows doesn't stop at all.

### Who gets it

An account or guest that has finished no match and has neither done nor
skipped the training (`arena_my_training()`). Older apps never ask for it.

### One way in, one thing at a time

The order is the owner's (1 Jan 2027: no Lobby before the training), and
`training/first-battle.ts` keeps it:

1. Sign in, or a guest pass.
2. **One loading** (the startup curtain, [loading-screens.md](loading-screens.md)):
   the account's answer, the room and its arena load under it. No Lobby
   shows before the training, not for a frame.
3. The training match, played or skipped.
4. Choosing a fighter.
5. The Lobby, and on it, one after the other: a new guest's "save your
   account" warning (0.6 s after the Lobby is clear), the Lobby tour (0.9 s
   after that is answered), then what else waits (a thank-you, the gift, the
   unlock sheet, the story's premiere: `firstBattleAhead`).

What can come between:

- **The answer or the room doesn't come.** The curtain waits at most 1.5 s
  more for the answer once the Lobby is complete (`FIRST_BATTLE_WAIT_MS`),
  and 12 s in all for the room. Then the Lobby opens, with the warning and
  the tour; PLAY and Getting started's first step lead to the training. It
  never opens by itself once the Lobby shows.
- **They came for somebody:** a friend's invite, a room code, a link, a
  party, a match to watch. They go there; the training waits for PLAY, and a
  player who has finished a match by then never sees it.
- **The game is closed in the middle.** The next start goes straight into
  the training again. The guest's warning is owed on the device
  (`guest-warning.ts`) until it is answered.
- **The first battle is behind them.** The device keeps that
  (`arena-first-battle-behind`), so later starts neither ask nor wait.
- **Sound** starts with a touch, as browsers want: the sign-in tap, or the
  first touch of someone who comes back already signed in.

### The fight

Pyranda (always) against **Glacelle** on the practice court (Lily Marsh, no
hazards). Of the 18, Glacelle's Frost Bloom teaches dodging best:

- It is a circle on the floor that fills and goes off, the language most area
  attacks in the game speak, so the lesson carries over. Tidefin's wave and
  Wombolder's rush cross the whole court (a dash sideways, not "out").
- It controls: it freezes for 0.9 s, which nobody misreads.
- Ice against our fire fox needs no explanation.
- Measured: with 0.2 s or more left, a dash in any of eight directions, or
  with no direction at all, leaves the circle from its middle. The room stops
  with 0.3 s left.

| #   | Step                                        | Time                | English (touch)                                                   | Tiếng Việt                                              |
| --- | ------------------------------------------- | ------------------- | ----------------------------------------------------------------- | ------------------------------------------------------- |
| 1   | `move`: a gold light to the left            | runs                | Slide your thumb here. Walk to the gold light!                    | Trượt ngón cái ở đây. Đi tới vùng sáng vàng nha!        |
| 2   | `attack`: Glacelle walks in                 | stops until pressed | Hold this button! Throw lots of fire!                             | Giữ nút này! Ném thật nhiều lửa!                        |
| 3   | `coals`: Hot Coals                          | stops               | Tap! Heat the floor under Glacelle!                               | Chạm! Làm nóng sàn dưới chân Glacelle!                  |
| 4   | `mortar`: Chestnut Mortar, on the hot floor | stops               | Now tap! Chestnuts hit harder on hot coals!                       | Giờ chạm! Hạt dẻ trên than nóng đánh đau hơn!           |
| 5   | `curtain`: an ice shard is in the air       | stops               | Ice shot coming! Tap for a wall of fire!                          | Băng bay tới kìa! Chạm để dựng tường lửa!               |
|     | the curtain burns                           | runs                | The wall of fire stops every shot!                                | Tường lửa chặn hết đạn băng luôn!                       |
| 6   | `dash`: Frost Bloom under you, 0.3 s left   | stops               | The ice is about to freeze you! Slide along the arrow, then dash! | Băng sắp đóng cứng bạn rồi! Kéo theo mũi tên rồi lướt!  |
|     | the joystick is held that way               | stops               | Keep holding! Now tap Dash!                                       | Giữ nguyên nha! Giờ chạm Lướt!                          |
| 7   | `heal`: one hit, then the green orb         | stops               | Ouch! Run to the green orb!                                       | Ui, mất máu rồi! Chạy tới ngọc xanh!                    |
|     | it is taken: three pages, read with Next    | stops               | 25% health back! / Only one orb! / First orb at 8 seconds         | Hồi 25% máu! / Chỉ có một ngọc! / Ngọc đầu tiên: giây 8 |
| 8   | `charge`: the gold orb at the other spot    | runs                | Gold charges your ultimate! Go grab it!                           | Ngọc vàng nạp tuyệt chiêu! Lấy luôn đi!                 |
| 9   | `ultimate`: the gold orb has filled it      | stops               | Your ultimate is full! Tap for a chestnut storm!                  | Tuyệt chiêu đầy rồi! Chạm để gọi bão hạt dẻ!            |
| 10  | `finish`: nothing lit                       | runs                | Your turn! Use everything you know!                               | Tới lượt bạn! Xài hết chiêu vừa học nha!                |

Coals come before the Mortar because that is her combo: toast, then chestnut.
On keys and controllers the line names the player's own key ("Press E!").
Jump is left out: nothing here needs it, and it doesn't clear Frost Bloom.
How to play has it.

- **Time runs between stops**, so the player sees what the press did before
  the next one.
- **Only the lit control answers** while time stands still, and it aims at
  Glacelle for a player who just taps.
- **The curtain is seen to work** (owner, 1 Jan 2027: let her go on shooting,
  to see the skill better). Once it is up Glacelle throws at it every 0.6 s,
  with no stop and no other note, and the next step waits until four shots
  have died on it (4 s at most). Nothing hurts the player meanwhile, wherever
  they walk.
- **The dash is taught with the joystick**, as in a real fight (owner, the
  same day). Both are lit, the paw slides the joystick's knob the way out,
  and a gold arrow on the ground ends where the dash lands. The server picks
  the way from where the player, the walls and Glacelle are (`way-out.ts`):
  straight ways first, away from her. Any way that leaves the ice will do.
  With the joystick at rest the game's dash goes where the fighter faces, so
  a dash with no way out held is told once more; the next one is carried out
  the way shown. On keys the line names the key to hold (D for the right, two keys for a slant) and the dash's.
- **The two orbs are the match's own** (owner, 1 Jan 2027: teach health and
  energy too; `orb-steps.ts`): at the court's own spots, taken by the match's
  own rule, with its heal and charge. Only when and where they come is the
  lesson's. One throw of Glacelle's takes the player to 60% of their health,
  nothing else in the training takes any before `finish`. The ultimate's meter
  stands one gold orb short of full, so the orb fills it and its step follows.
  An orb waits as long as it takes: it never fades, Glacelle neither takes it
  nor shoots, and she keeps clear of the walk. The green one comes at the
  first spot a duel uses, the gold one at the other, or whichever is in sight.
  The step's marks fade where an orb lies under them.
  The line under them goes below the orb, or away where a fighter's name is
  (`training/line-place.ts`).
- **What to know of orbs is a panel, not a passing line** (owner, 2 Jan 2027:
  it matters too much to be missed; `training/orb-facts.ts`). Once the green
  orb has healed, time stops, the match is dimmed, and three pages are read
  with Next (a tap, Enter or Space, a controller's A): what the green orb
  gives back; that a 1v1 has just one orb at a time; when the first comes,
  how often the next, and that color and place take turns. Skip stays in
  reach over it, and a thumb still hammering Attack turns no page. The
  pictures are drawn behind the loading. Every number and orb in them is read
  from `RULES` (`training/orb-rules.ts`), and in `finish` the orbs come by the
  real rule, the first at `RULES.orbFirstPvp`, so what was read is seen to be
  true. How to play says the same, and what 2v2 and free-for-all do.
- **Nobody loses.** The player's health has a floor; Glacelle can't be beaten
  before `finish`, where she starts with full health again, and has her own
  script, not a bot level.
- **Nobody is stuck.** After a few seconds without the press the line's second
  hint comes. A Bloom that catches the player anyway comes again, three at
  most, then the lesson goes on. `move` waits for the player's first walk
  however long it takes (a step ticks only when they did something), and
  counts after 12 s of walking about. `finish` ends after 40 s at the latest: Glacelle yields.
- **Skilled players** pass without stops: an attack, skill or ultimate that
  lands by itself while time runs counts for its step. Or they skip.

### The freeze

Time stops in the room, on the server, in `TrainingArena` alone
(`apps/server/src/training/`): while a step waits, its `tick()` returns before
the simulation runs, so nothing moves, no timer, cooldown, burn or
regeneration counts, and an input that isn't the awaited one is answered and
dropped. The first input that holds the awaited action starts time again and
is played as it is. No other room has the code: the base `Arena` knows nothing
of it, the client can't ask for a stop (only hold its own training while the
skip question or the orbs' facts are open), and the room has one seat, no code to join and no
watchers.

On the phone the battle's picture holds still with it, the real control stays
bright through a dim, and presses go through the game's own controls, so
touch, keys, mouse and controller all work and no second button is drawn.
A controller on a phone lights the same touch buttons and names its own.

### Skip, leaving and coming back

- **Skip** is in the corner the whole time. It asks first, with time stopped:
  "Skip the training?" / "Know how to move, attack, dash and use skills? It
  takes about a minute." **Keep training** is the gold button, **Skip** the
  red one. A controller opens it with View (Back, Select), and the button
  says so.
- **A locked phone or a lost connection**: the room waits a minute, as every
  room does, and goes on at the same step. Later than that, the next PLAY
  starts a new room at the step reached (the server keeps it for a day; a
  deploy forgets it).
- **Done or skipped** is kept with the account (`arena_preferences`), so
  another device knows.

### After it

- Done: Pyranda celebrates, the reward, and **PICK YOUR FIGHTER** opens the
  Fighters screen, for this one visit as a first choice
  (`RosterData.firstPick`): the heading says CHOOSE YOUR FIGHTER, Pyranda comes
  first, and the gold button, live from the start, follows the card tapped
  ("PLAY AS VOLTKIT"). One press keeps the fighter and goes to the Lobby; the ×
  keeps Pyranda. Skipped: the same screen, without the reward. Until then
  Fighters can be looked at, and the Lobby shows Pyranda without the arrows.
- The first real match is gentler and one round long until the first win
  (below).
- **Reward: 100 coins**, once per account, only for a training played to its
  end by an account with no finished match. The server's room decides, never
  the client. About a minute's work against 20 coins for a won 3-minute
  match with people and 50 for day 1 of the daily gift, and a sixtieth of a
  Legendary: a good first smile, and too little to make accounts for.
- **Replay** from How to play, any time, without the reward.
- **Counted** as `arena-training` lines: the step reached, done / skipped /
  left, seconds, the device kind, replay or not. No account.

### The first real match

- **The Easy bot is a "rookie" until the first win** (`ROOKIE_PROFILE`,
  `levelFor` in `apps/server/src/bot.ts`): the same fighter, kit and health,
  but it reacts late, aims loosely, uses few skills and takes long pauses.
  To the player it is the Easy bot they chose; someone who picks Normal or
  Hard meets that one. From the first win on it is Easy as everyone has it.
- **Measured** with `scripts/balance/first-match.ts`, one round, every
  champion against every other (306 matches each), played by a stand-in
  newcomer (`NEWCOMER_PROFILE`, the weaker half of first-time players):

  | Newcomer against | Wins  | A match |
  | ---------------- | ----- | ------- |
  | Easy, before 2.0 | 23.2% | 43 s    |
  | Easy, now        | 41.2% | 48 s    |
  | The rookie       | 89.2% | 64 s    |
  | Normal           | 5.2%  | 32 s    |

  Real first matches against a bot were won 20 times in 32 (1 Jan 2027), by
  newcomers and by people who know such games together, so the stand-in is
  on the careful side. It is a model, not a person: check the real win rate
  from the `arena-match` lines (`botLevel` easy, `intro` 1) after release.

## A short first match, and features that open by level (26 Nov 2026)

Apple's guide (above, 2): let people play at once, teach in steps, bring in
side systems afterwards. Two changes follow it.

**The first matches are short.** A new account's match against a bot is one
round until it has won one, then first to two until it wins that, then the
usual first to three (`INTRO_ROUNDS` in `packages/shared/src/index.ts`). Until
2.0 it went by matches played, so a player who lost the first met a longer
second one, which read as a bug. An account with 10 matches behind it isn't
new, whatever it won (`INTRO_MATCHES`).

- Only a solo match against a bot (PLAY's default for a new player, the bot
  levels, Quick Match's fallback bot). A match between players always has
  its full length, so nobody's rating rides on one round; the weekly arcade
  keeps its own rules.
- The server decides: when a bot match starts it reads the account's
  matches and wins (`arena_my_progress`, 1.5 s at most; no answer means a
  full match) and remembers for the connection once an account is past
  them. A rematch in the same room counts on from who won.
- The results say the next match's length before PLAY AGAIN (`nextLength`
  in `results/end/pvp-end.ts`).
- The room's snapshot carries `introRounds`; the briefing ("One round: win
  it to take the match"), the HUD's "BO1" and the
  Lobby's mode hint ("Learning · one round") read it. An older app version
  shows "BO5" and the match still ends when the server says so.
- "Flawless" (win without dropping a round) can now be earned in that first
  round. It could already be earned 3–0 against an Easy bot.

**The first win reaches level 2.** A bot match pays 25 XP (50 with the Daily
Spark) and level 2 needs 100. The day's missions often add the rest, but not
every day's six do. So a won short match tops an account that is still
under level 2 up to it: the First Win XP (migration
`20261126120000_first_win_xp.sql`), what is missing and no more, at most
199 XP with the Spark, so it never skips level 3 by itself. The result
card lists it ("75 First Win bonus").

**Side systems open by level** (`apps/client/src/feature-unlocks.ts`):

| Level | Opens          | Where its padlock shows                           |
| ----- | -------------- | ------------------------------------------------- |
| 2     | Story Mode     | PLAY's story card, the guide's step               |
| 3     | Daily Missions | Rail, the Missions card                           |
| 3     | The Spire      | PLAY's Spire (the Raids list shows its tile then) |
| 4     | The Plaza      | The Lobby / Plaza switch                          |
| 5     | The Shop       | Rail                                              |
| 6     | Ranks          | Rail                                              |

- A locked button stays where it is with a pill, "Lv 3"; a tap says "Daily
  Missions open at Lv 3". A level that opens something shows the
  **Unlocked** dialog once on the Lobby (level, the feature in one line,
  what opens next while something does, Open / Later). However much opened,
  one dialog names it all: a row each with its own icon, an open padlock on
  the block, and one button that only closes it, since none of them is the one
  to go to. Its rows come from a list of sources (`lobby/openings.ts`: a new
  kind of thing that opens is a source there, never a dialog of its own).
- That dialog waits while something else is in front: the tour and the
  answer on it, another screen, PLAY's modes, and the story, from its map
  through a stage and back. So a chapter played in one go ends in one dialog,
  not one between every two stages. Its toasts wait too: Getting started's
  count stays on its card when the dialog is due.
- **Raids** can be looked into from the start. Each boss opens by its own two
  doors, the story or the raids ([boss-raid.md](boss-raid.md), "How a boss
  opens"), and the same dialog tells of it. The guide's boss step goes to
  Cragmuff's raid once it is open, else to its stage in the story, else it
  wears the padlock of level 6.
- Never locked: PLAY and every mode but the Spire, Fighters, Friends, the
  party, room codes and invites, Settings, the Wardrobe (a reward's "Wear
  it now"). Anything a friend invites you to opens whatever your level.
- It is pacing, not permission: the server allows these at any level (a raid
  boss is the one thing it checks).
  The client alone hides nothing and refuses nothing a link or an invite
  opens.
- The first time a browser sees an account it only remembers its level
  (`arena-unlocks:<account>`): no dialogs for features an account already
  had, or on a second device.
- Who this touched when it shipped (production, 26 Nov): 32 accounts; of
  the 9 seen in the week before, 6 were level 7 or above (no padlocks), 2
  level 1 and 1 level 3.
- Story Mode is in the list only for a player the server has opened it to
  ([story-server.md](story-server.md), "What the game asks"): nobody else
  reads that it is next. It has no row in the dialog: its film says it.
- The server can let one account in at any level (`openAtAnyLevel`): then
  nothing in this table waits.
- To move a feature, change its level in `FEATURE_UNLOCKS`; the padlocks,
  the messages, the dialog and the tests' table follow.

Tests: `tests/unit/intro-rounds.test.ts`, `tests/unit/feature-unlocks.test.ts`,
`tests/integration/intro-match.test.ts`, `tests/integration/first-win-xp.test.ts`,
`tests/visual/feature-unlocks.spec.ts`.

## The results celebrate what a match gave (26 Nov 2026)

A player should feel what they just earned before the button asks for
another match: XP, rank, coins and the medals a match brought stand on the
results screen, the season's and mastery's slow bars one tap away in its
Details. Every number comes from what the server already sends; nothing is
counted on the client that the server didn't save. The screen, its list of
every reward and note, and its tests: [results-2-0.md](results-2-0.md).

## The daily gift (26 Nov 2026)

No guest came back after their first day (`docs/player-funnel.md`, 16 Nov).
The mission streak's 300 coins need all six missions seven days running,
which only the keenest players reach; nothing rewarded simply showing up.
Apple's guide: show players what coming back regularly gives, with rewards
that grow with the days in a row.

| Day | Gift                                                              |
| --- | ----------------------------------------------------------------- |
| 1   | 50 coins                                                          |
| 2   | 100 XP                                                            |
| 3   | 75 coins                                                          |
| 4   | 150 XP                                                            |
| 5   | 100 coins                                                         |
| 6   | 200 XP                                                            |
| 7   | The Firefly aura in a player's first week; 200 coins from then on |

- **One a Pacific day** (the missions' day). The next day in a row is the
  next gift; after day 7 comes day 1 of the next week.
- **A missed day is forgiven once in a row:** two days after the last gift
  the row still goes on. Three or more days away, it starts again at day 1.
- **The cosmetic is the first week's only** (or its coins, for a player who
  owns it), so the Shop's prices keep their meaning: a week of gifts is 225
  coins, 425 from the second week, against about 300 to 400 a day from
  missions.
- **Where it shows:** the dialog opens on the Lobby while today's gift
  waits, with seven days, today's lit, and Claim. Once taken it says what
  it gave and what tomorrow's is. Later puts it away for this visit; its
  card on top of Missions opens it at any time (Claim takes it as it
  opens), and the rail's Missions dot shows while it waits. A match's result sheet says
  "Tomorrow's gift: 150 XP" in a line.
- **A brand-new player plays first:** the dialog waits until they have
  finished a match or reached level 2, and for the Lobby tour and the
  Unlocked dialog.
- **The database gives the gifts** (migration `20261126150000_daily_gift.sql`):
  `arena_daily_gift_claim()` locks the player's row, checks the day, and
  pays coins and XP as ledger rows keyed by the day, so a second claim
  (a double tap, two devices) pays nothing. The client's table
  (`packages/shared/src/daily-gifts.ts`) is only what it shows;
  `tests/integration/daily-gift.test.ts` holds the two together.
- XP from a gift is ordinary XP (the Daily Spark doubles it, the season
  counts it).

Code: `packages/shared/src/daily-gifts.ts`, `apps/client/src/daily-gift.ts`,
`GET /api/gift` and `POST /api/gift/claim` in `apps/server/src/accounts.ts`.
Tests: `tests/unit/daily-gift.test.ts`, `tests/integration/daily-gift.test.ts`,
`tests/integration/daily-gift-routes.test.ts`, `tests/visual/daily-gift.spec.ts`.

## The rank road

The fifth piece of the same plan (27 Nov 2026): the ten chess-title ranks
became seven tiers of three steps, each tier with a title and coins, a
shield after a promotion, and the player's rank always on the Lobby.
[rank-road.md](rank-road.md) has the table, the rules and the code.

## Next steps worth considering

- A short first-visit tip for screens that have none (Wardrobe, Ranks,
  Friends), as data in the same style.
- A reward for finishing Getting started (UNITE and Wild Rift do this).
- Read the tour query in `docs/player-funnel.md` after a week of new
  accounts: which step people skip at, and whether skipping changes who
  plays a first match.
