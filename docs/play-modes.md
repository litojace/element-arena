# PLAY's mode screen, the pick room and Roulette

The owner asked for these on 5 Dec 2026 (in Vietnamese) and approved them after a demo:

- a random-champion PvP mode that keeps the same win condition;
- PLAY opening a full-screen overlay that shows every mode (asked with a blur; the owner then chose a colour backdrop instead);
- the champion-select room redesigned "like big games".

## PLAY's mode screen

`apps/client/src/play-modes.ts`, `themes/poster/play-modes.css`.

**Layout.** A tap on PLAY covers the Lobby. A **Solo | Party** switch sits at the top, built like the Lobby's LOBBY | PLAZA (an ink block slanted with the Lobby's buttons, the chosen tab cream). It opens on **Party** when you are in a party and on **Solo** when you are alone; there is no "solo or party?" question first (owner, 6 Dec 2026, the order big games use: the party lives in the Lobby and PLAY follows it). Switching tabs changes the list in place.

- **Solo:** four big cards (Quick Match, 2v2 and Free-for-all with bots filling empty seats, Roulette), then a row of tiles: Vs AI (with its three level buttons, a tap starts at once), Practice, Raids and the Spire.
- **Party, in a party:** 1v1 Duel, 2v2, Free-for-all and Roulette as cards, then Raids, the Spire and Rooms. A party of two or three plays 2v2 with Hard bots filling the seats left: a party of two on one side and two bots on the other; a party of three keeps two together and the third gets a bot beside them. It is a bot match, and its pick room says Unranked where the rounds would be, with "Bot · Joins when you're all ready" in the other side's seats: it pays and records what a bot match does and moves no rank (any match with a bot in it never does: `arena_apply_ratings`), since winning against bots says nothing about a rank. Free-for-all works the same way (owner, 9 Dec 2026, `create {mode: "ffa", fill: true}`): a party of two goes straight in with two Hard bots (its card reads "Two of you + two bots"; just two is the Duel card beside it, so there is no question), and a party of three gets the "Just us, or bots?" question below, with Free-for-all's colour (`--mode-ffa`) on its kicker and edge: Just us is today's Free-for-all of three (a match against people: friend-room pay, ranked as a party room is), Fill with bots seats one Hard bot (a bot match, like any bot-filled Free-for-all: 25 XP, no coins, no rank). A card the party's size can't play says so in its line ("Needs a party of 2", for Duel) and shakes when tapped; nothing else is greyed.
- **Party, alone:** a panel in the cards' place, "Squad up first", with a gold **Invite friends** (the party invite list) and a teal **Find players** (Rooms' colour), which opens Rooms on Your party to open your party to everyone ([rooms.md](rooms.md)); the Rooms tile stays under it, to join someone else's party or room.
- **Solo, in a party:** one line, "You're in a party of N", and a red **Leave party** that asks first (`confirmModal({ danger: true })`); then the Solo list. Not a wall of "Solo only" tiles.
- Each card has its own field colour, the game's fighters drawn on it and short tags. The tiles share one ink style, with each mode's colour (tokens.css `--mode-*`, docs/ui-themes.md "Mode colours") on its icon and a thin top edge. The Spire's tile says **New** while a Spire zone is new to you (spire-nudge.ts; opening the Spire's page puts it out).
- The Rooms tile opens the list of rooms players opened for anyone ([rooms.md](rooms.md)); its Code button opens the play drawer, which has Join / Watch by code and the unlisted private room with Create.
- The Plaza is not on it (owner, 5 Dec 2026: "why is Plaza a mode?"): it is a place to hang out, reached by the hub's Plaza tab.
- A choice that can't be played now stays on the screen and says why ("Opens at Lv 3", "Needs a party of 4").

**Raids and the Spire start here** (6 Dec 2026). The Lobby lost its Raids rail button and its Spire card: PLAY's Raids and Spire tiles are the way in. The page they open starts its Solo | With party switch on the PLAY tab you came from. Getting started's raid step and How to play's "Open Raids" / "Open the Spire" still open them directly.

**Raids and the Spire are screens of their own** (owner, 10 Dec 2026: "t muốn raid và spire đều vô toàn màn hình như mode mới"). They used to open as a panel inside the Lobby, its top bar, rail and den around them, so picking them on PLAY seemed to drop you back in the Lobby. Now they cover the game as PLAY does, built the same way (`screens/raid-hall.ts`, `screens/raid-masthead.ts`, `themes/poster/raid-screen.css`): PLAY's burst of rays, in the page's own colour (the Raids' `--mode-raids` on the boss list, the boss's roster colour on its page, the Spire's `--mode-spire`), and PLAY's masthead: a red Back on the left, PLAY's gold kicker and the title (Raids, the boss's name, The Spire), and the page's switch in the middle where PLAY has Solo | Party (the boss filters on the list, the tabs on a boss's or the Spire's page). One Back replaced the page's "‹ All bosses" and ×: from a page you reached from the list it goes back to the list; otherwise out, to PLAY on the tab you came from when you came from PLAY, else to the Lobby. Escape does the same.

**Taps.** A bot match: PLAY → Easy (2). A solo raid: PLAY → Raids → the boss → Start raid → Start in the confirm (5). The Spire: PLAY → Spire → Climb → Start (4).

**What it replaced.** The old mode button and its dropdown beside PLAY are gone, because two controls did one job.

**What still skips it.**

- A new player's first PLAY goes straight to the training match, then, until they have a match behind them, to an Easy bot ([onboarding.md](onboarding.md)).
- A party member who isn't the leader still follows the party's room.

**The backdrop.** A Poster burst of colour rays over the halftone, which hides the Lobby. The owner chose it over a blur of the Lobby (5 Dec 2026): Poster still blurs nothing (`tests/unit/ui-theme.test.ts`), and there is nothing to draw behind it. While the screen is open the Lobby rests (its rigs, the den and PLAY's glint), as under a dialog (`lobby-screen.ts`).

## The pick room

`screens/pick-room-view.ts`, `themes/poster/pick-room.css`, and `renderPickRoom` in `main.ts`. Every room picks here: PvP rooms, and since 7 Dec 2026 raid and Spire rooms too (watching a room keeps the older seats view).

**Raids and the Spire** (owner, 7 Dec 2026: "in a party everyone is a teammate, there are no two sides"):

- Your whole party on the left ("Your party"), you first, every pick on show (nothing is hidden, nothing is taken: a raid party may bring the same fighter twice). The open seats are one Invite row under the cards, so the players' cards keep their size on a phone. The raid's rules sit under it (a solo self-revive or none, standing near allies revives, raids don't move PvP rating; the Spire: a self-revive a floor, cleared floors are saved).
- The other side's place ("You face") holds the boss in its own colour (rule 3: a boss's colour, the Spire's violet), with its element, stars and how to win, then "Good picks here": the fighters with a trick against it (`RAID_BOSS_PERKS`), each a button that puts that fighter on show. The Spire's floors are echoes of every kit, so it lists none.
- In the middle, the fighters with a trick wear a star in the boss's colour on their tile, and the fighter on show says its trick under its role. Lock in is Ready, as in PvP. `raid-pick.ts` builds the boss's side.

**Layout.** The pattern is the one team games share, but the art is our own:

- your side on the left; the other side on the right, with picks hidden as in `docs/hidden-picks.md`;
- the fighter you're looking at, large in the middle, with its element, reach, role, bio and skills;
- every fighter under it as small tiles: nine a row, or six a row where nine 44 px tiles don't fit;
- the mode and the pick clock on top.

**Colours.**

- The backdrop runs from your side's blue through violet to the other side's red.
- Your teammate's tile carries a blue frame outside the tile and a name band, so it doesn't sink into the fighter's own colour.
- Leaving is red. That is the owner's rule for the whole game, written in CLAUDE.md.

**Lock in.** There is one button, and it also readies you. The client sends `select`, then `ready`. **Change** sends `ready` again, which unlocks the pick (the server's existing rule).

**The pick clock.** It runs only in matchmade rooms, where strangers can't ask each other to hurry: Quick Match, and a searched 2v2 or free-for-all with other players.

- Length: `PICK_SECONDS` = 30.
- `Snapshot.pickLeft` carries it, and the client counts down between snapshots.
- At zero, the server's `pickTimeUp` locks every connected player who is still choosing in with the fighter on show. If a teammate already took that fighter, the player gets a free one. Then it readies them, seats bots in a searched room, and starts the match if everyone is there.
- Only the first pick after matchmaking runs on the clock; a lobby after a match has none. Private rooms have none either.

## Roulette

A free-for-all with the existing `random` rule ("Fighter roulette"). Building on that rule, instead of adding a second mechanism, also meant no balance work of its own: a room filled to 4 uses `FFA_TUNING` for whoever the roll gives, and a party's "Just us" room of three or two uses `FFA_THREE_TUNING` or `DUEL_TUNING` (`modeFactor` reads the mode and the fighters seated, whatever the rule).

**What players get.**

- Every round, everyone gets a random fighter from `FIGHTER_IDS`. Per round rather than per match is the owner's choice (option A, 5 Dec).
- There are no rites, because a fighter changing between rounds makes them meaningless.
- A rolled fighter wears the player's own skin for that champion, if they have one.

**Searched alone.** `FILL_MODES` gained `roulette`, and `FILL_MATCH` maps it to `ffa` with `["random"]`.

- It has its own queue, so a player who wants to pick never lands in a random room, nor the other way round.
- Bots fill the empty seats after `QUICK_FILL_MS`, as for 2v2 and free-for-all.
- It starts as soon as the group is seated, with no pick room.

**With a party.** `create {mode: "ffa", random: true}` makes a private room with the rule. Once everyone in it is ready, bots (Hard) take the empty seats, and it counts as a bot match from then on. Its pick room shows "Bot · Joins when you're all ready" in the empty seats (`Snapshot.botsFill`; a listed Roulette room keeps its seats open for whoever comes first).

**Just us, or bots? (owner, 9 Dec 2026).** Friends asked to play Roulette two or three without bots. A party of two or three that taps Roulette on PLAY's Party tab gets one question in the cards' place, built as the Invite note: **Just us** (gold, the main action and the default, focused first) or **Fill with bots** (`--mode-bots`, the bots' colour). The × closes it, as anywhere; a party of four never gets the question (no seat is left).

- Just us sends `create {random: true, fill: false}`: two friends get a **1v1 Roulette** (`mode: "duel"`: best of five, the duel's courts, `DUEL_TUNING`, the HUD's "BO5"), three a **Free-for-all of three** (`FFA_THREE_TUNING`). No bot ever takes a seat (`noBots` in `server.ts`); the line in the room says "No bots: just your crew".
- Fill with bots sends what it always did (`mode: "ffa"`, no `fill`). Older apps send that too, so they keep today's behaviour.
- `fill: false` needs `random` and an unlisted room; a Roulette duel needs `fill: false`.
- **Ranks:** a Just us room is a custom room (`customRooms`): it never moves rank, as Roulette with friends never did (bots always filled it), and friends can't trade wins in it. **Rewards:** no bots, so it pays as any match against people (20 coins a win, 10 a loss, 14 a Free-for-all loss with a round won; 130 / 80 / 100 XP), under the same 15 paid matches a day as every friend room (`arena_pvp_paid_per_day`); Golden Hour, Void Shards and streaks treat it as any match against people. Per minute that is exactly a friend room's pay, never more: the same receipt (`vsPeople`, the mode, the rounds), the same functions, the same cap.
- **Rematch** keeps the room: same mode, same friends, still no bots. Someone leaving mid-match follows the size's rules: a 1v1 is a forfeit win for the one who stays; in a Free-for-all of three the match goes on until one is left. Back in the lobby, two left in a Free-for-all room wait for a third friend (it needs three to start), never for a bot.

**Why one Roulette card.** Duel and 2v2 have no random variant. Every extra queue splits today's few players, and nobody would find a match.

Tests: `tests/integration/roulette.test.ts` (queues, straight in, the clock, party rooms), `tests/integration/roulette-just-us.test.ts` (Just us for two and three, Fill with bots, rematch, pay, ranks), `tests/visual/play-modes.spec.ts`, `tests/visual/roulette-party-room.spec.ts` and `tests/visual/pick-room.spec.ts`.
