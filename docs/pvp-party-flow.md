# Private-room invitations and PvP knockout flow

Players can open **Invite friends** in either a PvP or raid lobby and send an
invitation from an eligible friend's row. Room & ready uses this action in place
of room-code copying and invite-link sharing. In raid lobbies it sits above the
party roster; there is a single Invite friends button. The receiver gets **Join room** and
**Decline**, including while Friends is open. Joining uses the ordinary room
validation: a filled or started room cannot be joined. Invitations expire after
90 seconds, can be resent after 30 seconds, and never automatically leave a room
or interrupt a match. The server checks the authenticated friendship and the
current lobby again after the account lookup. No database migration is needed.

Lock In changes to **Confirming…** until its acknowledgement, then **✓ Locked in**.
The room control reads **Room · Ready up** and glows gently until the player readies.
Reduced motion keeps a static highlight. The mobile room control occupies the
empty left side of the top bar so its 44px target cannot overlap the fighter card.
Compact landscape lobbies use 8–18px of the previously empty bottom margin to
lower the header, room button and roster together without shrinking the preview.
After Lock In, the room button has a filled gold face, a forward arrow and an
outward beacon; reduced motion retains the filled highlight.

A knocked-out PvP fighter cannot move, dash, jump, charge, channel or cast. The
server clears buffered actions immediately and rejects further actions; client
prediction and touch/keyboard/controller input follow the same rule. A burn that
kills a fighter during a tick also cancels their queued action. Already-fired
projectiles retain their normal behavior. Raid crawling and next-round control
remain available.

Knocked-out participants automatically watch a survivor, can switch with the two
arrow buttons, and automatically change targets if the selected fighter is down.
Teams prioritize a living teammate. This keeps the participant's existing room
seat. Its viewing control now sits at the lower left in the space released by
the joystick, alongside the bottom utilities rather than over the upper court.
The phone PvP camera uses a 1.2× follow zoom instead of 1.65×: a 37.5% wider world view at the same viewport size. Projection and combat hitboxes stay in
the same world coordinates. The full-court raid camera keeps its
existing view; practice took the match's zoom on 25 Dec 2026.

[Confirmed pick](party-lock-mobile.webp) · [Invite friends](party-friends-mobile.webp) · [Incoming invitation](party-invitation-mobile.webp) · [Survivor view](pvp-spectator-mobile.webp) · [Wider PvP view](pvp-view-mobile.webp)

Validation uses the real Socket.IO server with test accounts for authenticated
invites, multi-tab delivery, rejection and room-entry races. Simulation and
prediction regression tests cover knockout actions, lethal burn, spectator target
changes and recovery next round. The real client runs in Chromium and WebKit at
1440×900, 844×390 and 844×280; checks cover an invitation above Friends, confirmed
selection feedback, reachable room actions, sending one invite, camera width,
neutral input packets after knockout and restoring controls next round. Existing
raid viewport and trusted touch-recovery checks cover the shared layout/input
paths. This does not claim a physical iOS/Android device-to-device playtest.

## Parties that last (Nov 2026)

Before, a party fell apart easily: the server dropped a member the moment
their connection did (a locked phone, an app switch), a friend invited
into a room was never in a party, and a member left in the old room missed
the leader's next one. Each time the team had to leave and invite again,
while the Lobby could still show the friend "in party". The party now
works like a team in most team games (Valorant, League of Legends, Brawl
Stars): it is the lasting unit and rooms come and go under it.

- **A short drop keeps your place.** A member whose last connection closes
  stays in the party for 60 s (`PARTY_AWAY_MS`, like the room's reconnect
  grace), shown faded with "reconnecting". Back in time, they are in the
  party again and their new tab is sent it straight away.
- **The party knows its room.** The leader's open room is in the party
  state (`room`). Members on the Lobby follow it at once; a member in
  another room follows between matches (lobby or results, never during a
  fight). A member who steps out of the party's room stays in the party
  and gets **Rejoin room** in PLAY's place (gold, the room's mode under it)
  instead of being pulled back in. Before the leader opens a room, a member
  sees a status card there instead of PLAY: "<leader> is picking a mode"
  (owner, 6 Dec). When the leader leaves the room, the party stays
  together with no room until the leader opens the next one.
- **A room invitation makes a party.** Joining a room through a friend's
  invitation puts you in that friend's party, so going back to the Lobby
  keeps you together. Joining by a code alone does not.
- **Invite buttons tell the truth.** The party state lists its open
  invitations, and the client remembers room invitations for their 90 s;
  every Invite button (Friends, Invite a friend, the Plaza) says
  **Invited** until the friend answers or it lapses, and **In party** /
  **In your room** once they are with you. A Decline (party or room)
  reaches the sender, whose button can then be used again.
- **The leader stands in the middle, everyone in one row** (owner, 4 Dec:
  "kiểu 1"). On every member's Lobby the party stands in one line, all the
  same size: the leader in the middle with ♛ and their name under them,
  the others filling right, left, right (`lineup()` in `lobby-screen.ts`),
  each named under their fighter; you are "You" (a tap on your seat opens
  Fighters). One **+ Invite** stands at the open end of the row until the
  party is full; alone, it stands beside your fighter. Anyone in the party
  may use it. Every fighter stands on a two-tone shadow with crisp edges, no ring round it
  (owner, 5 Dec), one size for all in a row; the + Invite's spot has the
  same shadow, fainter. The party bar sits in the stage's bottom-left
  corner on PLAY's row, and a friend who joins arrives with their
  entrance. Fighters stand apart, each
  place 0.92 of its frame (`--place` in `lobby-party.css`), so skins and
  effects don't run into a neighbour's; the row keeps some air at its
  ends, and the fighters grow smaller before it gets crowded.
- **The menus fold aside for the party.** With friends on the stage the
  rail folds to its icons, its ink slab with it to a narrow strip that
  hugs them (owner, 5 Dec), the cards to square tabs (Journey,
  Missions), the nameplate goes (each name
  stands under its fighter) and the mode sits beside PLAY. A tap on the
  folded rail or a tab opens the whole panel over the stage at once, with
  a dim layer behind it; a tap on that layer, Escape or using the panel
  folds it again. Someone joining or leaving glides everyone to their new
  place and pops the newcomer in (not with Reduce motion).

- **Members invite too; the leader keeps control.** Any member can invite
  their own friends (Friends, Invite a friend, the + Invite on their
  Lobby), and the invitation says whose party it is ("Bo invited you to
  Kai's party"); a member's room invitation brings the friend into the
  party too. The leader removes a member with **Kick**: a tap on their seat swaps the
  name tag for the button, a tap on it confirms. The removed player is
  told, stays in any room they sit in, and is not pulled into the party's
  next room. Nobody joins a party with someone either of them blocked
  (the invite is refused without saying why).

- **Ask to join, Lead, and loose ends (29 Nov).** Played through with
  simulated players (`tests/multiplayer/party.test.ts`), the party gained
  what Fortnite, Valorant and League of Legends players expect, and lost
  three bugs:
  - **Join a friend's party.** A friend in a party of two or three shows
    "In a party · 2/4" in Friends with **Join**, when you have no party of
    your own. It asks: the friend gets a **Join request** (Decline /
    Accept) and an Accept puts you in their party (`party-ask`,
    `party-ask-answer`). A friend alone who accepts starts a party with
    you. Blocks, rooms and a full party are refused as for invitations.
  - **Lead.** On the leader's stage a tap on a member's seat shows
    **Lead** above **Kick**: Lead hands them the lead (`party-promote`).
    The party's room stays its room only if the new leader sits in it.
    Someone reconnecting can't be given the lead.
  - Fixed: after a **Decline**, the sender's Invite button read Invite
    again but pressing it said "Invite already sent" for 30 s; now it
    sends.
  - Fixed: a phone back after its place lapsed (over 60 s away), or any
    tab after a server restart, kept showing the old party. Every new
    connection is now told its party, or that it has none.
  - Fixed: when a party filled up or ended, the other open invitations
    stayed on their friends' screens and failed on Join. They are now
    taken back (`invite-withdrawn`) and the leader's list empties.

- **Who can join, and the ready check (29 Nov, the owner's go-ahead).**
  A tap on the party bar (faces and "Party · n/4", with a ▾) opens the
  **Party sheet**: each member with their ready state, **Who can join**,
  **Invite** and, for the leader, **Ready check**. Leave party stays on
  the bar (one control per job).
  - **Who can join** (Fortnite's party privacy): **Open**, friends join
    straight from Friends ("Open party · 2/4", Join puts them in at once);
    **Ask first**, the default and the behaviour before, a member accepts
    each request; **Invite only**, Friends shows no Join and a request is
    refused ("That party is invite-only."). Only the leader changes it
    (`party-privacy`); members see it.
  - **Ready check** (League of Legends, Valorant): the leader asks
    (`party-ready-check`), each member gets a **Ready check** notice with
    a countdown and answers **Ready** / **Not ready** (`party-ready`).
    Answers show as ✓ / ✗ / … beside each seat's name and in the sheet. It
    ends when everyone answered, when the last one still to answer leaves,
    or after 20 s (no answer: not ready); the leader hears "Everyone's
    ready. Press PLAY!" or who isn't, and the ticks leave 6 s later. A
    member reconnecting counts as not ready at once. It never starts a
    game by itself: PLAY stays the leader's.
  - Fixed on the way: a closed dialog kept the sheet in the page, so the
    next party update opened it again over the Lobby; only an open sheet
    is redrawn now.

No database migration: parties stay in the server's memory. Tests:
`tests/multiplayer/party.test.ts` (drop and return, the party's room,
room invitation → party, Decline) and `tests/visual/lobby.spec.ts`
(member's stage, Rejoin, Invited / In party).

## PLAY follows the party (6 Dec 2026)

The owner approved reordering the way from the Lobby into a match the
way big team games do it (Brawl Stars, Pokémon Unite): the party lives in
the Lobby, and PLAY follows it ([play-modes.md](play-modes.md)).

- **PLAY has a Solo | Party switch** and opens on Party while you are in a
  party, Solo while you are alone. No question first.
- **Party lists what a party plays:** Duel, 2v2, Free-for-all, Roulette,
  Raids, the Spire and Rooms. A size a mode can't take says so on its card
  ("Needs a party of 4"). Alone on Party: a gold **Invite friends** opens the
  invite list, so building a party starts from PLAY too.
- **Solo in a party** shows one line and a red **Leave party**, asked first
  (your friends stay together). No greyed "Solo only" tiles.
- **Raids and the Spire invite nobody any more.** Their pages lost the
  friends list and the "+ Invite" seats: a short Solo or Party panel says
  who plays and the rules that differ (a solo self-revive, none at ★★★ or
  against an Ascendant; in a party the leader starts and everyone follows,
  and a fallen raider is revived by standing close). Friends are invited
  from PLAY's Party tab or the Lobby's + Invite.
- **A solo start asks once, with the tips.** Start raid or Climb solo opens
  one confirm holding the boss's (or the Spire's) briefing tips and the
  revive rule; Start goes straight into the fight: that run's briefing only
  shows the arena loading and readies itself (`soloBriefing` in `main.ts`).
  A party start keeps its "I'm ready" step, so nobody is dragged in
  unready.

- **A party of two (or three) plays 2v2** (phase 2): the leader's 2v2 room
  is made with `fill: true`, the party stays on one side, and once everyone
  is ready Hard bots take the other seats. A bot match: unranked, paid as one.
- **A party open to everyone** (phase 2): the leader lists it in Rooms with
  its plan; anyone joins it, in the Lobby, and plays when the leader presses
  PLAY ([rooms.md](rooms.md), "Parties open to everyone").

## PvP frame-time and jitter changes

The 4-player profile identified repeated curve triangulation and redundant HUD
writes. Battle WebGL circles and rounded corners now use enough vertices for a
subpixel error bound rather than Phaser's fixed 100 vertices per arc (over 400 for
a tiny rounded HP bar). This is per Graphics instance, retains native Canvas
arcs and authored concave corners, and does not lower the renderer's resolution.
HUD text, styles and accessibility attributes are written when their values
change; the hidden desktop controls are skipped on touch while ultimate-ready
sound/state feedback remains shared.

Remote playback no longer resets its clock to each packet's arrival time. It
uses the least delayed recent arrival as the clock offset and a bounded,
monotonic playhead. Ordered packets arriving late therefore cannot rewind a
steadily moving opponent. The server simulation rules remain the same. This
improves rendering and visible jitter; it does not reduce the physical network
round-trip time. (Later: the fixed 100ms delay became an adaptive 80–200ms
delay with a rate-limited playhead, and the server applies one input per tick;
see [networking and battle performance](network-performance.md).)

A five-second controlled 4-player browser sample measured total scripting time
from 1.43s to 0.75s, and HUD mutations per snapshot from 48.2 to 6.2. Total main
thread task time changed from 2.44s to 2.08s. These are single-run observations in
headless Chromium with software WebGL, not physical-phone FPS guarantees. The
[sample data](pvp-performance-sample.json) includes the workload and CPU samples.
The visual performance test guards snapshot processing and the DOM-update budget
without asserting device-specific FPS or CPU durations.
