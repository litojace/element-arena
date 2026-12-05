# Rooms: the public room list

The owner asked for it on 5 Dec 2026 ("tạo phòng và xem được game đang có những phòng nào … như các game lớn"). A player can open a room for anyone, pick its mode and, if they like, set a password. Everyone else sees the list of open rooms (who hosts each, what it plays, how many seats are taken, whether it is locked) and joins with a tap. It works like the custom-room browser in big games.

## Where players find it

- **PLAY → Rooms.** The tile that said "Private room" on PLAY's mode screen now opens Rooms. Rooms' **Code** button still opens the play drawer, for joining or watching by code and for the unlisted private room. One tile does both jobs, so the mode screen gets no extra button.
- **ROOMS under INVITE.** Alone in the Lobby, a ROOMS button stands under the INVITE seat: play with a friend, or find a room someone opened. It hides once you are in a party, where the leader finds rooms through PLAY.
- **PLAY's second line.** PLAY now reads "PLAY / CHOOSE A MODE", because a tap opens the mode screen and doesn't start a match. The line hides when PLAY goes straight in: a new player's coached bot match, or a party member following their leader.

## The screen

`apps/client/src/rooms-browser.ts`, `apps/client/src/themes/poster/rooms.css`, `showRooms()` and `enterRoom()` in `main.ts`. It sits on the mode screen's rays and head, so the two read as one place.

- **The list.** One row per room: the mode tag on its own field colour (the mode screen's colours), the host with the Lobby's crown, the mode name and its state, the seats as pips with `n/size`, and one action. Join for an open room, with a padlock on locked ones; Watch for a match in progress that isn't locked; nothing for a full room. Every action is the same width on the row's right edge. The list asks again every 6 s while it is open, and Refresh asks at once.
- **Empty** (the common case with today's few players): "No rooms yet", with **Create room** and **Quick Match** side by side, so the empty list is an invitation rather than a dead end. The head then keeps only Code, so Create doesn't appear twice.
- **Create.** Four mode chips: 1v1 Duel, 2v2 Teams, Free-for-all and Roulette, each showing how many play. Then a Password switch that reveals the field, focused with `focusForTyping`. Create opens the room and seats you as its host.
- **A locked room.** Join opens the password step: the room's row, the field (focused with `focusForTyping`), Back and Join. A wrong password clears the field, says so, and keeps you there.

## The server

`apps/server/src/server.ts` and `apps/server/src/room-lock.ts`. Rooms are the existing rooms with their codes. A listed room is a room whose host listed it, so a match in one runs exactly as a private room's does.

- `create` takes `listed` and `password`. Only 1v1, 2v2 and Free-for-all (Roulette included) rooms can be listed; raids and the weekly arcade can't yet. A password needs a listed room.
- `rooms-list` returns the listed rooms waiting for players, and matches in progress that can be watched, up to 50: joinable rooms first, fullest first. It leaves out rooms with someone you blocked or who blocked you, and rooms whose host removed you. Each row carries the host's display name (the account's, which already passed the name rules), the mode, the seat count and whether it is locked. It never carries a password or a pick.
- `join` into a locked room needs the password, unless the host invited you or your party's leader is in the room. With no password, or a wrong one, the reply has `password: true`, so the client asks.
- `room-kick` (host only, before the match): removes a player, who can't come back into that room or see it in the list.
- `room-bots` (host only, 2v2 and Free-for-all, everyone ready): Normal bots take the empty seats and the match starts. From then on it is a bot match, as when a search fills with bots, so it pays what a bot match pays.
- **The host** is the room's first player, as before. When they leave, the next player becomes host. When the last one leaves, the room closes and drops off the list.
- **Room sizes** are the modes' own: 1v1 holds 2, 2v2 holds 4, Free-for-all holds 4 and starts at 3.

### Passwords

- The password is checked on the server only. The server keeps a salted scrypt hash (N = 2¹⁴) in memory, for as long as the room lives. Nothing is stored in the database, so there is no migration.
- The password never goes to another client and is never logged. The tests check the list, the room's snapshots and the connection log for it.
- Hashing and checking run on Node's thread pool (async `scrypt`), off the game loop. After a check, the room is looked at again in case it filled or started meanwhile.
- **Guesses:** five a minute per account, across all rooms, on top of the usual request limits.
- Watching a locked room needs the same welcome as joining it (an invite, or your party's leader inside).

## Rewards

None of this changes a reward. A listed room pays what a private room pays, and a room the host filled with bots pays what a bot match pays (`quickRooms` marks it as a bot room). So listing a room doesn't open a new way to farm: two accounts playing each other could already do it with a code.

## Left for later

- Listing a raid or Spire room (looking for a group for a boss). Those are created from the Raids screen, with their own checks.
- A host changing the password or unlisting the room after it is made.
- Spectating rooms that have bots in them (the watch feature refuses bot rooms).
