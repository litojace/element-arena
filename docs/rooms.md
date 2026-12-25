# Rooms: the public room list

The owner asked for it on 5 Dec 2026 ("tạo phòng và xem được game đang có những phòng nào … như các game lớn"). A player can open a room for anyone, pick its mode and, if they like, set a password. Everyone else sees the list of open rooms (who hosts each, what it plays, how many seats are taken, whether it is locked) and joins with a tap. It works like the custom-room browser in big games.

## Where players find it

- **PLAY → Rooms.** The tile that said "Private room" on PLAY's mode screen now opens Rooms. Rooms' **Code** button still opens the play drawer, for joining or watching by code and for the unlisted private room. One tile does both jobs, so the mode screen gets no extra button. Since 6 Dec 2026 the Rooms tile sits on PLAY's **Party** tab (alone or in a party), not on Solo: rooms are how you play with others ([play-modes.md](play-modes.md)).
- **No second button on the Lobby** (owner, 5 Dec): a ROOMS button under INVITE was tried and dropped, because PLAY → Rooms already does the job in one more tap, and two buttons for one job is one too many. INVITE stays alone beside your fighter, for inviting a friend.
- **PLAY's second line.** PLAY now reads "PLAY / CHOOSE A MODE", because a tap opens the mode screen and doesn't start a match. The line hides when PLAY goes straight in: a new player's coached bot match, or a party member following their leader.

## The screen

`apps/client/src/rooms-browser.ts`, `apps/client/src/themes/poster/rooms.css`, `showRooms()` and `enterRoom()` in `main.ts`. It sits on the mode screen's rays and head, so the two read as one place.

- **The list.** Under the head: "Custom rooms are unranked: coins and XP as usual." Then one row per room: the mode tag on its own field colour (the mode screen's colours), the host with the Lobby's crown, the mode name and its state, the seats as pips with `n/size`, and one action. Join for an open room, with a padlock on locked ones; Watch for a match in progress that isn't locked; nothing for a full room. Every action is the same width on the row's right edge. The list asks again every 6 s while it is open, and Refresh asks at once.
- **Empty** (the common case with today's few players): "No rooms yet", with **Create room** and **Quick Match** side by side, so the empty list is an invitation rather than a dead end. The head then keeps only Code, so Create doesn't appear twice.
- **Create.** Four mode chips: 1v1 Duel, 2v2 Teams, Free-for-all and Roulette, each showing how many play. Then a Password switch that reveals the field, focused with `focusForTyping`. Create opens the room and seats you as its host.
- **A locked room.** Join opens the password step: the room's row, the field (focused with `focusForTyping`), Back and Join. A wrong password clears the field, says so, and keeps you there.

## Parties open to everyone (6 Dec 2026)

The owner wanted a host to wait for players without sitting in a room ("become host, create room, back to the Lobby to wait"). Now **the party is the room**: a leader lists their party in Rooms with what it plans to play, and anyone may join it. Players who join land in that party, in the Lobby, where it gets ready like any party; the leader presses PLAY when everyone is in.

- **Create asks first: Your party or A room.** Your party (chosen first) lists six plans: 1v1 Duel, 2v2, Free-for-all, Roulette, a raid or the Spire, each in its mode's colour (`--mode-*`, the same as on PLAY's tiles). **Open party** lists it (alone, as a party of one) and closes Rooms; a toast says it's in. A room (the second choice) is the room Create made before: four modes, a password if you like. Only a leader (or a player alone) opens a party; a member's Your party is greyed and Create opens on A room.
- **PLAY → Party, alone:** a teal **Find players** beside the gold Invite friends opens Rooms on Your party. Teal is Rooms' own colour (`--mode-room`), since that is where it leads.
- **The list** shows parties first, then rooms: the plan's tag or icon on its colour, the leader with the crown, "Party in the Lobby" in the joinable green, the seats and a gold Join. A duel party has two seats, the rest four.
- **In the Lobby** the party bar shows while the party is listed, even with you alone in it, and says "Party · 1/4 · In Rooms". The Party sheet says what it is listed with, and the leader's **Hide from Rooms** takes it out (a party of one then ends). Leave party (red, on the bar) does the same for a party of one.
- **Ranked as a party.** A listed party plays its leader's party room, which is ranked as a party room always was (only listed rooms and code rooms made alone are custom and unranked, below). Listing doesn't give two accounts anything a friend invite didn't already: they could party and play a ranked party room before. Bots filling the other side of a party's 2v2 make it a bot match, as below.

The server decides who joins (`party-list`, `party-unlist`, `party-join` in `apps/server/src/server.ts`, `Parties.list` / `unlist` / `joinListed` in `party.ts`); the client is never trusted:

- Only the leader lists, changes the plan or unlists. Listing sets the party's privacy to Open; choosing Ask first or Invite only takes it out of Rooms.
- A join needs the party to be listed now, a free seat for its plan, the joiner not in a room, and nobody in the party they blocked or who blocked them (then the party reads as not open any more). A player the leader removed can't join again or see it.
- `rooms-list` returns `parties` beside `rooms`: listed, not full, not in a room right now, no blocks either way, never your own, at most 50. Each row has the code, the leader's display name, the plan and the seats.
- Tested in `tests/integration/party-rooms.test.ts` (listing, joining, kicks, blocks, full, seats per plan, privacy) and `tests/visual/rooms-browser.spec.ts`.

## The server

`apps/server/src/server.ts` and `apps/server/src/room-lock.ts`. Rooms are the existing rooms with their codes. A listed room is a room whose host listed it, so a match in one runs exactly as a private room's does.

- `create` takes `listed` and `password`. Only 1v1, 2v2 and Free-for-all (Roulette included) rooms can be listed; raids and the weekly arcade can't yet. A password needs a listed room.
- `rooms-list` returns the listed rooms waiting for players, and matches in progress that can be watched, up to 50: joinable rooms first, fullest first. It leaves out rooms with someone you blocked or who blocked you, and rooms whose host removed you. Each row carries the host's display name (the account's, which already passed the name rules), the mode, the seat count and whether it is locked. It never carries a password or a pick.
- `join` into a locked room needs the password, unless the host invited you or your party's leader is in the room. With no password, or a wrong one, the reply has `password: true`, so the client asks.
- `room-kick` (host only, before the match): removes a player, who can't come back into that room or see it in the list.
- `room-bots` (host only, 2v2 and Free-for-all, everyone ready): Hard bots take the empty seats and the match starts. From then on it is a bot match, as when a search fills with bots, so it pays what a bot match pays.
- **The host** is the room's first player, as before. When they leave, the next player becomes host. When the last one leaves, the room closes and drops off the list.
- **Room sizes** are the modes' own: 1v1 holds 2, 2v2 holds 4, Free-for-all holds 4 and starts at 3.

### Passwords

- The password is checked on the server only. The server keeps a salted scrypt hash (N = 2¹⁴) in memory, for as long as the room lives. Nothing is stored in the database, so there is no migration.
- The password never goes to another client and is never logged. The tests check the list, the room's snapshots and the connection log for it.
- Hashing and checking run on Node's thread pool (async `scrypt`), off the game loop. After a check, the room is looked at again in case it filled or started meanwhile.
- **Guesses:** five a minute per account, across all rooms, on top of the usual request limits.
- Watching a locked room needs the same welcome as joining it (an invite, or your party's leader inside).

## Rewards and rank

The owner decided on 5 Dec 2026 that **custom rooms are unranked**. A custom room is one a player made for themselves: listed in Rooms, or a code room made outside a party.

- **Coins and XP stay as for any match against people.** A win pays 20 coins and 130 XP, a loss 10 coins and 80 XP, and a Free-for-all loss with a round won 14 coins and 100 XP. Up to 15 paid matches a day, and Golden Hour doubles the pay. A match takes about 3 minutes, so that's about 5 coins a minute at an even record, the most a day's cap allows being 300 coins (a Legendary skin is 6,000 since 2.0).
- **Rank doesn't move.** The game server marks a custom room's match summary with `custom: true`. Players never send it. Migration `20261207090000_custom_rooms_unranked.sql` makes `arena_apply_ratings` skip marked matches. The match is still recorded for history, records and achievements.
- **Still ranked:** matchmade rooms (Quick Match, a searched 2v2 or Free-for-all), and a party's own room, made by its leader while two or more are in the party and not listed.
- **Bots:** a room the host filled with bots pays what a bot match pays.
- **Players see it.** Rooms says "Custom rooms are unranked: coins and XP as usual." under its head, and a custom room's screen says "Unranked" where the rounds would be (the 0/N beside it shows them).
- **Farming.** Two accounts trading wins in a password room get at most the day's 15 paid matches of coins, as they already could with a code, and no rank.

## How Rooms fits what is already there

| Feature | With Rooms |
| --- | --- |
| Private code rooms | Rooms builds on them; there is no second room system. The mode screen's "Private room" tile became Rooms, and Rooms' Code button opens the same drawer (join or watch by code, the unlisted room). |
| PLAY, the mode screen and the pick room (#956) | A room's lobby is the same pick room. There is no pick clock (only matchmade rooms have one). PLAY's second line says it opens the modes. |
| Quick Match and the queues | Taking a seat in a room leaves any queue, and a seated player can't search (tested). |
| Parties | A party leader can list a room. Members follow their leader in through the party room as before, and skip the password (tested). A party's own unlisted room stays ranked. |
| Friends' invites | An invited friend skips the password. Joining by an invite still links you to the host's party, as before. |
| Rejoin (the Lobby's) | Unchanged: it is the party's room. |
| Blocks | Rooms never lists a room with someone you blocked or who blocked you, and joining it by code says it isn't there (tested). |
| Host leaving | The next player hosts. An empty room closes and leaves the list (tested). |
| Reconnect after a drop, a server update | Unchanged: the room keeps its listing while it lives, and Create and Join refuse during an update as before. |
| Watching | Rooms offers Watch on a match in progress unless it is locked. Watching a locked room needs an invite or your party inside. |
| Bots | The host can fill a listed 2v2 or Free-for-all room with bots once everyone is ready. It is a bot match from then on. |
| The Plaza, raids and the Spire | The Plaza is one shared space, not in Rooms. A party open to everyone can plan a raid or the Spire (6 Dec 2026); its leader then starts it from PLAY's Raids or Spire tile as any party does. |

## Left for later

- A password on a party open to everyone (a locked room still does that).
- A host changing the password or unlisting the room after it is made.
- Spectating rooms that have bots in them (the watch feature refuses bot rooms).
