# PLAY's mode screen, the pick room and Roulette

The owner asked for these on 5 Dec 2026 (in Vietnamese) and approved them after a demo:

- a random-champion PvP mode that keeps the same win condition;
- PLAY opening a full-screen overlay that shows every mode (asked with a blur; the owner then chose a colour backdrop instead);
- the champion-select room redesigned "like big games".

## PLAY's mode screen

`apps/client/src/play-modes.ts`, `themes/poster/play-modes.css`.

**Layout.** A tap on PLAY covers the Lobby:

- Four big cards: Quick Match, 2v2, Free-for-all and Roulette. Each has its own field colour, the game's fighters drawn on it and short tags. In a party, Quick Match becomes 1v1 Duel.
- A row of tiles under them: Vs AI (with its three level buttons), Practice, Raids, the Spire and Rooms. The Rooms tile opens the list of rooms players opened for anyone ([rooms.md](rooms.md)); its Code button opens the play drawer, which has Join / Watch by code and the unlisted private room with Create. The tiles share one ink style, with each mode's colour (tokens.css `--mode-*`, docs/ui-themes.md "Mode colours") on its icon and a thin top edge.
- The Plaza is not on it (owner, 5 Dec 2026: "why is Plaza a mode?"): it is a place to hang out, reached by the hub's Plaza tab.
- A choice that can't be played now stays on the screen and says why ("Opens at Lv 2", "Needs a party of 4", "Solo only · not in a party").

**What it replaced.** The old mode button and its dropdown beside PLAY are gone, because two controls did one job.

**What still skips it.**

- A new player's first PLAY still goes straight to the coached Easy bot.
- A party member who isn't the leader still follows the party's room.

**The backdrop.** A Poster burst of colour rays over the halftone, which hides the Lobby. The owner chose it over a blur of the Lobby (5 Dec 2026): Poster still blurs nothing (`tests/unit/ui-theme.test.ts`), and there is nothing to draw behind it. While the screen is open the Lobby rests (its rigs, the den and PLAY's glint), as under a dialog (`lobby-screen.ts`).

## The pick room

`screens/pick-room-view.ts`, `themes/poster/pick-room.css`, and `renderPickRoom` in `main.ts`. It is used for PvP rooms only. Raid and Spire rooms keep the seats column and the roster picker.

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

**With a party.** `create {mode: "ffa", random: true}` makes a private room with the rule. Once everyone in it is ready, bots (Normal) take the empty seats, and it counts as a bot match from then on.

**Why one Roulette card.** Duel and 2v2 have no random variant. Every extra queue splits today's few players, and nobody would find a match.

Tests: `tests/integration/roulette.test.ts` (queues, straight in, the clock, party rooms), `tests/visual/play-modes.spec.ts` and `tests/visual/pick-room.spec.ts`.
