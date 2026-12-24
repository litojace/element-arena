# The menu steps aside (claude/lobby-menu-steps-aside, 02ab03279)

The real Lobby in the visual harness, at real speed. Every tap is marked with a ring and named at the top right.

| Scene | The player taps | What to see |
| --- | --- | --- |
| 1 Skyfall, 2.5 s | the fighter | a short entrance: menu out, back, the curtains lift away |
| 2 Meteor, 3 s | the fighter | a long victory: menu out, back, the clouds fade to nothing |
| 3 Sweet Dreams, 3 s | the fighter | one of the 20: at 667 the menu goes, at 844 it is not reached and stays |
| 4 Candy | the fighter | a small entrance: the menu stays |
| 5 Skyfall | the fighter, then Shop | the faded button still opens the Shop |
| 6 party | the leader in the middle | your tap plays the leader's entrance: the menu goes too |

`menu-844.mp4`, `menu-667.mp4`: the clips. `stills-852.jpg` (with the Dynamic Island's 59 px), `stills-desktop.jpg`: before, during, after.

## INVITE and the talk bubble (scenes 1 and 6 again)

`menu-invite-844.mp4` and `menu-invite-667.mp4`, branch `claude/lobby-menu-steps-aside` at 47272ed64.
The player taps the fighter once in each scene, 0.5 s in.

- INVITE fades out and back by the menu's rule, only for a scene that reaches it: right of the fighter alone (scene 1), left in a party (scene 6).
- The fighter's line waits until a jump has landed (scene 1, about 0.8 s after the tap). A fighter that stays low talks at once, over its head (scene 6).

## On main with all 36 new scenes (`on-main/`)

Branch `claude/lobby-menu-steps-aside` at d82884a6a, 23 December. The real Lobby, tapped once; six moments a scene (0, 0.5, 1, 1.7, 2.4 and 4.6 s).

- `667-*`, `844-*`: Skyfall (wide entrance), Riptide (the menu stays, INVITE goes), Eclipse finale (wide victory); then in a party, with Reduce motion, and at Low graphics (both: nothing plays, nothing fades).
- `852-*` (with the Dynamic Island's 59 px) and `desktop-*`: Skyfall alone and in a party.
- `667-invite-stays_sunburst_firefall`: after the two fixes INVITE stays solid for Sunburst's rays on the floor and Firefall's feathers (0.6, 1.2 and 1.7 s after the tap).
