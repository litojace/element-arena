Look-only test for the owner (15 Dec): the Goldmend III back halo placed where the Void Knight III's rune seal sits. Scratch branch off #1339 (670f89f). Not for merging, no PR.

- The switch: `globalThis.__haloTest = { at: "seal", scale? }` in `apps/client/src/skins/goldmend-fx.ts` (scratch lines marked SCRATCH). The seal's place is `skin-fx.ts` runeSeal: cx = headX - fx*26*sc, cy = headY + 18*sc.
- `tests/visual/zz-halo-seal.spec.ts`: every Goldmend champion measured (measured.json, in rig units: one unit is 2.13 CSS px in the Lobby at 844x390), and sheets of front, side and back with the ground line.
- `tests/visual/zz-halo-lobby.spec.ts`, `zz-halo-scenes.spec.ts`: the real Lobby, the pick room's stage and a battle court at 844x390 (3x).
- Pictures: halo-at-seal-<champion>.webp (rows: today, (a), (b), the Void Knight), halo-at-seal-lobby-voltkit.webp, halo-at-seal-pickroom-voltkit.webp, halo-at-seal-battle-voltkit.webp (side view only: the test fighter did not turn).
