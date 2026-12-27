# A knockout is seen before the next screen

When a knockout ends a PvP round or match, the court stays in view for 1.1 s
(`KNOCKOUT_PAUSE_MS`), then the break's or the results' screen fades in over
it. The server ends the round in the knockout's own tick, so those screens
used to cover the knockout on its first frame (22 Dec 2026).

The code is `apps/client/src/battle/knockout-pause.ts`, on the device only:

- **Who:** everybody in the match and everyone watching, in every PvP mode,
  bots included, so it says nothing about anyone.
- **Not:** time running out, a rule won (the crown), a forfeit, a disconnect,
  a story stage, a raid, the Spire, solo practice. They keep their timing.
  A story Keeper's fight may ask for a last moment of its own before the
  results: its `KeeperView.ending`, in ms (`endingPause`; Inkpurr stepping
  into the light).
  A forfeit during the wait ends it at once.
- **The server's clock runs on.** The time to pick an upgrade is 12 s; about
  11 of them show.
- **The camera** keeps play's framing, with the knockout's own punch
  (`KO_FEEL`), and goes to the break's place as the screen comes in. It judges
  that place at the size the win's push-in ends at (`breakSpotsFor`), so it
  goes there in one move.
- **The touch controls** fade out at the knockout and come back with the next
  round, so nothing on the court is behind a button. The badge stays as play
  left it until the break.
- **No accidental upgrade:** a press that began before the cards had faded in
  (`RITE_GUARD_MS`) picks nothing, a finger held since the fight included.
- **Reduce motion** keeps the wait; the camera has no push-in, as before.

Music and the winner's cheer start at the knockout, as they did.

## How often the fallen fighter is in view

Bot duels on the real courts, the human-like bot, the game's own follow camera
on the winner at 844×390, at the knockout (22 Dec 2026):

| Duels                                      | Rounds | On screen | Clear of the touch controls, before | Clear of everything, now |
| ------------------------------------------ | ------ | --------- | ----------------------------------- | ------------------------ |
| Every pairing                              | 614    | 87%       | 71%                                 | 85%                      |
| Long range against long range (600 and up) | 343    | 63%       | 24%                                 | 60%                      |

"Clear of everything" leaves out those behind the score. Bots, not people's
duels.

Tests: `tests/unit/knockout-pause.test.ts`,
`tests/visual/knockout-pause.spec.ts`.
