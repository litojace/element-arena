# PLAY's mode screen, the pick room and Roulette

The owner asked for these on 5 Dec 2026 (in Vietnamese) and approved them after a demo:

- a random-champion PvP mode that keeps the same win condition;
- PLAY opening a full-screen overlay that shows every mode (asked with a blur; the owner then chose a colour backdrop instead);
- the champion-select room redesigned "like big games".

## PLAY's mode screen

`apps/client/src/play-modes.ts`, `themes/poster/play-modes.css`.

**Layout.** A tap on PLAY covers the Lobby. A **Solo | Party** switch sits at the top, built like the Lobby's LOBBY | PLAZA (an ink block slanted with the Lobby's buttons, the chosen tab cream). It opens on **Party** when you are in a party and on **Solo** when you are alone; there is no "solo or party?" question first (owner, 6 Dec 2026, the order big games use: the party lives in the Lobby and PLAY follows it). Switching tabs changes the list in place.

- **Solo:** four big cards (Quick Match, 2v2 and Free-for-all with bots filling empty seats, Roulette), then a row of tiles: Vs AI (with its three level buttons, a tap starts at once), Practice, Raids and the Spire.
- **Party, in a party:** 1v1 Duel, 2v2, Free-for-all and Roulette as cards, then Raids, the Spire and Rooms. A party of two or three plays 2v2 with Hard bots filling the seats left: a party of two on one side and two bots on the other; a party of three keeps two together and the third gets a bot beside them. It is a bot match, and its pick room says Unranked where the rounds would be, with "Bot · Joins when you're all ready" in the other side's seats: it pays and records what a bot match does and moves no rank (any match with a bot in it never does: `arena_apply_ratings`), since winning against bots says nothing about a rank. A card the party's size can't play says so in its line ("Needs a party of 4") and shakes when tapped; nothing else is greyed.
- **Party, alone:** a panel in the cards' place, "Squad up first", with a gold **Invite friends** (the party invite list) and a teal **Find players** (Rooms' colour), which opens Rooms on Your party to open your party to everyone ([rooms.md](rooms.md)); the Rooms tile stays under it, to join someone else's party or room.
- **Solo, in a party:** one line, "You're in a party of N", and a red **Leave party** that asks first (`confirmModal({ danger: true })`); then the Solo list. Not a wall of "Solo only" tiles.
- Each card has its own field colour, the game's fighters drawn on it and short tags. The tiles share one ink style, with each mode's colour (tokens.css `--mode-*`, docs/ui-themes.md "Mode colours") on its icon and a thin top edge. The Spire's tile says **New** while a Spire zone is new to you (spire-nudge.ts; opening the Spire's page puts it out).
- The Rooms tile opens the list of rooms players opened for anyone ([rooms.md](rooms.md)); its Code button opens the play drawer, which has Join / Watch by code and the unlisted private room with Create.
- The Plaza is not on it (owner, 5 Dec 2026: "why is Plaza a mode?"): it is a place to hang out, reached by the hub's Plaza tab.
- A choice that can't be played now stays on the screen and says why ("Opens at Lv 2", "Needs a party of 4").

**Raids and the Spire start here** (6 Dec 2026). The Lobby lost its Raids rail button and its Spire card: PLAY's Raids and Spire tiles are the way in. The page they open starts its Solo | With party switch on the PLAY tab you came from. Getting started's raid step and How to play's "Open Raids" / "Open the Spire" still open them directly.

**Taps.** A bot match: PLAY → Easy (2). A solo raid: PLAY → Raids → the boss → Start raid → Start in the confirm (5). The Spire: PLAY → Spire → Climb → Start (4).

**What it replaced.** The old mode button and its dropdown beside PLAY are gone, because two controls did one job.

**What still skips it.**

- A new player's first PLAY still goes straight to the coached Easy bot.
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

A free-for-all with the existing `random` rule ("Fighter roulette"). Building on that rule, instead of adding a second mechanism, also meant no balance work of its own: rooms are always filled to 4, so `FFA_TUNING` applies to whoever the roll gives.

**What players get.**

- Every round, everyone gets a random fighter from `FIGHTER_IDS`. Per round rather than per match is the owner's choice (option A, 5 Dec).
- There are no rites, because a fighter changing between rounds makes them meaningless.
- A rolled fighter wears the player's own skin for that champion, if they have one.

**Searched alone.** `FILL_MODES` gained `roulette`, and `FILL_MATCH` maps it to `ffa` with `["random"]`.

- It has its own queue, so a player who wants to pick never lands in a random room, nor the other way round.
- Bots fill the empty seats after `QUICK_FILL_MS`, as for 2v2 and free-for-all.
- It starts as soon as the group is seated, with no pick room.

**With a party.** `create {mode: "ffa", random: true}` makes a private room with the rule. Once everyone in it is ready, bots (Hard) take the empty seats, and it counts as a bot match from then on.

**Why one Roulette card.** Duel and 2v2 have no random variant. Every extra queue splits today's few players, and nobody would find a match.

Tests: `tests/integration/roulette.test.ts` (queues, straight in, the clock, party rooms), `tests/visual/play-modes.spec.ts` and `tests/visual/pick-room.spec.ts`.
